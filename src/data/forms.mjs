// A single eight-sided ribbon with identical topology for every sculpture.
export const FORMS=['mark','gate','pin-arch','open-fold','flare-drop','folded-carton','branch-star','capsule-seed'];
export const ICONS=['mark','gateway','pin','page','orbit','parcel','branch','seed'];
const paths={
mark:[[-1.63,-1.26,.08],[-.78,1.38,.02],[.05,-.48,.15],[.94,1.25,-.08],[1.57,-1.27,-.18]],
gate:[[-1.45,-1.1,.05],[-1.42,1.02,.05],[-.48,1.02,-.1],[-.48,-.16,.12],[.47,-.16,.12],[.47,1.02,-.1],[1.42,1.02,.05],[1.45,-1.1,.05]],
'pin-arch':[[-.1,-1.5,.02],[-1.13,-.05,.15],[-1.18,.87,.05],[-.55,1.42,-.1],[.53,1.42,-.1],[1.17,.85,.05],[1.12,-.06,.15],[.13,-1.42,.02]],
'open-fold':[[-1.65,1.05,-.15],[-1.53,-.82,.14],[-.73,-.48,.3],[0,.1,-.1],[.72,-.48,.3],[1.53,-.82,.14],[1.65,1.05,-.15]],
'flare-drop':[[-.95,1.45,-.12],[-1.16,.61,.18],[-.46,.22,.35],[.6,.55,-.25],[1.14,-.22,-.12],[.38,-1.42,.1]],
'folded-carton':[[-1.42,.86,.04],[-1.42,-.76,.05],[0,-1.42,.1],[1.42,-.72,-.06],[1.42,.82,.02],[0,1.38,.2],[0,-.35,-.22]],
'branch-star':[[-1.45,-.94,.1],[-.64,.03,.15],[-1.34,1.12,-.03],[-.1,.52,.13],[.31,1.47,.05],[.32,.27,-.1],[1.48,-.81,.04]],
'capsule-seed':[[-.58,-1.25,.2],[-1.08,-.58,.05],[-.92,.55,-.14],[-.25,1.32,.05],[.72,1.06,.17],[1.08,.23,-.05],[.62,-.91,.1],[-.11,-1.25,.23]]
};
const N=48,S=8, cross=[[-.19,-.17],[.19,-.17],[.25,-.11],[.25,.11],[.19,.17],[-.19,.17],[-.25,.11],[-.25,-.11]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]), unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)}, cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function point(points,t){const x=t*(points.length-1),i=Math.min(points.length-2,Math.floor(x)),u=x-i,p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];return p1.map((v,k)=>.5*((2*v)+(-p0[k]+p2[k])*u+(2*p0[k]-5*v+4*p2[k]-p3[k])*u*u+(-p0[k]+3*v-3*p2[k]+p3[k])*u*u*u));}
export function vertices(form){const p=paths[form]||paths.mark,out=[];for(let i=0;i<=N;i++){const t=i/N,a=point(p,t),d=unit(sub(point(p,Math.min(1,t+.001)),point(p,Math.max(0,t-.001)))),n=unit([-d[1],d[0],0]),bin=unit(cross3(d,n));for(const [x,z] of cross){out.push(...a.map((v,k)=>v+n[k]*x+bin[k]*z));}}return out;}
export const faces=[];for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S,c=(i+1)*S+(j+1)%S,d=(i+1)*S+j;faces.push([a,b,c,d]);}for(let i=1;i<S-1;i++){faces.push([0,i+1,i]);faces.push([N*S,N*S+i,N*S+i+1]);}
export const triangles=faces.flatMap(f=>f.length===4?[f[0],f[1],f[2],f[0],f[2],f[3]]:f);
export const safeColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#C5591A';
export const formOf=p=>FORMS.includes(p?.morph)?p.morph:'mark';
export function projectPosterName(p){return p?'project-'+p.slug+'.svg':'mark.svg';}
