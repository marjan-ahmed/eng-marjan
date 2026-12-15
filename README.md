# eng.marjan — one object, seven forms

A single static Astro page at https://marjan-ahmed.github.io/eng-marjan/. One continuous sculptural ribbon, seven project morphs, original open-stroke icon system, burnt orange #C5591A, light/dark mode, Urdu city mark and abstract Arabian Sea linework. Project content and proof are server-rendered HTML. Three.js is a lazy enhancement; static posters are generated from the same mesh. No external models, texture downloads, or runtime CMS calls.

## Development
Node 22+. npm install, npm run dev. npm test validates content and runs media/content integration tests; npm run build generates optimized images and sculpture posters then builds Astro. npm run preview serves the result. npm run preview:static produces a no-JS reference preview.

## Content
Pages CMS: https://app.pagescms.org/ → eng-marjan → main. Edit Projects, Domains or Identity & contact. Choose one of the icon/morph presets, edit the one-line proof, links, colour, and screenshots. Custom icon is optional SVG path data on a 24×24 grid, never full SVG or script. Add a stable slug and domain. Lower order appears first. Drafts do not enter the public HTML or posters. Project SEO fields feed structured data; because this is one URL, only the homepage has its own meta tags and canonical URL. Use only repository-supported claims and mark unverified links accurately.

## Deployment
GitHub Actions builds and deploys on every main commit, including CMS saves. Failed validation prevents publication. Daily scheduled build also refreshes the year and optional age. For age, set repository Settings → Secrets and variables → Actions → New repository secret, name PORTFOLIO_BIRTH_DATE, value your birth date in YYYY-MM-DD format. Do not put the birth date in Git or CMS. The build derives only the integer age using Karachi local date; if missing or invalid it omits age. Disable showAge in CMS to suppress age. Private secret does not enter public HTML or logs. The repository is public: never put confidential photos or drafts into it.

## Accessibility and performance
Project dock works with arrow keys, Home, End, Escape and ordinary links without JS. All project articles remain readable below the stage. Reduced-motion mode uses static posters; Three.js loads after poster paint/idle and renders only on resize or morph. It pauses when hidden/out of viewport. Build checks static poster <90 KB, CSS <20 KB gzipped and total JS <1 MB, all project anchors, assets and sitemap. Browser performance and WebGL behavior require real-device verification, and Lighthouse scores are not claimed. Old case-study content is preserved in the JSON files/history; it is not used to generate separate routes. Media uploads use the existing Sharp pipeline and image metadata stripping.

## Privacy
Do not publish private originals, personal images, birth dates or precise locations in this public repository. A city-level visual identity is sufficient. Only selected and cleared public media should be uploaded.
