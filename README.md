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

## Deploy on Vercel

1. Create a private GitHub repository and push the source (do not commit `node_modules`, `.env` or `preview`).
2. Import it into Vercel. The included `vercel.json` specifies the Astro build and `dist` output. Use an eligible hosting plan.
3. Run a preview deployment and verify the full build before promoting it.
4. Add a valid DNS domain you control, configure DNS as instructed by Vercel, and set the production `SITE_URL` environment variable to its HTTPS origin. Leave this variable unset in previews. `eng.marjan` is a brand name, not currently a publicly delegated DNS domain; use a valid domain for public hosting. Without `SITE_URL`, pages deliberately use noindex and the sitemap is empty.

The project is prepared for a private repository named `marjan-ahmed/eng-marjan`. Remote repository creation, push, and deployment are still pending. The included GitHub Actions workflow will run tests and the Astro build on push and pull request.

## Set up your CMS

1. Open https://app.pagescms.org/ and sign in with your GitHub account. Enable two-factor authentication on GitHub.
2. Install/authorize Pages CMS only for the private portfolio repository. Do not invite other editors unless you intend to grant access.
3. Select your repository and a preview branch. The root `.pages.yml` declares visual editors for Projects, Engineering domains and Site settings (home, about, contact, navigation, links, accent, SEO).
4. Use **Projects** to create a project, assign its domain, enter its architecture and source evidence, add screenshots, set order, and choose whether it is featured or a draft. Lower order values come first. The first featured published project is the homepage lead.
5. Create new domains using **Engineering domains**. Domain references use the stable slug. Keep slugs stable to avoid breaking links; a renamed slug requires redirects and corresponding reference changes.
6. Use **Site settings** for general branding, homepage copy, about, contact, socials, and metadata. The CMS offers reorderable structured lists and optional case-study blocks.
7. Save to the preview branch. Review the Vercel preview, then merge/publish to the production branch. Successful commits trigger static rebuilds. Failed validation prevents release.

CMS configuration was checked against Pages CMS documentation, and five local content lifecycle tests passed (draft/publish, domain association, ordering, edits/metadata, invalid reference rejection, and unpublish). The hosted editor and authentication still require your GitHub authorization; simulated content edits are not a live account test. Check the editor fields, upload and domain reference behavior after connecting. The app's own authentication and access policies must be confirmed during setup; no CMS client code is delivered to public visitors.

## Images and privacy

CMS stores original images privately under `media/uploads/` (5 MB maximum, JPEG, PNG, WebP, AVIF). The content stores `/uploads/...` identifiers. During build, Sharp generates responsive, content-hashed WebP images in `public/optimized/` and strips source metadata; only images referenced by published content are processed. Original files do not enter public build output. Alt text is required. Do not upload private user records or screenshots containing credentials; redact them first. Drafts are excluded from generated routes; the private repository still retains their content.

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
