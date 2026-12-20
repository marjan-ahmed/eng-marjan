# How this project came to be

This is the story of how a portfolio turned into a small publishing system, in the order it happened. It's also an honest look at what already exists elsewhere, so you can judge what's new here and what isn't.

## Why it exists

My main site, [marjanahmed.tech](https://marjanahmed.tech), is for non-technical founders and anyone who wants to know who I am. It doesn't work for engineers and senior product leads, who want to see how I build and what I can prove. So I built a second site, an engineering archive, aimed at them.

## The steps

Dates come from this repo's Git history. The first commit is 15 December 2026.

**1. A portfolio I can edit from my phone (15 Dec).**
I didn't want to edit JSON by hand, so I added [Pages CMS](https://pagescms.org/) on top of the repo. Every CMS save is a Git commit. A GitHub Actions workflow builds the Astro site and deploys it to GitHub Pages on every commit to `main`, so a CMS edit goes live without a manual step.

**2. A blog, for reach, SEO and answer-engine visibility (20 Dec).**
A technical archive with no writing is easy to skim past. I added a blog with RSS and a sitemap, edited through the same CMS, with posts as JSON files in `src/content/posts/`.

**3. Blog to LinkedIn (20 Dec).**
Writing on LinkedIn and on my own site is the same work, so I wanted one to feed the other. My first idea was the other direction: post on LinkedIn, and have it appear on the portfolio. I couldn't make that work. LinkedIn only lets an app read your own posts with a separately restricted permission, which I don't have. The importer still exists as a manual-only workflow, but I don't use it.

So I flipped it. A post marked "publish to LinkedIn" is published by a GitHub Action after the site deploys. The workflow records each slug it has sent, so a post goes out once. The state is committed back to the repo.

**4. An MCP server for the portfolio itself (20–21 Dec).**
If I'm filling in a CMS by hand, an AI could do it from a prompt. I built a [Portfolio MCP server](../mcp/README.md) with OAuth, deployed on Vercel. Agents can draft articles, make branded graphics, preview the result and submit it for review. It **can't publish**. Everything arrives as a pull request, and nothing reaches the site or LinkedIn until I merge it.

**5. Make it public and usable by others (20 Dec).**
I redesigned the site against the technical pages of people and labs I respect, cut the decorative motion, put every claim next to its evidence, and added the files an open-source project needs: license, contributing guide, security policy and templates.

## Is anything like this out there?

I searched on 20 December 2026. The individual pieces exist. I did not find one open-source project that joins all of them, but that's a search, not proof. Maintenance, licensing and quality of the projects below are unchecked.

| Piece | What already exists |
|---|---|
| Blog to LinkedIn from a feed | [Arisamiga/Linkedin-RSS](https://github.com/marketplace/actions/linkedin-rss), [p4p1/linkedin-marketing-workflow](https://repos.ecosyste.ms/hosts/GitHub/repositories/p4p1/linkedin-marketing-workflow), plus hosted tools such as [Zapier](https://zapier.com/apps/linkedin/integrations/rss), [Make](https://make.com/en/integrations/rss/linkedin) and [IFTTT](https://ifttt.com/applets/XBGETmFP-post-new-rss-blog-updates-to-linkedin-automatically) |
| An MCP server that edits a GitHub-hosted portfolio or blog | [sohumsuthar/portfolio-mcp](https://glama.ai/mcp/servers/@sohumsuthar/portfolio-mcp) (create, edit and delete posts, then commit and push), [Blog Publisher MCP](https://playbooks.com/mcp/carrie-l-blog-publisher) |
| Hosted blog MCP servers | [Misar.Blog](https://mcpservers.org/servers/mrgulshanyadav/misarblog-mcp), [Polyblog](https://mcpservers.org/servers/www-polyblog-io-developers) |
| LinkedIn MCP servers | [chuk-mcp-linkedin](https://pypi.org/project/chuk-mcp-linkedin/) (publishing off by default), [timkulbaev/mcp-linkedin](https://mcpservers.org/servers/timkulbaev/mcp-linkedin) (preview first), [Zernio](https://zernio.com/linkedin-mcp) |
| A Git-based CMS with an MCP server | [Pages CMS](https://pagescms.org/) itself. Its MCP server is a hosted feature, not part of the open-source edition |
| Astro blog on GitHub Pages with LinkedIn planned | [ModernBlog](https://github.com/ajcampbell1333/ModernBlog) lists LinkedIn as a future feature |

## What's different here

Not the ideas. Each one exists somewhere. What this repo adds is how they fit together:

- **One loop, in Git.** An edit, a CMS save or an agent's draft all become the same thing: a commit or pull request on one repo, validated by the same tests.
- **Publish after deploy, once.** LinkedIn only gets a post after the site is live, and each slug is sent one time, tracked in the repo.
- **An agent that can't publish.** The MCP server stops at a pull request. Several servers above publish directly, or gate publishing behind a flag. A human merge is the gate here.
- **Evidence beside every claim.** Project cards carry their limits and source links, and the tests fail if the structure drifts.

## What didn't work, and what's unfinished

- LinkedIn to portfolio sync. Blocked by LinkedIn's permissions, as above.
- LinkedIn tokens expire, so the publishing workflow needs a fresh token now and then.
- The MCP server is built for one person's repo. Turning it into a reusable template would need the content schema made configurable.

## If you want to build your own

Fork the repo, replace the content and identity (see [CONTENT-NOTICE.md](../CONTENT-NOTICE.md)), and start with [Editing content](content-editing.md). Questions and ideas are welcome as issues.
