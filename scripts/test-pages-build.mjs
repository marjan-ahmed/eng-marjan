import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {loadContent,routes,siteUrl,siteBasePath} from '../src/data/content.mjs';
const data=loadContent(),base=siteUrl(),prefix=siteBasePath();
assert.equal(base,'https://marjan-ahmed.github.io/eng-marjan');
for(const route of routes(data)){
  const html=readFileSync('dist'+route+'index.html','utf8');
  assert(html.includes('href="'+base+route+'"'),route+' canonical missing');
  for(const tag of html.match(/<[^>]+>/g)||[]){
    for(const match of tag.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)){
      const href=match[1];assert(href.startsWith(prefix+'/'),route+' unprefixed '+href);
      const file=href.slice(prefix.length);assert(existsSync('dist'+file)||existsSync('dist'+file+'index.html'),route+' missing '+href);
    }
    for(const match of tag.matchAll(/\ssrcset="([^"]*)"/g)){
      for(const part of match[1].split(', ')){const href=part.split(' ')[0];assert(href.startsWith(prefix+'/')&&existsSync('dist'+href.slice(prefix.length)),route+' broken srcset '+href);}
    }
  }
}
assert(readFileSync('dist/sitemap.xml','utf8').includes(base+'/projects/'));
assert(readFileSync('dist/robots.txt','utf8').includes(base+'/sitemap.xml'));
console.log('Verified project base paths, links, assets, canonical URLs and sitemap for '+routes(data).length+' pages.');
