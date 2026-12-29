// Install playwright-core and set CHROME_PATH to a Chrome or Chromium executable.
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'

const base = process.env.TEST_ORIGIN || 'http://127.0.0.1:4173'
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH})
const catalog = JSON.parse(readFileSync('src/catalog.json'))
const errors = []
mkdirSync('screenshots', {recursive:true})
try {
  for (const width of [320,390,1440,1024,768]) {
    const touch = width<=768
    const page = await browser.newPage({viewport:{width,height:width===390?844:width===320?568:960},isMobile:touch,hasTouch:touch})
    page.setDefaultTimeout(15000)
    page.on('pageerror', err => errors.push(err.message))
    page.on('response', res => {
      if (res.url().startsWith(base) && res.status() >= 400) errors.push(res.url())
    })
    let submissions = 0
    await page.route('https://formspree.io/**', async route => {
      const req = route.request()
      const headers = { 'Access-Control-Allow-Origin':'*' }
      if (req.method() !== 'POST') return route.fulfill({headers,status:204})
      submissions++
      await route.fulfill({headers,status:submissions===1?422:200,json:{ok:submissions!==1}})
    })
    await page.route('https://maps.google.com/**', route => route.fulfill({body:'Map'}))
    const el = selector => page.locator(selector).first()
    const click = selector => touch ? el(selector).tap() : el(selector).click()
    await page.addInitScript(() => {
      window.sawPreloader = false
      window.startedAnimations = new Set()
      document.addEventListener('animationstart',event=>window.startedAnimations.add(event.animationName))
      const observer = new MutationObserver(() => {
        if (document.querySelector('.preloader:not([hidden])')) {
          window.sawPreloader = true
          observer.disconnect()
        }
      })
      observer.observe(document, {childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})
      window.addEventListener('DOMContentLoaded', () => observer.disconnect(), {once:true})
    })
    const visit = async path => {
      await page.goto(base+'/'+path)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(overflow <= 1, path+' overflows by '+overflow+' at '+width)
    }
    const pages = readdirSync('.').filter(name => name.endsWith('.html') && !name.startsWith('preview_') && name !== 'home.html')
    for (const file of pages) {
      await visit(file)
      const pageInfo = await page.evaluate(()=>({
        canonical: document.querySelector('link[rel="canonical"]').href,
        share: document.querySelector('meta[property="og:url"]').content,
        description: document.querySelector('meta[name="description"]').content,
        og: document.querySelector('meta[property="og:description"]').content,
        card: document.querySelector('meta[name="twitter:description"]').content
      }))
      assert.equal(pageInfo.share,pageInfo.canonical)
      assert.equal(pageInfo.description,pageInfo.og)
      assert.equal(pageInfo.card,pageInfo.og)
      assert.equal(new URL(pageInfo.share).pathname,file==='index.html'?'/':'/'+file)
      const area = file.slice(0,-5)
      if (width === 390 && (area === 'products' || area in catalog.categories)) {
        const records = catalog.products.filter(p=>area === 'products' || p.slug === area)
        assert.deepEqual(await page.locator('.product summary span').allTextContents(), records.map(p=>p.name))
        const photos = await page.locator('.pack').evaluateAll(links=>links.map(link=>link.getAttribute('href')))
        assert.deepEqual(photos, records.flatMap(p=>[p.img,p.alternate].filter(Boolean)))
        for (const name of ['AlkaQuik Syrup','Trextus-CD','Primostar Soft Gel']) {
          if (!records.some(p=>p.name === name)) continue
          const row = page.locator('.product').filter({has:page.getByText(name,{exact:true})})
          assert.equal(await row.locator('ul').count(),0)
          assert.match(await row.locator('.details p').textContent(),/Contact Bloemed/)
        }
      }
      if (file==='index.html') {
        assert(await page.evaluate(()=>window.sawPreloader), 'Preloader on direct entry')
        await el('.preloader').waitFor({state:'detached'})
        await page.waitForTimeout(1000)
        const contact = el('.utilities .button')
        assert(await contact.evaluate(el => {
          const range = document.createRange()
          range.selectNodeContents(el.firstChild)
          return range.getClientRects().length===1
        }), 'Header contact label wraps at '+width)
        assert(await el('.hero-art').evaluate(img=>img.naturalWidth>0))
        assert.equal(await el('.copy h1').evaluate(e=>Math.round(e.clientHeight/parseFloat(getComputedStyle(e).lineHeight))),2)
        for(const line of await page.locator('.slide:visible h1 .line').all()) {
          assert(await line.evaluate(el=>el.scrollWidth <= el.clientWidth+1),'Tagline clipped at '+width)
        }
        const overlay = await el('.orbit').boundingBox()
        const art = await el('.hero-art').boundingBox()
        for(const dim of ['x','y','width','height']) assert(Math.abs(overlay[dim]-art[dim]) < 2, 'Orbit alignment at '+width)
        await page.screenshot({path:'screenshots/home-'+width+'.jpg',quality:85})
      }
    }
    console.log('Layouts passed at',width)
    if (![1440,390,320].includes(width)) { await page.close(); continue }
    // Hold the dismissal timer while inspecting the short-lived animation.
    const now = Date.now()
    await page.clock.install({time:now})
    await page.clock.pauseAt(now+60000)
    await visit('index.html')
    const loader = el('.preloader')
    assert(await loader.isVisible())
    const duringLoad = await loader.evaluate(node=>[...window.startedAnimations,...node.getAnimations({subtree:true}).map(a=>a.animationName)])
    for (const name of ['trace','mark-in','brand-float','brand-swing','brand-pulse']) {
      assert(duringLoad.includes(name), 'Missing loader animation '+name)
    }
    await page.clock.resume()
    await loader.waitFor({state:'detached'})
    const animated = async names => {
      try {
        await page.waitForFunction(names=>names.every(name=>window.startedAnimations.has(name)),names)
      } catch (error) {
        console.log('Expected',names,'observed',await page.evaluate(()=>[...window.startedAnimations]))
        throw error
      }
    }
    await animated(['brand-float','brand-swing','brand-pulse','line-in','lift','focus-in'])
    const capture = selector => el(selector).evaluate(canvas=>canvas.toDataURL())
    const changed = async selector=>{
      const before = await capture(selector)
      await page.waitForTimeout(350)
      return before !== await capture(selector)
    }
    if (touch) await page.touchscreen.tap(width * .75, 470)
    else await page.mouse.move(width*.78,350)
    assert(await changed('.orbit'), 'Orbital motion')
    await click('.slider-bar .motion-toggle')
    await page.waitForTimeout(200)
    assert.equal(await page.evaluate(()=>document.querySelector('header .brand').getAnimations({subtree:true}).length),0)
    assert(!await changed('.orbit'), 'Pause must hold the orbit still')
    await page.reload()
    await page.waitForSelector('html.still')
    assert(!await page.evaluate(()=>window.sawPreloader), 'Skip preloader when motion is paused')
    await click('.slider-bar .motion-toggle')
    await el('.rail').scrollIntoViewIfNeeded()
    await animated(['draw-icon'])
    await el('.helix').scrollIntoViewIfNeeded()
    if(touch) await el('.helix canvas').tap()
    await page.waitForTimeout(500)
    assert(await changed('.helix canvas'), 'Helix animation')
    assert(!await changed('.orbit'), 'Offscreen animation stops')
    await page.screenshot({path:'screenshots/science-'+width+'.jpg',quality:85})
    await page.emulateMedia({ reducedMotion:'reduce' })
    await page.waitForSelector('html.still')
    assert(!await changed('.helix canvas'), 'Respect reduced motion')
    await page.emulateMedia({ reducedMotion:'no-preference' })
    await page.evaluate(()=>window.scrollTo(0,0))
    console.log('Canvas, pause, persistence and reduced motion passed at',width)
    await click('[data-slide="1"]')
    assert.match(await el('.slide:visible h1').innerText(),/Pharmaceuticals/)
    assert(await el('.slide:visible').evaluate(e=>e.scrollWidth<=innerWidth+1))
    await el('.slide:visible img').evaluate(img=>img.decode())
    await click('[data-slide="1"]')
    assert.match(await el('.slide:visible h1').innerText(),/Nutraceuticals/)
    assert(await el('.slide:visible').evaluate(e=>e.scrollWidth<=innerWidth+1))
    await el('.slide:visible img').evaluate(img=>img.decode())
    await click('[data-slide="1"]')
    assert(await el('.hero-art').isVisible())
    await click('[data-rail="1"]')
    await page.waitForFunction(()=>document.querySelector('.rail').scrollLeft>10)
    if (width<1021) await click('.mobile')
    await click('nav summary')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('nav details[open]').count(),0)
    await click('nav summary')
    await click('nav a[href="about.html"]')
    await page.waitForURL('**/about.html')
    assert(!await page.evaluate(()=>window.sawPreloader), 'Skip preloader on internal navigation')
    await click('.read-more summary')
    assert(await el('.read-more details[open] p').isVisible())
    await click('[data-search]')
    await el('dialog input').fill('Ceftriaxone')
    await page.keyboard.press('Enter')
    await page.waitForURL('**/products.html?q=Ceftriaxone')
    assert.equal(await page.locator('.product:visible').count(),2)
    if (width === 1440) {
      const packs = await page.locator('.pack[href^="assets/products/"]').evaluateAll(links => links.map(a=>a.href))
      assert.equal(new Set(packs).size,32)
      await page.evaluate(async urls => {
        for (const url of urls) {
          const img = new Image()
          img.src = url
          await img.decode()
        }
      },packs)
    }
    await el('.filters select').selectOption('urology')
    assert(await el('.empty').isVisible())
    await click('.reset')
    await el('.filters select').selectOption('respiratory')
    assert.equal(await page.locator('.product:visible').count(),10)
    await el('.filters input').fill('Bilastine')
    assert.equal(await page.locator('.product:visible').count(),1)
    assert.match(await el('.product:visible summary').innerText(),/24 FM-BL/)
    await click('.product:visible summary')
    await el('.product[open] img').evaluate(img=>img.decode())
    await click('.product:visible .pack')
    await el('.pack-view[open] img').evaluate(img=>img.decode())
    assert.equal(await el('#pack-title').innerText(),'24 FM-BL Tablets')
    await click('.pack-zoom')
    assert(await el('.pack-frame').evaluate(frame=>frame.scrollWidth>frame.clientWidth))
    await click('.pack-view .close')
    assert(!await el('.pack-view').isVisible())
    await page.screenshot({path:'screenshots/catalogue-'+width+'.jpg',quality:85})
    await click('.product:visible .text-link')
    await page.waitForURL('**/contact.html?product=*')
    assert.match(await el('[name=subject]').inputValue(),/24 FM/)
    const fill = async () => {
      await el('[name=name]').fill('Browser Test')
      await el('[name=email]').fill('browser@example.invalid')
    }
    await click('.panel button')
    assert.equal(submissions,0)
    await fill()
    await el('textarea').fill('Test')
    await click('.panel button')
    await page.getByText(/confirm delivery/).waitFor()
    assert.equal(await el('textarea').inputValue(),'Test')
    await click('.panel button')
    await page.getByText(/message has been sent/).waitFor()
    await visit('careers.html')
    await fill()
    await el('[name=phone]').fill('0000000000')
    await el('[name=position]').selectOption('Other')
    await el('[name=resume]').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:Buffer.from('mock')})
    await click('.panel button')
    await page.getByText(/application has been sent/).waitFor()
    assert.equal(submissions,3)
    console.log('Interactions passed at',width)
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
