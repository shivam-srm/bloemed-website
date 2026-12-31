import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

const metadata = JSON.parse(readFileSync('src/routes.json', 'utf8'))
const catalog = JSON.parse(readFileSync('src/catalog.json', 'utf8'))
const routes = Object.keys(metadata).filter(slug => slug !== '404')
const widths = [320, 390, 768, 1024, 1440]
const builtHome = readFileSync('dist/index.html', 'utf8')
const siteOrigin = new URL(builtHome.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin

test.beforeEach(async ({ page }) => {
  // No real form submissions or map network calls during verification.
  await page.route('https://maps.google.com/**', route => route.fulfill({ body: 'Map' }))
  await page.route('https://formspree.io/**', route => route.fulfill({ status: 200, json: { ok: true }, headers: { 'Access-Control-Allow-Origin': '*' } }))
})

for (const width of widths) {
  test(`all original routes, content and layout at ${width}px`, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    for (const slug of routes) {
      const response = await page.goto(`/${slug}.html`)
      expect(response.status()).toBe(200)
      await expect(page.locator('footer .motion-toggle')).toBeVisible()
      await expect(page).toHaveTitle(metadata[slug].title)
      const seo = await page.evaluate(() => ({
        description: document.querySelector('meta[name="description"]').content,
        og: document.querySelector('meta[property="og:description"]').content,
        twitter: document.querySelector('meta[name="twitter:description"]').content,
        canonical: document.querySelector('link[rel="canonical"]').href,
        share: document.querySelector('meta[property="og:url"]').content,
      }))
      expect(seo.description).toBe(metadata[slug].description)
      expect(seo.og).toBe(seo.description)
      expect(seo.twitter).toBe(seo.description)
      expect(seo.share).toBe(seo.canonical)
      expect(new URL(seo.canonical).pathname).toBe(slug === 'index' ? '/' : `/${slug}.html`)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), slug).toBeLessThanOrEqual(1)
      if (slug === 'products' || Object.hasOwn(catalog.categories, slug)) {
        const products = catalog.products.filter(product => slug === 'products' || product.slug === slug)
        await expect(page.locator('.product summary span')).toHaveText(products.map(product => product.name))
        const photos = await page.locator('.pack').evaluateAll(links => links.map(link => link.getAttribute('href')))
        expect(photos).toEqual(products.flatMap(product => [product.img, product.alternate].filter(Boolean).map(path => '/' + path)))
        const formulations = await page.locator('.product .details ul').allTextContents()
        expect(formulations).toEqual(products.filter(product => product.info.length).map(product => product.info.join('')))
      }
    }
    expect(errors).toEqual([])
  })
}

for (const width of [320, 390, 1440]) {
  test(`navigation, search, filter, photo viewer and enquiry at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 })
    await page.goto('/')
    await expect(page.locator('.preloader')).toHaveCount(0)
    await page.evaluate(() => { window.reactNavigationMarker = 'preserved' })
    if (width < 1021) await page.locator('.mobile').click()
    await page.locator('nav summary').first().click()
    await page.keyboard.press('Escape')
    await expect(page.locator('nav details[open]')).toHaveCount(0)
    await page.locator('nav summary').first().click()
    await page.locator('nav a[href="/about.html"]').click()
    await expect(page).toHaveURL(/about\.html$/)
    expect(await page.evaluate(() => window.reactNavigationMarker)).toBe('preserved')
    await expect(page.locator('.preloader')).toHaveCount(0)
    await page.locator('.read-more summary').first().click()
    await expect(page.locator('.read-more details[open] p')).toBeVisible()
    await page.locator('[data-search]').click()
    await page.getByRole('searchbox', { name: 'Product search', exact: true }).fill('Ceftriaxone')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/products\.html\?q=Ceftriaxone$/)
    await expect(page.locator('.product:visible')).toHaveCount(2)
    await page.locator('.filters select').selectOption('urology')
    await expect(page.locator('.empty')).toBeVisible()
    await page.locator('.reset').click()
    await page.locator('.filters select').selectOption('respiratory')
    await expect(page.locator('.product:visible')).toHaveCount(catalog.products.filter(product => product.slug === 'respiratory').length)
    await page.locator('.filters input').fill('Bilastine')
    await expect(page.locator('.product:visible')).toHaveCount(1)
    await page.reload()
    await expect(page.locator('.product:visible')).toHaveCount(1)
    await expect(page.locator('.filters input')).toHaveValue('Bilastine')
    await page.locator('.product:visible summary').click()
    await page.locator('.product:visible .pack').click()
    await expect(page.locator('#pack-title')).toHaveText('24 FM-BL Tablets')
    await page.locator('.pack-view[open] img').evaluate(image => image.decode())
    await page.locator('.pack-zoom').click()
    expect(await page.locator('.pack-frame').evaluate(frame => frame.scrollWidth > frame.clientWidth)).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('.pack-view')).not.toBeVisible()
    await page.locator('.product:visible .text-link').click()
    await expect(page.locator('[name="subject"]')).toHaveValue(/24 FM-BL/)
    await page.goBack()
    await expect(page.locator('.product:visible')).toHaveCount(1)
  })
}

test('contact and career forms validate, preserve errors and submit to the existing endpoint', async ({ page }) => {
  let submissions = []
  await page.route('https://formspree.io/**', async route => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } })
    submissions.push(request.postData())
    await route.fulfill({ status: submissions.length === 1 ? 422 : 200, json: { ok: submissions.length !== 1 }, headers: { 'Access-Control-Allow-Origin': '*' } })
  })
  await page.goto('/contact.html?product=Trexcef')
  await page.locator('.panel button').click()
  expect(submissions).toHaveLength(0)
  await page.getByLabel('Full name').fill('Browser Test')
  await page.getByLabel('Email address').fill('browser@example.invalid')
  await page.getByLabel('Message', { exact: true }).fill('Test enquiry')
  await page.locator('.panel button').click()
  await expect(page.locator('.feedback')).toContainText('confirm delivery')
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('Test enquiry')
  await page.locator('.panel button').click()
  await expect(page.locator('.feedback')).toContainText('message has been sent')
  expect(submissions[1]).toContain('Product enquiry')
  await page.goto('/careers.html')
  await page.getByLabel('Full name').fill('Browser Test')
  await page.getByLabel('Email address').fill('browser@example.invalid')
  await page.getByLabel('Phone number').fill('0000000000')
  await page.getByLabel('Position').selectOption('Other')
  await page.locator('[name="resume"]').setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test fixture') })
  await page.locator('.panel button').click()
  await expect(page.locator('.feedback')).toContainText('application has been sent')
  expect(submissions).toHaveLength(3)
  expect(submissions[2]).toContain('sample.pdf')
  expect(submissions[2]).toContain('Other')
})

test('carousel, rail, motion preference and canvas cleanup across React navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.preloader')).toHaveCount(0)
  const capture = selector => page.locator(selector).evaluate(canvas => canvas.toDataURL())
  const changed = async selector => { const before = await capture(selector); await page.waitForTimeout(350); return before !== await capture(selector) }
  expect(await changed('.orbit')).toBe(true)
  await page.locator('.slider-bar .motion-toggle').click()
  await expect(page.locator('html')).toHaveClass(/still/)
  await page.waitForTimeout(100)
  expect(await changed('.orbit')).toBe(false)
  await page.reload()
  await expect(page.locator('.slider-bar .motion-toggle')).toHaveAttribute('aria-label', 'Play animations')
  await expect(page.locator('.preloader')).toHaveCount(0)
  await page.locator('.slider-bar .motion-toggle').click()
  for (const label of ['Pharmaceuticals', 'Nutraceuticals', 'Health']) {
    await page.locator('[data-slide="1"]').click()
    await expect(page.locator('.slide:visible h1')).toContainText(label)
  }
  await page.locator('[data-rail="1"]').click()
  await expect.poll(() => page.locator('.rail').evaluate(rail => rail.scrollLeft)).toBeGreaterThan(10)
  await page.locator('.helix').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  expect(await changed('.helix canvas')).toBe(true)
  expect(await changed('.orbit')).toBe(false)
  await expect(page.locator('html')).toHaveClass(/motion-on/)
  expect(await changed('.helix canvas')).toBe(true)
  // Returning to home must not accumulate observers, media listeners or click handlers.
  for (let i = 0; i < 3; i++) {
    await page.locator('.utilities .button').click()
    await page.locator('header .brand').click()
    await expect(page.locator('.slider-bar .motion-toggle')).toHaveAttribute('aria-label', 'Pause animations')
    await page.locator('.slider-bar .motion-toggle').click()
    await expect(page.locator('.slider-bar .motion-toggle')).toHaveAttribute('aria-label', 'Play animations')
    await page.locator('.slider-bar .motion-toggle').click()
    expect(await changed('.orbit')).toBe(true)
  }
  expect(errors).toEqual([])
})

test('prerendered HTML preserves every page without JavaScript', async ({ browser, request }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  for (const slug of routes) {
    await page.goto(`http://127.0.0.1:4173/${slug}.html`)
    await expect(page.locator('main h1').first()).toBeVisible()
    await expect(page).toHaveTitle(metadata[slug].title)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${siteOrigin}/${slug === 'index' ? '' : `${slug}.html`}`)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', metadata[slug].title)
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', metadata[slug].description)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${siteOrigin}/assets/bloemed-preview.jpg`)
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', `${siteOrigin}/assets/bloemed-preview.jpg`)
    await expect(page.locator('.preloader')).not.toBeVisible()
  }
  const previewImage = await request.get('/assets/bloemed-preview.jpg')
  expect(previewImage.ok()).toBe(true)
  expect(previewImage.headers()['content-type']).toContain('image/jpeg')
  expect(await page.evaluate(async () => {
    const image = new Image()
    image.src = '/assets/bloemed-preview.jpg'
    await image.decode()
    return [image.naturalWidth, image.naturalHeight]
  })).toEqual([1200, 630])
  const homeResponse = await request.get('/home.html')
  const homeHtml = await homeResponse.text()
  expect(homeResponse.ok()).toBe(true)
  expect(homeHtml).toContain(`<meta property="og:description" content="${metadata.index.description}">`)
  expect(homeHtml).toContain(`<meta property="og:image" content="${siteOrigin}/assets/bloemed-preview.jpg">`)
  const sitemap = await request.get('/sitemap.xml')
  const xml = await sitemap.text()
  expect((xml.match(/<url>/g) || []).length).toBe(21)
  expect(xml).not.toContain('/404.html')
  await context.close()
})

test('home redirect and not-found page', async ({ page }) => {
  await page.goto('/home.html')
  await expect(page).toHaveURL(/index\.html$/)
  await expect(page.locator('.hero')).toBeVisible()
  await page.goto('/404.html')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page.locator('.hero')).toBeVisible()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/missing-page.html')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  expect(errors).toEqual([])
})
