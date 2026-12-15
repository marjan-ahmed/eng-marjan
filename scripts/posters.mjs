import {mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {loadContent} from '../src/data/content.mjs';
import {vertices,faces,formOf,safeColor,projectPosterName} from '../src/data/forms.mjs';
const data=loadContent();
rmSync('public/sculptures',{recursive:true,force:true});mkdirSync('public/sculptures',{recursive:true});
const ry=-.28,rx=.12;
function rotate([x,y,z]){const xx=x*Math.cos(ry)+z*Math.sin(ry),zz=-x*Math.sin(ry)+z*Math.cos(ry);return [xx,y*Math.cos(rx)-zz*Math.sin(rx),y*Math.sin(rx)+zz*Math.cos(rx)];}
function poster(p){const color=safeColor(p?.color||data.site.brandColor),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),vs=vertices(formOf(p)),v=[];for(let i=0;i<vs.length;i+=3)v.push(rotate(vs.slice(i,i+3)));
const polys=faces.map(f=>{const a=v[f[0]],b=v[f[1]],c=v[f[2]],u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;const light=.54+.56*Math.abs((-.46*n[0]+.65*n[1]+.59*n[2])/l),fill='#'+rgb.map(x=>Math.min(255,Math.round(x*light+Math.max(0,light-.8)*80)).toString(16).padStart(2,'0')).join('');return {z:f.reduce((s,i)=>s+v[i][2],0)/f.length,fill,points:f.map(i=>(360+121*v[i][0]).toFixed(1)+','+(258-121*v[i][1]).toFixed(1)).join(' ')};}).sort((a,b)=>a.z-b.z);
return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="540" viewBox="0 0 720 540"><defs><radialGradient id="shadow"><stop stop-color="#151515" stop-opacity=".22"/><stop offset="1" stop-color="#151515" stop-opacity="0"/></radialGradient></defs><ellipse cx="360" cy="470" rx="190" ry="24" fill="url(#shadow)"/>'+polys.map(q=>'<polygon points="'+q.points+'" fill="'+q.fill+'" stroke="'+q.fill+'" stroke-width=".65"/>').join('')+'</svg>';
}
for(const p of [null,...data.projects])writeFileSync('public/sculptures/'+projectPosterName(p),poster(p));
