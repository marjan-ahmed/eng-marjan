const stage=document.querySelector('#stage');
if(stage){
const dock=[...stage.querySelectorAll('[data-choice]')],poster=document.querySelector('#poster'),slot=document.querySelector('#canvas-slot'),identity=document.querySelector('#identity'),selection=document.querySelector('#selection'),name=document.querySelector('#selected-name'),proof=document.querySelector('#selected-proof'),links=document.querySelector('#selected-links'),theme=document.querySelector('#theme-toggle'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let selected='',state={form:'mark',color:stage.dataset.markColor},scene=null,loading=false;
const system=matchMedia('(prefers-color-scheme: dark)');
function themeSync(){const dark=(document.documentElement.dataset.theme||(system.matches?'dark':'light'))==='dark';theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');theme.setAttribute('aria-pressed',String(dark));}
themeSync();theme.addEventListener('click',()=>{const next=theme.getAttribute('aria-pressed')==='true'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('eng-theme',next)}catch{}themeSync();});system.addEventListener('change',themeSync);
function pick(id,updateHash=true){const article=id?document.getElementById('project-'+id):null;if(id&&!article)return;selected=id;state=article?{form:article.dataset.form,color:article.dataset.color}:{form:'mark',color:stage.dataset.markColor};poster.src=article?article.dataset.poster:stage.dataset.markPoster;
identity.hidden=!!article;selection.hidden=!article;
if(article){name.textContent=article.querySelector('h2').textContent;proof.textContent=article.querySelector('.proof').textContent;links.replaceChildren(...[...article.querySelectorAll('.actions a')].map(a=>a.cloneNode(true)));}
for(const a of dock){const active=a.dataset.choice===id;a.setAttribute('aria-current',String(active));a.tabIndex=active?0:-1;}
if(updateHash)history.replaceState(null,'',id?'#project-'+id:location.pathname+location.search);
scene?.select(state);
}
dock.forEach((a,i)=>{a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();pick(a.dataset.choice);});a.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%dock.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i+dock.length-1)%dock.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=dock.length-1;else if(e.key==='Escape')n=0;else return;e.preventDefault();dock[n].focus();pick(dock[n].dataset.choice);});});
const initial=location.hash.startsWith('#project-')?location.hash.slice(9):'';pick(document.getElementById('project-'+initial)?initial:'',false);
async function enhance(){if(scene||loading||motion.matches||document.hidden)return;loading=true;try{const mod=await import('./sculpture.js');if(motion.matches||document.hidden)return;scene=mod.mount(slot,state,()=>{slot.hidden=true;slot.parentElement.classList.remove('is-live');scene=null;});slot.hidden=false;slot.parentElement.classList.add('is-live');scene.select(state);}catch{slot.hidden=true;slot.parentElement.classList.remove('is-live');}finally{loading=false;}}
function schedule(){if(motion.matches)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{if('requestIdleCallback'in window)requestIdleCallback(enhance,{timeout:1500});else setTimeout(enhance,200);}));}
motion.addEventListener('change',()=>{if(motion.matches){scene?.dispose();scene=null;slot.hidden=true;slot.parentElement.classList.remove('is-live');}else schedule();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!scene)schedule();});
if(poster.complete)schedule();else poster.addEventListener('load',schedule,{once:true});
}
