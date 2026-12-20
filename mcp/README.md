# eng.marjan Portfolio MCP v1

This is a local **stdio MCP server**, built using the official TypeScript MCP SDK v2. It is not yet a hosted HTTP endpoint. Connect an MCP-capable desktop app, coding agent, or local AI client to the process.

## Requirements
- Node.js 22+ and npm.
- A local checkout of https://github.com/marjan-ahmed/eng-marjan.
- `npm install`.
- Set a **fine-grained GitHub personal access token** in the local environment as `GITHUB_TOKEN`. Limit it to the `marjan-ahmed/eng-marjan` repository with **Contents (read and write)** and **Pull requests (read and write)** permissions. Do not commit the token or paste it into prompts, YAML, screenshots or .env files checked into Git.
- The `LINKEDIN_ACCESS_TOKEN` used for posting remains in GitHub Actions secrets. It is **not needed by this MCP process**.

Start:
```bash
npm run mcp
```

Example MCP client config (actual syntax depends on client; launch from checkout root):
```json
{
  "mcpServers": {
    "eng-marjan": {
      "command": "npm",
      "args": ["run", "mcp"],
      "cwd": "/absolute/path/to/eng-marjan"
    }
  }
}
```
Inject `GITHUB_TOKEN` through the MCP client's secure environment configuration, not through a committed JSON file. Optionally `PORTFOLIO_REPO` defaults to `marjan-ahmed/eng-marjan`.

## Workflow

1. `get_portfolio_context`: fetch verified profile and project information.
2. `list_articles`: avoid duplicate topics/slugs.
3. `create_article`: write a **draft** to `ai-content/<slug>` branch (not to main).
4. `update_article`: refine copy and LinkedIn-specific caption.
5. `create_branded_graphic` or `upload_image`: attach a branded WebP cover to the staged branch.
6. `preview_article`: inspect copy and asset.
7. `submit_for_review`: create a GitHub PR containing the article with final draft=false and an explicit LinkedIn opt-in checkbox.
8. **You review and merge the PR in GitHub.** Only then does Pages CMS see the article on main, the portfolio deploy runs, and the existing opted-in GitHub Actions workflow may post to LinkedIn.
9. `get_publish_status`: inspect the main article and LinkedIn receipt. A `pending-review` receipt needs a manual check on LinkedIn; the system will not automatically retry an ambiguous request.

The MCP server has no tool that bypasses the PR merge gate. Do not merge AI-generated PRs without a human checking their content. Staging branch and PR content **are still publicly accessible on GitHub** because the repository is public. Never stage confidential drafts, API keys, passwords, sensitive information, unreleased customer information, or private images.

## Supported images

`create_branded_graphic` renders a simple branded original template into WebP without an image-generation API. `upload_image` accepts base64 of an externally generated PNG/JPEG/WebP/AVIF, checks size and format and converts to WebP, stripping metadata. LinkedIn publishes one cover image when present, otherwise a text-only post. Posts need alt text.

The image workflow uses LinkedIn's [Images API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/images-api) to initialize image upload, send bytes to the validated signed LinkedIn upload URL and reference the resulting image URN in the [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api). LinkedIn may change access requirements, formats, versions, or endpoints. Image publishing requires a real, authorized token and is not considered verified until a real approved image post succeeds.

## Skills

Reusable instructions:
- `skills/portfolio-linkedin-writing/SKILL.md`
- `skills/portfolio-visual-graphics/SKILL.md`

MCP clients that support skills can load these folders. Other clients may paste the skill text into their own instructions. Skills guide output; they do not provide image generation by themselves.

## Tests
```bash
npm test
npm run build
```

The MCP core tests use mock/local data; they do not invoke LinkedIn or publish a PR. Run a draft-only workflow first to test the local GitHub token. Portability of the MCP client config and actual LinkedIn image permissions must be verified in the user's chosen host.

## Limits

- Stdio only; for access from a fully remote AI service, build an authenticated HTTP deployment separately (OAuth/session authorization and strict client permissions are necessary).
- No direct Pages CMS browser automation: the agent edits the same JSON/media GitHub files that Pages CMS manages.
- Only one cover image per post is currently published to LinkedIn; not carousel/document posts.
- Content and images in this public GitHub repo are public, even on non-main branches.
