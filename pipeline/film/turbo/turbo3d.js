// Turbocharger film (2026-12-30): cutaway turbo (turbine wheel + compressor wheel on one shaft, two volute housings,
// exhaust and fresh-air particles following the real flow paths) and a 1918-style truck carrying a V-12 airplane engine
// with a turbo to the top of a mountain (thin air vs boosted air). Simplified and not to scale.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
import {gl,env} from './base.js';
gl.localClippingEnabled=true;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// generic sweep of circles: secs=[{c,u,v,r}]
function sweep(secs,m,parent,seg=40){const pos=[],idx=[],n=seg+1;
 for(const s of secs)for(let i=0;i<n;i++){const f=TAU*i/seg,p=s.c.clone().addScaledVector(s.u,Math.cos(f)*s.r).addScaledVector(s.v,Math.sin(f)*s.r);pos.push(p.x,p.y,p.z)}
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<seg;i++){const a=j*n+i,b=a+n;idx.push(a,b,a+1,a+1,b,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,null,parent)}
// volute (snail housing) around the x axis at xc. a(th)=a0+dir*th, tube radius grows r0->r1, then a straight tangential pipe of length L
function volute(xc,R0,r0,r1,dir,a0,thEnd,L,m,parent){const secs=[],cen=[];const N=90;
 const at=th=>a0+dir*th,rr=th=>lerp(r0,r1,th/thEnd),Rc=th=>R0+rr(th)*.9;
 for(let i=0;i<=N;i++){const th=thEnd*i/N,a=at(th),er=V(0,Math.cos(a),Math.sin(a));const c=V(xc,0,0).addScaledVector(er,Rc(th));secs.push({c,u:er,v:V(1,0,0),r:rr(th)});cen.push([th,c])}
 const a=at(thEnd),er=V(0,Math.cos(a),Math.sin(a)),et=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(dir),c0=secs[N].c;
 for(let i=1;i<=8;i++){const c=c0.clone().addScaledVector(et,L*i/8);secs.push({c,u:er,v:V(1,0,0),r:r1})}
 sweep(secs,m,parent);return{at,rr,Rc,thEnd,xc,end:c0,et,er,L,r1}}
function hubGeo(pts){return new THREE.LatheGeometry(pts.map(([r,x])=>new THREE.Vector2(r,x)),48)}
// turbo model. Returns {g, spin(angle), cut(z), flow(t, kE, kA)}
export function turboModel(opt={}){const g=new THREE.Group();const clip=new THREE.Plane(V(0,0,-1),50);const cp=[clip];
 const hotM=mat({color:0x5a4a44,metalness:.7,roughness:.45,side:2,clippingPlanes:cp,emissive:0x5a1800,emissiveIntensity:.35});
 const aluM=mat({color:0xc3c9d3,metalness:.85,roughness:.3,side:2,clippingPlanes:cp});
 const midM=mat({color:0x3b4049,metalness:.7,roughness:.4,side:2,clippingPlanes:cp});
 const XT=-.78,XC=.86;
 const VT=volute(XT,.5,.1,.38,1,-PI/2+.25,TAU*.92,.9,hotM,g);
 const VC=volute(XC,.58,.1,.36,-1,PI/2-.25,TAU*.92,.9,aluM,g);
 // shrouds + axial pipes
 mesh(new THREE.CylinderGeometry(.6,.6,.36,48,1,true),hotM,[XT,0,0],g,[0,0,PI/2]);
 mesh(new THREE.CylinderGeometry(.42,.5,.8,48,1,true),hotM,[XT-.55,0,0],g,[0,0,PI/2]); // exhaust out
 mesh(new THREE.TorusGeometry(.42,.035,10,48),hotM,[XT-.95,0,0],g,[0,PI/2,0]);
 mesh(new THREE.CylinderGeometry(.64,.64,.34,48,1,true),aluM,[XC,0,0],g,[0,0,PI/2]);
 mesh(new THREE.CylinderGeometry(.46,.36,.9,48,1,true),aluM,[XC+.6,0,0],g,[0,0,PI/2]); // air in
 mesh(new THREE.TorusGeometry(.46,.04,10,48),aluM,[XC+1.05,0,0],g,[0,PI/2,0]);
 // back plates (disc walls between volute and bearing housing)
 mesh(new THREE.RingGeometry(.14,.62,48),hotM,[XT+.2,0,0],g,[0,PI/2,0]);mesh(new THREE.RingGeometry(.14,.66,48),aluM,[XC-.19,0,0],g,[0,PI/2,0]);
 mesh(new THREE.CylinderGeometry(.27,.27,1.24,40,1,true),midM,[(XT+XC)/2,0,0],g,[0,0,PI/2]);
 // rotating assembly
 const rot=new THREE.Group();g.add(rot);
 const shaftM=mat({color:0xe9edf3,metalness:1,roughness:.12});
 mesh(cyl(.05,XC-XT+.35,24),shaftM,[(XT+XC)/2,0,0],rot,[0,0,PI/2]);
 const tw=new THREE.Group();tw.position.x=XT;rot.add(tw);
 const twM=mat({color:0x9a8d86,metalness:.85,roughness:.3,emissive:0x7a2200,emissiveIntensity:.25});
 mesh(hubGeo([[.04,-.22],[.16,-.2],[.26,-.05],[.32,.12],[.08,.15]]),twM,null,tw,[0,0,-PI/2]);
 for(let k=0;k<11;k++){const b=new THREE.Group();b.rotation.x=k/11*TAU;tw.add(b);const s=new THREE.Shape();s.moveTo(-.2,.12);s.lineTo(.12,.3);s.lineTo(.12,.52);s.lineTo(-.06,.52);s.lineTo(-.2,.34);s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:false});geo.translate(0,0,-.009);const o=mesh(geo,twM,null,b);o.rotation.y=-.25}
 const cw=new THREE.Group();cw.position.x=XC;rot.add(cw);
 const cwM=mat({color:0xe3e7ee,metalness:.95,roughness:.18});
 mesh(hubGeo([[.06,.3],[.1,.22],[.2,0],[.34,-.12],[.36,-.16],[.04,-.16]]),cwM,null,cw,[0,0,-PI/2]);
 for(let k=0;k<12;k++){const b=new THREE.Group();b.rotation.x=k/12*TAU;cw.add(b);const s=new THREE.Shape();s.moveTo(.3,.08);s.lineTo(.3,.3);s.quadraticCurveTo(.05,.42,-.1,.58);s.lineTo(-.16,.58);s.lineTo(-.16,.2);s.quadraticCurveTo(.05,.12,.3,.08);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:false});geo.translate(0,0,-.008);const o=mesh(geo,cwM,null,b);o.rotation.y=k%2?.3:.3}
 // particles
 const R=rng(opt.seed||11),NE=opt.ne??230,NA=opt.na??250;
 const E=balls(NE,.026,new THREE.MeshStandardMaterial({color:0xffc070,emissive:0xff6a10,emissiveIntensity:1.6,roughness:.4}),g);
 const A=balls(NA,.025,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x3cc8ff,emissiveIntensity:1.2,roughness:.4}),g);
 const pe=Array.from({length:NE},()=>[R(),R(),R(),R()]),pa=Array.from({length:NA},()=>[R(),R(),R(),R()]);
 const P=new THREE.Vector3();
 // position along volute path; s in [0,1] from wheel (0) to pipe end (1); jitter j1,j2 in [-1,1]
 function vpath(Vv,s,j1,j2,wr){const sv=.78;if(s<sv){const th=Vv.thEnd*s/sv,a=Vv.at(th),er=V(0,Math.cos(a),Math.sin(a));const r=Vv.rr(th)*.7;const base=Vv.Rc(th);const rad=lerp(wr,base,ss(0,.12,s));return V(Vv.xc,0,0).addScaledVector(er,rad+j1*r*ss(0,.12,s)).add(V(j2*r*ss(0,.12,s),0,0))}
  const f=(s-sv)/(1-sv);return Vv.end.clone().addScaledVector(Vv.et,Vv.L*f*1.05).addScaledVector(Vv.er,j1*Vv.r1*.7).add(V(j2*Vv.r1*.7,0,0))}
 const o={g,rot,clip,XT,XC,VT,VC,E,A,angle:0};
 o.spin=a=>{rot.rotation.x=a;o.angle=a};
 o.cut=z=>{clip.constant=z};
 // t seconds, kE/kA visibility 0..1, rate flow speed
 o.flow=(t,kE,kA,rate=.35,dens=1)=>{
  pe.forEach((q,i)=>{const show=i<NE*dens;const u=(q[0]+t*rate*(.85+.3*q[3]))%1;let p;const j1=q[1]*2-1,j2=q[2]*2-1;
   if(u<.62){p=vpath(VT,1-u/.62,j1,j2,.45)} // pipe end -> wheel
   else{const f=(u-.62)/.38,ang=Math.atan2(j2,j1)+o.angle*.3,r=lerp(.3,.36,Math.abs(j1))*(.4+.6*Math.abs(j2));p=V(XT-.05-f*1.15,Math.cos(ang)*r,Math.sin(ang)*r)}
   E.put(i,p.x,p.y,p.z,show?kE*ss(0,.04,u)*(1-ss(.96,1,u)):0)});E.done();
  pa.forEach((q,i)=>{const show=i<NA*dens;const u=(q[0]+t*rate*(.85+.3*q[3]))%1;let p;const j1=q[1]*2-1,j2=q[2]*2-1;
   if(u<.36){const f=u/.36,ang=Math.atan2(j2,j1),r=lerp(.08,.34,Math.abs(j1));p=V(XC+1.4-f*1.25,Math.cos(ang)*r*(1-.3*f),Math.sin(ang)*r*(1-.3*f))}
   else p=vpath(VC,(u-.36)/.64,j1,j2,.5);
   A.put(i,p.x,p.y,p.z,show?kA*ss(0,.04,u)*(1-ss(.96,1,u)):0)});A.done()};
 return o}
export function turboScene(){const sc=new THREE.Scene();sc.background=backdrop('#55678f','#3c4870','#1a2140');sc.environment=env;sc.environmentIntensity=.9;
 const L=lights(sc,0xfff0dc,0x9fc0ff,3.6,3.4);L.k.position.set(3,6,7);
 const T=turboModel();sc.add(T.g);T.g.position.y=.9;
 const fl=mesh(new THREE.PlaneGeometry(40,40),mat({color:0x2b3456,roughness:.5,metalness:.2}),[0,-.35,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 const glow=new THREE.PointLight(0xff7a30,0,6,1.5);glow.position.set(T.XT,.9,.6);sc.add(glow);
 return{sc,T,set(t,{cut=0,kE=0,kA=0,spin=0,rate=.35}){T.cut(lerp(5,0,cut));T.spin(-spin);T.flow(t,kE,kA,rate);glow.intensity=kE*6}}}
// ---------- mountain + 1918 truck rig ----------
function noise2(x,y){return Math.sin(x*1.7+Math.sin(y*1.3))*.5+Math.sin(y*2.3+x*.7)*.35+Math.sin((x+y)*3.1)*.15}
export function peakScene(){const sc=new THREE.Scene();sc.background=backdrop('#8fb4e8','#b9d0ee','#e6eef8');sc.environment=env;sc.environmentIntensity=.7;
 sc.fog=new THREE.Fog(0xc9daf0,60,160);
 const L=lights(sc,0xfff4e0,0xb8ccff,4,2.2);L.k.position.set(8,14,10);const c=L.k.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;c.updateProjectionMatrix();
 const H0=9;const hf=(x,z)=>{const r=Math.hypot(x,z);return H0*Math.exp(-Math.pow(r/9,1.6))+(noise2(x*.35,z*.35)*.9+noise2(x*1.3+4,z*1.3)*.35)*(1-Math.exp(-r/3))-0.4*Math.max(0,r-18)/10};
 const geo=new THREE.PlaneGeometry(120,120,260,260);geo.rotateX(-PI/2);const p=geo.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=hf(x,z);const r=Math.hypot(x,z);if(r<2.2)y=Math.max(y,H0-.05-r*r*.03);p.setY(i,y);
  const sn=ss(.55,.9,noise2(x*.9,z*.9)*.5+.5)*ss(5.5,7.5,y)*.9,rock=[.2,.15,.13],grass=[.12,.17,.09],snow=[.85,.87,.9];const lo=ss(1,4,y);const cc=[0,1,2].map(k=>lerp(lerp(grass[k],rock[k],lo),snow[k],sn));col.push(...cc)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const mt=mesh(geo,mat({vertexColors:true,roughness:.95,metalness:0}),null,sc);mt.castShadow=false;
 const top=hf(0,0);
 // truck
 const tr=new THREE.Group();tr.position.set(0,H0-.05,0);sc.add(tr);tr.rotation.y=-.5;
 const paint=mat({color:0x2f4a37,roughness:.55,metalness:.2,clearcoat:.4}),wood=mat({color:0x8a6440,roughness:.8}),blk=M.black();
 mesh(rbox(3.4,.18,1.3,.04),blk,[0,.62,0],tr);mesh(rbox(2.3,.12,1.4,.03),wood,[-.5,.8,0],tr); // chassis, bed
 mesh(rbox(.9,.55,1.1,.08),paint,[1.45,1.0,0],tr);mesh(rbox(.7,.9,1.2,.06),paint,[.85,1.2,0],tr);mesh(rbox(.8,.06,1.3,.03),blk,[.85,1.7,0],tr);
 for(const z of[-.5,.5])mesh(rbox(.05,.5,.05,.02),blk,[.5,1.45,z],tr);
 const wheelM=mat({color:0x6e1f1a,roughness:.5,metalness:.2});const wheels=[];
 for(const [x,z] of [[1.3,.66],[1.3,-.66],[-1.1,.66],[-1.1,-.66]]){const w=new THREE.Group();w.position.set(x,.42,z);tr.add(w);mesh(new THREE.TorusGeometry(.33,.09,12,32),M.rubber(),null,w);
  for(let k=0;k<10;k++)mesh(rbox(.04,.6,.04,.01),wheelM,null,w,[0,0,k/10*PI]);mesh(cyl(.08,.14,16),wheelM,null,w,[PI/2,0,0]);wheels.push(w)}
 // engine on the bed: V-12 block + two banks of 6 cylinders, propeller in front, turbo on the side
 const eng=new THREE.Group();eng.position.set(-.55,.86,0);tr.add(eng);
 mesh(rbox(1.9,.4,.55,.06),M.alu(),[0,.22,0],eng);
 for(const s of[-1,1])for(let k=0;k<6;k++){const c=mesh(cyl(.1,.42,20),M.iron(),[-.75+k*.3,.62,s*.2],eng,[s*.4,0,0])}
 for(const s of[-1,1])mesh(rbox(1.85,.07,.16,.03),M.dark(),[0,.84,s*.3],eng,[s*.4,0,0]);
 const prop=new THREE.Group();prop.position.set(-1.05,.25,0);eng.add(prop);mesh(cyl(.08,.3,16),M.dark(),null,prop,[0,0,PI/2]);
 for(const s of[-1,1]){const b=mesh(rbox(.05,1.05,.13,.03),mat({color:0x8a6a45,roughness:.55}),[0,s*.55,0],prop);b.rotation.x=.3*s}
 const T=turboModel({na:90,ne:70,seed:5});T.g.scale.setScalar(.26);T.g.position.set(.45,.45,.55);T.g.rotation.y=PI;eng.add(T.g);
 // thin vs dense air: particles streaming toward the turbo intake (world space follows eng)
 const NAIR=260,R=rng(3);const air=balls(NAIR,.03,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x2ab8ff,emissiveIntensity:1.1}),eng);const pa=Array.from({length:NAIR},()=>[R(),R(),R(),R()]);
 const inlet=V(.45+(-T.XC-1.4)*.36*-1,.45,.55);
 return{sc,tr,T,top,set(t,{spin=0,dens=0,kA=0,kE=0,prop:pr=0}){T.spin(-spin);T.flow(t,kE,kA,.4);prop.rotation.x=pr;
   pa.forEach((q,i)=>{const u=(q[0]+t*.5)%1,show=i<NAIR*dens;const x=.45-.36*(T.XC+1.4)-lerp(1.6,0,u),y=.45+(q[1]-.5)*lerp(.9,.05,u),z=.55+(q[2]-.5)*lerp(.9,.05,u);air.put(i,x,y,z,show?ss(0,.1,u)*(1-ss(.9,1,u)):0)});air.done()}}}
