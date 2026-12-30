// Render a clean 1200 × 630 preview with the site's own logo, artwork and tagline.
import { chromium } from '@playwright/test'
const browser = await chromium.launch({executablePath:process.env.CHROME_PATH})
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'})
  await page.goto(process.env.TEST_ORIGIN || 'http://127.0.0.1:4173/')
  await page.addStyleTag({content:`
    body {margin:0;overflow:hidden}
    header {position:absolute;top:94px;left:74px;background:none;border:0}
    .top {margin:0;width:auto;height:auto}
    .top .brand {mix-blend-mode:multiply}
    .top .brand img {width:238px;mix-blend-mode:multiply}
    header {mix-blend-mode:multiply}
    nav,.utilities,.actions,.kicker,.lead,.orbit,.slider-bar {display:none}
    .hero .slide {height:630px;padding:0}
    .copy {width:57%;padding-top:120px}
    .copy h1 {font:700 59px/1.12 Arial,sans-serif;letter-spacing:-.057em}
    .hero-art {width:51%}
  `})
  await page.locator('.hero-art').evaluate(e=>e.decode())
  await page.screenshot({path:'public/assets/bloemed-preview.jpg',quality:93})
} finally { await browser.close() }
