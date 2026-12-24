// Seat belt film: Stapp's water-braked rocket sled + an inertia-reel seat belt retractor (cutaway). Original geometry.
import {THREE,PI,TAU,clamp,lerp,ss,mat,mesh,M,rbox,cyl,balls,lights,flameTex,rng} from './kit.js';
import {env,studioScene} from './base.js';

export function buildSled(){
 const sc=studioScene('#b9c7dc','#9fb0c9','#6f7f99');sc.fog=new THREE.Fog(0xaab8cc,40,120);lights(sc,0xfff1dc,0x9fb8ff,3.4,3);
 const ground=mesh(new THREE.PlaneGeometry(400,200),mat({color:0xc9b48c,roughness:.95}),[0,-.02,0],sc,[-PI/2,0,0]);ground.castShadow=false;
 const bed=mesh(new THREE.BoxGeometry(400,.25,3.2),mat({color:0xb3aea4,roughness:.9}),[0,.1,0],sc);bed.castShadow=false;
 for(const z of[-.95,.95]){mesh(new THREE.BoxGeometry(400,.22,.16),M.iron(),[0,.33,z],sc)}
 // water trough between the rails, starting at x=0
 const tr=mesh(new THREE.BoxGeometry(60,.18,1.3),mat({color:0x8a8f99,roughness:.7}),[30,.24,0],sc);
 const wat=mesh(new THREE.PlaneGeometry(59.6,1.12),mat({color:0x3d86c6,roughness:.08,metalness:.1,transparent:true,opacity:.9,emissive:0x0d2c55,emissiveIntensity:.4}),[30,.34,0],sc,[-PI/2,0,0]);wat.receiveShadow=true;
 for(let i=0;i<14;i++)mesh(new THREE.BoxGeometry(.12,.3,1.36),mat({color:0x9b9a94}),[i*4.5+.2,.28,0],sc);
 // sled
 const S=new THREE.Group();sc.add(S);
 const red=mat({color:0xd23a2a,roughness:.35,clearcoat:.8}),white=mat({color:0xf3f1ea,roughness:.4});
 mesh(rbox(3.6,.55,1.9,.08),red,[0,.95,0],S);mesh(rbox(3.62,.18,1.92,.06),white,[0,1.1,0],S);
 mesh(new THREE.BoxGeometry(3.0,.12,.3),M.dark(),[0,.55,.95],S);mesh(new THREE.BoxGeometry(3.0,.12,.3),M.dark(),[0,.55,-.95],S); // slippers on rails
 for(const x of[-1.2,1.2])for(const z of[-.95,.95])mesh(new THREE.BoxGeometry(.3,.4,.12),M.dark(),[x,.68,z],S);
 // seat frame + rider
 const seat=new THREE.Group();seat.position.set(.7,1.25,0);S.add(seat);
 mesh(new THREE.BoxGeometry(.12,1.5,1.0),M.alu(),[-.45,.75,0],seat);mesh(new THREE.BoxGeometry(.9,.1,.9),M.alu(),[-.05,.12,0],seat);
 for(const z of[-.55,.55])mesh(cyl(.04,1.7,10),M.alu(),[-.25,.8,z],seat,[0,0,-.35]);
 const suit=mat({color:0xe6e1d2,roughness:.7});mesh(new THREE.CapsuleGeometry(.24,.55,6,12),suit,[-.2,.75,0],seat,[0,0,-.12]);
 mesh(new THREE.SphereGeometry(.2,20,14),mat({color:0xf2f2ee,metalness:.3,roughness:.3}),[-.15,1.35,0],seat);
 mesh(new THREE.CapsuleGeometry(.1,.5,4,8),suit,[.3,.3,.18],seat,[0,0,PI/2.4]);mesh(new THREE.CapsuleGeometry(.1,.5,4,8),suit,[.3,.3,-.18],seat,[0,0,PI/2.4]);
 // rockets at the back
 const ft=flameTex(),fm=new THREE.MeshBasicMaterial({map:ft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:2});const flames=[];
 for(const [y,z] of[[.85,-.45],[.85,.45],[1.2,0],[.85,0]]){mesh(cyl(.17,.9,20),M.iron(),[-2.1,y,z],S,[0,0,PI/2]);const f=new THREE.Mesh(new THREE.PlaneGeometry(.55,2.6),fm);f.position.set(-3.7,y,z);f.rotation.z=-PI/2;S.add(f);const f2=f.clone();f2.rotation.x=PI/2;S.add(f2);flames.push(f,f2)}
 // scoop under the front: dips into the trough on braking
 const scoop=new THREE.Group();scoop.position.set(1.55,.62,0);S.add(scoop);mesh(new THREE.BoxGeometry(.55,.08,.9),M.polished(),[.0,-.15,0],scoop,[0,0,.5]);mesh(new THREE.BoxGeometry(.08,.45,.9),M.polished(),[-.18,.05,0],scoop);
 // spray
 const spm=mat({color:0xe9f3ff,roughness:.2,transparent:true,opacity:.85});const N=1600,sp=balls(N,.05,spm,sc),R=rng(7),P=[];for(let i=0;i<N;i++)P.push({t0:R(),vx:6+R()*12,vy:2+R()*6,vz:(R()-.5)*7,s:.6+R()*1.4});
 // x(t): cruise at v0 until tb, then stop over T s
 const v0=24,T=1.4;
 function xAt(t,tb){const u=t-tb;return u<0?v0*u:(u<T?v0*(u-u*u/(2*T)):v0*T/2)}
 function set(t,tb,{fire=true}={}){const x=xAt(t,tb),u=t-tb;S.position.x=x;const braking=u>0&&u<T+.2;
  const fk=fire&&u<.1?1:0;flames.forEach((f,i)=>{f.visible=fk>0;f.scale.set(1,.85+.3*Math.sin(t*60+i),1)});
  scoop.rotation.z=braking||u>=T?-.0:0;scoop.position.y=u>-0.05?.5:.62;
  S.rotation.z=braking?-.02*Math.sin(PI*clamp(u/T)):0;
  for(let i=0;i<N;i++){const p=P[i],te=tb+p.t0*T*1.05;const a=t-te;if(a<0||a>1.1||te>tb+T){sp.put(i,0,-9,0,0);continue}const ex=xAt(te,tb)+1.7,vScale=1-clamp((te-tb)/T);sp.put(i,ex+p.vx*vScale*a+3*a,.45+p.vy*(.4+vScale)*a-4.9*a*a,p.vz*a*(.5+vScale),p.s*(1-a/1.1)*(.6+vScale))}
  sp.done();return x}
 return{sc,S,set,xAt,v0,T}
}

function gearShape(n,ro,ri,hole=.12){const s=new THREE.Shape();for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+.82)/n*TAU,a2=(i+1)/n*TAU;const p=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];const A=p(a0,ri),B=p(a1,ro),C=p(a1+.0001,ri);if(i===0)s.moveTo(...A);else s.lineTo(...A);s.lineTo(...B);s.lineTo(...p(a1+.02,ri));s.lineTo(...p(a2,ri))}s.closePath();const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h);return s}

export function buildRetractor(){
 const sc=studioScene('#56648c','#3d4872','#1b2342');lights(sc,0xfff3e2,0x86a8ff,3.2,4);
 const fl=mesh(new THREE.PlaneGeometry(40,40),mat({color:0x283152,roughness:.55,metalness:.1}),[0,-1.75,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 const G=new THREE.Group();sc.add(G);
 // bracket housing: back plate + two side plates (front one is see-through: cutaway)
 const steel=mat({color:0x9aa1ad,metalness:.8,roughness:.35});
 mesh(rbox(1.9,2.9,.08,.1),steel,[0,-.15,-.62],G);
 mesh(rbox(1.9,2.9,.08,.1),steel,[0,-.15,-.55],G,[0,0,0]);
 const glass=mat({color:0xbfd4ff,metalness:.2,roughness:.15,transparent:true,opacity:.16,depthWrite:false});mesh(rbox(1.9,2.9,.06,.1),glass,[0,-.15,.62],G);
 mesh(new THREE.BoxGeometry(1.9,.1,1.24),steel,[0,-1.55,0],G);
 // spool axle + webbing roll
 const spool=new THREE.Group();spool.position.set(0,.25,0);G.add(spool);
 mesh(cyl(.07,1.4,16),M.chrome(),[0,0,0],spool,[PI/2,0,0]);
 const roll=mesh(cyl(1,1,64),mat({color:0x2a2f3a,roughness:.85}),[0,0,0],spool,[PI/2,0,0]);
 // stripes on the roll so you can see it turn
 const stripes=[];for(let i=0;i<6;i++){const s=mesh(new THREE.BoxGeometry(.03,.02,.96),mat({color:0x4a5263,roughness:.8}),[0,0,0],spool);stripes.push([s,i/6*TAU])}
 const flange=mat({color:0xb8bfca,metalness:.85,roughness:.3});mesh(cyl(.66,.04,64),flange,[0,0,-.49],spool,[PI/2,0,0]);
 // toothed ratchet gear on the front end
 const gear=mesh(new THREE.ExtrudeGeometry(gearShape(14,.64,.5),{depth:.08,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1}),mat({color:0xd9a23a,metalness:.85,roughness:.28}),[0,0,.5],spool);
 // spiral rewind spring behind (on the back plate)
 {const p=[];for(let i=0;i<=400;i++){const a=i/400*7*TAU,r=.08+.5*i/400;p.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),600,.012,6),mat({color:0x58d8ff,metalness:.6,roughness:.3,emissive:0x0b3a55,emissiveIntensity:.6}),[0,.25,-.7],G)}
 // strap from the roll up and out of the top
 const strap=mesh(new THREE.BoxGeometry(1,1,1),mat({color:0x30353f,roughness:.9}),[0,0,0],G);
 const strapLines=[];for(let i=0;i<10;i++){strapLines.push(mesh(new THREE.BoxGeometry(.03,.012,.9),mat({color:0x555d6e}),[0,0,0],G))}
 // pendulum (inertia weight) + pawl (hook), on the front plane
 const pend=new THREE.Group();pend.position.set(.58,-.62,.6);G.add(pend);
 mesh(cyl(.035,.42,12),M.chrome(),[0,-.21,0],pend);const bob=mesh(new THREE.SphereGeometry(.13,24,16),mat({color:0xe04b3a,metalness:.4,roughness:.3}),[0,-.46,0],pend);
 mesh(cyl(.12,.05,24,.16),M.chrome(),[0,.03,0],pend); // cap the pawl sits on
 
 const pawl=new THREE.Group();pawl.position.set(.8,-.42,.62);G.add(pawl);
 {const s=new THREE.Shape();s.moveTo(0,-.04);s.lineTo(-.42,-.03);s.lineTo(-.5,.06);s.lineTo(-.40,.05);s.lineTo(0,.04);s.closePath();mesh(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),mat({color:0x58d8ff,metalness:.7,roughness:.25}),[0,0,-.03],pawl)}
 mesh(cyl(.045,.12,12),M.chrome(),[0,0,0],pawl,[PI/2,0,0]);
 let R0=.5;
 function set({out=0,swing=0,lift=0,shake=0}={}){ // out: strap length pulled (units), swing rad, lift 0..1
  const r=Math.max(.38,.56-out*.035);R0=r;roll.scale.set(r,.9,r);const ang=out/r*.9;spool.rotation.z=-ang;stripes.forEach(([s,a0])=>{const a=a0;s.position.set(Math.cos(a)*r*.999,Math.sin(a)*r*.999,0);s.rotation.z=a+PI/2});
  const top=2.6;strap.scale.set(.025,top-.25,.9);strap.position.set(r-.0125,.25+(top-.25)/2,0);
  strapLines.forEach((s,i)=>{const y=.25+((i*.32+out*1.0)%(top-.25));s.position.set(r+.005,y,0);s.visible=y<top-.05});
  pend.rotation.z=swing;pawl.rotation.z=.25-lift*.45;G.position.x=shake;
 }
 return{sc,G,set,gear,pawl,pend,spool,strapTop:()=>[0.5,2.4,0]}
}
