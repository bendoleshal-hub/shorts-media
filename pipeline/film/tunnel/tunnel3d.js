// Wind tunnel film: a simplified cutaway of a 1931 double-return full-scale wind tunnel (open test section, twin propellers,
// two return passages, flow particles) and a stock car standing on four wheel sensors in the test section with streamlines and a drag arrow.
// Units ~metres (tunnel scaled down ~1:6). Flow in the test section runs toward +x; the car's nose faces -x (into the wind).
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
import {gl,env} from './base.js';
import {stockCar} from './plate3d.js' /* copy of ../plate/plate3d.js */;
import {streaks,arrow} from './fan3d.js' /* copy of ../fan/fan3d.js */;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const concrete=()=>mat({color:0x8d939e,roughness:.85,metalness:0});
const wallM=()=>mat({color:0xa9b0bc,roughness:.8,metalness:0,side:THREE.DoubleSide});
const cutM=()=>mat({color:0xff6a3d,roughness:.6,metalness:0,emissive:0x5a1400});
// lofted tube between ellipse sections (open ends): secs=[[x, a(z half-width), b(y half-height), yc]]
function loft(secs,m,parent,half=false){const seg=64,pos=[],idx=[];const n=half?seg/2+1:seg+1;
 secs.forEach(([x,a,b,yc])=>{for(let i=0;i<n;i++){const t=(half?PI*i/(n-1):TAU*i/seg);pos.push(x,yc+b*Math.sin(t),a*Math.cos(t))}});
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<n-1;i++){const p=j*n+i,q=p+n;idx.push(p,q,p+1,p+1,q,q+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,null,parent)}
function propeller(R,blades,parent){const g=new THREE.Group();const bm=mat({color:0x8a6a45,roughness:.55,metalness:.05});
 for(let k=0;k<blades;k++){const b=new THREE.Group();b.rotation.x=k/blades*TAU;g.add(b);
  const s=new THREE.Shape();s.moveTo(0,-.09);s.quadraticCurveTo(R*.5,-.2,R,-.06);s.quadraticCurveTo(R*1.02,0,R,.05);s.quadraticCurveTo(R*.5,.14,0,.09);s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:.04,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2});geo.translate(0,0,-.02);
  const m=mesh(geo,bm,null,b,[0,0,0]);m.rotation.set(0,PI/2,PI/2);m.rotation.x=.35}
 mesh(new THREE.SphereGeometry(.24,24,16),M.dark(),null,g).scale.set(1.4,1,1);parent.add(g);return g}
export function tunnelScene(){
 const sc=new THREE.Scene();sc.background=backdrop('#5c6f99','#3f4c72','#1c2440');sc.environment=env;sc.environmentIntensity=.85;
 const L=lights(sc,0xfff1dc,0x9fb6ff,3.4,3);L.k.position.set(-6,14,9);const c=L.k.shadow.camera;c.left=c.bottom=-12;c.right=c.top=12;c.far=50;sc.add(new THREE.HemisphereLight(0xdfe8ff,0x3a3f4a,.8));
 const T={sc};const W=new THREE.Group();sc.add(W);T.world=W;
 // ground + building slab
 mesh(new THREE.BoxGeometry(40,.2,30),mat({color:0x5a6473,roughness:.9}),[0,-.1,0],W);
 mesh(rbox(16.4,.24,10.4,.05),concrete(),[0,.12,0],W,[PI/2,0,0]).rotation.set(0,0,0);
 const wm=wallM(),Hh=3.2;
 const wall=(x,z,lx,lz,h=Hh)=>{const m=mesh(new THREE.BoxGeometry(lx,h,lz),wm,[x,.24+h/2,z],W);return m};
 // outer walls (front long wall low = cutaway, with orange cut edge)
 wall(0,-5,16,.25);wall(-8,0,.25,10);wall(8,0,.25,10);const fw=wall(0,5,16,.25,.6);mesh(new THREE.BoxGeometry(16,.05,.27),cutM(),[0,.86,5],W);
 // inner walls between the test leg and the two return passages
 for(const z of[2.3,-2.3]){wall(-.6,z,9.6,.18,z>0?1.4:Hh);if(z>0)mesh(new THREE.BoxGeometry(9.6,.05,.2),cutM(),[-.6,1.66,z],W)}
 // turning vanes in the four corners (curved strips)
 const vane=mat({color:0xbfc6d2,metalness:.6,roughness:.4,side:THREE.DoubleSide});
 if(0)for(const[cx,cz,sx,sz]of[[6.4,3.6,1,1],[6.4,-3.6,1,-1],[-6.4,3.6,-1,1],[-6.4,-3.6,-1,-1]])for(let k=0;k<4;k++){const r=.35+k*.3;const g=new THREE.CylinderGeometry(r,r,2.4,20,1,true,0,PI/2);const m=mesh(g,vane,[cx-sx*.9,.24+1.2,cz-sz*.9],W);m.rotation.y=sx>0&&sz>0?0:sx>0?PI/2:sz>0?-PI/2:PI}
 // entrance cone (semi-elliptical, sits on the floor) and exit collector
 const cone=mat({color:0xf0ece2,roughness:.7,side:THREE.DoubleSide});
 loft([[-6.8,2.1,2.4,.24],[-5.2,1.9,2.1,.24],[-3.6,1.5,1.6,.24]],cone,W,true);
 loft([[1.2,1.75,1.85,.24],[2.4,1.95,2.2,.24],[3.0,2.0,2.4,.24]],cone,W,true);
 // test-section floor (ground board) + balance turntable
 mesh(new THREE.BoxGeometry(4.6,.06,2.6),mat({color:0x9aa1ab,roughness:.6}),[-1.2,.27,0],W);
 // twin propellers + motor fairings at x=4.6
 T.props=[];for(const z of[1.0,-1.0]){mesh(new THREE.TorusGeometry(.98,.07,12,48),M.alu(),[4.6,1.25,z],W,[0,PI/2,0]);
  const p=propeller(.92,4,W);p.position.set(4.6,1.25,z);T.props.push(p);
  const mo=mesh(cyl(.3,1.3,32),mat({color:0x30557a,metalness:.5,roughness:.4}),[5.35,1.25,z],W,[0,0,PI/2]);mesh(new THREE.SphereGeometry(.3,24,16),mo.material,[6.0,1.25,z],W);
  mesh(rbox(.2,1.0,.2,.04),M.iron(),[5.35,.74,z],W)}
 // small airplane in the test section (for scale), visible on demand
 const pl=new THREE.Group();const pm=mat({color:0xc9ced6,metalness:.7,roughness:.35});mesh(cyl(.16,1.9,24,.1),pm,[0,0,0],pl,[0,0,PI/2]);mesh(rbox(.5,.05,2.6,.02),pm,[.15,0,0],pl);mesh(rbox(.25,.04,.9,.02),pm,[-.85,.05,0],pl);mesh(rbox(.25,.38,.04,.02),pm,[-.85,.2,0],pl);
 mesh(new THREE.SphereGeometry(.12,16,10),mat({color:0x223344,roughness:.1,metalness:.3}),[.2,.14,0],pl);pl.position.set(-1.3,1.25,0);mesh(cyl(.03,.95,8),M.dark(),[0,-.5,0],pl);W.add(pl);T.plane=pl;
 // flow: particles along two closed loops (test leg -> fans -> outward -> return -> entrance)
 const loopPts=s=>[V(-6.2,1.25,0),V(-3.4,1.25,0),V(0,1.25,0),V(3.6,1.25,s*1.0),V(5.2,1.25,s*1.0),V(6.6,1.35,s*1.6),V(6.8,1.5,s*3.4),V(5.0,1.5,s*3.7),V(0,1.5,s*3.7),V(-5.0,1.5,s*3.7),V(-6.9,1.45,s*3.3),V(-7.2,1.3,s*1.4)];
 T.loops=[new THREE.CatmullRomCurve3(loopPts(1),true,'centripetal'),new THREE.CatmullRomCurve3(loopPts(-1),true,'centripetal')];
 const N=420;T.N=N;const R=rng(5);T.seed=[...Array(N)].map(()=>[R(),(R()-.5)*1.4,(R()-.5)*1.6]);
 T.air=balls(N,.055,new THREE.MeshBasicMaterial({color:0x7fe3ff}),W);
 T.set=(t,o={})=>{const spin=o.spin??t*9;T.props.forEach((p,i)=>p.rotation.x=(i?-1:1)*spin);pl.visible=!!o.plane;const sp=o.flow??1,vis=o.air??1;
  for(let i=0;i<N;i++){const[u,dy,dz]=T.seed[i];const c=T.loops[i%2];const f=((u+t*.055*sp)%1+1)%1;const p=c.getPointAt(f);const tan=c.getTangentAt(f);const nx=-tan.z,nz=tan.x;
   T.air.put(i,p.x+nx*dz*.5,p.y+dy*.55,p.z+nz*dz*.5,vis)}T.air.done()};
 return T}
// ---------------- test section close-up: car on 4 wheel sensors, streamlines, drag arrow ----------------
function hull(x){const P=[[2.65,.2],[2.56,.42],[2.44,.62],[1.0,.8],[.28,1.22],[-.92,1.26],[-1.92,.9],[-2.46,.88],[-2.6,.5],[-2.7,.2]];
 if(x>2.65||x<-2.7)return 0;for(let i=0;i<P.length-1;i++){const[a,ya]=P[i],[b,yb]=P[i+1];if(x<=a&&x>=b)return lerp(ya,yb,(a-x)/(a-b))}return 0}
export function carScene(){
 const sc=new THREE.Scene();sc.background=backdrop('#4f5f88','#39446a','#1a2140');sc.environment=env;sc.environmentIntensity=.9;
 const L=lights(sc,0xfff1dc,0x9fb6ff,3.6,3.2);L.k.position.set(5,9,7);sc.add(new THREE.HemisphereLight(0xdfe8ff,0x3a3f4a,.7));
 const C={sc};
 mesh(new THREE.BoxGeometry(30,.1,16),mat({color:0x8b929c,roughness:.7}),[0,-.05,0],sc);
 // collector (behind the car, downstream) and entrance cone lip (upstream) as half-ellipse rings
 const cone=mat({color:0xf0ece2,roughness:.7,side:THREE.DoubleSide});
 loft([[-9.5,5.6,4.6,0],[-10.6,6.2,5.2,0]],cone,sc,true);
 // turntable
 mesh(cyl(3.4,.05,64),mat({color:0x6d747e,metalness:.5,roughness:.45}),[0,.02,0],sc);
 // car: nose toward -x (into the wind coming from -x)
 const car=stockCar(0x1f49e0,'7','#ffffff',0xffc93c);car.rotation.y=PI;sc.add(car);C.car=car;
 // wheel pads with load cells
 C.pads=[];const padM=mat({color:0x2a2f38,metalness:.6,roughness:.4});const glowM=()=>new THREE.MeshStandardMaterial({color:0xffc93c,emissive:0xffa400,emissiveIntensity:.2,roughness:.4});
 for(const x of[1.55,-1.6])for(const z of[.83,-.83]){const g=new THREE.Group();g.position.set(-x,0,z);sc.add(g);mesh(rbox(.9,.08,.6,.02),padM,[0,.04,0],g);const gl_=glowM();const cell=mesh(cyl(.14,.06,24),gl_,[0,.09,0],g);g.glow=gl_;C.pads.push(g)}
 car.position.y=.1;
 // streamlines
 const NS=16,NP=64;C.NS=NS;C.NP=NP;const R=rng(11);C.lines=[...Array(NS)].map((_,i)=>({h:.55+(i%4)*.42,z:-1.35+2.7*Math.floor(i/4)/3,ph:R()*.02}));
 C.st=streaks(NS*NP,0x9fe7ff,sc,.95);
 C.drag=arrow(0xff5a4a,sc);C.down=[];
 C.set=(t,o={})=>{const w=o.wind??1;let k=0;
  for(const ln of C.lines){const side=Math.abs(ln.z)>1.2;for(let j=0;j<NP;j++){const f=((j/NP+t*.25+ln.ph)%1);const x=lerp(-7,7,f);
    let y=ln.h;if(!side){const hb=hull(x*-1);const lift=Math.max(0,hb+.12-ln.h*.55);y=ln.h*.55+Math.max(ln.h*.45,lift+ln.h*.45)}else y=ln.h+.15*Math.exp(-x*x/6);
    const zz=side?ln.z*(1+.12*Math.exp(-x*x/5)):ln.z;const vis=w*ss(-7,-5.6,x)*(1-ss(5.6,7,x))*(o.near?0:1);C.st.put(k++,x,y,zz,.13*vis,.03*vis)}}
  C.st.done();const dl=(o.drag??0);C.drag.scale.setScalar(2.6);C.drag.set(V(2.75,.8,0),V(1,0,0),dl*.9);
  const g=o.gauge??0;C.pads.forEach((p,i)=>{p.glow.emissiveIntensity=.2+1.6*g*(.8+.2*Math.sin(t*9+i))})};
 return C}
