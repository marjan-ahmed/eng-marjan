import * as T from 'three';
import {vertices,triangles,safeColor} from './forms.mjs';
export function mount(slot,initial,onLost){
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.98,2.98,2.24,-2.24,.1,20);camera.position.z=8;
const geometry=new T.BufferGeometry(),positions=new Float32Array(vertices(initial.form));geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setIndex(triangles);geometry.computeVertexNormals();
const material=new T.MeshStandardMaterial({color:safeColor(initial.color),roughness:.42,metalness:.12,side:T.DoubleSide});
const mesh=new T.Mesh(geometry,material);mesh.rotation.set(.12,-.28,0);scene.add(mesh);scene.add(new T.HemisphereLight(0xffffff,0x8a6956,2.25));const key=new T.DirectionalLight(0xffffff,3.1);key.position.set(-3,5,5);scene.add(key);const rim=new T.DirectionalLight(0xffffff,1.2);rim.position.set(4,-1,3);scene.add(rim);
slot.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
let raf=0,alive=true,visible=true,from=positions.slice(),to=positions.slice(),fromColor=material.color.clone(),toColor=material.color.clone(),started=0,active=false;
function draw(){if(alive&&!document.hidden&&visible)renderer.render(scene,camera);}
function resize(){if(!alive)return;const w=slot.parentElement.clientWidth,h=slot.parentElement.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.left=-2.24*w/h;camera.right=2.24*w/h;camera.updateProjectionMatrix();draw();}}
const ro=new ResizeObserver(resize);ro.observe(slot.parentElement);
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
function frame(t){raf=0;if(!alive||document.hidden||!visible)return;const x=Math.min(1,(t-started)/650),k=x*x*(3-2*x);for(let i=0;i<positions.length;i++)positions[i]=from[i]+(to[i]-from[i])*k;geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals();material.color.copy(fromColor).lerp(toColor,k);draw();if(x<1)raf=requestAnimationFrame(frame);else active=false;}
function resume(){if(!alive||document.hidden||!visible)return;if(active){stop();started=performance.now();from=positions.slice();fromColor=material.color.clone();raf=requestAnimationFrame(frame);}else draw();}
const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume();else stop();});io.observe(slot.parentElement);
const visibility=()=>document.hidden?stop():resume();document.addEventListener('visibilitychange',visibility);
function dispose(){if(!alive)return;alive=false;stop();ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();dispose();onLost();},{once:true});
resize();
return {select(p){stop();from=positions.slice();to=new Float32Array(vertices(p.form));fromColor=material.color.clone();toColor=new T.Color(safeColor(p.color));active=true;resume();},dispose};
}
