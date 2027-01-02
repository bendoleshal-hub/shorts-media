// Power-to-weight film: (1) two identical stock cars with the same engine launch side by side, one carrying a stack of
// extra weight blocks on its trunk; (2) a post-race inspection platform: four flush scale pads (one cut away to show its
// load cell) that the car rolls onto, with glowing cells. Units ~metres. Car nose = +x.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
import {gl,env} from './base.js';
import {stockCar,buildTrack} from './plate3d.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// engine block: a simple V8 shape (block, two heads, intake) that can show through a cut hood
function engine(){const g=new THREE.Group();const iron=mat({color:0x8d949e,metalness:.75,roughness:.35}),red=mat({color:0xd6302b,metalness:.3,roughness:.35}),dk=M.dark();
 mesh(rbox(.9,.36,.5,.04),iron,[0,.18,0],g);for(const z of[.2,-.2]){const h=mesh(rbox(.86,.14,.2,.03),red,[0,.42,z],g);h.rotation.x=z>0?-.5:.5}
 mesh(rbox(.7,.12,.24,.03),iron,[0,.5,0],g);mesh(cyl(.13,.1,24),dk,[0,.62,0],g);
 for(let i=0;i<4;i++)for(const z of[.36,-.36])mesh(cyl(.035,.18,10),M.alu(),[-.3+i*.2,.34,z],g,[PI/2,0,0]);return g}
function weights(n){const g=new THREE.Group();const lead=mat({color:0x9aa3b0,metalness:.6,roughness:.35}),strap=mat({color:0xffb020,roughness:.6});
 for(let i=0;i<n;i++){const row=i%3,lay=Math.floor(i/3);mesh(rbox(.36,.2,.9,.03),lead,[-row*.4,.1+lay*.21,0],g)}
 const lay=Math.ceil(n/3);for(const x of[0,-.8])mesh(rbox(.06,lay*.21+.03,.94,.01),strap,[x,lay*.21/2,0],g);return g}
export function raceScene(){
 const T=buildTrack();const sc=T.sc;
 // the two cars: A (light, blue) near lane z=1.3, B (heavy, red) far lane z=-2.2
 const A=stockCar(0x1f49e0,'5','#ffffff',0xffc93c),B=stockCar(0xc4141c,'9','#ffffff',0xffffff);T.A=A;T.B=B;A.position.set(0,0,1.3);B.position.set(0,0,-2.2);T.world.add(A,B);
 // x-ray engine bay: a dark cut-out on each hood with the engine rising through it
 for(const c of[A,B]){const e=engine();e.position.set(1.62,.52,0);e.scale.setScalar(.95);c.add(e);c.eng=e;
  const glow=new THREE.Mesh(new THREE.TorusGeometry(.62,.025,8,48),new THREE.MeshBasicMaterial({color:0xffc93c}));glow.rotation.x=PI/2;glow.scale.set(1,.62,1);glow.position.set(1.62,.86,0);c.add(glow);c.glow=glow}
 const wb=weights(9);wb.position.set(-1.35,1.25,0);B.add(wb);T.wb=wb;
 // start line
 mesh(new THREE.PlaneGeometry(.4,9),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}),[2.75,.015,-.5],T.world,[-PI/2,0,0]).castShadow=false;
 // air streaks behind the cars when moving
 T.set=(t,o={})=>{const s=Math.max(0,o.run??0);const aA=2.6,aB=1.55;const xA=.5*aA*s*s,xB=.5*aB*s*s;A.position.x=xA;B.position.x=xB;A.spin(xA/.34);B.spin(xB/.34);
  const sh=o.shake??0;A.body.position.y=Math.sin(t*40)*.004*sh;B.body.position.y=Math.cos(t*37)*.004*sh;
  A.glow.visible=B.glow.visible=(o.glow??0)>0;A.glow.material.opacity=B.glow.material.opacity=o.glow??0;A.glow.material.transparent=B.glow.material.transparent=true;
  wb.visible=o.weights!==false;return{xA,xB}};
 return T}
// ---------------- inspection platform ----------------
export function scaleScene(){
 const sc=new THREE.Scene();sc.background=backdrop('#5a6a94','#3d4870','#1a2140');sc.environment=env;sc.environmentIntensity=.9;
 const L=lights(sc,0xfff1dc,0x9fb6ff,3.6,3.2);L.k.position.set(5,10,8);const c=L.k.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;sc.add(new THREE.HemisphereLight(0xdfe8ff,0x3a3f4a,.7));
 const S={sc};
 // garage floor (light grey epoxy) + yellow platform outline
 mesh(new THREE.BoxGeometry(40,.1,20),mat({color:0x6c737e,roughness:.6,metalness:.05}),[0,-.05,0],sc);
 const yl=mat({color:0xffc93c,roughness:.5});for(const z of[1.6,-1.6])mesh(new THREE.BoxGeometry(6.2,.012,.1),yl,[0,.006,z],sc);for(const x of[3.1,-3.1])mesh(new THREE.BoxGeometry(.1,.012,3.3),yl,[x,.006,0],sc);
 // four flush pads with a load cell inside; pad 0 (front, near side) is see-through
 S.pads=[];const padM=mat({color:0x2d323b,metalness:.6,roughness:.4});
 const P=[[1.55,.83],[1.55,-.83],[-1.6,.83],[-1.6,-.83]];
 P.forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);sc.add(g);
  const see=mat({color:0xbfd3f5,metalness:.1,roughness:.15,transparent:true,opacity:.22,depthWrite:false});
  if(i===0){mesh(rbox(1.0,.16,.72,.015),see,[0,.08,0],g);const edge=mat({color:0xffc93c,roughness:.5});for(const[ex,ez,lx,lz]of[[0,.36,1.0,.03],[0,-.36,1.0,.03],[.5,0,.03,.72],[-.5,0,.03,.72]])mesh(new THREE.BoxGeometry(lx,.02,lz),edge,[ex,.16,ez],g)}
  else mesh(rbox(1.0,.16,.72,.015),padM,[0,.08,0],g);
  mesh(rbox(.9,.03,.62,.01),padM,[0,.02,0],g);mesh(rbox(.92,.025,.64,.01),M.alu(),[0,.145,0],g).visible=i!==0;
  if(i===0)mesh(rbox(.92,.02,.64,.01),see,[0,.145,0],g);
  const glowM=new THREE.MeshStandardMaterial({color:0xffc93c,emissive:0xffa400,emissiveIntensity:.25,roughness:.4});
  const cell=mesh(cyl(.13,.09,28),glowM,[0,.08,0],g);g.glow=glowM;g.cell=cell;S.pads.push(g)});
 const car=stockCar(0x1f49e0,'5','#ffffff',0xffc93c);car.position.y=.16;sc.add(car);S.car=car;
 S.set=(t,o={})=>{const x=o.x??0;car.position.x=x;car.spin(x/.34);const on=o.on??1;
  S.pads.forEach((p,i)=>{const px=p.position.x,wx=x+(i<2?1.55:-1.6);const k=clamp(1-Math.abs(wx-px)/.5)*on;p.glow.emissiveIntensity=.25+1.9*k*(o.pulse?(.85+.15*Math.sin(t*10+i)):1);p.glow.color.set(o.red?0xff4a3a:0xffc93c);p.glow.emissive.set(o.red?0xd01a10:0xffa400);p.cell.scale.y=1-.25*k})};
 {const rm=mat({color:0x3a4049,metalness:.5,roughness:.5});for(const z of[.83,-.83]){const r=mesh(new THREE.BoxGeometry(.9,.03,.62),rm,[-2.55,.075,z],sc);r.rotation.z=-.17}}
 S.P=P;return S}
