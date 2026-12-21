# Contributing

Thanks for looking. This is a personal portfolio, so the bar for new features is high. Bug fixes, accessibility and performance improvements, typo and fact corrections, and fixes to the build or MCP server are all welcome.

## Before you start

- **Small fix:** open a pull request directly.
- **Anything bigger:** open an issue first so we can agree on scope. Design changes to the live site are the owner's call.
- **Content corrections** (a wrong number, a broken link, an out-of-date claim) use the "Content correction" issue template. Please include a source.
- **Security problems:** see [SECURITY.md](SECURITY.md). Don't file those as public issues.

## Set up

Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
```

Set `SITE_URL` to the `siteUrl` in `proofolio.config.json` when you run the build or the page tests, or asset paths won't match. If you change the config, run `npm run config:sync`; `npm test` fails until you do.

## Check your change

```bash
npm test                              # validation, media, content, LinkedIn, MCP
node scripts/doctor.mjs --offline     # setup checks a new user would see
npm run test:init                     # initialise a temp copy as a stranger and build it
cd mcp && npm ci && npm test && npx tsc --noEmit
npm run build
node scripts/test-pages-build.mjs
node scripts/test-viewport.mjs        # needs Chrome; set CHROME_BIN if it isn't found
```

CI runs the same steps on every pull request. The viewport test checks 320, 390, 768 and 1440 px in light and dark mode, so a layout change needs to hold at all four.

## Ground rules

- **Keep it plain.** The page works without JavaScript apart from the theme toggle (under 1 KB). Don't add a framework runtime, animation libraries or trackers.
- **No invented numbers.** Every metric on the site links to evidence. If you change a claim, change the evidence with it.
- **Content lives in JSON** under `src/content/`, validated by `scripts/validate.mjs`. Don't hard-code project text in `render.mjs`.
- **Images:** put originals in `media/uploads/`. Never commit confidential or personal media. This repo is public.
- **Don't add dependencies** without saying why in the pull request.
- **Never commit secrets.** `.env*` is ignored. The LinkedIn token lives in Actions secrets.

## Pull requests

1. Branch from `main`.
2. Keep the change focused. One concern per pull request.
3. Fill in the template. Say what you ran and what you didn't.
4. Commits can be plain imperative sentences ("Fix focus ring on the theme toggle"). No special format needed.

By contributing code you agree it is released under the MIT license in [LICENSE](LICENSE). Contributions don't change the ownership of the personal content described in [CONTENT-NOTICE.md](CONTENT-NOTICE.md).
