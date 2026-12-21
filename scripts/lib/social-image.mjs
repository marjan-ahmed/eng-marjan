// The 1200x630 link-preview image (og:image fallback) that `npm run init` makes for a new owner.
// It carries their name, brand, role and site address, so a shared link never shows the original owner's.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const cut=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s;

export function socialSvg({name,brand,role,siteUrl}){
 const n=cut(String(name).trim(),44),b=cut(String(brand).trim(),30),r=cut(String(role).trim(),70);
 let host='';try{host=new URL(siteUrl).host;}catch{}
 // Long names wrap onto two lines at the space nearest the middle. Serif text averages about 0.55 em per character,
 // so size the biggest line to fit the 1090px column.
 let lines=[n];
 if(n.length>22){
  const spaces=[...n.matchAll(/ /g)].map(m=>m.index);
  if(spaces.length){const mid=n.length/2,at=spaces.reduce((x,y)=>Math.abs(y-mid)<Math.abs(x-mid)?y:x);lines=[n.slice(0,at),n.slice(at+1)];}
 }
 const longest=Math.max(...lines.map(l=>l.length));
 const size=Math.max(40,Math.min(lines.length>1?96:120,Math.floor(1090/(longest*0.58))));
 const top=lines.length>1?250:300,gap=Math.round(size*1.1);
 const nameSvg=lines.map((l,i)=>'<text x="55" y="'+(top+Math.round(size*0.3)+i*gap)+'" font-family="Georgia,serif" font-size="'+size+'" fill="#141413">'+esc(l)+'</text>').join('');
 const roleY=top+Math.round(size*0.3)+(lines.length-1)*gap+80;
 const initial=esc((b[0]||n[0]||'?').toUpperCase());
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
  +'<rect width="1200" height="630" fill="#faf9f5"/>'
  +'<rect x="55" y="60" width="56" height="56" fill="#a8431f"/>'
  +'<text x="83" y="99" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#faf9f5">'+initial+'</text>'
  +'<text x="130" y="98" font-family="Helvetica,Arial,sans-serif" font-size="32" fill="#141413">'+esc(b)+'</text>'
  +'<rect x="55" y="150" width="1090" height="2" fill="#e3e0d5"/>'
  +nameSvg
  +'<text x="58" y="'+roleY+'" font-family="Helvetica,Arial,sans-serif" font-size="36" fill="#a8431f">'+esc(r)+'</text>'
  +'<rect x="55" y="560" width="1090" height="2" fill="#e3e0d5"/>'
  +'<text x="58" y="595" font-family="Helvetica,Arial,sans-serif" font-size="22" letter-spacing="2" fill="#5e5d59">'+esc(host.toUpperCase())+'</text>'
  +'</svg>';
}
