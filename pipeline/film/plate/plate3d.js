// Restrictor plate film: stock car, banked track with catch fence, and a carburetor / restrictor plate / intake cutaway.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights,flameTex,CREAM} from './kit.js';
import {gl,env} from './base.js';
gl.localClippingEnabled=true;
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// ---------------- stock car (length 5 along x, nose +x, width 1.9 along z) ----------------
export function stockCar(color=0xc4141c,num='7',numCol='#ffffff',stripe=0xffffff){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const P=[[-2.5,.24],[2.42,.24],[2.56,.42],[2.44,.62],[1.0,.8],[.28,1.22],[-.92,1.26],[-1.92,.9],[-2.46,.88],[-2.52,.5]];
 const s=new THREE.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const eg=new THREE.ExtrudeGeometry(s,{depth:1.78,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:3,curveSegments:4});eg.translate(0,0,-.89);
 const paint=mat({color,metalness:.25,roughness:.32,clearcoat:1,clearcoatRoughness:.06});mesh(eg,paint,null,body);
 const glass=mat({color:0x0b1020,metalness:.4,roughness:.08,clearcoat:1});
 // side windows
 const sw=new THREE.Shape();[[.9,.84],[.3,1.17],[-.86,1.21],[-1.7,.92]].forEach(([x,y],i)=>i?sw.lineTo(x,y):sw.moveTo(x,y));sw.closePath();
 for(const z of[.975,-.975]){const m=mesh(new THREE.ShapeGeometry(sw),glass,[0,0,z],body);if(z<0)m.rotation.y=PI}
 // windshield + rear window as tilted quads
 const quad=(a,b,w)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const m=mesh(new THREE.PlaneGeometry(L,w),glass,[(a[0]+b[0])/2,(a[1]+b[1])/2+.012,0],body);m.rotation.set(-PI/2,0,Math.atan2(b[1]-a[1],b[0]-a[0]),'YZX');return m};
 {const m=quad([1.0,.82],[.3,1.24],1.55);const m2=quad([-.95,1.28],[-1.9,.92],1.5)}
 // spoiler
 mesh(rbox(.06,.26,1.86,.02),mat({color:0x1a1c22,metalness:.4,roughness:.4}),[-2.42,1.0,0],body,[0,0,-.35]);
 // grille, headlight decals, black rocker panels
 mesh(rbox(.04,.22,1.3,.02),M.black(),[2.5,.42,0],body,[0,0,.5]);for(const z of[.62,-.62])mesh(rbox(.3,.08,.34,.03),mat({color:0xffe08a,roughness:.3,emissive:0x332200}),[2.38,.6,z],body,[0,0,-.12]);for(const z of[.93,-.93])mesh(rbox(3.6,.14,.04,.02),M.black(),[-.1,.3,z],body);
 // splitter
 mesh(rbox(.5,.04,1.9,.02),M.black(),[2.45,.24,0],body);
 // roof stripe + door numbers
 mesh(rbox(2.1,.02,.32,.01),mat({color:stripe,roughness:.4,clearcoat:1}),[-.3,1.28,0],body,[0,0,-.03]);
 const nt=canvasTex(256,256,(x,w,h)=>{x.fillStyle='rgba(255,255,255,0)';x.clearRect(0,0,w,h);x.fillStyle='#ffffff';x.beginPath();x.arc(128,128,118,0,TAU);x.fill();x.fillStyle='#111';x.font='900 170px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,128,138)});
 for(const z of[.982,-.982]){const m=mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.4}),[-.05,.58,z],body);if(z<0)m.rotation.y=PI}
 const rt=canvasTex(256,256,(x)=>{x.fillStyle='#fff';x.font='900 200px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(num,128,140)});
 {const m=mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshStandardMaterial({map:rt,transparent:true,roughness:.4}),[-.45,1.3,0],body);m.rotation.set(-PI/2,0,-PI/2)}
 // wheels
 g.wheels=[];const tire=M.rubber(),rim=mat({color:0x8d939c,metalness:.9,roughness:.3});
 for(const x of[1.55,-1.6])for(const z of[.83,-.83]){const w=new THREE.Group();w.position.set(x,.34,z);mesh(cyl(.34,.3,32),tire,null,w,[PI/2,0,0]);mesh(cyl(.2,.31,20),rim,null,w,[PI/2,0,0]);for(let i=0;i<5;i++){const a=i/5*TAU;mesh(rbox(.04,.16,.02,.01),M.dark(),[Math.cos(a)*.1,Math.sin(a)*.1,z>0?.16:-.16],w,[0,0,a])}g.add(w);g.wheels.push(w)}
 g.spin=a=>g.wheels.forEach(w=>w.rotation.z=-a);g.body=body;return g}
// ---------------- track with SAFER wall and catch fence ----------------
export function buildTrack(){
 const sc=new THREE.Scene();sc.background=backdrop('#8fa6cf','#b9c6dd','#6e7a93');sc.environment=env;sc.environmentIntensity=.9;sc.fog=new THREE.Fog(0xaeb9cf,40,140);
 const L=lights(sc,0xfff1dc,0x9fb6ff,3.6,3);L.k.position.set(10,16,12);const c=L.k.shadow.camera;c.left=c.bottom=-18;c.right=c.top=18;c.far=60;sc.add(new THREE.HemisphereLight(0xdfe8ff,0x404650,.7));
 const T={sc,L};const world=new THREE.Group();sc.add(world);T.world=world;
 const asph=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#3b3e44';x.fillRect(0,0,w,h);const R=rng(7);for(let i=0;i<9000;i++){const v=40+R()*50|0;x.fillStyle=`rgb(${v},${v+2},${v+6})`;x.fillRect(R()*w,R()*h,2,2)}});asph.wrapS=asph.wrapT=THREE.RepeatWrapping;asph.repeat.set(40,4);
 const road=mesh(new THREE.PlaneGeometry(200,16),new THREE.MeshStandardMaterial({map:asph,roughness:.85}),[0,0,0],world,[-PI/2,0,0]);road.castShadow=false;
 const grass=mesh(new THREE.PlaneGeometry(240,60),new THREE.MeshStandardMaterial({color:0x4f8a3c,roughness:.9}),[0,-.02,36],world,[-PI/2,0,0]);grass.castShadow=false;
 // lane lines (dashed) and apron line
 const lineM=new THREE.MeshStandardMaterial({color:0xf4f4ee,roughness:.6});
 for(let x=-100;x<100;x+=6)mesh(new THREE.PlaneGeometry(3,.12),lineM,[x,.01,1.8],world,[-PI/2,0,0]).castShadow=false;
 mesh(new THREE.PlaneGeometry(200,.18),new THREE.MeshStandardMaterial({color:0xffd23c,roughness:.6}),[0,.012,7.4],world,[-PI/2,0,0]).castShadow=false;
 // wall at z=-6.3
 const wallM=mat({color:0xe9ebee,roughness:.7});mesh(new THREE.BoxGeometry(200,1.05,.5),wallM,[0,.52,-6.55],world);
 mesh(new THREE.BoxGeometry(200,.18,.06),mat({color:0x2350e6,roughness:.4}),[0,.75,-6.28],world);mesh(new THREE.BoxGeometry(200,.18,.06),mat({color:0xd8232a,roughness:.4}),[0,.5,-6.28],world);
 // grandstand behind
 const st=mat({color:0x58617a,roughness:.9});for(let i=0;i<7;i++)mesh(new THREE.BoxGeometry(200,.9,1.6),st,[0,1.6+i*1.1,-11-i*1.5],world);
 const crowd=canvasTex(512,64,(x,w,h)=>{const R=rng(3);for(let i=0;i<3000;i++){x.fillStyle=['#8a8f99','#7a3a35','#34406e','#8c7a3a','#2b2d33','#a7abb3'][R()*6|0];x.fillRect(R()*w,R()*h,3,4)}});crowd.wrapS=THREE.RepeatWrapping;crowd.repeat.set(30,1);
 for(let i=0;i<7;i++){const m=mesh(new THREE.PlaneGeometry(200,.8),new THREE.MeshStandardMaterial({map:crowd,roughness:1}),[0,2.1+i*1.1,-10.15-i*1.5],world);m.castShadow=false}
 // catch fence: posts + mesh panels + 3 cables, on top of the wall
 const meshT=canvasTex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(235,238,242,1)';x.lineWidth=5;for(let i=-128;i<256;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.stroke();x.beginPath();x.moveTo(i+128,0);x.lineTo(i,128);x.stroke()}});meshT.wrapS=meshT.wrapT=THREE.RepeatWrapping;meshT.repeat.set(3,5);
 const meshM=new THREE.MeshStandardMaterial({map:meshT,transparent:true,alphaTest:.3,side:2,metalness:.6,roughness:.4});const postM=mat({color:0xdfe3e8,metalness:.5,roughness:.35});
 T.posts=[];T.panels=[];const FH=3.6,step=2.4;
 for(let x=-96;x<=96;x+=step){const p=new THREE.Group();p.position.set(x,1.05,-6.55);mesh(cyl(.1,FH,10),postM,[0,FH/2,0],p);mesh(cyl(.05,.9,8),postM,[0,FH+.3,.3],p,[.6,0,0]);world.add(p);T.posts.push(p);
  const q=new THREE.Group();q.position.set(x+step/2,1.05,-6.5);const pm=mesh(new THREE.PlaneGeometry(step,FH),meshM,[0,FH/2,0],q);pm.castShadow=true;world.add(q);T.panels.push(q)}
 T.cables=[];for(const y of[1.4,2.5,3.6]){T.cables.push(mesh(cyl(.045,120,6),postM,[0,1.05+y,-6.45],world,[0,0,PI/2]))}
 T.FH=FH;T.step=step;
 // debris + smoke
 T.debris=balls(140,.06,mat({color:0xd0d4da,metalness:.6,roughness:.4}),world);T.smoke=balls(60,.35,new THREE.MeshStandardMaterial({color:0xd8dbe0,transparent:true,opacity:.45,roughness:1,depthWrite:false}),world);
 T.hideFx=()=>{for(let i=0;i<140;i++)T.debris.put(i,0,-99,0,0);for(let i=0;i<60;i++)T.smoke.put(i,0,-99,0,0);T.debris.done();T.smoke.done()};T.hideFx();
 T.cars=[];const cols=[[0xc4141c,'7'],[0x1f49e0,'28',],[0xf2b632,'9'],[0xeeeeee,'3'],[0x1b8f4a,'22'],[0x7a2bd8,'11'],[0x141414,'43'],[0xe86a12,'5'],[0x14a0c8,'21'],[0xd81b78,'17'],[0x2b2b6a,'6'],[0xb7b7b7,'12']];
 for(const [c,n] of cols){const car=stockCar(c,n);world.add(car);car.visible=false;T.cars.push(car)}
 // fence damage: k=0..1 around x0
 T.fence=(x0,k)=>{T.posts.forEach(p=>{const d=Math.abs(p.position.x-x0);const f=k*clamp(1-d/7);p.rotation.x=f*.55;p.rotation.z=(p.position.x<x0?1:-1)*f*.7});
  T.panels.forEach(q=>{const d=Math.abs(q.position.x-x0);const f=k*clamp(1-d/6.5);q.rotation.x=f*1.3;q.position.y=1.05-f*.5;q.position.z=-6.5+f*.9;q.visible=!(f>.55&&d<3.2)});
  T.cables.forEach((c,i)=>{c.visible=k<.3})};
 return T}
// ---------------- intake cutaway: carburetor, restrictor plate / tapered spacer, manifold ----------------
export function buildIntake(){
 const sc=new THREE.Scene();sc.background=backdrop('#55638c','#3b4670','#1a2140');sc.environment=env;sc.environmentIntensity=.9;const L=lights(sc,0xfff3e2,0x86a8ff,3.2,4);
 const I={sc,L};const g=new THREE.Group();sc.add(g);I.g=g;
 const cutZ=new THREE.Plane(new THREE.Vector3(0,0,-1),.0);// keep z<=0 (front half removed)
 const HX=[[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]];
 const plateShape=(w,r)=>{const s=new THREE.Shape();const h=w/2,rr=.12;s.moveTo(-h+rr,-h);s.lineTo(h-rr,-h);s.quadraticCurveTo(h,-h,h,-h+rr);s.lineTo(h,h-rr);s.quadraticCurveTo(h,h,h-rr,h);s.lineTo(-h+rr,h);s.quadraticCurveTo(-h,h,-h,h-rr);s.lineTo(-h,-h+rr);s.quadraticCurveTo(-h,-h,-h+rr,-h);
  for(const[x,z]of HX){const p=new THREE.Path();p.absarc(x,z,r,0,TAU,true);s.holes.push(p)}return s};
 const vert=(shape,depth,y,m,parent,bev=.015)=>{const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:40});geo.rotateX(PI/2);geo.translate(0,y+depth,0);return mesh(geo,m,null,parent)};
 // carburetor (zinc gold), cut in half so the 4 bores show
 const zinc=mat({color:0xc9a54c,metalness:.75,roughness:.32,side:2,clippingPlanes:[cutZ]}),cutM=mat({color:CREAM,roughness:.6,side:2});
 I.carb=new THREE.Group();g.add(I.carb);
 vert(plateShape(2.0,.36),.95,.62,zinc,I.carb,.03);vert(plateShape(2.3,.36),.1,1.57,zinc,I.carb,.02);vert(plateShape(2.3,.36),.08,.54,zinc,I.carb,.02);
 // venturi rings inside bores
 for(const[x,z]of HX){const r=mesh(new THREE.TorusGeometry(.33,.05,10,40),zinc,[x,1.2,z],I.carb,[PI/2,0,0])}
 // fuel bowls front/back (only back visible after cut)
 mesh(rbox(1.7,.7,.42,.1),zinc,[0,1.05,-1.22],I.carb);
 // throttle butterflies
 I.fly=[];const flyM=mat({color:0xd9dde3,metalness:.9,roughness:.25,side:2,clippingPlanes:[cutZ]});for(const[x,z]of HX){const f=mesh(new THREE.CircleGeometry(.34,32),flyM,[x,.82,z],I.carb);f.rotation.set(PI/2,0,0);I.fly.push(f)}
 // air cleaner stud
 mesh(cyl(.05,.7,10),M.chrome(),[0,1.95,0],I.carb);
 // restrictor plate (whole, bright aluminium)
 I.plate=new THREE.Group();g.add(I.plate);vert(plateShape(2.3,.2),.05,.47,mat({color:0xe3e7ee,metalness:.95,roughness:.2}),I.plate,.008);
 for(const[x,z]of HX)mesh(cyl(.03,.06,8),M.dark(),[x*2.05,.5,z*2.05],I.plate);
 // tapered spacer: thick translucent block + cone-shaped holes
 I.spacer=new THREE.Group();g.add(I.spacer);I.spacer.visible=false;
 const spM=mat({color:0xb8c2d2,metalness:.6,roughness:.25,transparent:true,opacity:.42,depthWrite:false,side:2});vert(plateShape(2.3,.36),.42,.13,spM,I.spacer,.01);
 const coneM=mat({color:0xf0c040,metalness:.7,roughness:.25,side:2,emissive:0x302000});for(const[x,z]of HX)mesh(new THREE.CylinderGeometry(.36,.2,.42,40,1,true),coneM,[x,.34,z],I.spacer);
 // intake manifold (ghosted) + 8 runners to two cylinder heads
 const ghost=mat({color:0xaeb8cc,metalness:.5,roughness:.3,transparent:true,opacity:.28,depthWrite:false,side:2});
 I.mani=new THREE.Group();g.add(I.mani);mesh(rbox(2.4,.5,2.4,.25),ghost,[0,.2,0],I.mani);
 I.runners=[];const head=mat({color:0x4a5160,metalness:.7,roughness:.4});
 for(const sx of[-1,1]){const hd=mesh(rbox(1.0,.7,3.6,.12),head,[sx*2.5,-1.3,0],I.mani,[0,0,sx*.75]);
  for(let i=0;i<4;i++){const z=-1.2+i*.8;const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(sx*.6,.15,z*.5),new THREE.Vector3(sx*1.3,.05,z*.8),new THREE.Vector3(sx*1.9,-.45,z),new THREE.Vector3(sx*2.2,-.95,z)]);
   mesh(new THREE.TubeGeometry(cv,30,.17,14),ghost,null,I.mani);I.runners.push(cv)}}
 // flame puffs at the 8 ports
 const pt=flameTex('puff');I.puffs=I.runners.map(cv=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));const p=cv.getPoint(1);s.position.copy(p);s.scale.setScalar(.01);g.add(s);return s});
 // particles
 I.N=650;I.air=balls(I.N,.04,mat({color:0x9fe3ff,emissive:0x1d6a8a,roughness:.3}),g);I.fuel=balls(160,.03,mat({color:0xffc93c,emissive:0x6a4a00,roughness:.3}),g);
 const R=rng(11);const pr=[...Array(I.N)].map(()=>({ph:R(),r:Math.sqrt(R())*.3,a:R()*TAU,h:R(),k:(R()*8)|0}));const fr=[...Array(160)].map(()=>({ph:R(),a:R()*TAU,r:R()*.25,k:(R()*8)|0}));
 // flow(t, plateK 0..1 how much plate, spacerK, rate)
 I.flow=(t,plateK,rate=.42)=>{const pass=lerp(1,.34,plateK),sq=lerp(1,.2/.36,plateK);let live=0;
  pr.forEach((p,i)=>{const b=HX[i%4];let u=(p.ph+t*rate)%1;const y=lerp(2.45,-1.0,u);let x,z,s=1;
   if(y>.5){const rr=p.r*(y<1.0?lerp(sq,1,clamp((y-.5)/.5)):1);x=b[0]+Math.cos(p.a)*rr;z=b[1]+Math.sin(p.a)*rr}
   else{if(p.h>pass){// blocked: hover above the plate
     const q=(p.ph*7+t*1.3)%1;x=b[0]+Math.cos(p.a+t)*p.r*1.05;z=b[1]+Math.sin(p.a+t)*p.r*1.05;const yy=.56+q*.5;I.air.put(i,x,yy,z,plateK*(.7+.3*Math.sin(q*PI)));return}
    live++;const v=clamp((.5-y)/1.5);const cv=I.runners[p.k];const e=cv.getPoint(v);const st=new THREE.Vector3(b[0]+Math.cos(p.a)*p.r*sq,.45,b[1]+Math.sin(p.a)*p.r*sq);const w=ss(0,.25,v);x=lerp(st.x,e.x,w);z=lerp(st.z,e.z,w);s=1-ss(.85,1,v);I.air.put(i,x,lerp(.45,e.y,ss(0,1,v)),z,s);return}
   I.air.put(i,x,y,z,s)});I.air.done();
  fr.forEach((p,i)=>{const b=HX[i%4];const u=(p.ph+t*rate)%1;if(p.ph>pass+.05&&plateK>.5){I.fuel.put(i,0,-99,0,0);return}const y=lerp(1.2,-1.0,u);let x,z;if(y>.45){x=b[0]+Math.cos(p.a)*p.r*.6;z=b[1]+Math.sin(p.a)*p.r*.6}else{const v=clamp((.45-y)/1.45),e=I.runners[p.k].getPoint(v);x=lerp(b[0],e.x,ss(0,.25,v));z=lerp(b[1],e.z,ss(0,.25,v));I.fuel.put(i,x,lerp(.45,e.y,v),z,1-ss(.85,1,v));return}I.fuel.put(i,x,y,z,1)});I.fuel.done();
  I.puffs.forEach((s,k)=>{const f=(Math.sin(t*9+k*2.1)*.5+.5);s.scale.setScalar(lerp(.35,.9,pass)*(.5+.6*f));s.material.opacity=lerp(.45,1,pass)});return pass};
 I.P=(x,y,z)=>{const v=new THREE.Vector3(x,y,z);g.localToWorld(v);return[v.x,v.y,v.z]};
 return I}
