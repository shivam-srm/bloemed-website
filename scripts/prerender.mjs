import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../.prerender/entry-server.js'
import { loadEnv } from 'vite'

const metadata = JSON.parse(await readFile(new URL('../src/routes.json', import.meta.url), 'utf8'))
const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
const environment = loadEnv('production', process.cwd(), '')
// Use the public production domain so social crawlers can fetch the logo card.
const vercelHost = environment.VERCEL_PROJECT_PRODUCTION_URL || environment.VERCEL_URL
const origin = new URL(environment.SITE_URL || (vercelHost && `https://${vercelHost}`) || 'https://bloemed-website.vercel.app').origin
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const urls = []

for (const [slug, page] of Object.entries(metadata)) {
  const path = slug === 'index' ? '/' : `/${slug}.html`
  const canonical = origin + path
  const description = escape(page.description)
  const title = escape(page.title)
  const head = `<title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${escape(canonical)}">
  <meta property="og:site_name" content="Bloemed Pharmaceuticals">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_IN">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${escape(origin)}/assets/bloemed-preview.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Bloemed Pharmaceuticals — Dedicated to Quality Health &amp; Wellness.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${escape(origin)}/assets/bloemed-preview.jpg">
  <meta name="twitter:image:alt" content="Bloemed Pharmaceuticals — Dedicated to Quality Health &amp; Wellness.">`
  const html = template.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head).replace('<div id="root">', `<div id="root" data-page="${slug}">`).replace('<!--app-html-->', render(path))
  await writeFile(new URL(`../dist/${slug}.html`, import.meta.url), html)
  if (slug === '404') await writeFile(new URL('../dist/404.shtml', import.meta.url), html)
  else urls.push(canonical)
}

// Keep the home alias shareable for crawlers that do not follow meta refreshes.
const home = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8')
await writeFile(new URL('../dist/home.html', import.meta.url), home.replace('</head>', '  <meta http-equiv="refresh" content="0;url=index.html">\n</head>'))
await writeFile(new URL('../dist/sitemap.xml', import.meta.url), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n') + '\n</urlset>\n')
await writeFile(new URL('../dist/robots.txt', import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
console.log(`Prerendered ${urls.length} React pages, home redirect and 404 pages.`)
