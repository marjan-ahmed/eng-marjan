# Human in the loop

This project follows a human-in-the-loop (HITL) pattern: an AI agent does the drafting and preparation, and a person makes every decision that can't be undone. Here is how that works in the code, where it's strong and where it isn't.

## The idea in one line

The agent can propose. Only the owner can publish.

## The control points

Listed in the order a post passes through them.

| # | Control | What it does | Where |
|---|---|---|---|
| 1 | **Owner-only access** | The agent connects through OAuth, and the server accepts exactly one user ID. Whoever connects an agent is the person who has granted it access. | `mcp/oauth.ts` (`MCP_OAUTH_OWNER_SUB`) |
| 2 | **Narrow write scope** | The agent can write only to `ai-content/*` branches and to article, graphic and CMS-content paths. Writes anywhere else throw. It can't touch `main`, workflows or code. | `putBranchFile` in `mcp/github.ts` |
| 3 | **Grounding** | `get_portfolio_context` and `list_articles` give the agent the real project facts and existing slugs to draft from, so it doesn't invent them. | `mcp/tools.ts` |
| 4 | **Safe defaults for drafts** | New and updated articles are saved with `draft: true` and `publishToLinkedIn: false`. | `create_article`, `update_article` |
| 5 | **Preview** | `preview_article` returns the full staged article and graphic path before anyone proposes publishing. | `mcp/tools.ts` |
| 6 | **Completeness checks** | `submit_for_review` refuses an article with no title, summary or body, or a cover image with no alt text. | `submit_for_review` |
| 7 | **The approval gate** | `submit_for_review` opens a pull request and returns `AWAITING_HUMAN_APPROVAL`. There is **no merge call anywhere in the server**, so the agent has no way to publish. | `mcp/github.ts`, `mcp/tools.ts` |
| 8 | **Confirmation for destructive changes** | `delete_project` only proposes a removal through a pull request, and the slug must be typed back as `confirmSlug`. It never merges and never deletes images. | `delete_project` |
| 9 | **Publish only after a person merges** | The merge commit triggers the deploy. The LinkedIn workflow runs after a successful deploy, and only for posts with `publishToLinkedIn: true`. | `.github/workflows/` |
| 10 | **Verify, don't assume** | `get_publish_status` reads the real article and the saved LinkedIn receipt from `main`. It doesn't treat a triggered workflow as success. | `get_publish_status` |

The pull request body also tells the reviewer what to check: the article, the graphic, the LinkedIn caption and the opt-in, before merging.

## Which HITL patterns this uses

- **Approval gate before an irreversible action.** A public post is hard to take back, so publishing needs a person. Control 7.
- **Draft, review, publish.** The agent's output is always a proposal in a reviewable form (a diff). Controls 4 to 7.
- **Least privilege.** The agent has the smallest write access that lets it do the job. Controls 1 and 2.
- **Human-confirmed destructive actions.** Control 8.

## Where it isn't airtight

Being honest about these matters more than the diagram.

- **LinkedIn is opt-out at review time.** Drafts start with LinkedIn off, but `submit_for_review` defaults `publishToLinkedIn` to **true**. Check the flag in the pull request before you merge. (Making the default false would make this opt-in. It hasn't been changed.)
- **One approval covers two things.** A single merge publishes to the site and, if flagged, to LinkedIn. There's no separate confirmation for the LinkedIn post.
- **The gate is only as strong as the merge button.** The server can't merge, which is verified in the code. Whether GitHub branch protection or required reviews are turned on for `main` is a repo setting that isn't checked here. A rubber-stamp merge defeats the gate.
- **Drafts are visible before approval.** The repo is public, so an unmerged `ai-content/*` branch and its pull request can be read by anyone.
- **The human has to look.** The pattern works only if the reviewer reads the diff. The tools make that easy, but they can't make it happen.

## What a run looks like

1. The owner asks an agent, in a normal chat, for an article.
2. The agent reads the context, drafts the article and a graphic, and previews them on an `ai-content/<slug>` branch.
3. The agent calls `submit_for_review`. A pull request appears. Nothing is public.
4. The owner reads the diff, fixes anything, checks the LinkedIn flag and merges.
5. The site deploys, LinkedIn gets the post once, and a receipt is saved. `get_publish_status` shows both.

The "evidence over claims" article went through exactly this path. See the merged pull requests and the "Record LinkedIn publishing state" commits in the history.

For the layers around this, see [architecture.md](architecture.md).
