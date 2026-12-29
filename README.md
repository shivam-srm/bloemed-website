# Bloemed Pharmaceuticals

The public site is static HTML, CSS and JavaScript. Serve this folder as the site root. The existing page filenames are preserved. No server-side application or client framework is required.

## Preview and edit

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root and open [the homepage](http://127.0.0.1:4173/). The contact and careers forms point to the existing Formspree project and submit real data outside the browser tests.

- The descriptions in `src/copy.json` come from the original HTML at `f7e17ee`. Edit navigation, icons and templates in `src/build.mjs`.
- Maintain therapy categories and product records in `src/catalog.json`. Each product belongs to a category by slug. An empty `info` array displays a contact prompt.
- Run `node src/build.mjs` with Node 20 or newer and commit the regenerated pages. The generator has no package dependencies.
- Styles and interactions live in `assets/bloemed.css` and `assets/bloemed.js`.
- The logo combines a shadow-free wordmark derived from the original JPEG and an animated SVG of the original molecule. The founder portrait and product photographs come from the repository. The generated capsule, lab and nutrition imagery is illustrative.

## Animation

The orbital illustration and double helix are projected in `assets/motion.js`. The hero and footer controls share a motion preference on this device. The illustrations pause outside the viewport and respect the operating system’s reduced motion preference. The artwork is illustrative and does not represent a drug structure.

## Browser checks

Start the local server above. Run `npm install --ignore-scripts --no-save --no-package-lock playwright-core@1.56.1` and then `CHROME_PATH="$(which google-chrome)" node tests/browser.mjs`, substituting a local Chrome or Chromium path if necessary. The tests intercept form requests and the map. Screenshots are written to `screenshots/`. The branch workflow also checks that generated HTML matches the source.

## Content review before release

Confirm product information against approved labels before publishing. Two Trextus-P products appear under both paediatrics and respiratory care. The two Mycobeta-NM Cream rows have been combined. Blofer-XT Syrup and Tablets each show the matching formulation from the original shared list.

These entries direct visitors to contact Bloemed for the formulation.

- MV99 Syrup, Pantomed-40, Pantomed-DSR, Trexmef-PDS and Blotus-DX Syrup had no formulation in the source.
- Trexpod 200 included text from another product. Blofer-XT Drop listed tablets. Nurotin Forte and Trextus-DX had missing or unclear units.

Confirm the Givtra brand spelling and packaging before adding a pack image. Verify the Formspree account can receive file uploads and confirm routing with the intended recipients before launch.
