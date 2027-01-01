/* The look and the loose toys shared by the three 3D games (kid.html, monkey.html, mum.html). */
import * as THREE from './vendor/three.module.min.js';

/* Keeps bright toy colours bright without burning them out to white. */
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
`vec3 CustomToneMapping(vec3 c){
 c*=toneMappingExposure;c=max(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.1),0.);
 float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;
 float p=max(c.r,max(c.g,c.b));if(p<.72)return c;
 float d=.28,n=1.-d*d/(p+d-.72);c*=n/p;return mix(c,vec3(n),1.-1./(.12*(p-n)+1.));}`);

export const canvasTex=(w,h,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t};
/* grey pictures that make a surface look raised */
export const bump=(w,h,draw,rx,ry)=>{const t=canvasTex(w,h,draw,rx,ry);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t};
const grey=v=>`rgb(${v|0},${v|0},${v|0})`;
export const tileBump=(rx,ry)=>bump(128,128,g=>{g.fillStyle='#000';g.fillRect(0,0,128,128);for(let y=0;y<2;y++)for(let x=0;x<2;x++)[90,150,200,235,255].forEach((v,i)=>{g.fillStyle=grey(v);g.fillRect(x*64+2+i,y*64+2+i,60-2*i,60-2*i)})},rx,ry);
const weave=(rx,ry)=>bump(64,64,g=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=grey((x+y)%2?235:90);g.fillRect(x*4,y*4,4,4)}},rx,ry);
const strands=()=>bump(512,8,g=>{for(let i=0;i<512;i+=5){g.fillStyle=grey(90+Math.random()*130);g.fillRect(i,0,3+Math.random()*6,8)}},1,1);

/* box with soft edges, in the place of THREE.BoxGeometry */
export function rbox(w,h,d,r=.05){r=Math.min(r,w*.2,h*.2,d*.2);const x=w/2-r,y=h/2-r,s=new THREE.Shape();s.absarc(x,y,r*.5,0,Math.PI/2);s.absarc(-x,y,r*.5,Math.PI/2,Math.PI);s.absarc(-x,-y,r*.5,Math.PI,Math.PI*1.5);s.absarc(x,-y,r*.5,Math.PI*1.5,Math.PI*2);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-r,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r*.5,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-r)/2);return g}

/* soft dark patches where things touch the floor */
const blobTex=()=>canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,63);r.addColorStop(0,'rgba(60,35,25,.75)');r.addColorStop(.5,'rgba(60,35,25,.38)');r.addColorStop(1,'rgba(60,35,25,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const edgeTex=()=>canvasTex(8,64,g=>{const l=g.createLinearGradient(0,0,0,64);l.addColorStop(0,'rgba(60,35,25,.4)');l.addColorStop(1,'rgba(60,35,25,0)');g.fillStyle=l;g.fillRect(0,0,8,64)});
const paneTex=()=>canvasTex(128,128,g=>{for(let k=5;k>=0;k--){g.globalAlpha=k?.16:1;g.fillStyle='#fff';[[16,16],[70,16],[16,70],[70,70]].forEach(([a,b])=>g.fillRect(a-k,b-k,42+2*k,42+2*k))}});
const flatPlane=(w,d,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,...o}));m.rotation.x=-Math.PI/2;return m};
export const skyTex=()=>canvasTex(256,192,c=>{const l=c.createLinearGradient(0,0,0,192);l.addColorStop(0,'#6fc6ff');l.addColorStop(1,'#dcf5ff');c.fillStyle=l;c.fillRect(0,0,256,192);c.fillStyle='#a5dd86';c.beginPath();c.arc(60,262,110,0,7);c.fill();c.fillStyle='#86cf63';c.beginPath();c.arc(200,270,120,0,7);c.fill()});

const CHROME=new Set(['#c3ccd6','#dfe6ee','#9aa5b4']);
export function makeLook(renderer){
 renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.14;
 /* a small bright studio that shiny things reflect */
 const env=(()=>{const e=new THREE.Scene(),b=(c,k)=>{const m=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});m.color.multiplyScalar(k);return m},q=(w,h,c,k,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),b(c,k));o.position.set(...p);o.lookAt(0,0,0);e.add(o)};
  e.add(new THREE.Mesh(new THREE.BoxGeometry(20,12,20),[b('#fff3e6',.52),b('#fff3e6',.52),b('#fff8ee',.75),b('#fff0e2',.46),b('#fff6ee',.56),b('#fff3e6',.52)]));q(5,4,'#ffffff',3.2,[5,4.5,6]);q(3,4,'#d8efff',2.2,[-8,3,2]);q(6,1.2,'#fff4dd',2.4,[-1,5.5,3]);
  const g=new THREE.PMREMGenerator(renderer),t=g.fromScene(e,.03).texture;g.dispose();return t})();
 const all=[];let level=1;const keep=m=>{m.envMapIntensity=level;all.push(m);return m};
 const std=(c,o={})=>{const ch=CHROME.has(c);return keep(new THREE.MeshStandardMaterial({color:ch?'#e4e9ef':c,roughness:ch?.16:.48,metalness:ch?.95:0,envMap:env,...o}))};
 const cloth=weave(9,5),hairB=strands();
 const fabric=(c,o={})=>keep(new THREE.MeshPhysicalMaterial({color:c,roughness:.85,envMap:env,bumpMap:cloth,bumpScale:.5,sheen:.6,sheenRoughness:.5,sheenColor:new THREE.Color('#fff2d8'),...o}));
 const skin=(c,o={})=>keep(new THREE.MeshPhysicalMaterial({color:c,roughness:.52,envMap:env,sheen:.55,sheenRoughness:.45,sheenColor:new THREE.Color('#ff9a78'),...o}));
 const hair=(c,o={})=>std(c,{roughness:.36,bumpScale:1.1,bumpMap:hairB,...o});
 /* fluffy fur: thin see-through layers over the same shape. round: for balls, otherwise for arms and legs */
 function fur(m,c,{len=.05,n=26,layers=10,round=true,drop=.012}={}){const mt=keep(new THREE.MeshStandardMaterial({color:c,roughness:.9,envMap:env}));
  mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vSh;varying vec3 vFp;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvSh=float(gl_InstanceID+1)/${layers}.;vFp=position;transformed+=normal*${len.toFixed(4)}*vSh;transformed.y-=${drop.toFixed(4)}*vSh*vSh;`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSh;varying vec3 vFp;').replace('#include <map_fragment>',`
    vec3 fd=normalize(vFp),fa=abs(fd);vec2 fq=${round?`fa.x>fa.y&&fa.x>fa.z?fd.yz/fa.x+4.:fa.y>fa.z?fd.xz/fa.y+8.:fd.xy/fa.z`:`vec2(atan(vFp.x,vFp.z)*.55,vFp.y*5.)`};fq*=${n}.;
    vec2 fc=floor(fq);float fh=fract(sin(dot(fc,vec2(127.1,311.7)))*43758.5453),fg=fract(fh*57.31);
    float fr=length(fract(fq)-.5-(vec2(fh,fg)-.5)*.5*vSh)*2.;if(fr>1.35*(1.-vSh/(.45+.55*fg)))discard;
    diffuseColor.rgb*=mix(.62,1.22,vSh)*(.9+.2*fh);`)};
  mt.customProgramCacheKey=()=>`fur${len}|${n}|${layers}|${round}|${drop}`;
  const im=new THREE.InstancedMesh(m.geometry,mt,layers),I=new THREE.Matrix4();for(let i=0;i<layers;i++)im.setMatrixAt(i,I);im.frustumCulled=false;im.receiveShadow=true;im.raycast=()=>{};m.add(im);return im}
 const bt=blobTex(),et=edgeTex();let pt;
 return{env,std,fabric,skin,hair,fur,
  blob:(w,d,o=.6)=>flatPlane(w,d,{map:bt,opacity:o}),
  under(g,x,z,w,d,o=.7){const m=flatPlane(w,d,{map:bt,opacity:o});m.position.set(x,.022,z);g.add(m);return m},
  edge(g,w,z){const m=flatPlane(w,1.1,{map:et});m.position.set(0,.008,z+.55);g.add(m)},
  sunPatch(g,x,z,w=2,d=1.5,o=.2){pt=pt||paneTex();const m=flatPlane(w,d,{map:pt,color:'#ffd98a',opacity:o,blending:THREE.AdditiveBlending}),q=m.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)+(q.getY(i)<0?-.55:.1));m.position.set(x,.025,z);g.add(m);return m},
  sunLight(c='#fff0d2',k=2.35){const s=new THREE.DirectionalLight(c,k);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.radius=3.2;s.shadow.bias=-.0006;s.shadow.normalBias=.02;return s},
  /* dims every reflection, for the night */
  dim(k){if(Math.abs(k-level)<.004)return;level=k;all.forEach(m=>m.envMapIntensity=k)}}}

/* If the iPad can't keep up, draw a little less sharply instead of stuttering. */
export function pace(renderer){let pr=Math.min(devicePixelRatio,2),slow=.016;return{get ratio(){return pr},tick(dt){slow=slow*.985+dt*.015;if(slow>.027&&pr>1){pr=Math.max(1,pr-.35);slow=.016;renderer.setPixelRatio(pr);return true}return false}}}

/* Things that open, shake or light up when touched. open: what to do with 0..1; wob: what to do with a shake angle. */
export function makeTouch(ray){const list=[];return{list,
 add(o,f){const t={o,k:0,to:0,w:0,ph:0,on:()=>true,...f};list.push(t);return t},
 hit(){const c=list.filter(t=>t.on());const h=ray.intersectObjects(c.map(t=>t.o),true)[0];if(!h)return null;let o=h.object;for(;o;o=o.parent){const t=c.find(q=>q.o===o);if(t){if(t.open)t.to=t.to?0:1;t.w=1;t.ph=0;t.tap&&t.tap(t,h.point);return t}}return null},
 step(dt){list.forEach(t=>{if(t.open&&t.k!==t.to){t.k+=(t.to-t.k)*Math.min(1,dt*6);if(Math.abs(t.to-t.k)<.002)t.k=t.to;t.open(t.k)}if(t.w>0){t.w=Math.max(0,t.w-dt*.9);t.ph+=dt*13;t.wob&&t.wob(Math.sin(t.ph)*t.w*t.w)}})}}}

/* Loose toys: pick up, throw, bounce, roll.
   box(): [x0,x1,z0,z1]; solid(): round things they bounce off, {x,z,r,h,hit}. base: height of the toy's own origin when it lies on the floor. */
export function makeToys({box,solid=()=>[],knock=()=>{}}){const list=[],q=new THREE.Quaternion(),ax=new THREE.Vector3();
 const add=(o,f={})=>{const t={o,r:.2,base:.2,round:false,bounce:.55,v:new THREE.Vector3(),spin:new THREE.Vector3(),live:false,held:false,on:()=>true,...f};list.push(t);return t};
 const step=dt=>{const[x0,x1,z0,z1]=box();
  list.forEach(t=>{const p=t.o.position;if(t.held){const k=1/Math.max(dt,.008);if(t.last)t.v.lerp(ax.copy(p).sub(t.last).multiplyScalar(k),Math.min(1,dt*14));t.last=(t.last||new THREE.Vector3()).copy(p);return}
   if(!t.live||!t.on())return;
   t.v.y-=9.8*dt;p.addScaledVector(t.v,dt);
   if(p.y<t.base){const s=-t.v.y;p.y=t.base;if(s>.7){t.v.y=s*t.bounce;knock(s,t)}else t.v.y=0;const f=t.round?.985:.8;t.v.x*=f;t.v.z*=f;if(!t.round)t.spin.multiplyScalar(.4)}
   const on=p.y<t.base+.02;if(on){const f=Math.exp(-dt*(t.round?.9:7));t.v.x*=f;t.v.z*=f}
   if(p.x<x0){p.x=x0;t.v.x=Math.abs(t.v.x)*.6}if(p.x>x1){p.x=x1;t.v.x=-Math.abs(t.v.x)*.6}if(p.z<z0){p.z=z0;t.v.z=Math.abs(t.v.z)*.6}if(p.z>z1){p.z=z1;t.v.z=-Math.abs(t.v.z)*.6}
   solid().forEach(c=>{if(p.y-t.base>c.h)return;let dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);const R=c.r+t.r;if(d>=R)return;if(d<.001){dx=0;dz=1;d=1}dx/=d;dz/=d;p.x=c.x+dx*R;p.z=c.z+dz*R;const n=t.v.x*dx+t.v.z*dz;if(n<0){t.v.x-=1.6*n*dx;t.v.z-=1.6*n*dz;if(n<-.8)c.hit&&c.hit(t,-n)}});
   if(t.round){const s=Math.hypot(t.v.x,t.v.z);if(s>.01)t.o.quaternion.premultiply(q.setFromAxisAngle(ax.set(t.v.z/s,0,-t.v.x/s),s*dt/t.r))}
   else if(on){const k=Math.min(1,dt*9),r=t.o.rotation,up=a=>a-Math.round(a/(Math.PI*2))*Math.PI*2;r.x=up(r.x)*(1-k);r.z=up(r.z)*(1-k)}
   else{t.o.rotation.x+=t.spin.x*dt;t.o.rotation.z+=t.spin.z*dt}
   if(on&&Math.abs(t.v.y)<.01&&Math.hypot(t.v.x,t.v.z)<.03&&(t.round||Math.abs(t.o.rotation.x)+Math.abs(t.o.rotation.z)<.01)){t.live=false;t.v.set(0,0,0)}});
  /* toys push each other */
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.held||b.held||!a.on()||!b.on()||!(a.live||b.live))continue;const c=ax.copy(a.o.position).sub(b.o.position);c.y+=(a.r-a.base)-(b.r-b.base);const R=a.r+b.r,d=c.length();if(d>=R||d<.001)continue;c.divideScalar(d);const m=(R-d)/2;
   [[a,1],[b,-1]].forEach(([t,s])=>{t.o.position.x+=c.x*m*s;t.o.position.z+=c.z*m*s;t.live=true});const n=(a.v.x-b.v.x)*c.x+(a.v.z-b.v.z)*c.z;if(n<0){a.v.x-=n*c.x;a.v.z-=n*c.z;b.v.x+=n*c.x;b.v.z+=n*c.z;if(n<-.5)knock(-n,a)}}};
 const grab=t=>{t.held=true;t.live=false;t.last=null;t.v.set(0,0,0)};
 /* lift: how much of an upward flick also flies to the back of the room */
 const release=(t,lift=.35)=>{t.held=false;t.live=true;t.last=null;t.v.clampLength(0,8);t.v.z-=Math.max(0,t.v.y)*lift;t.spin.set(t.v.z*1.2,0,-t.v.x*1.2)};
 return{list,add,step,grab,release,pick(ray){const c=list.filter(t=>t.on());let best=null,bd=1e9;c.forEach(t=>{const p=ax.copy(t.o.position);p.y+=t.r-t.base;const d=ray.ray.distanceToPoint(p);if(d<Math.max(t.r*1.25,.24)&&d<bd){bd=d;best=t}});return best}}}
