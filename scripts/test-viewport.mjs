import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {existsSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,statSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {loadContent} from '../src/data/content.mjs';
const dist=resolve('dist'),prefix='/eng-marjan',output=resolve('viewport-report'),profiles=[];
mkdirSync(output,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff','.json':'application/json'};
const server=createServer((req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(prefix+'/')){res.writeHead(404).end();return;}let f=resolve(dist,'.'+pathname.slice(prefix.length));if(!f.startsWith(dist+'/')&&f!==dist){res.writeHead(403).end();return;}if(existsSync(f)&&statSync(f).isDirectory())f=join(f,'index.html');if(!existsSync(f)){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(500).end();}});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let chrome,ws;const report=[],startupLog=[];
async function until(fn,timeout=15000,label='browser state'){const end=Date.now()+timeout;while(Date.now()<end){const r=await fn();if(r)return r;await delay(100);}throw Error('Timed out waiting for '+label+' after '+timeout+'ms');}
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port, target=origin+prefix+'/';
 const binary=process.env.CHROME_BIN||execFileSync('sh',['-c','command -v google-chrome || command -v chromium || command -v chromium-browser'],{encoding:'utf8'}).trim();
 // Retry only Chrome startup, not assertions. Preserve diagnostic logs.
 for(let attempt=1;attempt<=2;attempt++){
  const profile=mkdtempSync(join(tmpdir(),'archive-chrome-'));profiles.push(profile);
  let exited=false,exitReason='',stderr='';
  try{
   chrome=spawn(binary,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
   chrome.stderr.on('data',chunk=>{stderr=(stderr+String(chunk)).slice(-16000);});
   chrome.once('error',err=>{exited=true;exitReason=err.message;});chrome.once('exit',(code,signal)=>{exited=true;exitReason='exit '+code+' / '+signal;});
   const targetPage=await until(async()=>{
    if(exited)throw Error('Chrome exited before DevTools: '+exitReason);
    try{const port=readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0].trim();if(!/^\d+$/.test(port))return null;const r=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1500)});if(!r.ok)return null;return (await r.json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl)||null;}catch{return null;}
   },45000,'Chrome DevTools endpoint (attempt '+attempt+')');
   ws=new WebSocket(targetPage.webSocketDebuggerUrl);
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('DevTools WebSocket open timeout')),10000);ws.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});ws.addEventListener('error',()=>{clearTimeout(timer);reject(Error('DevTools WebSocket connection failed'));},{once:true});});
   startupLog.push('Chrome startup attempt '+attempt+' succeeded\n'+stderr);break;
  }catch(err){
   startupLog.push('Chrome startup attempt '+attempt+' failed: '+err.message+'\n'+stderr);console.error(startupLog.at(-1));
   if(ws){ws.close();ws=null;}if(chrome){chrome.kill();chrome=null;}if(attempt===2)throw Error('Unable to start Chrome after two attempts: '+err.message);await delay(700);
  }
 }
 let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',event=>{const x=JSON.parse(event.data);if(x.id&&pending.has(x.id)){const p=pending.get(x.id);pending.delete(x.id);x.error?p.reject(Error(x.error.message)):p.resolve(x.result);}if(x.method==='Runtime.exceptionThrown')errors.push(x.params.exceptionDetails.text);});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await call('Page.enable');await call('Runtime.enable');const content=loadContent();await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'light'}]});
 for(const [width,height] of [[320,760],[390,844],[768,1024],[1440,1000]]){
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:target});await until(async()=>{try{return await evaluate('location.href==='+JSON.stringify(target)+'&&document.readyState==="complete"&&!!document.querySelector(".archive-layout")&&document.querySelector("#theme-toggle").hasAttribute("aria-pressed")')}catch{return false}});
  await evaluate('document.fonts.ready.then(()=>true)');
  await until(async()=>await evaluate('(()=>{const i=document.querySelector(".profile-portrait img");return !!i&&i.complete&&i.naturalWidth===256&&i.naturalHeight===320})()'),5000,'portrait decoded');
  // Use the actual theme control, rather than mutating state behind its back.
  await evaluate('(()=>{const b=document.querySelector("#theme-toggle");if(b.getAttribute("aria-pressed")==="true")b.click();scrollTo(0,0);return true})()');
  assert.equal(await evaluate('document.querySelector("#theme-toggle").getAttribute("aria-pressed")'),'false');
  assert.equal(await evaluate('document.documentElement.dataset.theme||"light"'),'light');
  assert.equal(await evaluate('getComputedStyle(document.documentElement).backgroundColor'),'rgb(255, 255, 255)','Light mode canvas must be pure white');
  assert.equal(await evaluate('document.querySelector(".header-nav").scrollWidth<=document.querySelector(".header-nav").clientWidth+1'),true,'Header navigation overflow');
  const stats=await evaluate('JSON.stringify({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,domains:document.querySelectorAll(".domain").length,projects:document.querySelectorAll(".project").length,font:[...document.fonts].some(f=>f.family.includes("Space Grotesk")&&f.status==="loaded")})').then(JSON.parse);
  assert.equal(await evaluate('Array.from(document.querySelectorAll("[data-motion-mark],[data-motion-plate]")).every(b=>b.disabled)'),true,'Motion must be disabled with reduced motion');
  assert.equal(stats.domains,content.domains.length);assert.equal(stats.projects,content.projects.length);assert(stats.scroll<=width+1&&stats.body<=width+1,JSON.stringify(stats));assert(stats.font,'Space Grotesk not loaded');
  const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(join(output,width+'-light.png'),Buffer.from(shot.data,'base64'));
  await evaluate('document.querySelector("#theme-toggle").click();true');const theme=await evaluate('document.documentElement.dataset.theme');assert.equal(theme,'dark');assert.equal(await evaluate('document.querySelector("#theme-toggle").getAttribute("aria-pressed")'),'true');assert.equal(await evaluate('localStorage.getItem("eng-theme")'),'dark');const dark=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(join(output,width+'-dark.png'),Buffer.from(dark.data,'base64'));
  await evaluate('document.querySelector(".domain-index-link").click();true');await delay(100);const active=await evaluate('location.hash.startsWith("#domain-")&&!!document.querySelector(location.hash)');assert(active,'Domain link not working');const detail=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(join(output,width+'-domain.png'),Buffer.from(detail.data,'base64'));
  await evaluate('document.querySelector("#theme-toggle").click();true');
  assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
  assert.equal(await evaluate('document.querySelector("#theme-toggle").getAttribute("aria-pressed")'),'false');
  assert.equal(await evaluate('localStorage.getItem("eng-theme")'),'light');
  report.push({...stats,themeSwitch:true,domainNavigation:true});
 }
 // Validate automatic landing motion on a new navigation, including short keyframes.
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'},{name:'prefers-color-scheme',value:'light'}]});
 await call('Page.navigate',{url:target+'?audit=landing'});
 await until(async()=>{try{return await evaluate('location.search==="?audit=landing"&&!!document.querySelector(".intro h1")')}catch{return false}},15000,'landing document');
 const landing=await evaluate('JSON.stringify({headline:getComputedStyle(document.querySelector(".intro h1")).animationName,art:getComputedStyle(document.querySelector(".archive-emblem")).animationName,tiles:getComputedStyle(document.querySelector(".domain-index-link")).animationName,reveals:document.querySelectorAll("[data-scroll-reveal]").length})').then(JSON.parse);
 assert.equal(landing.headline,'headline-arrive');assert.equal(landing.art,'panel-arrive');assert.equal(landing.tiles,'tile-arrive');assert(landing.reveals>=content.domains.length+content.projects.length);
 await until(async()=>await evaluate('document.readyState==="complete"&&!document.querySelector("[data-motion-mark]").disabled'));
 await delay(650);
 const scrollReveal=await evaluate('(()=>{const els=[...document.querySelectorAll(".project-copy[data-scroll-reveal]")];const el=els.at(-1);el.scrollIntoView({behavior:"instant",block:"center"});return !!el})()');
 assert(scrollReveal,'Missing scroll reveal target');
 await until(async()=>await evaluate('document.querySelectorAll(".project-copy[data-scroll-reveal]")[document.querySelectorAll(".project-copy[data-scroll-reveal]").length-1].getAnimations().some(a=>a.effect.getTiming().duration===280)'),2500,'automatic project scroll animation');
 await evaluate('scrollTo({top:0,behavior:"instant"});true');
 console.log('Automatic landing animation and scroll reveal verified.');

 // Verify motion in a non-reduced-motion browser and re-enable the accessibility preference.
 await evaluate('scrollTo(0,0);true');
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'},{name:'prefers-color-scheme',value:'light'}]});
 await until(async()=>await evaluate('!document.querySelector("[data-motion-mark]").disabled'));
 const markAnimations=await evaluate('(()=>{const b=document.querySelector("[data-motion-mark]");b.click();const parts=[...b.querySelectorAll(".mark-body,.mark-particle")];return JSON.stringify({expected:parts.length,started:parts.filter(p=>p.getAnimations().some(a=>a.playState!=="finished"&&a.effect.getTiming().duration===290)).length})})()').then(JSON.parse);
 assert(markAnimations.expected>1,'Mark particles missing');
 assert.equal(markAnimations.started,markAnimations.expected,'Mark body and every particle must animate');
 await until(async()=>await evaluate('[...document.querySelectorAll("[data-motion-mark] .mark-body,[data-motion-mark] .mark-particle")].every(p=>p.getAnimations().every(a=>a.playState==="finished"||a.playState==="idle"))'),3000,'mark particle settlement');
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".mark-body")).opacity'),'1','Mark must return to its original opacity');
 assert.equal(await evaluate('[...document.querySelectorAll(".mark-particle")].every(p=>getComputedStyle(p).opacity==="0")'),true,'Particles must disappear after settling');
 const hasPlate=await evaluate('!!document.querySelector("[data-motion-plate]")');
 if(hasPlate){
  const plateAnimations=await evaluate('(()=>{const b=document.querySelector("[data-motion-plate]");b.click();return b.querySelector(".plate-motion").getAnimations().length})()');assert(plateAnimations>0,'Plate click motion did not start');
 }
 // Start another burst and immediately switch the accessibility preference.
 assert(await evaluate('(()=>{const b=document.querySelector("[data-motion-mark]");b.click();return b.querySelector(".mark-body").getAnimations().some(a=>a.playState!=="finished")})()'),'Second mark burst did not start');
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'light'}]});
 await until(async()=>await evaluate('Array.from(document.querySelectorAll("[data-motion-mark],[data-motion-plate]")).every(b=>b.disabled)'),3000,'reduced motion controls');
 assert.equal(await evaluate('document.querySelector("[data-motion-mark]").getAnimations({subtree:true}).length'),0,'Reduced motion must cancel active mark animations');
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".intro h1")).animationName'),'none','Reduced motion must disable landing animations');
 console.log('Motion audit: mark burst, plate momentum, reduced-motion controls verified.');

 assert.equal(errors.length,0,errors.join('\n'));writeFileSync(join(output,'results.json'),JSON.stringify(report,null,2));console.log('Browser audit passed:',JSON.stringify(report));
}finally{writeFileSync(join(output,'chrome-startup.log'),startupLog.join('\n\n'));if(ws)ws.close();if(chrome)chrome.kill();server.close();await delay(400);for(const profile of profiles){try{rmSync(profile,{recursive:true,force:true})}catch{}}}
