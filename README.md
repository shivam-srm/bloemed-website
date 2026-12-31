# Bloemed Pharmaceuticals

The complete portfolio website is built with **React, React Router and Vite**. Its original design, CSS, images, wording, product catalogue and animations are preserved. There is no Express server, MongoDB database or application backend. Node.js is only a development/build tool; production is a folder of static files.

## Run locally

Use Node.js 22.12+ (or 20.19+) and npm.

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**. Both the home page and the existing URLs such as `/about.html`, `/products.html` and `/contact.html` work in development.

## Build and preview

```sh
npm run build
npm run preview
```

The preview is at **http://127.0.0.1:4173**. Deploy the **dist/** directory to a static host. The build prerenders all 21 React pages, a home redirect, 404 pages, sitemap.xml and robots.txt. Every existing .html URL has a real generated file, with its own title, description, canonical URL and social metadata. React hydrates those pages and handles internal navigation without full reloads. Content remains readable before JavaScript loads.

Vercel build/output settings are included in `vercel.json`. Apache's existing compression/cache settings are copied from `public/.htaccess`. No runtime Node.js server is required. Do not serve the repository root as the production website.

## Editing

- `src/pages/`: home, company, business, catalogue, contact and careers React components.
- `src/components/`: shared header, footer, navigation, forms, icons and layout sections.
- `src/copy.json`: existing website wording.
- `src/catalog.json`: the existing product records and therapeutic categories. Use `img` for the primary pack photo, `alternate` for a second photo and `info` for formulation lines. Empty `info` displays the original contact prompt.
- `src/routes.json`: per-page titles and descriptions, including all existing page names.
- `public/assets/bloemed.css`: original stylesheet, unchanged.
- `public/assets/` and `public/image/`: original artwork, product photographs and portraits. Their public URLs remain `/assets/...` and `/image/...`.
- `src/lib/motion.js`: original canvas artwork with React lifecycle cleanup for listeners, animation frames and observers.
- `scripts/prerender.mjs`: build-time React rendering and SEO output.

The logo combines the original wordmark and animated SVG molecule. The generated capsule, laboratory and nutrition imagery remains illustrative; the React migration preserved the original artwork and product content. Subsequent catalogue removals and five white-background product-photo edits were requested separately; see docs/product-image-edits.md.

## Forms and configuration

Contact and careers forms retain the existing Formspree endpoint, fields, résumé upload, validation, success/error messages and product-enquiry prefill. Normal form submissions send real data to Formspree. Automated checks intercept all form submissions.

Optionally copy `.env.example` to `.env` to set `SITE_URL` (canonical, sitemap and social preview origin) or `VITE_FORMSPREE_URL` (public form endpoint), then rebuild. VITE_ variables are public browser configuration; do not put secrets in them.

Shared links include the page description and the Bloemed logo card at `/assets/bloemed-preview.jpg`. These tags are written into every page's HTML, including the home redirect, so preview crawlers do not need JavaScript. The build uses `SITE_URL` when set; otherwise it uses Vercel's production domain (`VERCEL_PROJECT_PRODUCTION_URL`), then its deployment domain (`VERCEL_URL`), then `https://bloemed-website.vercel.app`. Vercel documents these [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url). Set `SITE_URL` when deploying to another public domain. Deploy the rebuilt `dist/` directory for changes to take effect; sharing services may retain an older cached preview.

## Verification

```sh
npm run build
npx playwright install chromium webkit
npm test
npm run test:iphone
```

On Linux CI, use `npx playwright install --with-deps chromium webkit`. The Chromium tests automatically use an installed Windows Chrome when available; `CHROME_PATH` can specify another executable. The iPhone check uses WebKit by default.

Tests cover all pages at 320, 390, 768, 1024 and 1440 pixels, React navigation, deep links, history, search/filter persistence, product photos, both forms, preloader dismissal, carousel, rail, canvas animations, motion preferences, metadata and pages with JavaScript disabled. CI builds the site and runs Chromium and WebKit checks.

The one-time migration comparison is `npm run test:parity`. It requires the ignored `.migration-baseline/` folder containing the original HTML, assets and image folders; it compares every page at mobile and desktop widths. Results/screenshots are in `screenshots/parity/`.

To refresh the social preview image, start the production preview and run `node src/share-card.mjs` with `CHROME_PATH` set if needed. It writes `public/assets/bloemed-preview.jpg`; rebuild afterwards.

## Content review before release

Confirm product information against approved labels before publishing. The two Mycobeta-NM Cream rows have been combined.

These entries direct visitors to contact Bloemed for the formulation. The uploaded packaging supplies the label text for new products and fills some gaps in the older catalog.

- The uploaded Trexmef-P DS label confirms paracetamol and mefenamic acid suspension in a 60 ml bottle; ingredient strengths are not visible. The Best K2-7 image shows only the brand and dosage form.
- Trexpod 200 included text from another product. Nurotin Forte had missing or unclear units.

Confirm the Givtra brand spelling and packaging before adding a pack image. Verify the Formspree account can receive file uploads and confirm routing with the intended recipients before launch.
