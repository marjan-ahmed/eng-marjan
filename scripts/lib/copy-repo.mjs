// Helpers shared by the scripts that work on a temporary copy of this repo (init test, demo build).
// Written to behave the same on Windows, macOS and Linux.
import {cpSync,mkdtempSync,symlinkSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const skip=new Set(['node_modules','dist','.git','.astro','viewport-report']);
export function copyRepo(src=process.cwd(),prefix='proofolio-'){
 const dir=mkdtempSync(join(tmpdir(),prefix));
 cpSync(src,dir,{recursive:true,filter:p=>!skip.has(p.slice(src.length+1).split(/[\\/]/)[0])&&!/[\\/]mcp[\\/]node_modules([\\/]|$)/.test(p)});
 // A junction needs no admin rights on Windows; elsewhere the type is ignored and this is a normal symlink.
 symlinkSync(join(src,'node_modules'),join(dir,'node_modules'),'junction');
 return dir;
}

// Deleting a temp folder can fail on Windows while a file is still open (sharp keeps image files open
// and virus scanners look at new files). Retry for a couple of seconds, then warn instead of failing a test that passed.
export function removeDir(dir){
 try{rmSync(dir,{recursive:true,force:true,maxRetries:12,retryDelay:200});}
 catch(e){console.warn('Could not delete the temp folder '+dir+' ('+e.code+'). It is safe to delete by hand.');}
}

// The same steps as "npm run build", without going through npm: npm is npm.cmd on Windows and can't be spawned directly.
// Astro's entry file moved between versions (astro.js in 5, bin/astro.mjs in 7), so read it from the package.
function astroEntry(dir){
 const pkg=JSON.parse(readFileSync(join(dir,'node_modules/astro/package.json'),'utf8'));
 return join('node_modules/astro',typeof pkg.bin==='string'?pkg.bin:pkg.bin.astro);
}
export function buildSite(dir,siteUrl){
 const env={...process.env,SITE_URL:siteUrl};
 for(const args of [['scripts/validate.mjs'],['scripts/media.mjs'],[astroEntry(dir),'build']])
  execFileSync(process.execPath,args,{cwd:dir,stdio:'pipe',env});
}
