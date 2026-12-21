# eng.marjan Portfolio MCP v1

The portfolio MCP supports **remote Streamable HTTP** (HTTPS) as well as local stdio, using the official TypeScript SDK v2. The remote deployment is isolated from the Astro/GitHub Pages website. It accepts 2025-era MCP initialization/SSE and the 2026-07-28 per-request protocol.

## Deploy the remote MCP on Vercel

1. Merge the reviewed feature PR into main. In Vercel, import the existing GitHub repository as a **new project** (do not replace the portfolio deployment).
2. In project configuration, choose root directory `mcp`, Framework Preset **Other**, Node.js **22.x**. The included `mcp/vercel.json` installs the pinned dependencies and routes `/mcp` to the serverless function. Use production branch `main`.
3. Set these **server-side environment variables** in the Vercel project before deploying:

| Variable | Value |
|---|---|
| `GITHUB_TOKEN` | A new fine-grained GitHub token restricted to this repository: Contents read/write and Pull requests read/write. |
| `MCP_ACCESS_TOKEN` | A new randomly generated 32-byte (43-character base64url) secret, different from GitHub/LinkedIn tokens. |
| `MCP_ALLOWED_ORIGINS` | Optional exact comma-separated HTTPS browser origins; omit for native/server-to-server clients. |

Generate your own token locally in a secure terminal (do not send the output in chat):
```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Deploy, then use **`https://YOUR-VERCEL-PROJECT.vercel.app/mcp`** (replace the host with the actual deployment). GitHub Pages cannot execute the MCP server. Vercel deployment protection must permit the client to reach the endpoint; the MCP's own bearer authentication remains mandatory. Do not disable MCP authentication.

Example generic client connection (configuration varies by client):
```json
{
  "mcpServers": {
    "eng-marjan": {
      "type": "streamable-http",
      "url": "https://YOUR-VERCEL-PROJECT.vercel.app/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_PRIVATE_MCP_ACCESS_TOKEN"
      }
    }
  }
}
```

Store the access token in the AI client's private credentials/settings. Never add it to client configuration under version control. Clients requiring OAuth discovery can use the provider-driven flow explained below. The static bearer token remains an alternative for trusted clients. This is a single-owner MCP service; do not share its tokens or expose it to untrusted clients.

The endpoint is stateless: each authenticated request uses the same tool factory and GitHub persists the draft state. JSON and SSE responses are handled by the SDK; GET/DELETE legacy session operations return 405 by design. For image uploads over HTTP, keep the base64-encoded JSON request below 4,000,000 bytes (roughly 2.8 MB of raw image data). For larger images resize/compress them before sending; the local stdio transport still allows up to 5 MiB raw images.

A deployed MCP endpoint without the correct token returns HTTP 401; absent configuration returns 503. A successful authenticated initialize/tools list confirms transport but does not publish content. The LinkedIn access token stays exclusively in GitHub Actions secrets.

## Universal OAuth 2.1 setup (WorkOS AuthKit or compatible issuer)

The endpoint supports **standard MCP OAuth resource-server authentication** alongside its original private bearer-token option. The MCP server does **not** implement its own login/authorization server. WorkOS AuthKit is one supported provider: it handles user login, consent, OAuth 2.1 Authorization Code + PKCE, Client ID Metadata Documents (CIMD), optional DCR and access token issuance. Other issuers are possible if they issue RS256 JWTs with compatible claims and serve JWKS at `/oauth2/jwks`.

**Configure the authorization server** in the provider's dashboard:

1. Create an AuthKit/WorkOS environment and a user account for the portfolio owner. Keep the **owner user ID** (`sub`) private; use it as `MCP_OAUTH_OWNER_SUB` below. This server allows exactly this user, not every account on the provider.
2. Under WorkOS **Connect → Configuration**, enable **Client ID Metadata Documents (CIMD)**. Also enable **Dynamic Client Registration (DCR)** only if older MCP clients need it. Registration belongs to WorkOS; the MCP server does not accept client registration requests itself.
3. Under Connect's **Resource Indicators**, add the exact deployed URL `https://eng-marjan-mcp.vercel.app/mcp` and set it as the default indicator for clients that omit the OAuth `resource` parameter.
4. Under **Authorization → Permissions**, create a permission named `portfolio:manage`. In **Connect → Configuration → MCP**, enable it as a *default scope* for dynamically registered clients. The MCP server independently verifies both this scope and the exact authorized owner `sub`. Do not configure this provider environment for unrelated third-party resources because default scopes apply across the environment.
5. Copy the issuer **exactly** as the `issuer` field at `https://YOUR-AUTHKIT-DOMAIN/.well-known/oauth-authorization-server` (normally `https://YOUR-AUTHKIT-DOMAIN`). Ensure the JWKS endpoint `https://YOUR-AUTHKIT-DOMAIN/oauth2/jwks` works.

Add these Vercel **Production** environment variables to the existing `mcp` project, keeping all values outside GitHub and chat history:

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Existing fine-grained GitHub token, repository-scoped Contents/Pull requests read/write. |
| `MCP_ACCESS_TOKEN` | Existing private 43+ character random static bearer secret for header-capable clients; can be removed if you intend to use OAuth exclusively. |
| `MCP_OAUTH_ISSUER` | Exact HTTPS authorization server issuer, e.g. `https://YOUR-AUTHKIT-DOMAIN`. |
| `MCP_OAUTH_OWNER_SUB` | The single authorized user ID (`sub`) from the identity provider. |
| `MCP_PUBLIC_URL` | Optional. Defaults to `mcp.publicUrl` in `proofolio.config.json` (synced into `config.generated.ts`). Set it only to override. |
| `MCP_OAUTH_SCOPE` | Optional; defaults to `portfolio:manage`. Must match the configured provider permission. |
| `MCP_ALLOWED_ORIGINS` | Optional comma-separated **exact HTTPS origins** for browser-based clients that send an `Origin` header; native clients typically omit it. |

Save and **redeploy** the Vercel project to apply the variables. OAuth setup is not complete until the provider and Vercel configuration are both present. The MCP URL stays unchanged.

### How discovery works

- MCP URL: `https://eng-marjan-mcp.vercel.app/mcp`
- Protected resource metadata: `https://eng-marjan-mcp.vercel.app/.well-known/oauth-protected-resource/mcp` (also available without `/mcp`).
- A 401 response includes `WWW-Authenticate: Bearer resource_metadata="..."` to direct clients to discovery.
- Resource metadata lists your configured OAuth authorization server. The authorization server (e.g. AuthKit) serves `/.well-known/oauth-authorization-server`, `/oauth2/authorize`, `/oauth2/token`, and (if enabled) CIMD or DCR client registration. The MCP origin also proxies legacy authorization-server metadata for older clients.
- The MCP server checks JWT `iss`, `aud` (exact resource indicator), signature (RS256/JWKS), expiry, issued-at, exact owner `sub`, and required `scope`. It never trusts raw ID tokens, bearer tokens from other resources, or unsigned JWTs.

Clients may offer either OAuth sign-in, a private `Authorization: Bearer ...` setting, or both. Configure each client using its supported interface. This design is **client-neutral**, but exact compatibility depends on that client's OAuth/CIMD/DCR and MCP transport support. If a client refuses to register, inspect the AuthKit registration configuration rather than disabling authentication.

**Security:** the bearer secret gives full owner access to the MCP tools. Never share it with public clients. OAuth clients authorize through your provider with a user sign-in. The GitHub token remains exclusively on Vercel. The MCP tools can stage public GitHub branches and open PRs, but cannot merge them or directly publish to LinkedIn. Public repository staging branches/PRs are readable by others.

### MCP prompts and resources

Clients with MCP prompt/resource support can discover these on the same endpoint: `draft-engineering-article`, `design-linkedin-graphic`, `portfolio://guides/engineering-writing`, `portfolio://guides/visual-graphics`. Clients that only support tools can continue using the nine tools unchanged.

## Local stdio (optional)

### Requirements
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
Inject `GITHUB_TOKEN` through the MCP client's secure environment configuration, not through a committed JSON file. `PORTFOLIO_REPO` is optional and defaults to `repository` in `proofolio.config.json`.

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

`create_branded_graphic` stages a simple escaped branded SVG template without invoking native image rendering on Vercel. The portfolio build converts it to optimized WebP, and the LinkedIn workflow converts it to JPEG. External uploads remain raster-only. `upload_image` accepts base64 of an externally generated PNG/JPEG/WebP/AVIF, checks size and format and converts to WebP, stripping metadata. LinkedIn converts a staged cover to a JPEG before uploading it, then publishes one cover image when present, otherwise a text-only post. Posts need alt text.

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
# Independently test and type-check the hosted package:
cd mcp && npm ci && npm test && npx tsc --noEmit
```

The MCP core and HTTP tests use mock/local data; they do not invoke LinkedIn or publish a PR. Run a draft-only workflow first to test the local GitHub token. Portability of the MCP client config and actual LinkedIn image permissions must be verified in the user's chosen host.

## Limits

- Remote OAuth login requires a separately configured trusted OAuth provider and deployment environment variables; no provider credentials are bundled with the repository.
- No direct Pages CMS browser automation: the agent edits the same JSON/media GitHub files that Pages CMS manages.
- Only one cover image per post is currently published to LinkedIn; not carousel/document posts.
- Content and images in this public GitHub repo are public, even on non-main branches.
