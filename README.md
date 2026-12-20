# eng.marjan — engineering portfolio

One static Astro page at https://marjan-ahmed.github.io/eng-marjan/. A person-first introduction, documented Stockroom MCP results, selected work, more work, engineering principles and contact. Every project includes comparable status, description, stack, source links and expandable technical evidence. The authored portrait, burnt-orange accent, Space Grotesk and light/dark themes remain; no decorative animation or framework runtime is required.

## Local development
Node 22+. `npm install`; `npm run dev`. `npm test` runs validation, Sharp media checks and content lifecycle tests. `npm run build` produces `dist`. `npm run preview` serves it. `npm run preview:static` produces a noninteractive static reference.

## Edit from mobile or desktop
Open https://app.pagescms.org/, select `eng-marjan / main`. Edit Projects (description, proof, status, technology names, source and live URLs, architecture, decisions, scope, metrics, role and screenshots), Domains, or Identity & contact. Mark projects **Show in selected work** to place them in the first list; order determines placement within each list. Drafts stay hidden. Stockroom's metric strip uses its editable project metrics rather than a separate hard-coded count. Only publish verified public demo URLs and document the scope of numerical claims. Add an Email link in Identity & contact only after confirming the inbox receives mail.

Original uploads live under `media/uploads`; Sharp generates responsive WebP and strips metadata. This repo is public: never upload confidential media or private drafts.

## Deployment
GitHub Actions builds and deploys on each main commit, including CMS saves. Validation, media tests, static build assertions and browser viewport tests must pass before deployment. The portfolio does not display age or a birth date. Browser checks cover 320, 390, 768 and 1440px in light and dark mode, navigation, expandable evidence, and overflow.

## Design and assets
Original Bauhaus-inspired accent and portrait. Brand glyphs vendored from Simple Icons v15.0.0 (CC0; trademarks remain with their owners). See https://github.com/simple-icons/simple-icons/tree/15.0.0. Historical design iterations are retained in Git history rather than deployed as unused stylesheets.

## Writing and LinkedIn blog
A new `/blog/` archive and individual article routes use `src/content/posts/*.json`. Edit articles from your phone via [Pages CMS](https://app.pagescms.org/) → `eng-marjan` → **Blog articles**. Each record needs a unique lowercase slug, a valid ISO 8601 `publishedAt`, a title, summary and plain-text body; draft articles stay hidden. Use blank lines for paragraphs. Publishing through CMS commits to main and triggers the normal Pages deployment. RSS: `/rss.xml`.

### Optional automatic LinkedIn import
The scheduled `Sync authorized LinkedIn posts` workflow checks every six hours and can also be run manually. **It does nothing until configured.** To activate, your LinkedIn developer app must have approved `r_member_social` read permission for your personal posts; regular `w_member_social` does not grant this. Set repository Actions secrets:
- `LINKEDIN_ACCESS_TOKEN` — an OAuth token with approved `r_member_social`.
- `LINKEDIN_PERSON_URN` — exact `urn:li:person:MEMBER_ID` of that token's account (not your public profile URL).
- Optional repository Actions variable `LINKEDIN_API_VERSION` (defaults to `202606`).

The importer reads the latest 100 posts with LinkedIn's Posts API and imports only public, published, author-owned text. Existing posts are never overwritten, so edits in CMS are preserved. Identifiers are hashed into stable filenames to prevent duplicates. Media is not copied, and historical posts outside the first 100 may need manual import. Token expiration or missing API approval stops synchronization; workflow errors are visible under Actions. Never commit a token or paste it into site content. GitHub Secrets cannot be set through Pages CMS. Source: [LinkedIn Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api). 
