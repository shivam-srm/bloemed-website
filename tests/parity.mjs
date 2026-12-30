import { chromium } from '@playwright/test'
import { strict as assert } from 'node:assert'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import { serve } from './support/static-server.mjs'

assert(existsSync('.migration-baseline/index.html'), 'Original HTML/assets are required in .migration-baseline for this one-time migration comparison.')
const chrome = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined)
const metadata = JSON.parse(readFileSync('src/routes.json', 'utf8'))
const routes = Object.keys(metadata).filter(slug => slug !== '404')
const baseline = await serve('.migration-baseline')
const current = await serve('dist')
const browser = await chromium.launch({ executablePath: chrome })
const results = []
mkdirSync('screenshots/parity', { recursive: true })
try {
  for (const width of [390, 1440]) {
    const pages = await Promise.all([baseline, current].map(async server => {
      const page = await browser.newPage({ viewport: { width, height: 960 }, reducedMotion: 'reduce' })
      await page.route('https://maps.google.com/**', route => route.fulfill({ body: 'Map' }))
      await page.route('https://formspree.io/**', route => route.abort())
      await page.addInitScript(() => localStorage.setItem('bloemed-motion', 'off'))
      return { page, origin: server.origin }
    }))
    for (const slug of routes) {
      const snapshots = await Promise.all(pages.map(async ({ page, origin }, i) => {
        await page.goto(`${origin}/${slug}.html`)
        await page.waitForSelector('footer .motion-toggle:not([hidden])')
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all([...document.images].map(image => { image.loading = 'eager'; return image.decode().catch(() => {}) }))
        })
        const text = await page.locator('main').innerText()
        const buffer = await page.screenshot({ path: `screenshots/parity/${slug}-${width}-${i ? 'react' : 'original'}.png`, fullPage: true })
        return { image: PNG.sync.read(buffer), text: text.replace(/\s+/g, ' ').trim() }
      }))
      assert.equal(snapshots[1].text, snapshots[0].text, `Content changed: ${slug} at ${width}px`)
      const [before, after] = snapshots.map(snapshot => snapshot.image)
      assert.equal(after.width, before.width, `${slug} width changed`)
      assert.equal(after.height, before.height, `${slug} height changed at ${width}px`)
      const diff = new PNG({ width: before.width, height: before.height })
      const pixels = pixelmatch(before.data, after.data, diff.data, before.width, before.height, { threshold: 0.12 })
      const ratio = pixels / (before.width * before.height)
      results.push({ page: slug, width, changedPixels: pixels, ratio })
      if (ratio > .002) writeFileSync(`screenshots/parity/${slug}-${width}-diff.png`, PNG.sync.write(diff))
      console.log(`${slug} ${width}px: ${(ratio * 100).toFixed(4)}% pixel difference`)
    }
    await Promise.all(pages.map(({ page }) => page.close()))
  }
  writeFileSync('screenshots/parity/results.json', JSON.stringify(results, null, 2))
  assert(results.every(result => result.ratio <= .002), 'Visual differences exceed the 0.2% tolerance; inspect screenshots/parity.')
  console.log(`Visual parity passed for ${results.length} page/viewport comparisons.`)
} finally {
  await browser.close()
  await Promise.all([baseline.close(), current.close()])
}
