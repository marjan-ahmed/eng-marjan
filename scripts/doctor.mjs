// npm run doctor: checks a Proofolio setup and says how to fix what's wrong.
// Local checks always run. Network checks (GitHub Pages, live site, MCP server) run unless --offline.
// Set GITHUB_TOKEN (or GH_TOKEN) for the GitHub Pages check on private repos.
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {validateConfig} from '../src/data/config.mjs';

const offline=process.argv.includes('--offline');
let bad=0,warn=0;
const ok=m=>console.log('  ok    '+m);
const no=(m,fix)=>{bad++;console.log('  FIX   '+m+(fix?'\n        → '+fix:''));};
const hm=(m,fix)=>{warn++;console.log('  NOTE  '+m+(fix?'\n        → '+fix:''));};
const section=t=>console.log('\n'+t);

section('Local setup');
const major=+process.versions.node.split('.')[0];
major>=22?ok('Node '+process.versions.node):no('Node '+process.versions.node+' is too old','install Node 22 (see .nvmrc)');
existsSync('node_modules')?ok('dependencies installed'):no('dependencies are not installed','run: npm install');

let cfg;
try{cfg=JSON.parse(readFileSync('proofolio.config.json','utf8'));}catch(e){no('proofolio.config.json is missing or not valid JSON','restore it from the template, then run: npm run init');}
if(cfg){
 const errors=validateConfig(cfg);
 errors.length?errors.forEach(e=>no('config: '+e,'edit proofolio.config.json')):ok('proofolio.config.json is valid');
 try{execFileSync(process.execPath,['scripts/sync-config.mjs','--check'],{stdio:'ignore'});ok('MCP copy of the config is in sync');}
 catch{no('mcp/config.generated.ts is out of date','run: npm run config:sync');}

 let origin;
 try{const u=execFileSync('git',['remote','get-url','origin'],{stdio:['ignore','pipe','ignore']}).toString().trim();origin=u.match(/github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1];}catch{}
 const fresh=existsSync('scaffold/starter');
 if(!origin)hm('no GitHub remote called origin','push this folder to a GitHub repository');
 else if(origin.toLowerCase()!==cfg.repository.toLowerCase())
  fresh?no('this copy still has the original owner\'s identity ('+cfg.repository+')','run: npm run init'):no('config.repository is '+cfg.repository+' but the git remote is '+origin,'set "repository" in proofolio.config.json to "'+origin+'"');
 else ok('repository matches the git remote');

 const [user,repo]=cfg.repository.split('/');
 const pagesUrl=repo.toLowerCase()===user.toLowerCase()+'.github.io'?'https://'+user.toLowerCase()+'.github.io':'https://'+user.toLowerCase()+'.github.io/'+repo;
 if(cfg.siteUrl.toLowerCase()===pagesUrl.toLowerCase())ok('siteUrl matches the GitHub Pages address');
 else if(/\.github\.io/i.test(cfg.siteUrl))no('siteUrl is '+cfg.siteUrl+' but GitHub Pages will serve '+pagesUrl,'set "siteUrl" to "'+pagesUrl+'"');
 else hm('siteUrl is a custom domain ('+cfg.siteUrl+')','make sure the domain is set in Settings → Pages and DNS points to GitHub');

 const examples=existsSync('src/content/projects')?readdirSync('src/content/projects').filter(f=>f.startsWith('example-')):[];
 examples.length?hm(examples.length+' starter project(s) still in src/content/projects','replace '+examples.join(', ')+' with your own work, or set "draft": true'):ok('no starter projects left');
 if(existsSync('src/content/posts/hello-proofolio.json'))hm('the starter post is still published','edit or delete src/content/posts/hello-proofolio.json');

 if(cfg.features.linkedin)hm('LinkedIn add-on is on','add a LINKEDIN_ACCESS_TOKEN secret in Settings → Secrets and variables → Actions (it can\'t be checked from here)');
}

async function get(url,headers={}){
 try{const r=await fetch(url,{headers,redirect:'follow',signal:AbortSignal.timeout(10000)});return r;}catch{return null;}
}
if(cfg&&!offline){
 section('Online');
 let token=process.env.GITHUB_TOKEN||process.env.GH_TOKEN;
 if(!token)try{token=execFileSync('gh',['auth','token'],{stdio:['ignore','pipe','ignore']}).toString().trim();}catch{}
 const h={Accept:'application/vnd.github+json','User-Agent':'proofolio-doctor',...(token?{Authorization:'Bearer '+token}:{})};
 const pages=await get('https://api.github.com/repos/'+cfg.repository+'/pages',h);
 if(!pages)hm('could not reach api.github.com','check your connection, or run with --offline');
 else if(pages.status===404)no('GitHub Pages is not turned on for '+cfg.repository,'Settings → Pages → Source: GitHub Actions');
 else if(pages.ok){const p=await pages.json();p.build_type==='workflow'?ok('GitHub Pages builds from GitHub Actions'):no('GitHub Pages builds from a branch, not from Actions','Settings → Pages → Source: GitHub Actions');}
 else hm('GitHub Pages check returned '+pages.status,token?'the token may lack access to this repo':'run "gh auth login" or set GITHUB_TOKEN, then run doctor again');

 const site=await get(cfg.siteUrl+'/');
 if(site?.ok)ok('live site answers at '+cfg.siteUrl);
 else hm('live site does not answer yet'+(site?' ('+site.status+')':''),'push to main and wait for the "Deploy GitHub Pages" workflow');

 if(cfg.features.mcp){
  // Without a token the server should answer 401 (or 405 for GET): any reply under 500 means it's deployed.
  const r=await get(cfg.mcp.publicUrl);
  if(r&&r.status<500&&r.status!==404)ok('MCP server answers at '+cfg.mcp.publicUrl+' ('+r.status+')');
  else hm('MCP server is not reachable at '+cfg.mcp.publicUrl,'deploy the mcp/ folder (docs/portfolio-mcp.md) or set features.mcp to false');
 }
}

console.log('\n'+(bad?bad+' thing(s) to fix':'Nothing to fix')+(warn?', '+warn+' note(s)':'')+'.');
process.exit(bad?1:0);
