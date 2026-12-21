// End-to-end check for npm run init: copy the repo to a temp folder, initialise it as a
// stranger, then make sure it validates, builds, and no longer carries the original identity.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync,rmSync,readdirSync,statSync,unlinkSync} from 'node:fs';
import {copyRepo,removeDir,buildSite} from './lib/copy-repo.mjs';
import {join,extname} from 'node:path';
import {execFileSync} from 'node:child_process';

const old=JSON.parse(readFileSync('proofolio.config.json','utf8'));
const dir=copyRepo(process.cwd(),'proofolio-init-');
try{
 const run=(args,env={})=>execFileSync(process.execPath,args,{cwd:dir,env:{...process.env,...env},stdio:'pipe'}).toString();

 const out=run(['scripts/init.mjs','--yes','--name','Ada Lovelace','--github','ada-l','--repo','ada-l/portfolio','--time-zone','Europe/London']);
 assert.match(out,/Done\./);

 const cfg=JSON.parse(readFileSync(join(dir,'proofolio.config.json'),'utf8'));
 assert.equal(cfg.repository,'ada-l/portfolio');
 assert.equal(cfg.siteUrl,'https://ada-l.github.io/portfolio');
 assert.equal(cfg.features.linkedin,false,'LinkedIn stays off unless asked');
 assert.equal(cfg.mcp.serverName,'portfolio-portfolio');
 const site=JSON.parse(readFileSync(join(dir,'src/data/site.json'),'utf8'));
 assert.equal(site.name,'Ada Lovelace');
 assert.equal(site.timeZone,'Europe/London');
 // doctor lists every starter field still to be written, nested ones included, and goes quiet once they are.
 const doctor=()=>run(['scripts/doctor.mjs','--offline']);
 const notes=doctor();
 for(const f of ['current','oneLine','about','skills[1].items'])
  assert.ok(notes.includes('NOTE  starter text still in src/data/site.json: '+f),'doctor should flag '+f);
 Object.assign(site,{current:'Designing a mechanical calculator.',oneLine:'I write algorithms for the Analytical Engine.',about:'I work on programs for machines that do not exist yet.'});
 site.skills[1].items='Algorithms, notation, number theory';
 writeFileSync(join(dir,'src/data/site.json'),JSON.stringify(site,null,2)+'\n');
 assert.doesNotMatch(doctor(),/starter text still in/);
 // mcp:setup --url saves the address Vercel shows, rejects a bad one, and keeps the MCP copy of the config in step.
 const saved=run(['scripts/mcp-setup.mjs','--url','https://ada-mcp-x1.vercel.app/mcp']);
 assert.match(saved,/Your MCP server URL is saved:\s+https:\/\/ada-mcp-x1\.vercel\.app\/mcp/);
 assert.equal(JSON.parse(readFileSync(join(dir,'proofolio.config.json'),'utf8')).mcp.publicUrl,'https://ada-mcp-x1.vercel.app/mcp');
 assert.match(readFileSync(join(dir,'mcp/config.generated.ts'),'utf8'),/ada-mcp-x1\.vercel\.app/);
 assert.throws(()=>run(['scripts/mcp-setup.mjs','--url','http://insecure.example/mcp']),/status 2|Command failed/);
 assert.ok(!existsSync(join(dir,'scaffold')),'scaffold folder removed');
 assert.ok(!existsSync(join(dir,'docs/how-it-was-built.md')));
 assert.ok(!existsSync(join(dir,'.all-contributorsrc')),'the original contributor list is not copied into a fork');
 // The link-preview image used to carry the original owner's name. It must be a new 1200x630 image for this owner.
 const sharp=(await import('sharp')).default;
 const social=await sharp(join(dir,'public/social.png')).metadata();
 assert.deepEqual([social.width,social.height],[1200,630],'init writes a 1200x630 social image');
 assert.notEqual(createHash('sha256').update(readFileSync(join(dir,'public/social.png'))).digest('hex'),createHash('sha256').update(readFileSync('public/social.png')).digest('hex'),'public/social.png is still the original owner\'s image');
 const {socialSvg}=await import('./lib/social-image.mjs');
 const svg=socialSvg({name:'Tom & <Jerry> "T"',brand:'tj.dev',role:'Cat & mouse',siteUrl:'https://tj.github.io/x'});
 assert.match(svg,/Tom &amp; &lt;Jerry&gt; &quot;T&quot;/);
 assert.ok(!/<Jerry>/.test(svg)&&!/marjan/i.test(svg),'names are escaped and nothing of the original owner is in the image');
 assert.deepEqual(readdirSync(join(dir,'media/uploads')),['.gitkeep']);
 assert.match(readFileSync(join(dir,'mcp/config.generated.ts'),'utf8'),/ada-l\/portfolio/);
 assert.match(readFileSync(join(dir,'LICENSE'),'utf8'),/Ada Lovelace/);

 // A second run must refuse: the starter is gone.
 assert.throws(()=>run(['scripts/init.mjs','--yes','--name','X','--github','x']));

 // No trace of the original owner outside git history (the README's upstream credit line is meant to stay).
 const needles=[old.owner.name,old.repository,old.siteUrl,old.brand,'@'+old.owner.github];
 const hits=[];
 (function walk(d){for(const f of readdirSync(d)){const p=join(d,f);if(f==='node_modules'||f==='package-lock.json')continue;const st=statSync(p);if(st.isDirectory()){walk(p);continue;}if(st.size>512*1024||!['.md','.json','.yml','.yaml','.ts','.mjs','.js','.html','.astro','.css',''].includes(extname(f)))continue;const s=readFileSync(p,'utf8').replace(/^Built from \[Proofolio\].*$/m,'');for(const n of needles)if(s.includes(n))hits.push(p.slice(dir.length+1)+': '+n);}})(dir);
 assert.deepEqual(hits,[],'original identity left behind');

 run(['scripts/sync-config.mjs','--check']);
 run(['scripts/validate.mjs']);
 // Build the way the deploy workflow does: SITE_URL comes from the copy's own config.
 buildSite(dir,cfg.siteUrl);
 const html=readFileSync(join(dir,'dist/index.html'),'utf8');
 assert.match(html,/Ada Lovelace/);
 assert.ok(!html.includes(old.owner.name));
 assert.ok(html.includes('https://ada-l.github.io/portfolio'),'canonical URLs use the new siteUrl');
 // A broken install must stop init before it touches anything.
 const broken=copyRepo(process.cwd(),'proofolio-init-broken-');
 try{
  unlinkSync(join(broken,'node_modules'));
  const before=readFileSync(join(broken,'src/data/site.json'),'utf8');
  let failure='';
  try{execFileSync(process.execPath,['scripts/init.mjs','--yes','--name','X','--github','x'],{cwd:broken,stdio:'pipe'});}catch(e){failure=String(e.stderr);}
  assert.match(failure,/dependencies are not installed properly/);
  assert.match(failure,/Nothing was changed/);
  assert.ok(existsSync(join(broken,'scaffold/starter/site.json')),'starter left in place');
  assert.equal(readFileSync(join(broken,'src/data/site.json'),'utf8'),before,'site.json untouched');
  assert.ok(existsSync(join(broken,'src/content/projects')),'content untouched');
  const doc=(()=>{try{return execFileSync(process.execPath,['scripts/doctor.mjs','--offline'],{cwd:broken,stdio:'pipe'}).toString();}catch(e){return String(e.stdout);}})();
  assert.match(doc,/dependencies are missing or half installed/);
 }finally{removeDir(broken);}
 console.log('init: fresh copy initialised, validated and built with no original identity left.');
}finally{removeDir(dir);}
