// Burnout film (2027-01-01): drag slick in a water box (spin, spray, smoke, tread heat), pebbles flung off, a strip of fresh
// rubber laid on the starting line, a bleach jug pouring in front of the tires, the rear of a dragster whose tires roll back into
// a puddle of sticky traction compound that is thrown onto the hot exhaust headers and catches fire, and a close-up of rubber
// on asphalt (cold rubber rests on the stone tips, hot rubber sinks into the gaps). Simplified and not to scale.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights,flameTex} from './kit.js';
import {gl,env} from './base.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const TR=1.0,TW=1.1,TRACK=2.5; // tire radius, tire width, distance between the rear tires
function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
function asphaltTex(){const R=rng(5);return canvasTex(512,512,(x,w,h)=>{x.fillStyle='#5b5e66';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=70+R()*70|0;x.fillStyle=`rgb(${v},${v},${v+4})`;const s=1+R()*2.4;x.fillRect(R()*w,R()*h,s,s)}},[10,10])}
function smokeTex(){return canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(240,242,246,.9)');g.addColorStop(.5,'rgba(225,228,234,.45)');g.addColorStop(1,'rgba(210,214,222,0)');x.fillStyle=g;x.fillRect(0,0,128,128)})}
const ST=smokeTex(),FT=flameTex(),PT=flameTex('puff');
// ---------- wheel: drag slick on a beadlock rim; tire axis = z ----------
export function wheel(parent,side=1){const g=new THREE.Group();parent.add(g);const spin=new THREE.Group();g.add(spin);
 const rub=mat({color:0x17181c,roughness:.86,metalness:0});
 const p=[],P=(r,y)=>p.push(new THREE.Vector2(r,y));
 P(.6,-.47);P(.66,-.56);P(.78,-.6);P(.9,-.59);P(.965,-.56);P(.995,-.5);P(1.0,-.44);P(1.0,.44);P(.995,.5);P(.965,.56);P(.9,.59);P(.78,.6);P(.66,.56);P(.6,.47);
 const lg=new THREE.LatheGeometry(p,96);lg.rotateX(PI/2);mesh(lg,rub,null,spin);
 // tread band (its own material so it can glow with heat)
 const treadM=mat({color:0x111114,roughness:.7,metalness:0,emissive:0x000000});
 const tg=new THREE.CylinderGeometry(1.004,1.004,.86,120,1,true);tg.rotateX(PI/2);mesh(tg,treadM,null,spin);
 // sidewall letters ring (thin lighter ring so the spin reads)
 const ringM=mat({color:0x9aa0aa,roughness:.6});for(let k=0;k<6;k++){const a=k/6*TAU;const r=mesh(new THREE.BoxGeometry(.2,.035,.01),ringM,[Math.cos(a)*.84,Math.sin(a)*.84,side*.605],spin,[0,0,a+PI/2])}
 // rim
 const al=mat({color:0xd9dde4,metalness:1,roughness:.16}),dk=mat({color:0x2c3038,metalness:.7,roughness:.4});
 const bar=new THREE.CylinderGeometry(.6,.6,.98,64,1,true);bar.rotateX(PI/2);mesh(bar,mat({color:0xc9ced6,metalness:.95,roughness:.25,side:2}),null,spin);
 const face=new THREE.Group();face.position.z=side*.44;spin.add(face);
 mesh(new THREE.RingGeometry(.5,.62,64),al,[0,0,side*.02],face,side<0?[0,PI,0]:null);
 const hub=new THREE.CylinderGeometry(.16,.18,.12,32);hub.rotateX(PI/2);mesh(hub,al,[0,0,0],face);
 for(let k=0;k<8;k++){const a=k/8*TAU;mesh(new THREE.BoxGeometry(.38,.07,.05),al,[Math.cos(a)*.33,Math.sin(a)*.33,0],face,[0,0,a])}
 // beadlock ring + bolts
 const bl=new THREE.TorusGeometry(.655,.035,10,80);mesh(bl,al,[0,0,side*.53],spin);
 const bg=new THREE.CylinderGeometry(.018,.018,.04,8);bg.rotateX(PI/2);for(let k=0;k<24;k++){const a=k/24*TAU;mesh(bg,dk,[Math.cos(a)*.655,Math.sin(a)*.655,side*.565],spin)}
 g.spin=spin;g.treadM=treadM;g.heat=h=>{const q=h*h;treadM.emissive.setRGB(.3*q,.05*q*q,0);treadM.color.setRGB(.066,.066,.078)};return g}
// ---------- scene with the rear of a dragster on the starting line ----------
export function boxScene(){const sc=new THREE.Scene();sc.background=backdrop('#6f7fa6','#56648c','#2f3858');sc.environment=env;sc.environmentIntensity=.75;
 const L=lights(sc,0xfff2de,0x9ab4ff,3.3,4);const c=L.k.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;L.k.position.set(5,9,6);
 sc.fog=new THREE.Fog(0x46527a,16,34);
 const S={sc};
 const gm=mat({map:asphaltTex(),roughness:.9});const gr=mesh(new THREE.PlaneGeometry(80,40),gm,[0,0,0],sc,[-PI/2,0,0]);gr.castShadow=false;
 // lane lines + starting line
 const wm=mat({color:0xf2f2f0,roughness:.6});[-3.4,3.4].forEach(z=>{const o=mesh(new THREE.PlaneGeometry(60,.14),wm,[0,.004,z],sc,[-PI/2,0,0]);o.castShadow=false});
 S.start=mesh(new THREE.PlaneGeometry(.22,6.8),wm,[3.2,.004,0],sc,[-PI/2,0,0]);S.start.castShadow=false;
 // car group (moves along x)
 const car=new THREE.Group();sc.add(car);S.car=car;
 S.W=[wheel(car,1),wheel(car,-1)];S.W[0].position.set(0,TR,TRACK/2);S.W[1].position.set(0,TR,-TRACK/2);
 const chm=mat({color:0x2a2f3a,metalness:.7,roughness:.35}),redm=M.red(),chrome=M.chrome();
 const axle=new THREE.CylinderGeometry(.13,.13,TRACK-1.0,24);axle.rotateX(PI/2);mesh(axle,chm,[0,TR,0],car);
 mesh(new THREE.SphereGeometry(.34,24,16),chm,[0,TR,0],car); // differential
 // chassis rails going forward
 for(const z of[-.42,.42])for(const y of[TR-.25,TR+.25]){const r=new THREE.CylinderGeometry(.045,.045,9,12);r.rotateZ(PI/2);mesh(r,redm,[4.5,y,z],car)}
 for(let i=0;i<7;i++){const x=.9+i*1.2,o=new THREE.CylinderGeometry(.035,.035,.84,8);o.rotateX(PI/2);mesh(o,redm,[x,TR+.25,0],car);mesh(o,redm,[x,TR-.25,0],car)}
 // seat / body panel behind the axle and a rear wing
 mesh(rbox(1.0,.7,.9,.15),redm,[-.75,TR+.35,0],car);
 // engine + headers (used in the Garlits story; hidden otherwise)
 const eng=new THREE.Group();car.add(eng);S.eng=eng;eng.position.set(1.9,TR+.05,0);
 mesh(rbox(1.5,.7,.9,.08),mat({color:0x3a3f48,metalness:.75,roughness:.4}),[0,.35,0],eng);
 for(const z of[-.36,.36])mesh(rbox(1.4,.14,.22,.05),chrome,[0,.78,z],eng,[z>0?-.35:.35,0,0]);
 mesh(rbox(.7,.5,.55,.1),mat({color:0xc7ccd4,metalness:.9,roughness:.25}),[0,1.0,0],eng); // blower
 S.pipes=[];for(const s of[1,-1])for(let k=0;k<4;k++){const x=-.55+k*.36,o=new THREE.Group();o.position.set(x,.45,s*.5);eng.add(o);
  const pc=new THREE.CatmullRomCurve3([V(0,0,0),V(0,0,s*.3),V(-.05,.15,s*.55),V(-.2,.55,s*.66)]);mesh(new THREE.TubeGeometry(pc,16,.055,10),mat({color:0xb9a27a,metalness:.9,roughness:.3,emissive:0x501a00,emissiveIntensity:.4}),null,o);
  S.pipes.push(V(1.9+x-.2,TR+.05+.45+.55,s*(.5+.66)))}
 eng.visible=false;
 // water / compound puddle (world, not car)
 S.pudM=new THREE.MeshPhysicalMaterial({color:0x9cc6e8,roughness:.04,metalness:.1,transparent:true,opacity:.6,clearcoat:1});
 S.pud=mesh(new THREE.CircleGeometry(1,48),S.pudM,[0,.008,0],sc,[-PI/2,0,0]);S.pud.castShadow=false;S.pud.scale.set(2.2,4.0,1);
 // fresh rubber strips (world)
 const rsm=mat({color:0x0c0c0e,roughness:.55,transparent:true,opacity:.92});S.strip=[1,-1].map(s=>{const o=mesh(new THREE.PlaneGeometry(1,.95),rsm,[0,.01,s*TRACK/2],sc,[-PI/2,0,0]);o.castShadow=false;o.visible=false;return o});
 // particles
 S.spray=balls(360,.045,new THREE.MeshStandardMaterial({color:0xdff3ff,emissive:0x5ab8ff,emissiveIntensity:.5,roughness:.2,transparent:true,opacity:.85}),sc);
 S.goo=balls(160,.035,new THREE.MeshStandardMaterial({color:0xd99a2a,emissive:0x6a3a00,emissiveIntensity:.4,roughness:.25}),sc);
 S.peb=balls(40,.045,mat({color:0x8a8070,roughness:.9}),sc);
 S.smoke=[];for(let i=0;i<90;i++){const m=new THREE.SpriteMaterial({map:ST,transparent:true,depthWrite:false,opacity:0,color:0xe6e8ee});const s=new THREE.Sprite(m);s.visible=false;sc.add(s);S.smoke.push(s)}
 S.fl=[];for(let i=0;i<70;i++){const m=new THREE.SpriteMaterial({map:i%3?FT:PT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color().setHSL(.05+(i%5)*.012,1,.55)});const s=new THREE.Sprite(m);s.center.set(.5,.05);s.visible=false;sc.add(s);S.fl.push(s)}
 S.fire=new THREE.PointLight(0xff7a2a,0,14,1.6);sc.add(S.fire);
 // bleach jug (generic, no brand)
 const jug=new THREE.Group();sc.add(jug);S.jug=jug;jug.visible=false;
 const jm=mat({color:0xf4f6fa,roughness:.35,clearcoat:.6});const jp=[];[[0,0],[.42,0],[.46,.05],[.47,.9],[.42,1.1],[.2,1.3],[.13,1.36],[.13,1.5],[0,1.5]].forEach(([r,y])=>jp.push(new THREE.Vector2(r,y)));
 mesh(new THREE.LatheGeometry(jp,40),jm,[0,0,0],jug);mesh(cyl(.15,.14,24),mat({color:0x2d63d8,roughness:.4}),[0,1.52,0],jug);
 mesh(new THREE.TorusGeometry(.2,.06,10,24,PI*1.2),jm,[.35,1.0,0],jug,[0,0,-.5]);
 const lab=canvasTex(256,160,(x,w,h)=>{x.fillStyle='#2d63d8';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='800 64px BC, sans-serif';x.textAlign='center';x.fillText('BLEACH',w/2,95);x.font='700 26px BC, sans-serif';x.fillText('HOUSEHOLD',w/2,132)});
 const lg2=new THREE.CylinderGeometry(.472,.472,.5,40,1,true,-PI*.35,PI*.7);mesh(lg2,new THREE.MeshStandardMaterial({map:lab,roughness:.5,side:2}),[0,.5,0],jug);
 S.stream=mesh(cyl(.05,1,12),new THREE.MeshPhysicalMaterial({color:0xcfe6ff,roughness:.05,transparent:true,opacity:.75}),[0,0,0],sc);S.stream.visible=false;
 S.R=rng(21);S.rs=Array.from({length:400},()=>[S.R(),S.R(),S.R(),S.R(),S.R()]);
 return S}
// state update. o: {x, ang, heat, spray, smoke, pebbles, strip:[x0,x1], jug:{k,tilt}, goo:{k}, fire, eng, pud:{x,col,k}, t}
export function setBox(S,o,t){S.car.position.x=o.x||0;for(const w of S.W){w.spin.rotation.z=-(o.ang||0);w.heat(o.heat||0)}
 S.eng.visible=!!o.eng;const pu=o.pud||{k:1,x:0};S.pud.visible=pu.k>.01;S.pud.position.x=pu.x;S.pud.scale.set(2.2*pu.k,4.2*pu.k,1);S.pudM.color.set(pu.col??0x9cc6e8);S.pudM.opacity=pu.op??.6;
 const cx=S.car.position.x,R=S.rs;
 // spray: water thrown backward and up from each contact patch
 for(let i=0;i<360;i++){const r=R[i],side=i%2?1:-1,life=.55+r[0]*.5,u=((t*1.7+r[1])%1),age=u*life;const k=o.spray||0;
  if(k*r[2]<.08||k<.02){S.spray.put(i,0,-99,0,0);continue}
  const vx=-(4+r[3]*5),vy=1.5+r[4]*3.2,vz=side*(r[2]-.5)*1.6;S.spray.put(i,cx-.75+vx*age,Math.max(.02,.06+vy*age-4.9*age*age),side*TRACK/2+vz*age+(r[1]-.5)*.9,1-u*.5)}
 S.spray.done();
 // traction compound thrown off the top front of the tread onto the headers
 for(let i=0;i<160;i++){const r=R[i+20],k=o.goo?.k||0;if(k<.02||r[2]>k){S.goo.put(i,0,-99,0,0);continue}const side=i%2?1:-1,u=((t*1.3+r[1])%1),age=u*.55;const a0=PI*.35;const px=cx+Math.cos(a0)*TR,py=TR+Math.sin(a0)*TR;
  const vx=2.6+r[3]*1.6,vy=1.2+r[4]*1.2;S.goo.put(i,px+vx*age,Math.max(.03,py+vy*age-4.9*age*age),side*(TRACK/2-.2+r[0]*.3),1-u*.3)}
 S.goo.done();
 // pebbles: stuck on the tread, then flung off tangentially behind
 for(let i=0;i<40;i++){const r=R[i+50],side=i%2?1:-1,k=i%2?o.pebbles:-1;if(k===undefined||k<0){S.peb.put(i,0,-99,0,0);continue}
  const rel=clamp((k-r[0]*.6)/.4);const a=-(o.ang||0)+r[1]*TAU;
  if(rel<=0){S.peb.put(i,cx+Math.cos(a)*1.01,TR+Math.sin(a)*1.01,side*TRACK/2+(r[2]-.5)*.8,1);continue}
  const ag=rel*.8;S.peb.put(i,cx-.9-(5+r[3]*4)*ag,Math.max(.05,.35+(2+r[4]*2)*ag-4.9*ag*ag),side*TRACK/2+(r[2]-.5)*(.8+ag*2),1)}
 S.peb.done();
 // smoke sprites rising and drifting back
 const sk=o.smoke||0;S.smoke.forEach((s,i)=>{const r=R[i+100],side=i%2?1:-1,u=((t*.45+r[0])%1);if(sk<.02){s.visible=false;return}s.visible=true;const sz=(1.2+u*4.5)*(.7+.5*r[1]);
  s.position.set(cx-.6-u*(3+r[2]*3),.4+u*(2.6+r[3]*1.5),side*TRACK/2+(r[4]-.5)*(1+u*2.5));s.scale.set(sz,sz,1);s.material.opacity=sk*.85*Math.sin(PI*Math.min(1,u*1.1))*(o.smokeA??1);s.material.rotation=r[1]*6+u})
 // fire: on the headers and around the tires
 const fk=o.fire||0;S.fire.intensity=fk*60*(.8+.2*Math.sin(t*23));S.fire.position.set(cx+1.2,TR+1.2,0);
 S.fl.forEach((s,i)=>{const r=R[i+200];if(fk<.02){s.visible=false;return}const grow=clamp((fk-r[0]*.5)/.5);if(grow<=0){s.visible=false;return}s.visible=true;let p;
  if(i<28){const q=S.pipes[i%8];p=[cx+q.x-0+(r[1]-.5)*.2,q.y-.2,q.z+(r[2]-.5)*.2]}else{const side=i%2?1:-1;p=[cx+.2+(r[1]-.2)*1.8,.02,side*TRACK/2+(r[2]-.5)*1.2]}
  const fl=.75+.25*Math.sin(t*(8+r[3]*6)+r[4]*6);const h=(i<28?.9:1.5)*(.6+r[3]*.8)*grow;s.position.set(...p);s.scale.set(h*.5,h*fl,1);s.material.opacity=grow});
 // jug + pour stream
 const j=o.jug;S.jug.visible=!!j;S.stream.visible=false;if(j){S.jug.position.set(j.x,j.y,j.z);S.jug.rotation.set(0,0,j.tilt);S.jug.scale.setScalar(j.s||1);
  if(j.pour>0){const sp=new THREE.Vector3(0,1.5,0).applyEuler(S.jug.rotation).multiplyScalar(j.s||1).add(S.jug.position);const len=sp.y;S.stream.visible=true;S.stream.position.set(sp.x,len/2,sp.z);S.stream.scale.set(1,len*j.pour,1);S.stream.position.y=sp.y-len*j.pour/2}}
 // rubber strips
 const st=o.strip;S.strip.forEach(p=>{p.visible=!!st&&st[1]-st[0]>.02;if(p.visible){p.scale.x=st[1]-st[0];p.position.x=(st[0]+st[1])/2}})}
// ---------- close-up: rubber on asphalt ----------
export function gripScene(){const sc=new THREE.Scene();sc.background=backdrop('#6a7aa2','#4d5a82','#262e4a');sc.environment=env;sc.environmentIntensity=.8;lights(sc,0xfff2de,0x9ab4ff,3.2,4);
 const G={sc};const R=rng(9);const stones=[];for(let i=0;i<700;i++)stones.push([(R()-.5)*7.4,(R()-.5)*3.6,.07+R()*.11]);
 const NX=260,NZ=110,X0=-3.6,X1=3.6,Z0=-1.7,Z1=1.7;G.X0=X0;G.X1=X1;
 const h=(x,z)=>{let m=0;for(const[sx,sz,r]of stones){const d2=(x-sx)**2+(z-sz)**2;if(d2<r*r){const v=Math.sqrt(r*r-d2)*.9-r*.35;if(v>m)m=v}}return m};G.h=h;
 // asphalt surface with vertex colours (stones light, binder dark)
 const ag=new THREE.PlaneGeometry(X1-X0,Z1-Z0,NX,NZ);ag.rotateX(-PI/2);const ap=ag.attributes.position,col=[];G.hmax=0;
 for(let i=0;i<ap.count;i++){const x=ap.getX(i),z=ap.getZ(i),y=h(x,z);ap.setY(i,y);G.hmax=Math.max(G.hmax,y);const s=y>.02?.62+.25*Math.sin(x*13+z*7)**2:.2;col.push(s,s,s*1.03)}
 ag.setAttribute('color',new THREE.Float32BufferAttribute(col,3));ag.computeVertexNormals();mesh(ag,mat({vertexColors:true,roughness:.85}),null,sc);
 // front cut face of the asphalt
 const fp=[];for(let i=0;i<=NX;i++){const x=X0+(X1-X0)*i/NX;fp.push(x,h(x,Z1),Z1,x,-.6,Z1)}const fidx=[];for(let i=0;i<NX;i++){const a=i*2;fidx.push(a,a+1,a+2,a+2,a+1,a+3)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setIndex(fidx);fg.computeVertexNormals();mesh(fg,mat({color:0x3d3f45,roughness:.9,side:2}),null,sc);
 // rubber: bottom surface + front face + top, all updated each frame
 G.rm=mat({color:0x1c1d22,roughness:.7,emissive:0x000000,side:2});
 const bg=new THREE.PlaneGeometry(X1-X0,Z1-Z0,NX,NZ);bg.rotateX(-PI/2);G.bot=mesh(bg,G.rm,null,sc);G.bh=new Float32Array(bg.attributes.position.count);for(let i=0;i<G.bh.length;i++)G.bh[i]=h(bg.attributes.position.getX(i),bg.attributes.position.getZ(i));
 const top=new THREE.PlaneGeometry(X1-X0,Z1-Z0);top.rotateX(-PI/2);G.top=mesh(top,G.rm,null,sc);G.TOPY=.55;G.top.position.y=G.TOPY;
 const rf=new THREE.BufferGeometry();rf.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array((NX+1)*6),3));rf.setIndex(fidx);G.face=mesh(rf,G.rm,null,sc);G.NX=NX;G.Z1=Z1;
 return G}
// conform 0 = cold (flat, resting on stone tips), 1 = hot (sinks into the gaps). lift raises the whole block.
export function setGrip(G,conform,heat,lift=0){const top=G.hmax+.01,deep=.12;const p=G.bot.geometry.attributes.position;
 for(let i=0;i<p.count;i++){const y=Math.max(G.bh[i]+.012,top-deep*conform);p.setY(i,lerp(top,y,1)+lift)}p.needsUpdate=true;G.bot.geometry.computeVertexNormals();
 const f=G.face.geometry.attributes.position;for(let i=0;i<=G.NX;i++){const x=G.X0+(G.X1-G.X0)*i/G.NX;const y=Math.max(G.h(x,G.Z1)+.012,top-deep*conform)+lift;f.setXYZ(i*2,x,G.TOPY+lift,G.Z1);f.setXYZ(i*2+1,x,y,G.Z1)}f.needsUpdate=true;G.face.geometry.computeVertexNormals();
 G.top.position.y=G.TOPY+lift;G.rm.emissive.setRGB(.06*heat,.01*heat*heat,0)}
