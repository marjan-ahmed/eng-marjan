# eng.marjan — engineering portfolio

One static Astro page at https://marjan-ahmed.github.io/eng-marjan/. Four large engineering domains with project descriptions, proof, repository links, advertised live links, recognizable technology SVGs, and optional authentic screenshots. Burnt orange #C5591A, monochrome typography, Karachi detail, light/dark themes. Original decorative illustrations are labeled concept visuals, not screenshots. No 3D runtime, animation framework or runtime CMS requests.

## Local development
Node 22+. npm install; npm run dev. npm test runs validation, Sharp media checks, and content lifecycle tests. npm run build produces dist. npm run preview serves it. npm run preview:static produces a noninteractive static reference.

## Pages CMS
Open https://app.pagescms.org/, select eng-marjan / main. Edit Projects (description, proof, status, technology names, source and live URLs, domain, order, draft, cover, screenshots, SEO), Domains and Identity & contact. New projects appear beneath their domain. The author name links to the editable main site URL. All content is real static HTML. Single URL means project metadata feeds structured data, rather than separate page meta tags. Original uploads live under media/uploads; Sharp generates responsive WebP and strips metadata. This repo is public: never upload confidential media or store private drafts here.

## Deployment
GitHub Actions builds and deploys on every main commit including CMS saves. Failed validation prevents deployment. Optional daily age refresh uses the private PORTFOLIO_BIRTH_DATE Actions secret; never put birth date in Git. The build omits age when the secret is absent. This revision removes Three.js and retains the previously successful Rollup override. No Lighthouse or browser certification is claimed.

## Design and assets
Reviewed Impeccable, Animate, and Vercel Web Interface Guidelines on skills.sh. Restrained motion, focus visibility, real HTML and reduced-motion support. Brand glyphs vendored from Simple Icons v15.0.0 (CC0 project license; trademarks remain with their owners). See https://github.com/simple-icons/simple-icons/tree/15.0.0. Other illustrations and interface glyphs are original SVG artwork.
