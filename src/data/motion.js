// Small, interruptible, progressive enhancements. No scroll interception or animation dependency.
export function mountMotion(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 const mark=document.querySelector('[data-motion-mark]'),plates=[...document.querySelectorAll('[data-motion-plate]')],controls=[mark,...plates].filter(Boolean);
 if(!controls.length||typeof Element.prototype.animate!=='function')return;
 const ease='cubic-bezier(.22,.75,.22,1)',active=new Map(),seen=new WeakSet();
 let observer=null,arrival=null,reveal=null,frame=0,queued=null;const revealed=new WeakSet();
 const allowed=()=>!reduce.matches&&!document.hidden;
 function play(el,keyframes,duration=260){
  if(!el||!allowed())return;
  active.get(el)?.cancel();
  const a=el.animate(keyframes,{duration,easing:ease,fill:'none'});
  active.set(el,a);
  const clear=()=>{if(active.get(el)===a)active.delete(el);};
  a.addEventListener('finish',clear,{once:true});a.addEventListener('cancel',clear,{once:true});
  return a;
 }
 function reset(plate){
  plate.classList.remove('liquid-active');
  for(const k of ['--rx','--ry','--px','--py'])plate.style.removeProperty(k);
 }
 function cancel(){
  for(const a of active.values())a.cancel();active.clear();
  if(frame)cancelAnimationFrame(frame);frame=0;queued=null;
  observer?.disconnect();observer=null;arrival?.disconnect();arrival=null;reveal?.disconnect();reveal=null;
  plates.forEach(reset);
 }
 function init(){
  cancel();
  for(const c of controls){c.disabled=reduce.matches;if(c.disabled)c.setAttribute('aria-hidden','true');else c.removeAttribute('aria-hidden');}
  if(!allowed()||!('IntersectionObserver'in window))return;
  observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting,intersectionRatio} of entries){
    if(!isIntersecting||intersectionRatio<.15||seen.has(target)||!allowed())continue;
    seen.add(target);observer?.unobserve(target);
    // Genie-inspired entry: a small curved/perspective contraction, only on artwork.
    play(target.querySelector('.plate-motion'),[
     {clipPath:'polygon(5% 4%, 95% 0%, 91% 96%, 9% 100%)',transform:'perspective(750px) rotateX(7deg) translateY(7px) scale(.96)'},
     {clipPath:'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',transform:'perspective(750px) rotateX(0deg) translateY(0) scale(1)'}
    ],270);
   }
  },{threshold:.15});
  for(const p of plates)if(!seen.has(p))observer.observe(p);
  // Animate once when entering view; never hide offscreen text or gate reading on JS.
  reveal=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(!isIntersecting||revealed.has(target)||!allowed())continue;
    revealed.add(target);reveal?.unobserve(target);
    const art=target.classList.contains('project-visual'),heading=target.classList.contains('domain-heading');
    if(art)play(target,[{opacity:.48,transform:'perspective(850px) translateY(24px) rotateX(7deg) scale(.96)'},{offset:.78,opacity:1,transform:'translateY(-2px) scale(1.008)'},{opacity:1,transform:'none'}],290);
    else play(target,[{opacity:.35,transform:'translateY('+ (heading?20:16) +'px)'},{offset:.78,opacity:1,transform:'translateY(-1px)'},{opacity:1,transform:'none'}],280);
   }
  },{threshold:.12,rootMargin:'0px 0px -18px 0px'});
  for(const target of document.querySelectorAll('[data-scroll-reveal]'))if(!revealed.has(target))reveal.observe(target);
 }
 if(mark)mark.addEventListener('click',()=>{
  if(!allowed())return;
  // Anticipation, squash, scatter, then a short overshoot back to the printed mark.
  const body=mark.querySelector('.mark-body');
  play(body,[{opacity:1,transform:'scale(1)'},{offset:.18,opacity:1,transform:'scale(.95,1.04)'},{offset:.48,opacity:.18,transform:'scale(1.04,.97)'},{offset:.8,opacity:1,transform:'scale(1.02)'},{opacity:1,transform:'scale(1)'}],290);
  mark.querySelectorAll('.mark-particle').forEach((p,i)=>{
   const theta=(i*137.508)*Math.PI/180,r=18+(i%5)*9,dx=Math.cos(theta)*r,dy=Math.sin(theta)*r;
   play(p,[{opacity:0,transform:'translate(0px,0px) scale(.5)'},{offset:.25,opacity:.95,transform:'translate(0px,0px) scale(1)'},{offset:.58,opacity:.85,transform:'translate('+dx+'px,'+dy+'px) scale(.8)'},{opacity:0,transform:'translate('+dx*.3+'px,'+dy*.3+'px) scale(.2)'}],290);
  });
 });
 for(const plate of plates){
  plate.addEventListener('pointermove',ev=>{
   if(!allowed()||!fine.matches||ev.pointerType!=='mouse')return;
   queued={plate,x:ev.clientX,y:ev.clientY};
   if(frame)return;
   frame=requestAnimationFrame(()=>{
    frame=0;const q=queued;queued=null;if(!q||!allowed())return;
    const r=q.plate.getBoundingClientRect();if(!r.width||!r.height)return;
    const x=Math.max(0,Math.min(1,(q.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(q.y-r.top)/r.height));
    q.plate.classList.add('liquid-active');q.plate.style.setProperty('--px',x*100+'%');q.plate.style.setProperty('--py',y*100+'%');
    q.plate.style.setProperty('--rx',(0.5-y)*10+'deg');q.plate.style.setProperty('--ry',(x-0.5)*12+'deg');
   });
  },{passive:true});
  const leave=()=>{if(queued?.plate===plate)queued=null;reset(plate);};
  plate.addEventListener('pointerleave',leave);plate.addEventListener('pointercancel',leave);plate.addEventListener('blur',leave);
  plate.addEventListener('click',ev=>{
   if(!allowed())return;const box=plate.getBoundingClientRect(),side=ev.detail&&ev.clientX<box.left+box.width/2?-1:1;
   // Object-click momentum: compress, release along a short arc, settle.
   play(plate.querySelector('.plate-motion'),[{transform:'translate(0,0) scale(1)'},{offset:.2,transform:'translate(0,2px) scale(.97,1.02)'},{offset:.63,transform:'translate('+side*5+'px,-5px) rotate('+side*1.1+'deg) scale(1.015)'},{transform:'translate(0,0) rotate(0deg) scale(1)'}],280);
  });
 }
 for(const link of document.querySelectorAll('[data-domain-link]'))link.addEventListener('click',ev=>{
  if(!allowed()||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||!('IntersectionObserver'in window))return;
  const section=document.getElementById(link.hash.slice(1)),heading=section?.querySelector('.domain-heading');if(!heading)return;
  arrival?.disconnect();
  // Native anchor navigation remains intact. Animate a single heading when it arrives.
  arrival=new IntersectionObserver(entries=>{
   if(!entries.some(x=>x.isIntersecting))return;arrival?.disconnect();arrival=null;
   play(heading,[{transform:'perspective(1200px) rotateX(-5deg) translateY(9px)'},{transform:'perspective(1200px) rotateX(0deg) translateY(0)'}],240);
  },{threshold:.12});
  arrival.observe(heading);
 });
 reduce.addEventListener('change',init);fine.addEventListener('change',()=>{if(!fine.matches)plates.forEach(reset);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();else init();});
 init();
}
