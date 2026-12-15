import assert from 'node:assert/strict';
import {mkdtempSync,cpSync,readFileSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.cwd(),temp=mkdtempSync(join(tmpdir(),'eng-marjan-content-'));
const json=p=>JSON.parse(readFileSync(join(temp,p),'utf8'));
const save=(p,v)=>writeFileSync(join(temp,p),JSON.stringify(v,null,2));
const html=p=>readFileSync(join(temp,'preview',p,'index.html'),'utf8');
const results=[];
function run(script,success=true){const r=spawnSync(process.execPath,[join(root,'scripts',script)],{cwd:temp,encoding:'utf8',env:{...process.env,SITE_URL:'https://portfolio.example.com'}});if(success)assert.equal(r.status,0,r.stderr||r.stdout);else assert.notEqual(r.status,0);}
try {
  for(const d of ['src','media','public'])cpSync(join(root,d),join(temp,d),{recursive:true});
  const p='src/content/projects/content-test.json',d='src/content/domains/content-test-domain.json';
  const project={...json('src/content/projects/stockroom-mcp.json'),slug:'content-test',title:'Content test project',domain:'content-test-domain',order:0,featured:true,draft:true,seo:{title:'Content test SEO',description:'Content test description'},cover:'',coverAlt:'',screenshots:[],blocks:[]};
  const domain={...json('src/content/domains/agent-infrastructure.json'),slug:'content-test-domain',title:'Content test domain',order:0,seo:{title:'Test domain',description:'Test domain description'}};
  save(d,domain);save(p,project);run('validate.mjs');run('static-preview.mjs');assert(!existsSync(join(temp,'preview/projects/content-test')));results.push('Draft project hidden and new domain generated');
  project.draft=false;save(p,project);run('validate.mjs');run('static-preview.mjs');assert.match(html('projects/content-test'),/Content test SEO/);assert.match(html('domains/content-test-domain'),/Content test project/);assert(html('projects').indexOf('href="/projects/content-test/"')<html('projects').indexOf('href="/projects/ustaz/"'));results.push('Publish, domain association, project ordering and SEO');
  const s=json('src/data/site.json');s.headline='Updated test homepage';s.links=[{label:'Test contact',url:'https://example.com/'}];s.pageSeo.contact.title='Updated contact SEO';save('src/data/site.json',s);project.summary='Updated project summary';project.blocks=[{type:'prose',title:'Updated section',text:'First section'},{type:'decision',title:'Another decision',text:'Second section'}];save(p,project);run('validate.mjs');run('static-preview.mjs');assert.match(html(''),/Updated test homepage/);assert.match(html('contact'),/Test contact/);assert.match(html('contact'),/Updated contact SEO/);assert.match(html('projects/content-test'),/Updated project summary/);assert(html('projects/content-test').indexOf('Updated section')<html('projects/content-test').indexOf('Another decision'));results.push('Edit project, reorderable blocks, homepage, contacts and metadata');
  project.domain='nonexistent';save(p,project);run('validate.mjs',false);results.push('Invalid domain reference blocked');
  project.domain=domain.slug;project.draft=true;save(p,project);run('validate.mjs');run('static-preview.mjs');assert(!existsSync(join(temp,'preview/projects/content-test')));results.push('Unpublish removes public route');
  console.log(JSON.stringify({tests:results.length,passed:results,scope:'Simulated CMS file writes; not hosted Pages CMS UI or authentication'},null,2));
} finally {rmSync(temp,{recursive:true,force:true});}
