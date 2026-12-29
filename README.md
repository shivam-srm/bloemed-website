# Bloemed Pharmaceuticals

The public site is static HTML, CSS and JavaScript. Serve this folder as the site root. The existing page filenames are preserved. No server-side application or client framework is required.

## Preview and edit

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root and open [the homepage](http://127.0.0.1:4173/). The contact and careers forms point to the existing Formspree project and submit real data outside the browser tests.

- The descriptions in `src/copy.json` come from the original HTML at `f7e17ee`. Edit navigation, icons and templates in `src/build.mjs`.
- Maintain therapy categories and product records in `src/catalog.json`. Each product belongs to a category by slug. An empty `info` array displays a contact prompt. Use `img` for the primary photo and `alternate` for a second view. The primary photo also appears in the search results.
- Run `node src/build.mjs` with Node 20 or newer and commit the regenerated pages. The generator has no package dependencies.
- Styles and interactions live in `assets/bloemed.css` and `assets/bloemed.js`.
- The logo combines a shadow-free wordmark derived from the original JPEG and an animated SVG of the original molecule. The founder portrait and legacy product images come from the original repository. The 32 photos in `assets/products/` come from the supplied Product images archive. The generated capsule, lab and nutrition imagery is illustrative.

## Search and link previews

The generator writes canonical URLs, Open Graph and X cards, `sitemap.xml` and `robots.txt` for [Bloemed on Vercel](https://bloemed-website.vercel.app/). When changing domains, update the default origin in `src/build.mjs` and run the generator. Set `SITE_URL` for a one-off build at another origin.

To refresh the 1200 × 630 social image, start the local preview and install the browser driver as described below, then run `CHROME_PATH="$(which google-chrome)" node src/share-card.mjs`. Commit the new `assets/bloemed-preview.jpg`.

## Animation

On direct entry and reload, the preloader draws a heartbeat beneath the animated Bloemed logo while the first images load. It starts fading after at most 1.65 seconds. Internal navigation, history navigation, anchor links and reduced-motion preferences skip it.

The orbital illustration and double helix are projected in `assets/motion.js`. The hero, DNA and footer controls share one motion preference in this browser. The illustrations pause outside the viewport. With Reduce Motion enabled, the logo and illustrations start paused. Tap **Play animations** beside the DNA to enable them on this site and remember that choice on reload. The artwork is illustrative and does not represent a drug structure.

## Browser checks

Start the local server above. Run `npm install --ignore-scripts --no-save --no-package-lock playwright-core@1.56.1` and then `CHROME_PATH="$(which google-chrome)" node tests/browser.mjs`, substituting a local Chrome or Chromium path if necessary. The tests intercept form requests and the map. Screenshots are written to `screenshots/`. The branch workflow also checks that generated HTML matches the source.

Run `node node_modules/playwright-core/cli.js install --with-deps webkit` and `node tests/iphone.mjs` to check the logo and DNA in WebKit with an iPhone 13 profile. The test compares screenshots before and after tapping the motion control and reloading the page.

## Content review before release

Confirm product information against approved labels before publishing. Two Trextus-P products appear under both paediatrics and respiratory care. The two Mycobeta-NM Cream rows have been combined. Blofer-XT Syrup and Tablets each show the matching formulation from the original shared list.

These entries direct visitors to contact Bloemed for the formulation. The uploaded packaging supplies the label text for new products and fills some gaps in the older catalog.

- Pantomed-40, Pantomed-DSR and Trexmef-PDS had no formulation in the source. The Best K2-7 image shows only the brand and dosage form.
- Trexpod 200 included text from another product. Blofer-XT Drop listed tablets. Nurotin Forte and Trextus-DX had missing or unclear units.

Confirm the Givtra brand spelling and packaging before adding a pack image. Verify the Formspree account can receive file uploads and confirm routing with the intended recipients before launch.
