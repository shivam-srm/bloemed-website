import { strict as assert } from 'node:assert'
import { webkit, chromium, devices } from '@playwright/test'
import { serve } from './support/static-server.mjs'

const server = process.env.TEST_ORIGIN ? null : await serve('dist')
const base = process.env.TEST_ORIGIN || server.origin
const chrome = process.env.CHROME_PATH
const browser = chrome ? await chromium.launch({executablePath:chrome}) : await webkit.launch()
try {
  for (const reducedMotion of ['reduce', 'no-preference']) {
    const page = await browser.newPage({...devices['iPhone 13'], reducedMotion})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const control = page.locator('.helix .motion-toggle')
    const logo = page.locator('header .brand')
    const dna = page.locator('.helix')
    async function verify(playing) {
      await page.locator('.preloader').waitFor({state:'detached'})
      await page.evaluate(() => document.fonts.ready)
      await dna.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
      await page.waitForTimeout(350)
      const label = playing ? 'Pause animations' : 'Play animations'
      assert.equal(await page.getByRole('button', {name:label, exact:true}).count(), 3)
      assert(await control.isVisible())
      if (!playing) assert(await control.locator('span').isVisible())
      // Compare rendered pixels, including the SVG in the sticky header.
      const logoBox = await logo.boundingBox()
      const captureLogo = () => page.screenshot({clip:logoBox})
      const beforeLogo = await captureLogo()
      // Exclude the button at the bottom, including the iOS tap highlight.
      const {x, y, width, height} = await dna.boundingBox()
      const captureDNA = () => page.screenshot({clip:{x, y, width, height:height-56}})
      const beforeDNA = await captureDNA()
      await page.waitForTimeout(580)
      assert.equal(!beforeLogo.equals(await captureLogo()), playing, 'Logo movement')
      assert.equal(!beforeDNA.equals(await captureDNA()), playing, 'DNA movement')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      console.log(reducedMotion, label, 'verified logo and DNA')
    }
    await page.goto(base + '/#science')
    await verify(reducedMotion !== 'reduce')
    if (reducedMotion === 'reduce') {
      await control.tap()
      await verify(true)
    }
    await page.reload()
    await verify(true)
    await control.tap()
    await verify(false)
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
