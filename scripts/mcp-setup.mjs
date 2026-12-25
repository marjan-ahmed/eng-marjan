// npm run mcp:setup: the 10-minute path to your own review-only MCP server.
// It makes a fresh access token and prints the exact steps for GitHub, Vercel and your AI client.
// Run on its own, it writes nothing to disk and sends nothing anywhere.
// After Vercel shows your address, run it with --url to save that address as your MCP server URL:
//   npm run mcp:setup -- --url https://your-project.vercel.app/mcp
import {randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadConfig,validateConfig} from '../src/data/config.mjs';

const c=loadConfig();
if(!c.features.mcp){console.log('The MCP add-on is off. Set features.mcp to true in proofolio.config.json, run npm run config:sync, then run this again.');process.exit(0);}

const urlFlag=(()=>{const i=process.argv.indexOf('--url');return i>0?process.argv[i+1]:undefined;})();
if(process.argv.includes('--url')){
 // Save the address Vercel gave you, so the config, the doctor and your client commands all agree.
 let u;try{u=new URL(urlFlag);}catch{}
 if(!u||u.protocol!=='https:'||u.search||u.hash||!/\/mcp$/.test(u.pathname)){console.error('--url needs your full https address ending in /mcp, for example https://your-project.vercel.app/mcp');process.exit(2);}
 const file=new URL('../proofolio.config.json',import.meta.url);
 const next={...JSON.parse(readFileSync(file,'utf8'))};
 next.mcp={...next.mcp,publicUrl:u.href};
 const errors=validateConfig(next);
 if(errors.length){console.error('Not saved: '+errors.join('; '));process.exit(1);}
 writeFileSync(file,JSON.stringify(next,null,2)+'\n');
 execFileSync(process.execPath,[fileURLToPath(new URL('./sync-config.mjs',import.meta.url))],{stdio:'inherit'});
 console.log(`
Your MCP server URL is saved:  ${u.href}

Connect a client (use the same value you set as MCP_ACCESS_TOKEN in Vercel):
  Claude Code:
    claude mcp add --transport http ${c.mcp.serverName} ${u.href} --header "Authorization: Bearer $MCP_ACCESS_TOKEN"
  VS Code (user mcp.json):
    {"servers":{"${c.mcp.serverName}":{"type":"http","url":"${u.href}","headers":{"Authorization":"Bearer <your token>"}}}}
  Clients that take JSON config:
    {"mcpServers":{"${c.mcp.serverName}":{"type":"http","url":"${u.href}","headers":{"Authorization":"Bearer <your token>"}}}}

Commit proofolio.config.json and mcp/config.generated.ts, then check it:
  MCP_ACCESS_TOKEN=<your token> npm run doctor
`);
 process.exit(0);
}

const token=randomBytes(32).toString('base64url');
const url=c.mcp.publicUrl;
const name=c.mcp.serverName;
const [user,repo]=c.repository.split('/');
const host=new URL(url).hostname;
const projectName=host.endsWith('.vercel.app')?host.slice(0,-'.vercel.app'.length):undefined;

console.log(`
Portfolio MCP quick start for ${c.repository}
Agents draft on ai-content/* branches and open a pull request. Nothing goes live until you merge.

1. Make a GitHub token the server will use (about 2 minutes)
   Open https://github.com/settings/personal-access-tokens/new
   - Resource owner: ${user}
   - Repository access: Only select repositories → ${repo}
   - Permissions → Repository: Contents = Read and write, Pull requests = Read and write
   - Generate, and keep the page open. You'll paste it in step 2.

2. Deploy the mcp/ folder on Vercel (about 4 minutes)
   Open https://vercel.com/new and import ${c.repository}.
   - Root Directory: mcp      (Framework Preset: Other)${projectName?`
   - Project Name: ${projectName}   (Vercel builds the address from the project name, so this gives you ${url}
                                     if the name is free; otherwise it adds a suffix, and step 2's last line fixes the URL)`:''}
   - Environment Variables:
       GITHUB_TOKEN       = the token from step 1
       MCP_ACCESS_TOKEN   = ${token}
   - Deploy. Vercel shows your address. Your MCP server URL is that address plus /mcp.
   Save it (this also updates the config and runs config:sync for you):
     npm run mcp:setup -- --url https://<address Vercel shows>/mcp

3. Connect an AI client (about 2 minutes)
   Claude Code:
     claude mcp add --transport http ${name} ${url} --header "Authorization: Bearer ${token}"
   VS Code (user mcp.json):
     {"servers":{"${name}":{"type":"http","url":"${url}","headers":{"Authorization":"Bearer ${token}"}}}}
   Any client that takes JSON config:
     {"mcpServers":{"${name}":{"type":"http","url":"${url}","headers":{"Authorization":"Bearer ${token}"}}}}
   Keep the token in the client's private settings, never in a committed file.
   Clients that can't send a header need OAuth sign-in instead: see "Upgrade to OAuth" in mcp/README.md.

4. Check it (about 1 minute)
     MCP_ACCESS_TOKEN=${token} npm run doctor
   Then ask your client: "Use the portfolio tools to draft a short post about my latest project and submit it for review."
   A pull request appears in ${c.repository}. Read it, then merge or close it.

This token is shown once. If you lose it, run npm run mcp:setup again and replace MCP_ACCESS_TOKEN in Vercel.
`);
