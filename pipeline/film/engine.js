import {THREE,PI,TAU,D,clamp,lerp,ss,eout,back,rng,RED,BLUE,GOLD,CREAM,CYAN,M,mat,rotorGeo,rotorCap,shell,rbox,mesh,cyl,balls,backdrop,lights,flameTex} from './kit.js';
// V8 with a Roots blower. Units ~ decimetres. Rotor axis = z, front = +z.
export function buildEngine(){
 const sc=new THREE.Scene();sc.background=backdrop('#4c5a80','#39446a','#1c2440');const L=lights(sc);
 const E={sc,g:new THREE.Group()};sc.add(E.g);const g=E.g;
 // ---- blower case (two half shells), coloured cut faces
 const cut=mat({color:CREAM,metalness:.1,roughness:.55}),alu=M.alu();
 const sg=shell(-.5,.68,1.36,.86,.42,3.4);
 E.caseG=new THREE.Group();g.add(E.caseG);
 const s1=mesh(sg,[cut,alu],null,E.caseG),s2=mesh(sg,[cut,alu],null,E.caseG);s2.scale.x=-1;
 for(const sx of[-1,1])for(let i=0;i<7;i++){mesh(rbox(.05,1.3,.07,.02),alu,[sx*1.385,0,-1.35+i*.45],E.caseG)} // side ribs
 for(const sx of[-1,1])mesh(rbox(.86,.1,3.5,.04),alu,[sx*.92,.9,0],E.caseG);
 for(const sx of[-1,1])mesh(rbox(.86,.1,3.5,.04),alu,[sx*.92,-.9,0],E.caseG);
 // rotors: red and blue so you can follow them
 const rg=rotorGeo(.5,3,3.36,60*D),rg2=rotorGeo(.5,3,3.36,-60*D),cg=rotorCap(.5,3);
 E.rA=new THREE.Group();E.rB=new THREE.Group();E.rA.position.x=-.5;E.rB.position.x=.5;g.add(E.rA,E.rB);
 const ra=mat({color:0xb81a1c,metalness:.45,roughness:.28,side:2}),rb=mat({color:0x1f46cf,metalness:.45,roughness:.28,side:2});
 mesh(rg,ra,null,E.rA);mesh(rg2,rb,null,E.rB);
 const ca=mat({color:0xd3201f,metalness:.15,roughness:.42}),cb=mat({color:0x2350e6,metalness:.15,roughness:.42});
 mesh(cg,ca,[0,0,1.683],E.rA);mesh(cg,cb,[0,0,1.683],E.rB);
 for(const r of[E.rA,E.rB]){mesh(cyl(.13,3.7),M.polished(),[0,0,0],r,[PI/2,0,0]);mesh(cyl(.2,.03,6),M.dark(),[0,0,1.7],r,[PI/2,0,0])}
 // back plate
 mesh(rbox(2.72,1.72,.14,.22),alu,[0,0,-1.79],E.caseG);
 // ---- front: plate, snout, pulleys, belt
 E.front=new THREE.Group();g.add(E.front);
 const plateM=M.alu();mesh(rbox(2.72,1.72,.16,.22),plateM,[0,0,1.8],E.front);
 for(let i=0;i<14;i++){const a=i/14*TAU,x=Math.cos(a)*1.22,y=Math.sin(a)*.72;mesh(cyl(.045,.05,6),M.chrome(),[clamp(x*1.05,-1.2,1.2),clamp(y*1.1,-.72,.72),1.9],E.front,[PI/2,0,0])}
 mesh(rbox(1.7,1.0,.18,.3),M.polished(),[0,0,1.95],E.front);
 mesh(cyl(.3,.5,48,.22),M.polished(),[0,0,2.2],E.front,[PI/2,0,0]);
 const P1={y:0,r:.5},P2={y:-3.35,r:.66},pz=2.62;
 const pulley=(r,y)=>{const p=new THREE.Group();p.position.set(0,y,pz);mesh(cyl(r,.42),M.dark(),null,p,[PI/2,0,0]);
  for(const z of[-.23,.23])mesh(cyl(r+.05,.035),M.polished(),[0,0,z],p,[PI/2,0,0]);
  for(let i=0;i<5;i++){const a=i/5*TAU;mesh(cyl(r*.17,.03,24),M.black(),[Math.cos(a)*r*.6,Math.sin(a)*r*.6,.25],p,[PI/2,0,0])}
  mesh(cyl(r*.22,.1,6),M.chrome(),[0,0,.28],p,[PI/2,0,0]);
  const n=Math.round(r*44);for(let i=0;i<n;i++){const a=i/n*TAU;mesh(rbox(.03,.05,.4,.01),M.polished(),[Math.cos(a)*r,Math.sin(a)*r,0],p,[0,0,a])}
  E.front.add(p);return p};
 E.p1=pulley(P1.r,P1.y);E.p2=pulley(P2.r,P2.y);
 // belt: outer tangent path round both pulleys
 const bt=.055,d=P1.y-P2.y,al=Math.asin((P2.r-P1.r)/d);
 const path=[];const R1=P1.r+bt,R2=P2.r+bt;const add=(cx,cy,R,a0,a1,n)=>{for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);path.push([cx+R*Math.cos(a),cy+R*Math.sin(a)])}};
 add(0,P1.y,R1,-al,PI+al,40);{const a=path[path.length-1],b=[R2*Math.cos(PI+al),P2.y+R2*Math.sin(PI+al)];for(let i=1;i<40;i++)path.push([lerp(a[0],b[0],i/40),lerp(a[1],b[1],i/40)])}
 add(0,P2.y,R2,PI+al,TAU-al,40);{const a=path[path.length-1],b=path[0];for(let i=1;i<40;i++)path.push([lerp(a[0],b[0],i/40),lerp(a[1],b[1],i/40)])}
 const len=[0];for(let i=1;i<=path.length;i++){const a=path[i-1],b=path[i%path.length];len.push(len[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const LT=len[path.length];
 const at=u=>{u=((u%LT)+LT)%LT;let i=0;while(len[i+1]<u)i++;const a=path[i%path.length],b=path[(i+1)%path.length],f=(u-len[i])/(len[i+1]-len[i]||1);return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),Math.atan2(b[1]-a[1],b[0]-a[0])]};
 {const pos=[],idx=[];const n=path.length;for(let i=0;i<n;i++){const [x,y]=path[i];pos.push(x,y,pz-.19,x,y,pz+.19)}for(let i=0;i<n;i++){const a=2*i,b=2*((i+1)%n);idx.push(a,b,a+1,b,b+1,a+1)}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setIndex(idx);bg.computeVertexNormals();const bm=M.rubber();bm.side=2;mesh(bg,bm,null,E.front)}
 const NT=84,tm=mat({color:0x2b2e36,roughness:.6}),tg=rbox(.075,.05,.36,.015);E.teeth=new THREE.InstancedMesh(tg,tm,NT);E.teeth.castShadow=true;E.teeth.frustumCulled=false;E.front.add(E.teeth);
 const stripe=new THREE.InstancedMesh(rbox(.05,.055,.37,.01),mat({color:0xf2f4f7,roughness:.5}),7);stripe.frustumCulled=false;E.front.add(stripe);
 const o=new THREE.Object3D();
 E.belt=u=>{for(let i=0;i<NT;i++){const[x,y,a]=at(u+i*LT/NT);o.position.set(x,y,pz);o.rotation.set(0,0,a);o.updateMatrix();E.teeth.setMatrixAt(i,o.matrix)}for(let i=0;i<7;i++){const[x,y,a]=at(u+i*LT/7+.03);o.position.set(x,y,pz);o.rotation.set(0,0,a);o.scale.setScalar(1.04);o.updateMatrix();stripe.setMatrixAt(i,o.matrix);o.scale.setScalar(1)}E.teeth.instanceMatrix.needsUpdate=stripe.instanceMatrix.needsUpdate=true;E.p1.rotation.z=u/P1.r;E.p2.rotation.z=u/P2.r};
 // ---- injector scoop on top: three round butterflies
 E.hat=new THREE.Group();E.hat.position.y=.98;g.add(E.hat);
 mesh(rbox(1.9,.1,2.9,.04),M.polished(),[0,.02,0],E.hat);
 {const s=new THREE.Shape();s.moveTo(-1.25,.05);s.lineTo(1.25,.05);s.quadraticCurveTo(1.3,.5,1.12,1.02);s.quadraticCurveTo(.3,1.2,-.5,.72);s.quadraticCurveTo(-1.2,.35,-1.25,.05);
  const hg=new THREE.ExtrudeGeometry(s,{depth:1.96,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:4,curveSegments:20});hg.translate(0,0,-.98);hg.rotateY(-PI/2);mesh(hg,M.red(),null,E.hat);
  // front face
  mesh(rbox(2.02,.98,.12,.2),M.polished(),[0,.55,1.27],E.hat,[-.06,0,0]);E.fly=[];
  for(let i=-1;i<=1;i++){mesh(cyl(.3,.1),M.black(),[i*.64,.56,1.31],E.hat,[PI/2-.06,0,0]);mesh(new THREE.TorusGeometry(.3,.03,12,40),M.chrome(),[i*.64,.56,1.36],E.hat,[-.06,0,0]);
   const f=mesh(cyl(.275,.02),M.polished(),[i*.64,.56,1.36],E.hat);f.rotation.x=PI/2;E.fly.push(f)}
  mesh(cyl(.02,2.1,12),M.chrome(),[0,.56,1.37],E.hat,[0,0,PI/2])}
 // ---- manifold, block, heads, covers, headers
 {const s=new THREE.Shape();s.moveTo(-1.15,0);s.lineTo(1.15,0);s.lineTo(.95,-.62);s.lineTo(-.95,-.62);s.closePath();const mg=new THREE.ExtrudeGeometry(s,{depth:3.3,bevelEnabled:true,bevelSize:.03,bevelThickness:.03});mg.translate(0,-.95,-1.65);mesh(mg,M.polished(),null,g)}
 const cy=-3.35;{const s=new THREE.Shape();s.moveTo(-.55,-1.5);s.lineTo(.55,-1.5);s.lineTo(1.75,-2.35);s.lineTo(1.05,-3.0);s.lineTo(1.05,-3.95);s.lineTo(-1.05,-3.95);s.lineTo(-1.05,-3.0);s.lineTo(-1.75,-2.35);s.closePath();const b=new THREE.ExtrudeGeometry(s,{depth:3.6,bevelEnabled:true,bevelSize:.05,bevelThickness:.05});b.translate(0,0,-1.8);mesh(b,M.dark(),null,g)}
 mesh(rbox(1.7,.7,3.6,.15),M.black(),[0,-4.3,0],g);mesh(cyl(.42,.12),M.polished(),[0,cy,1.92],g,[PI/2,0,0]);mesh(cyl(.2,.7),M.polished(),[0,cy,2.2],E.front,[PI/2,0,0]);
 E.flames=[];
 for(const sx of[-1,1]){const h=new THREE.Group();h.position.set(sx*1.42,-1.95,0);h.rotation.z=-sx*45*D;g.add(h);
  mesh(rbox(1.0,.52,3.55,.08),M.alu(),[0,0,0],h);mesh(rbox(.84,.4,3.4,.14),M.blue(),[0,.45,0],h);
  for(let i=0;i<4;i++)mesh(rbox(.06,.05,3.1,.02),M.chrome(),[-.24+i*.16,.66,0],h);
  for(let i=0;i<4;i++){mesh(cyl(.07,.16,20),M.black(),[0,.72,-1.2+i*.8],h);}
  for(let i=0;i<4;i++){const z=-1.2+i*.8;const b=new THREE.Vector3(sx*.707,-.707,0);const p0=new THREE.Vector3(sx*1.42,-1.95,z).addScaledVector(b,.5);
   const c=new THREE.CatmullRomCurve3([p0,p0.clone().addScaledVector(b,.35),new THREE.Vector3(sx*2.75,-2.35,z-.12),new THREE.Vector3(sx*3.15,-1.75,z-.3),new THREE.Vector3(sx*3.4,-1.0,z-.5)]);
   const hm=mat({color:0xd9c7b0,metalness:1,roughness:.18,side:2});mesh(new THREE.TubeGeometry(c,50,.145,20),hm,null,g);
   const f=new THREE.Group();const fm=new THREE.MeshBasicMaterial({map:E.ft||(E.ft=flameTex('jet')),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:2});for(const ry of[0,PI/2]){const q=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.9),fm);q.position.y=.95;q.rotation.y=ry;f.add(q)}f.material=fm;f.position.set(sx*3.4,-1.02,z-.5);f.rotation.set(-.32,0,-sx*.32);g.add(f);E.flames.push(f)}}
 // ---- hood around it
 E.hood=new THREE.Group();g.add(E.hood);
 {const s=new THREE.Shape();s.moveTo(-9,-9);s.lineTo(9,-9);s.lineTo(9,9.5);s.lineTo(-9,9.5);s.closePath();const h=new THREE.Path();h.moveTo(-1.75,-2.3);h.lineTo(-1.75,2.9);h.quadraticCurveTo(0,3.5,1.75,2.9);h.lineTo(1.75,-2.3);h.closePath();s.holes.push(h);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4,curveSegments:24,steps:1});geo.rotateX(PI/2);
  mesh(geo,M.red(),[0,-.62,0],E.hood);
  for(const sx of[-1,1]){{const st=mesh(new THREE.PlaneGeometry(.75,6),mat({color:0xf4f4f4,roughness:.3,clearcoat:1}),[sx*.8,-.565,6.45],E.hood,[-PI/2,0,0]);st.castShadow=false}}}
 // ---- air
 const am=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x35c6ff,emissiveIntensity:1.0,roughness:.35});
 E.NP=190;E.air=balls(E.NP,.06,am,g);const R=rng(11);E.ap=Array.from({length:E.NP},()=>[R(),R(),R(),R(),R()]);
 // floor
 const fl=mesh(new THREE.PlaneGeometry(80,80),mat({color:0x2a3354,roughness:.45,metalness:.2}),[0,-4.75,0],sc,[-PI/2,0,0]);fl.castShadow=false;E.floor=fl;
 E.spin=a=>{E.rA.rotation.z=a;E.rB.rotation.z=-a};
 // air particles riding the outside pockets. ang = rotor angle (rad)
 E.setAir=(ang,on)=>{const deg=ang/D;for(let i=0;i<E.NP;i++){const[a,b,c,d0,e]=E.ap[i];const side=i%2?1:-1;
   const pass=Math.floor(i/2)%5; // pocket phase, 120 deg apart, 5 pockets in flight per side
   let u=((deg+(side<0?60:0)+pass*120+100)%600+600)%600-100; // -100..500 ; 90=top, 180=outer side, 270=bottom
   const del=(a-.5)*40,rho=lerp(.40+Math.pow(Math.abs(del)/30,1.6)*.14,.62,b),z=1.28+c*.4;
   const ride=v=>{const th=(v+del)*D;return[side*(.5-rho*Math.cos(th)*1),rho*Math.sin(th)]}; // mirrored for each rotor
   const rr=v=>{const th=(v+del)*D;return[(side<0?-.5:.5)+(side<0?1:-1)*rho*Math.cos(th),rho*Math.sin(th)]};
   let x,y,s=1;const x0=(d0-.5)*.7,y0=2.0+e*.3;
   let zz=z;
   if(u<105){const f=clamp((u+100)/205),p=rr(105);const hx=((i%3)-1)*.64+(d0-.5)*.3,hy=1.54+(e-.5)*.3;
     if(f<.42){const q=f/.42;x=hx*lerp(1.25,1,q);y=lerp(hy+.25,hy,q);zz=lerp(3.6,1.15,q*q*.5+q*.5);s=ss(0,.2,q)}
     else{const q=(f-.42)/.58;x=lerp(hx,p[0],ss(.2,1,q));y=lerp(hy,p[1],q);zz=lerp(1.0,z,ss(.45,.9,q))}}
   else if(u<255){[x,y]=rr(u)}
   else{const f=clamp((u-255)/245),p=rr(255);x=lerp(p[0],(d0-.5)*.75,ss(0,.35,f));y=lerp(p[1],-3.0-e*.4,f*f*.45+f*.55);s=1-ss(.62,.8,f)}
   E.air.put(i,x,y,zz,s*on)}E.air.done()};
 E.setAir(0,0);E.belt(0);return E}
