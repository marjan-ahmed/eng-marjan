# eng.marjan — Engineering Journal

A static-first technical portfolio with seven evidence-oriented case studies, four engineering domains, light/dark themes, and a Git-based Pages CMS configuration.

## Run locally

Requires Node.js 22+ and npm. From the repository root:

```sh
npm install
npm run dev
```

Production build: `npm run build`; inspect with `npm run preview`. The prebuild checks content and creates optimized image variants. Commit the generated npm lockfile after the first successful install.

## Dependency-free preview

The `preview/` folder is generated from the same HTML renderer as the Astro routes. It contains 16 static pages and a 404 page. You can regenerate it with `npm run preview:static` (no npm installation required). Serve it from a local HTTP origin, for example `python -m http.server 8080 --directory preview`, then open `http://localhost:8080`. Run `npm run prebuild` first to validate content and optimize newly uploaded media before rendering the preview. It is excluded from Git by default.

## Deploy on GitHub Pages (production)

Production address: https://marjan-ahmed.github.io/eng-marjan/

The existing account homepage is separate and is not modified. In this repository, go to Settings → Pages → Build and deployment → Source → GitHub Actions. The workflow `.github/workflows/deploy-pages.yml` runs on each push to main or manual dispatch. It installs dependencies, runs tests, validates content, optimizes published images, builds Astro, checks links and canonical URLs, then publishes the static dist artifact. If a build fails, the previous successful deployment remains live.

The CMS must edit main for automatic production updates. Draft projects remain excluded from the deployed site; the repository itself is currently public, so do not store private drafts or sensitive images in it. GitHub Pages availability for private repositories depends on the GitHub plan. Use GitHub account security and limit CMS access to this repository.

## Set up your CMS

1. Open https://app.pagescms.org/ and sign in with your GitHub account. Enable two-factor authentication on GitHub.
2. Install/authorize Pages CMS only for the private portfolio repository. Do not invite other editors unless you intend to grant access.
3. Select your repository and main. The root `.pages.yml` declares visual editors for Projects, Engineering domains and Site settings (home, about, contact, navigation, links, accent, SEO).
4. Use **Projects** to create a project, assign its domain, enter its architecture and source evidence, add screenshots, set order, and choose whether it is featured or a draft. Lower order values come first. The first featured published project is the homepage lead.
5. Create new domains using **Engineering domains**. Domain references use the stable slug. Keep slugs stable to avoid breaking links; a renamed slug requires redirects and corresponding reference changes.
6. Use **Site settings** for general branding, homepage copy, about, contact, socials, and metadata. The CMS offers reorderable structured lists and optional case-study blocks.
7. Save to main to trigger the GitHub Pages workflow. Review the Actions run. Successful builds deploy automatically; failed validation prevents release.

CMS configuration was checked against Pages CMS documentation, and five local content lifecycle tests passed (draft/publish, domain association, ordering, edits/metadata, invalid reference rejection, and unpublish). The hosted editor and authentication still require your GitHub authorization; simulated content edits are not a live account test. Check the editor fields, upload and domain reference behavior after connecting. The app's own authentication and access policies must be confirmed during setup; no CMS client code is delivered to public visitors.

## Images and privacy

CMS stores original images under `media/uploads/` (5 MB maximum, JPEG, PNG, WebP, AVIF). The content stores `/uploads/...` identifiers. During build, Sharp generates responsive, content-hashed WebP images in `public/optimized/` and strips source metadata; only images referenced by published content are processed. Original files do not enter public build output. Alt text is required. Do not upload private user records or screenshots containing credentials; redact them first. Drafts are excluded from generated routes; the repository still retains their content.

## Content integrity

Initial case studies were composed from the repository audit in the planning conversation. Simplified system maps are original illustrations, not product screenshots. Replace them with authentic screenshots through the CMS when available. Metrics have evidence notes; some links and individual roles remain unverified and must be checked before publication. Never describe an advertised or untested deployment as independently verified.

## Validation and remaining checks

- `npm run check`: validate routes, domain references, required case-study fields, safe URLs, SEO and referenced image paths.
- `npm run preview:static`: render local HTML independently of Astro.
- `TEST-REPORT.json`: recorded Chromium/HTML checks for the static preview; not an Astro or Lighthouse certification.
- `npm run test:media`: 13 integration checks of actual Sharp processing in a temporary workspace; see `MEDIA-TEST-REPORT.json`. Passed with Sharp 0.34.1.
- `npm run test:content`: five simulated CMS content-lifecycle integration checks; see `CMS-CONTENT-TEST-REPORT.json`. All passed.
- `npm test`: runs content validation and both integration suites.
- `.github/workflows/verify.yml`: automatically runs tests and the Astro production build after pushing.
- The environment could not access the npm registry or navigate to a local HTTP server. Sharp was available locally and tested independently, but a fresh npm install, the full Astro production build, hosted CMS authentication, HTTP navigation and persistence across page loads remain unverified. No Lighthouse scores or production CWV are claimed.

## Design references

Brittany Chiang (brittanychiang.com), Linear (linear.app), Josh Comeau (joshwcomeau.com), and Safi's editorial portfolio redesign (abdulkadersafi.com/blog/i-redesigned-my-portfolio-from-tech-dashboard-to-editorial). Original design and diagrams; no external UI libraries or third-party fonts loaded at runtime.
