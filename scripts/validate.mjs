import {existsSync,statSync} from 'node:fs';
import {loadContent,siteUrl} from '../src/data/content.mjs';
import {FORMS,ICONS} from '../src/data/forms.mjs';
import {validIconPath} from '../src/data/icons.mjs';
const {site,domains,allProjects,projects}=loadContent(),errors=[];
const check=(x,m)=>{if(!x)errors.push(m)},str=x=>typeof x==='string'&&x.trim().length>0,slug=x=>typeof x==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x),https=x=>typeof x==='string'&&/^https:\/\//.test(x),color=x=>/^#[0-9a-f]{6}$/i.test(x||'');
function unique(items,label){check(items.every(p=>slug(p.slug))&&new Set(items.map(p=>p.slug)).size===items.length,label+' invalid or duplicate slug');}
function media(v,label,alt){if(!v)return;const valid=/^\/uploads\/[a-z0-9_./-]+\.(png|jpe?g|webp|avif)$/i.test(v)&&!v.includes('..');check(valid,label+' invalid media');if(valid){const f='media'+v;check(existsSync(f),label+' missing media');if(existsSync(f))check(statSync(f).size<=5*1024*1024,label+' exceeds 5 MB');}if(alt!==undefined)check(str(alt),label+' needs alt text');}
function seo(v,l){check(v&&str(v.title)&&str(v.description),l+' SEO missing');if(v)media(v.image,l+' SEO image');}
unique(domains,'Domains');unique(allProjects,'Projects');check(str(site.name)&&str(site.oneLine)&&str(site.city)&&color(site.brandColor),'Identity fields required');seo(site.seo,'Homepage');for(const l of site.links||[])check(str(l.label)&&(https(l.url)||/^mailto:[^\s@]+@[^\s@]+$/.test(l.url)),'Invalid contact link');
for(const d of domains)check(str(d.title)&&Number.isFinite(d.order),'Domain missing title/order');
for(const p of allProjects){const l=p.slug;check(domains.some(d=>d.slug===p.domain),l+' domain missing');check(typeof p.draft==='boolean'&&Number.isFinite(p.order),l+' draft/order invalid');if(p.draft)continue;check(str(p.title)&&str(p.proofLine||p.summary)&&https(p.source),l+' title, proof, source required');check(FORMS.includes(p.morph)&&ICONS.includes(p.icon)&&color(p.color),l+' invalid sculpture configuration');if(p.iconPath)check(validIconPath(p.iconPath),l+' invalid icon path');if(p.live)check(https(p.live)&&str(p.liveLabel),l+' invalid live link');seo(p.seo,l);media(p.cover,l+' cover',p.coverAlt);for(const s of p.screenshots||[]){check(str(s.image)&&str(s.caption),l+' invalid screenshot');media(s.image,l+' screenshot',s.alt);}}
try{siteUrl()}catch(e){errors.push(e.message)}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log('Validated '+projects.length+' published projects and '+domains.length+' domains.');
