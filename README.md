# eng.marjan — engineering portfolio

[![Verify](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/check-blog.yml/badge.svg)](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/check-blog.yml)
[![Deploy](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)

**Live site: https://marjan-ahmed.github.io/eng-marjan/**

One static Astro page at https://marjan-ahmed.github.io/eng-marjan/. A person-first introduction, documented Stockroom MCP results, selected work, more work, engineering principles and contact. Every project includes comparable status, description, stack, source links, a visible scope-and-limits note and evidence links. Stockroom's deeper write-up is a blog case study. Newsreader, Inter and JetBrains Mono type on a warm paper/slate palette with a clay accent, light and dark themes; no decorative animation or framework runtime is required. See DESIGN.md.

## Contents

[Local development](#local-development) · [Project layout](#project-layout) · [Editing content](#edit-from-mobile-or-desktop) · [Deployment](#deployment) · [Blog and LinkedIn](#writing-and-linkedin-blog) · [Portfolio MCP](#ai-assisted-publishing-through-portfolio-mcp) · [Contributing](#contributing) · [License](#license)

## Local development
Node 22+. `npm install`; `npm run dev`. `npm test` runs validation, Sharp media checks and content lifecycle tests. `npm run build` produces `dist`. `npm run preview` serves it. `npm run preview:static` produces a noninteractive static reference.

## Project layout

```
src/content/        projects, domains and blog posts as JSON (edited through Pages CMS)
src/data/           content loading, rendering, site identity, brand icons
src/pages/          Astro routes: home, blog, RSS, sitemap, 404
public/site.css     the whole design system
scripts/            validation, Sharp media pipeline, LinkedIn publishing, tests
mcp/                review-only Portfolio MCP server (its own package, deployed to Vercel)
skills/             writing and graphics skills for AI agents
.github/workflows/  verify, deploy, LinkedIn publish and sync
```

## Edit from mobile or desktop
Open https://app.pagescms.org/, select `eng-marjan / main`. Edit Projects (description, proof, status, technology names, source and live URLs, scope and limits, evidence links, metrics, cover screenshot and an optional case-study article slug), Domains, or Identity & contact. Mark projects **Show in selected work** to place them in the first list; order determines placement within each list. Drafts stay hidden. Stockroom's metric strip uses its editable project metrics rather than a separate hard-coded count. Only publish verified public demo URLs and document the scope of numerical claims. Add an Email link in Identity & contact only after confirming the inbox receives mail.

Original uploads live under `media/uploads`; Sharp generates responsive WebP and strips metadata. This repo is public: never upload confidential media or private drafts.

## Deployment
GitHub Actions builds and deploys on each main commit, including CMS saves. Validation, media tests, static build assertions and browser viewport tests must pass before deployment. The portfolio does not display age or a birth date. Browser checks cover 320, 390, 768 and 1440px in light and dark mode, navigation, visible evidence rows and overflow.

## Design and assets
Original portrait and clay accent. Brand glyphs vendored from Simple Icons v15.0.0 (CC0; trademarks remain with their owners). See https://github.com/simple-icons/simple-icons/tree/15.0.0. Historical design iterations are retained in Git history rather than deployed as unused stylesheets.

## Writing and LinkedIn blog
A new `/blog/` archive and individual article routes use `src/content/posts/*.json`. Edit articles from your phone via [Pages CMS](https://app.pagescms.org/) → `eng-marjan` → **Blog articles**. Each record needs a unique lowercase slug, a valid ISO 8601 `publishedAt`, a title, summary and plain-text body; draft articles stay hidden. Use blank lines for paragraphs. Publishing through CMS commits to main and triggers the normal Pages deployment. RSS: `/rss.xml`.

### Publish to LinkedIn
Configure a fresh Actions secret LINKEDIN_ACCESS_TOKEN with openid, profile and w_member_social. LINKEDIN_PERSON_URN is optional and checks the token identity. In Pages CMS, enable Publish to LinkedIn and turn off Draft. After a successful Pages deployment the workflow publishes the article text, link and optional image publicly. Keep slugs stable. Each slug is sent once; pending-review state requires checking LinkedIn manually before deleting the state file and retrying. Tokens expire; replace securely. Cover images are converted to a LinkedIn-compatible JPEG. The previous read importer is manual only and requires separate restricted read permission.


## AI-assisted publishing through Portfolio MCP

The repository includes an authenticated remote Streamable HTTP portfolio MCP server (standard OAuth discovery + private bearer-token fallback, Vercel-ready, with local stdio also supported) and two reusable skills for writing and visual graphics. Agents can draft articles, stage branded images, preview results and open a human-approval pull request. **No AI-generated article is posted to the public portfolio or LinkedIn without a PR merge.** See [MCP setup](mcp/README.md). Existing Pages CMS editing still works; an optional cover image, alt text, and LinkedIn-specific caption are now supported. Public GitHub staging branches/PRs are visible to others.

## Contributing

Bug fixes, accessibility and performance work, and content corrections are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

The code is [MIT](LICENSE). The personal content (portrait, project write-ups, blog posts, identity details and screenshots of other people's products) is not covered by that license. See [CONTENT-NOTICE.md](CONTENT-NOTICE.md) before you fork or reuse anything.
