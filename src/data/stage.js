import {mountMotion} from './motion.js';
const root=document.documentElement,button=document.querySelector('#theme-toggle'),system=matchMedia('(prefers-color-scheme: dark)');
if(button){const isDark=()=>root.dataset.theme==='dark'||(root.dataset.theme!=='light'&&system.matches);function sync(){const dark=isDark();button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');}sync();button.addEventListener('click',()=>{root.dataset.theme=isDark()?'light':'dark';try{localStorage.setItem('eng-theme',root.dataset.theme)}catch{}sync();});system.addEventListener('change',sync);}
const progress=document.querySelector('.reading-progress'),links=[...document.querySelectorAll('[data-domain-link]')],domains=[...document.querySelectorAll('.domain')];let pending=false;
function update(){pending=false;const max=root.scrollHeight-innerHeight;if(progress)progress.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';let current=null;for(const d of domains)if(d.getBoundingClientRect().top<=Math.min(220,innerHeight*.3))current=d;for(const a of links){if(current&&a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});addEventListener('resize',()=>{if(!pending){pending=true;requestAnimationFrame(update)}});update();

mountMotion();
