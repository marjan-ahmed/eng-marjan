<div align="center">

<img src="docs/social-preview.png" alt="eng.marjan home page: 'I build AI agents that do real work.'" width="720">

# eng.marjan

**The engineering portfolio of Muhammad Marjan Ahmed: an agentic AI and full-stack engineer.**<br>
A static Astro site with CMS-editable content, every claim linked to evidence, and a review-only MCP server for AI-assisted publishing.

[Live site](https://marjan-ahmed.github.io/eng-marjan/) · [Blog](https://marjan-ahmed.github.io/eng-marjan/blog/) · [Design notes](DESIGN.md) · [Contributing](CONTRIBUTING.md)

[![Verify](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/check-blog.yml/badge.svg)](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/check-blog.yml)
[![Deploy](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/marjan-ahmed/eng-marjan/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Astro](https://img.shields.io/badge/built%20with-Astro-BC52EE.svg)](https://astro.build)

</div>

## The problem and the solution

**The problem.** A personal site for non-technical visitors doesn't help the engineers and product leads who want proof of how you build. Keeping a site, a blog and LinkedIn in step by hand is tedious enough that it stops happening. And letting an AI agent write straight to a public site risks publishing claims nobody checked.

**The solution.** An engineering archive where every claim sits next to its evidence, built on three pieces:

1. **Git is the source of truth.** Content is JSON in the repo, edited through a CMS or a pull request, validated and deployed by Actions on every commit.
2. **Write once, syndicate once.** A post goes on the site first. After the deploy, a workflow sends it to LinkedIn, one time per post.
3. **Agents propose, people decide.** This is a [human-in-the-loop](docs/human-in-the-loop.md) design. A Portfolio MCP server lets an AI draft articles and graphics, but only ever opens a pull request. Nothing goes live until a person merges it.

Built in about 5½ days, over two sittings, and by the author's account entirely from a phone with ChatGPT and Claude. See [how it was built](docs/how-it-was-built.md).

## What this is

A person-first portfolio page, a blog with RSS, and the tooling behind both.

- **Evidence over claims.** Each project shows its status, stack, a one-line proof, a visible scope-and-limits note and links to the source. The headline Stockroom MCP numbers come with a written case study.
- **Plain by design.** Newsreader, Inter and JetBrains Mono on a warm paper/slate palette, light and dark. The only JavaScript is the theme toggle (668 bytes).
- **Edit from a phone.** Content is JSON, edited in [Pages CMS](https://app.pagescms.org/). Every save is validated, built and deployed by GitHub Actions.
- **Reviewed AI publishing.** A separate [Portfolio MCP server](mcp/README.md) lets agents draft articles and graphics, but nothing publishes without a merged pull request.

## Quick start

Node 22 or newer.

```bash
git clone https://github.com/marjan-ahmed/eng-marjan.git
cd eng-marjan
npm install
npm run dev          # http://localhost:4321
```

| Command | What it does |
|---|---|
| `npm test` | Content validation, media pipeline, content lifecycle, LinkedIn and MCP tests |
| `npm run build` | Validates content, optimises images, builds to `dist/` |
| `npm run preview` | Serves the built site |

Set `SITE_URL=https://marjan-ahmed.github.io/eng-marjan` for production-style builds and page tests. The full check list is in [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentation

| Guide | Covers |
|---|---|
| [docs/human-in-the-loop.md](docs/human-in-the-loop.md) | How the project follows a human-in-the-loop pattern, control by control |
| [docs/architecture.md](docs/architecture.md) | The five layers, MCP tools, write limits, the human gate and known limitations |
| [docs/how-it-was-built.md](docs/how-it-was-built.md) | The build story, time taken, technical details, and how it compares with existing tools |
| [docs/content-editing.md](docs/content-editing.md) | Editing projects, domains and identity; media; deployment |
| [docs/blog-and-linkedin.md](docs/blog-and-linkedin.md) | Writing posts, RSS, LinkedIn publishing |
| [docs/portfolio-mcp.md](docs/portfolio-mcp.md) | AI-assisted publishing and its review rules |
| [mcp/README.md](mcp/README.md) | Deploying and using the MCP server |
| [DESIGN.md](DESIGN.md) | Design system and its references |

## Project layout

```
src/content/        projects, domains and blog posts as JSON
src/data/           content loading, rendering, site identity, brand icons
src/pages/          Astro routes: home, blog, RSS, sitemap, 404
public/site.css     the whole design system
scripts/            validation, Sharp media pipeline, LinkedIn publishing, tests
mcp/                review-only Portfolio MCP server (own package, deployed to Vercel)
skills/             writing and graphics skills for AI agents
docs/               guides and the social preview image
.github/            workflows, issue and PR templates, Dependabot
```

## Known limitations

- Draft branches created by the MCP server (`ai-content/*`) are publicly readable, because the repo is public.
- Pull requests opened by the MCP server turn LinkedIn publishing on by default. Check the flag before merging.
- LinkedIn tokens expire, and LinkedIn-to-site sync is manual-only.

Details are in [docs/architecture.md](docs/architecture.md#known-limitations).

## Contributing

Bug fixes, accessibility and performance work, and content corrections are welcome.

- Read the [contributing guide](CONTRIBUTING.md).
- Follow the [code of conduct](CODE_OF_CONDUCT.md).
- Look for issues labelled [good first issue](https://github.com/marjan-ahmed/eng-marjan/labels/good%20first%20issue).
- Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

## Credits

Brand glyphs are vendored from [Simple Icons](https://github.com/simple-icons/simple-icons/tree/15.0.0) v15.0.0 (CC0); trademarks remain with their owners. Fonts are from [Fontsource](https://fontsource.org/) under the SIL Open Font License.

## License

The code is [MIT](LICENSE). The personal content (portrait, project write-ups, blog posts, identity details and screenshots of other people's products) is not covered by that license. See [CONTENT-NOTICE.md](CONTENT-NOTICE.md) before you fork or reuse anything.
