// Install playwright-core and set CHROME_PATH to a Chrome or Chromium executable.
import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readdirSync, mkdirSync } from 'node:fs'

const base = process.env.TEST_ORIGIN || 'http://127.0.0.1:4173'
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH})
const errors = []
mkdirSync('screenshots', {recursive:true})
try {
  for (const width of [1440,390,1024,768,320]) {
    const page = await browser.newPage({viewport:{width,height:width===390?844:960}})
    page.setDefaultTimeout(6000)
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
    const click = selector => el(selector).click()
    const visit = async path => {
      await page.goto(base+'/'+path)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(overflow <= 1, path+' overflows by '+overflow+' at '+width)
    }
    for (const file of readdirSync('.').filter(name => name.endsWith('.html') && !name.startsWith('preview_') && name !== 'home.html')) {
      await visit(file)
      if (file==='index.html') {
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
    if (![1440,390].includes(width)) { await page.close(); continue }
    await visit('index.html')
    const capture = selector => el(selector).evaluate(canvas=>canvas.toDataURL())
    const changed = async selector=>{
      const before = await capture(selector)
      await page.waitForTimeout(350)
      return before !== await capture(selector)
    }
    await page.mouse.move(width*.78, width===390?550:350)
    assert(await changed('.orbit'), 'Orbital motion')
    await click('.slider-bar .motion-toggle')
    await page.waitForTimeout(200)
    assert(!await changed('.orbit'), 'Pause must hold the orbit still')
    await page.reload()
    await page.waitForSelector('html.still')
    await click('.slider-bar .motion-toggle')
    await el('.helix').scrollIntoViewIfNeeded()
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
    await el('.slide:visible img').evaluate(img=>img.decode())
    await click('[data-slide="1"]')
    assert.match(await el('.slide:visible h1').innerText(),/Nutraceuticals/)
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
    await click('.read-more summary')
    assert(await el('.read-more details[open] p').isVisible())
    await click('[data-search]')
    await el('dialog input').fill('Ceftriaxone')
    await page.keyboard.press('Enter')
    await page.waitForURL('**/products.html?q=Ceftriaxone')
    assert.equal(await page.locator('.product:visible').count(),2)
    await el('.filters select').selectOption('urology')
    assert(await el('.empty').isVisible())
    await click('.reset')
    await el('.filters select').selectOption('respiratory')
    assert.equal(await page.locator('.product:visible').count(),9)
    await click('.product:visible summary')
    await el('.product[open] img').evaluate(img=>img.decode())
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
