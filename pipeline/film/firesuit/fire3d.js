// Fire suit film: all original 3D. Suited driver, woven aramid fabric, meta-aramid molecule chain, melt-vs-char fibre test,
// exploded layer stack with heat particles. Clean studio look with floating labels.
import {THREE,PI,TAU,clamp,lerp,ss,mat,mesh,M,rbox,cyl,lights,flameTex,rng} from './kit.js';
import {studioScene} from './base.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limb(parent,a,b,r,m,r2){const A=V(...a),B=V(...b),d=B.clone().sub(A),len=d.length();const g=r2?new THREE.CylinderGeometry(r2,r,len,32,1):new THREE.CapsuleGeometry(r,Math.max(.01,len-r*.4),10,24);const o=mesh(g,m,null,parent);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
export function weaveTex(base='#1d3fae',line='#2c55d8',n=64){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);const s=256/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const o=(i+j)%2;x.fillStyle=o?line:base;x.fillRect(i*s,j*s+(o?0:s*.15),s*(o?1:.85),s*(o?.85:1));x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i*s,j*s,s,1)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
export function fabric(base,line,rep=6,opts={}){const t=weaveTex(base,line);t.repeat.set(rep,rep);const b=weaveTex('#808080','#d0d0d0');b.repeat.set(rep,rep);b.colorSpace=THREE.NoColorSpace;return mat(Object.assign({map:t,bumpMap:b,bumpScale:1.2,roughness:.85,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color(0xaabbee)},opts))}
// flames: additive billboards
const FT=flameTex();
export function flames(parent,n,area,seed=3,size=1){const R=rng(seed),list=[];for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:FT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color().setHSL(.05+R()*.05,1,.55)});const s=new THREE.Sprite(m);s.center.set(.5,.05);parent.add(s);
 list.push({s,x:(R()-.5)*area[0],z:(R()-.5)*area[1],y:area[2]??0,ph:R()*TAU,sp:6+R()*6,h:(.8+R()*1.2)*size})}
 return(t,k=1)=>{for(const f of list){const fl=.75+.25*Math.sin(t*f.sp+f.ph)+.1*Math.sin(t*f.sp*2.7+f.ph);f.s.visible=k>.02;f.s.position.set(f.x,f.y,f.z);f.s.scale.set(f.h*.42*k,f.h*fl*k,1);f.s.material.opacity=clamp(k)}}}
export function buildDriver(){
 const sc=studioScene('#343a55','#20253a','#14172a');sc.fog=new THREE.Fog(0x14172a,5,14);const Lt=lights(sc,0xfff3e2,0x86a8ff,2.6,4);
 const fl=mesh(new THREE.CircleGeometry(40,64),mat({color:0x161a2c,roughness:.7,metalness:.15}),[0,0,0],sc,[-PI/2,0,0]);fl.castShadow=false;fl.receiveShadow=true;
 const fire=new THREE.PointLight(0xff7a2a,0,12,1.6);fire.position.set(0,1,1.2);sc.add(fire);
 const G=new THREE.Group();sc.add(G);
 const suit=fabric('#183aa6','#2650d0',10),suitR=fabric('#c81e24','#e0383c',10),cuff=mat({color:0x101a40,roughness:.95}),white=fabric('#e9e9ee','#ffffff',10);
 // legs + boots
 const stripe=fabric('#e9e9ee','#ffffff',4);for(const z of[-.13,.13]){limb(G,[0,.95,z],[0,.52,z],.125,suit,.1);limb(G,[0,.52,z],[0,.12,z*1.05],.1,suit,.08);limb(G,[0,.93,z*1.95],[0,.16,z*1.68],.012,stripe,.012);mesh(new THREE.TorusGeometry(.072,.018,8,24),cuff,[0,.13,z*1.05],G,[PI/2,0,0]);
  mesh(rbox(.3,.11,.14,.05),mat({color:0x111216,roughness:.5}),[.06,.055,z*1.05],G);mesh(rbox(.31,.03,.15,.015),mat({color:0xd8232a,roughness:.5}),[.06,.012,z*1.05],G)}
 // torso (lathe) + red side panels, belt, zip, collar, epaulettes
 const prof=[[0,.9],[.23,.91],[.25,1.02],[.24,1.2],[.27,1.38],[.28,1.47],[.22,1.54],[.08,1.57],[0,1.57]].map(([x,y])=>new THREE.Vector2(x,y));
 const torso=mesh(new THREE.LatheGeometry(prof,48),suit,null,G);torso.scale.set(1,1,1.25);
 for(const z of[-1,1]){const p=mesh(new THREE.LatheGeometry(prof.slice(1,6),48,PI/2-.35+(z>0?PI:0),.7),suitR,null,G);p.scale.set(1.012,1,1.262)}
 mesh(new THREE.TorusGeometry(.215,.025,10,48),white,[0,1.03,0],G,[PI/2,0,0]).scale.set(1,1.25,1);
 mesh(new THREE.BoxGeometry(.012,.5,.02),mat({color:0xc9ccd4,metalness:.9,roughness:.25}),[.235,1.27,0],G,[0,0,-.03]);
 mesh(new THREE.CylinderGeometry(.075,.09,.08,32),white,[0,1.6,0],G);
 for(const z of[-.15,.15])mesh(rbox(.08,.025,.16,.012),suitR,[0,1.53,z],G,[z>0?.25:-.25,0,0]);
 // arms + gloves
 for(const z of[-.33,.33]){mesh(new THREE.SphereGeometry(.105,24,16),suit,[0,1.46,z],G);limb(G,[0,1.46,z],[.02,1.17,z*1.12],.09,suit,.078);limb(G,[.02,1.17,z*1.12],[.1,.93,z*1.12],.074,suit,.062);
  mesh(new THREE.TorusGeometry(.06,.016,8,24),cuff,[.1,.93,z*1.12],G,[PI/2,0,-.3]);mesh(new THREE.SphereGeometry(.07,20,14),mat({color:0x15161c,roughness:.7}),[.115,.86,z*1.12],G).scale.set(.9,1.4,.75)}
 // helmet
 const hm=mat({color:0xf2f3f6,roughness:.2,clearcoat:1,metalness:.1});mesh(new THREE.SphereGeometry(.16,48,32),hm,[.015,1.77,0],G);
 mesh(new THREE.SphereGeometry(.162,48,32,-.9,1.8,1.2,.6),mat({color:0x101420,roughness:.05,metalness:.7}),[.015,1.77,0],G,[0,PI/2,0]);
 mesh(new THREE.TorusGeometry(.158,.012,8,48),mat({color:0xd8232a}),[.015,1.77,0],G,[0,0,0]);
 // sleeve cutaway (right arm, shown at the end): concentric open shells
 const cut=new THREE.Group();cut.position.set(.06,1.2,.31);G.add(cut);const layers=[];
 const LC=[[0x1b3fb0,.08],[0xe8d7a6,.072],[0xd9c48a,.066],[0xf4f4f0,.06],[0xe9a58a,.054]];
 LC.forEach(([c,r],i)=>{const m=mat({color:c,roughness:.8,side:2,sheen:.6});const g=new THREE.CylinderGeometry(r,r,.28,48,1,true,0,TAU*.72);const o=mesh(g,m,null,cut);o.rotation.set(0,0,0);layers.push(o)});
 cut.visible=false;
 const fx=flames(sc,34,[1.4,1.0,0],5,1.3);
 const P=(o,x,y,z)=>{o.updateMatrixWorld(true);return o.localToWorld(new THREE.Vector3(x,y,z)).toArray()};
 return{sc,G,fx,fire,Lt,cut,layers,P}
}
export function buildWeave(){
 const sc=studioScene('#3a4466','#283152','#121628');lights(sc,0xfff1dc,0x8fb0ff,3,4);
 const G=new THREE.Group();sc.add(G);const yarn=mat({color:0xe6cf8f,roughness:.55,sheen:1,sheenColor:new THREE.Color(0xfff0c0)}),yarn2=mat({color:0xd8bd72,roughness:.55,sheen:1,sheenColor:new THREE.Color(0xfff0c0)});
 const N=14,S=.16,A=.035;const geos=[],geos2=[];
 for(let i=0;i<N;i++){const p=[],q=[];for(let k=0;k<=N*6;k++){const u=k/(N*6)*(N-1)*S-(N-1)*S/2;const ph=(u/S)*PI;p.push(V(u,A*Math.sin(ph+i*PI),(i-(N-1)/2)*S));q.push(V((i-(N-1)/2)*S,-A*Math.sin(ph+i*PI),u))}
  geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),N*12,.055,10));geos2.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),N*12,.055,10))}
 geos.forEach(g=>mesh(g,yarn,null,G));geos2.forEach(g=>mesh(g,yarn2,null,G));
 // fibres teased out of one yarn end
 const fib=new THREE.Group();G.add(fib);const fm=mat({color:0xf0dca0,roughness:.5,sheen:1});const R=rng(9);
 for(let i=0;i<24;i++){const a=R()*TAU,r=R()*.04;const p=[V((N-1)*S/2,0,0),V((N-1)*S/2+.25,Math.sin(a)*r*2,Math.cos(a)*r*2),V((N-1)*S/2+.6,Math.sin(a)*r*5,Math.cos(a)*r*5)];mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),20,.006,6),fm,[0,0,-((N-1)/2-6)*S],fib)}
 return{sc,G,fib}
}
export function buildMolecule(){
 const sc=studioScene('#28304e','#1b2140','#0b0e1c');lights(sc,0xffffff,0x9ab4ff,2.6,4);
 const G=new THREE.Group();sc.add(G);
 const C=mat({color:0x2b2e36,roughness:.35,metalness:.2}),O=mat({color:0xe0433a,roughness:.3}),Nn=mat({color:0x3a63e8,roughness:.3}),Hh=mat({color:0xf2f2f2,roughness:.3}),bond=mat({color:0xb9bfcc,roughness:.4,metalness:.3});
 const atom=(p,m,r)=>mesh(new THREE.SphereGeometry(r,24,16),m,p,G);const bnd=(a,b,r=.04)=>limb(G,a,b,r,bond,r);
 const ring=(cx,cy,rot)=>{const pts=[];for(let i=0;i<6;i++){const a=rot+i*TAU/6;pts.push([cx+Math.cos(a)*.42,cy+Math.sin(a)*.42,0])}pts.forEach((p,i)=>{atom(p,C,.12);bnd(p,pts[(i+1)%6],i%2?.035:.055)});return pts};
 // repeat unit: ring - NH - C(=O) - ring (meta positions), zig-zag
 let x=-6,y=0;const units=[];
 for(let k=0;k<6;k++){const r=ring(x,y,PI/6);const a=r[0],b=r[2];// meta: positions 1 and 3
  const n=[a[0]+.45,a[1]-.2,0];atom(n,Nn,.13);bnd(a,n);const h=[n[0]+.05,n[1]-.4,0];atom(h,Hh,.08);bnd(n,h,.03);
  const c=[n[0]+.45,n[1]+.22,0];atom(c,C,.12);bnd(n,c);const o=[c[0],c[1]+.45,0];atom(o,O,.13);bnd(c,o,.05);
  units.push(r);x=c[0]+.85;y=c[1]-.1+(k%2?.25:-.25)}
 return{sc,G}
}
export function buildFibres(){
 const sc=studioScene('#2a2f45','#1c2034','#0c0e16');const Lt=lights(sc,0xfff3e2,0x86a8ff,2.4,3.6);
 const fl=mesh(new THREE.PlaneGeometry(30,30),mat({color:0x20253a,roughness:.6}),[0,-1.6,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 const mk=(x,col)=>{const g=new THREE.CylinderGeometry(.16,.16,2.2,40,60,false);const m=mat({color:col,roughness:.5,sheen:.8});const o=mesh(g,m,[x,.4,0],sc);o.scale.y=.8;o.userData.p0=g.attributes.position.array.slice();return{o,m}};
 function meltGeo(o,u){const g=o.geometry,p=g.attributes.position.array,p0=o.userData.p0;for(let i=0;i<p.length;i+=3){const y=p0[i+1],h=Math.min(1,Math.max(0,(-y+1.1)/2.2));const k=u*Math.min(1,Math.max(0,(h-.15)/.85));const sm=k*k*(3-2*k);
   p[i+1]=y-sm*1.3*h;const sc=1+sm*1.4*(1-h)-sm*1.0*h*h+.25*Math.sin(y*9+p0[i]*20)*sm*h;p[i]=p0[i]*sc;p[i+2]=p0[i+2]*sc}g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const poly=mk(-.9,0xdfe6ee),nom=mk(.9,0xe8d08f);
 const drops=[];const dm=mat({color:0xdfe6ee,roughness:.2,transmission:.2});for(let i=0;i<5;i++)drops.push(mesh(new THREE.SphereGeometry(.07,16,12),dm,[-.9,-9,0],sc));
 const gP=new THREE.Group(),gN=new THREE.Group();gP.position.x=-.9;gN.position.x=.9;sc.add(gP,gN);
 const fxP=flames(gP,10,[.5,.4,-1.45],11,.9),fxN=flames(gN,10,[.5,.4,-1.45],13,.9);
 const char=new THREE.Color(0x1a1612),base=new THREE.Color(0xe8d08f);
 function set(t,heat,melt,charK,nFl){meltGeo(poly.o,melt);
  nom.m.color.copy(base).lerp(char,charK);nom.o.scale.set(1+.15*charK,1,1+.15*charK);
  drops.forEach((d,i)=>{const a=melt>.4?((t*1.3+i*.37)%1.2):-1;d.position.set(-.9+(i%2-.5)*.08,a<0?-9:-.45-a*a*4,0)});
  fxP(t,heat);fxN(t,nFl)}
 // place flame groups
 return{sc,set,poly,nom,Lt,fxP,fxN,posFix(){}}
}
export function buildStack(){
 const sc=studioScene('#3a4466','#283152','#121628');lights(sc,0xfff1dc,0x8fb0ff,3,4);
 const G=new THREE.Group();sc.add(G);
 const defs=[['OUTER SHELL','#1b3fb0','#2b55d0',.07],['INNER LAYER','#e6d29a','#f2e2b2',.09],['INNER LAYER','#dcc283','#ead49a',.09],['NOMEX UNDERWEAR','#f2f2ee','#ffffff',.06]];
 const L=defs.map(([n,a,b,th],i)=>{const o=mesh(rbox(3.0,th,2.2,.03),fabric(a,b,5),[0,0,0],G);return{o,n,th}});
 const skin=mesh(rbox(3.0,.5,2.2,.05),mat({color:0xe7a589,roughness:.55,sheen:.4}),[0,-1.1,0],G);
 const sensor=mesh(new THREE.CylinderGeometry(.18,.18,.04,32),mat({color:0x58d8ff,emissive:0x0a3a55,emissiveIntensity:.8,metalness:.6}),[0,-.83,0],G);
 const hm=mat({color:0xffa040,emissive:0xff5a10,emissiveIntensity:1.6}),N=260,hb=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,6),hm,N);hb.frustumCulled=false;G.add(hb);const R=rng(21),HP=[];for(let i=0;i<N;i++)HP.push({x:(R()-.5)*2.6,z:(R()-.5)*1.8,p:R(),s:R()});
 const fx=flames(G,22,[2.6,1.8,1.25],17,1.0);
 const d=new THREE.Object3D();
 function set(t,{spread=0,under=1,heat=0,pass=[.6,.45,.35,.25]}={}){ // spread 0 stacked .. 1 exploded
  let y=.8;const gap=lerp(.0,.42,spread);L.forEach((l,i)=>{l.o.visible=i<3||under>0;const yy=y-l.th/2;l.o.position.set(i===3?(1-under)*4:0,yy,0);y-=l.th+gap});
  const ys=L.map(l=>l.o.position.y);
  for(let i=0;i<N;i++){const h=HP[i];let ph=(t*.55+h.p)%1;let yy=1.25-ph*2.2;let alive=heat>0;let lim=-.85;
   for(let k=0;k<4;k++){if(k===3&&under<.5)continue;if(h.s>Math.pow(pass[0],k+1)*1.6){lim=Math.max(lim,ys[k]+.05);break}}
   if(yy<lim)alive=false;d.position.set(h.x,yy,h.z);d.scale.setScalar(alive?1:1e-4);d.updateMatrix();hb.setMatrixAt(i,d.matrix)}hb.instanceMatrix.needsUpdate=true;fx(t,heat)}
 return{sc,G,set,L,skin,sensor}
}

function annulusSector(ro,ri,a0,a1){const s=new THREE.Shape();s.absarc(0,0,ro,a0,a1,false);s.absarc(0,0,ri,a1,a0,true);s.closePath();return s}
export function buildSleeve(){
 const sc=studioScene('#3a4466','#283152','#121628');lights(sc,0xfff1dc,0x8fb0ff,3.2,4);
 const G=new THREE.Group();sc.add(G);G.rotation.set(0,0,0);
 const defs=[['OUTER SHELL','#1b3fb0','#2b55d0',1.0,.86],['INNER LAYER','#e6d29a','#f2e2b2',.86,.76],['INNER LAYER','#dcc283','#ead49a',.76,.68],['NOMEX UNDERWEAR','#f2f2ee','#ffffff',.68,.61]];
 const layers=defs.map(([n,a,b,ro,ri],i)=>{const g=new THREE.ExtrudeGeometry(annulusSector(ro,ri,.35*PI,2.0*PI+.35*PI-.55*PI),{depth:3,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:64});g.translate(0,0,-1.5);
  const o=mesh(g,fabric(a,b,3),null,G);o.rotation.y=PI/2;return{o,n,ro,ri}});
 const skin=mesh(new THREE.CylinderGeometry(.6,.6,3,64),mat({color:0xe7a589,roughness:.55,sheen:.4}),null,G,[0,0,PI/2]);
 const hm=mat({color:0xffa040,emissive:0xff5a10,emissiveIntensity:1.6}),N=160,hb=new THREE.InstancedMesh(new THREE.SphereGeometry(.03,8,6),hm,N);hb.frustumCulled=false;sc.add(hb);const R=rng(33),HP=[];for(let i=0;i<N;i++)HP.push({x:(R()-.5)*2.6,a:R()*TAU,p:R(),s:R()});
 const d=new THREE.Object3D();
 function set(t,{tele=1,heat=0}={}){layers.forEach((l,i)=>{const sh=tele*(.55*(4-i));l.o.position.x=sh*.5;l.o.scale.set(1,1,1);l.o.position.x=-sh*.45});skin.position.x=0;
  for(let i=0;i<N;i++){const h=HP[i];const ph=(t*.6+h.p)%1;const r=1.9-ph*1.6;const lim=[.98,.84,.74,.66][Math.min(3,Math.floor(h.s*4.6))]||.62;const al=heat>0&&r>lim;d.position.set(h.x,Math.sin(h.a)*r,Math.cos(h.a)*r);d.scale.setScalar(al?1:1e-4);d.updateMatrix();hb.setMatrixAt(i,d.matrix)}hb.instanceMatrix.needsUpdate=true}
 return{sc,G,set,layers,skin}
}
