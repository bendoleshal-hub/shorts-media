// Monoshock film: motocross bike with switchable twin-shock / single-shock ("Monocross") rear end, and a shock-absorber cutaway.
// Units ~metres. Bike: nose +x, up +y, right side +z. Swingarm pivots at P; rotation u>0 lifts the rear wheel.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,M,mat,rbox,mesh,cyl,balls,lights,RED,BLUE,GOLD} from './kit.js';
import {gl,env,studioScene} from './base.js';
gl.localClippingEnabled=true;
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1,0);
const tube=(pts,r,m,parent,closed=false)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'catmullrom',.1),Math.max(8,pts.length*10),r,10,closed),m,null,parent);
const strut=(a,b,r,m,parent)=>{const A=V(...a),B=V(...b),L=A.distanceTo(B);const o=mesh(cyl(r,L,12),m,null,parent);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(Y,B.clone().sub(A).normalize());return o};
export const P0=V(-.12,.50),LS=.60,PHI0=.27; // swingarm pivot, length, rest angle

// ---------- shock absorber (top eye at A, bottom eye at B) ----------
function helix(R,coils,r,seg=400,clip){const pts=[];for(let i=0;i<=seg;i++){const a=i/seg*coils*TAU;pts.push(V(R*Math.cos(a),i/seg,R*Math.sin(a)))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),seg,r,8,false)}
export function shock({body=.30,rod=.24,rb=.024,rs=.036,coils=7,wire=.0065,spring=0xd8232a,glow=false}={}){
 const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);
 const al=mat({color:0xc9a227,metalness:.8,roughness:.3}),blk=M.dark(),chr=M.chrome();
 const sm=mat({color:spring,metalness:.3,roughness:.35,clearcoat:1,emissive:glow?0x000000:0x000000});
 const bodyM=mesh(cyl(rb,body,28),al,[0,body/2,0],inner);mesh(cyl(rb*1.35,.035,28),blk,[0,.03,0],inner);
 const res=mesh(cyl(rb*.8,body*.55,20),al,[rb*1.9,body*.35,0],inner); // gas/oil reservoir
 const rodM=mesh(cyl(rb*.42,rod,16),chr,null,inner);const seat=mesh(cyl(rs*1.15,.02,28),blk,null,inner);
 const eyeT=mesh(new THREE.TorusGeometry(.016,.007,8,20),blk,[0,-.01,0],inner);eyeT.rotation.x=PI/2;
 const eyeB=mesh(new THREE.TorusGeometry(.016,.007,8,20),blk,null,inner);eyeB.rotation.x=PI/2;
 const spr=mesh(helix(rs,coils,wire),sm,null,inner);
 g.mats=[al,sm];g.spring=spr;g.L=0;
 g.set=(A,B)=>{const d=B.clone().sub(A),L=d.length();g.L=L;g.position.copy(A);g.quaternion.setFromUnitVectors(Y,d.normalize());
  rodM.position.y=L-rod/2-.01;eyeB.position.y=L+.01;seat.position.y=L-.05;const top=.05;spr.position.y=top;spr.scale.set(1,Math.max(.05,L-.05-top),1)};
 return g}

// ---------- spoked wheel ----------
function wheel(R,w,front){const g=new THREE.Group();const rub=M.rubber(),rimM=mat({color:0x1b1d22,metalness:.7,roughness:.35}),sp=M.chrome();
 mesh(new THREE.TorusGeometry(R-.045,.05,16,64),rub,null,g);mesh(new THREE.TorusGeometry(R-.095,.012,8,64),rimM,null,g);
 const kn=new THREE.InstancedMesh(rbox(.036,.022,.034,.006),rub,96);kn.castShadow=true;const d=new THREE.Object3D();
 for(let i=0;i<96;i++){const a=i/48*PI,row=i%2;d.position.set(Math.cos(a)*(R+.002),Math.sin(a)*(R+.002),row?.026:-.026);d.rotation.set(0,0,a+PI/2);d.updateMatrix();kn.setMatrixAt(i,d.matrix)}g.add(kn);
 mesh(cyl(.035,w,20),mat({color:0xb8bec8,metalness:.9,roughness:.3}),null,g).rotation.x=PI/2;
 for(let i=0;i<32;i++){const a=i/32*TAU,z=(i%2?1:-1)*w*.4;strut([Math.cos(a+.2)*.03,Math.sin(a+.2)*.03,z],[Math.cos(a)*(R-.1),Math.sin(a)*(R-.1),0],.0028,sp,g)}
 if(front){const disc=mesh(cyl(.13,.006,40),mat({color:0x9aa0aa,metalness:1,roughness:.25}),[0,0,-.055],g);disc.rotation.x=PI/2}
 return g}

// ---------- motocross bike ----------
export function bike(){
 const g=new THREE.Group();const fr=mat({color:0x2a5bd8,metalness:.35,roughness:.35,clearcoat:.8}),blk=M.black(),dark=M.dark(),plast=mat({color:0xf2f2ee,roughness:.45,clearcoat:.5,transparent:true});
 const tankM=mat({color:0xd8232a,roughness:.3,clearcoat:1,transparent:true,opacity:1});
 // frame (two rails, z=±.07)
 for(const z of[.07,-.07]){tube([[.50,.99,z*.6],[.25,.93,z],[-.05,.89,z],[-.26,.86,z]],.016,fr,g);tube([[-.26,.86,z],[-.20,.70,z],[-.13,.55,z],[-.11,.36,z],[-.02,.27,z],[.22,.28,z],[.42,.50,z*.6],[.56,.86,z*.4]],.017,fr,g);tube([[-.24,.86,z],[-.55,.90,z],[-.80,.93,z]],.012,fr,g);tube([[-.18,.66,z],[-.50,.86,z]],.011,fr,g)}
 strut([.50,1.02,0],[.57,.84,0],.03,fr,g); // steering head
 // engine (two-stroke style barrel with fins + crankcase)
 const eng=new THREE.Group();g.add(eng);mesh(rbox(.30,.18,.20,.05),mat({color:0x8b9099,metalness:.8,roughness:.4}),[.08,.36,0],eng);
 for(let i=0;i<7;i++)mesh(rbox(.17-i*.004,.012,.17,.006),mat({color:0x9ba1aa,metalness:.85,roughness:.35}),[.16,.47+i*.028,0],eng,[0,0,-.25]);
 mesh(cyl(.05,.07,20),dark,[.20,.67,0],eng,[0,0,-.25]);
 // exhaust: expansion-chamber-like pipe on the right, silencer
 tube([[.22,.50,.06],[.36,.42,.12],[.38,.30,.16],[.20,.22,.17],[-.05,.32,.17],[-.30,.55,.16],[-.52,.70,.15]],.034,mat({color:0x6c6f75,metalness:.9,roughness:.3}),g);
 mesh(cyl(.042,.30,20),mat({color:0xb7bbc2,metalness:.9,roughness:.25}),[-.62,.75,.15],g,[0,0,PI/2+.5]);
 // tank, seat, plates, fenders
 const tank=mesh(rbox(.40,.17,.26,.07),tankM,[.27,1.04,0],g,[0,0,-.12]);g.tank=tank;g.tankM=tankM;
 mesh(rbox(.80,.07,.22,.03),blk,[-.40,1.00,0],g,[0,0,.05]);
 for(const z of[.13,-.13])mesh(rbox(.30,.22,.02,.04),plast,[-.55,.80,z],g,[0,0,.25]);
 mesh(rbox(.52,.02,.18,.01),plast,[-.80,.98,0],g,[0,0,-.08]);
 mesh(rbox(.38,.02,.13,.01),plast,[.86,.82,0],g,[0,0,.25]);
 mesh(rbox(.04,.24,.26,.03),plast,[.66,1.05,0],g,[0,0,-.4]); // number plate
 // front end
 const fw=wheel(.37,.07,true);g.add(fw);g.fw=fw;const fork=new THREE.Group();g.add(fork);
 for(const z of[.075,-.075]){strut([.47,1.12,z],[.62,.70,z],.024,mat({color:0xc9a227,metalness:.8,roughness:.25}),fork);strut([.62,.70,z],[.78,.37,z],.028,dark,fork)}
 mesh(rbox(.06,.04,.22,.015),dark,[.50,1.05,0],fork,[0,0,-.35]);mesh(rbox(.06,.04,.22,.015),dark,[.57,.86,0],fork,[0,0,-.35]);
 strut([.46,1.17,-.38],[.46,1.17,.38],.011,blk,g);fw.position.set(.78,.37,0);
 // swingarm (rotates about P0)
 const sa=new THREE.Group();sa.position.copy(P0);g.add(sa);g.sa=sa;const saM=mat({color:0x9ea4ad,metalness:.85,roughness:.32});
 for(const z of[.10,-.10])mesh(rbox(LS,.05,.03,.012),saM,[-LS/2,0,z],sa);mesh(rbox(.04,.05,.22,.012),saM,[-.12,0,0],sa);
 const tri=new THREE.Group();sa.add(tri);g.tri=tri;for(const z of[.09,-.09]){strut([-.04,.01,z],[-.40,.24,z*.4],.013,saM,tri);strut([-LS+.02,.01,z],[-.40,.24,z*.4],.013,saM,tri)}
 mesh(cyl(.02,.06,14),saM,[-.40,.24,0],tri,[PI/2,0,0]);
 const rw=wheel(.34,.08,false);rw.position.set(-LS,0,0);sa.add(rw);g.rw=rw;
 const spk=mesh(cyl(.11,.006,30),mat({color:0x30333a,metalness:.8,roughness:.4}),[-LS,0,.075],sa,[PI/2,0,0]);
 // chain: two runs between countershaft sprocket C and rear sprocket
 const C=V(-.03,.40,.075);mesh(cyl(.04,.01,20),dark,[C.x,C.y,C.z],g,[PI/2,0,0]);const chM=mat({color:0x3a3d44,metalness:.8,roughness:.45});
 const run1=mesh(rbox(1,.012,.012,.004),chM,null,g),run2=mesh(rbox(1,.012,.012,.004),chM,null,g);g.chain=[run1,run2];
 // shocks
 const twin=[shock({body:.20,rod:.17,rs:.032,coils:6}),shock({body:.20,rod:.17,rs:.032,coils:6})];twin.forEach(s=>g.add(s));g.twin=twin;
 const mono=shock({body:.40,rod:.30,rb:.03,rs:.044,coils:9,wire:.0075});g.add(mono);g.mono=mono;
 const UPT=V(-.55,.86),FM=V(.32,.90);
 g.axle=u=>{const a=PHI0-u;return V(P0.x-LS*Math.cos(a),P0.y-LS*Math.sin(a))};
 const loc2w=(lx,ly,u)=>{const a=PHI0-u,c=Math.cos(a),s=Math.sin(a);return V(P0.x+lx*c-ly*s,P0.y+lx*s+ly*c)};
 g.mode='mono';g.u=0;
 g.setMode=m=>{g.mode=m;twin.forEach(s=>s.visible=m!=='mono');mono.visible=m!=='twin';tri.visible=m!=='twin'};
 g.setSusp=u=>{g.u=u;sa.rotation.z=PHI0-u;
  for(const [i,z] of[[0,.15],[1,-.15]]){const lo=loc2w(-.48,.03,u);lo.z=z;const up=UPT.clone();up.z=z;twin[i].set(up,lo)}
  const ap=loc2w(-.40,.24,u);mono.set(FM,ap);
  // chain runs (tangent lines approximated between sprocket rims)
  const ax=g.axle(u);const R0=V(ax.x,ax.y,.075);const d=R0.clone().sub(C),L=d.length(),ang=Math.atan2(d.y,d.x),nx=-Math.sin(ang),ny=Math.cos(ang);
  const r1=.04,r2=.11,k=(r2-r1)/L,off=(r1+r2)/2;
  [[1,run1],[-1,run2]].forEach(([sg,o])=>{const a=V(C.x+nx*r1*sg,C.y+ny*r1*sg,.075),b=V(R0.x+nx*r2*sg,R0.y+ny*r2*sg,.075);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(a.distanceTo(b),1,1);o.rotation.set(0,0,Math.atan2(b.y-a.y,b.x-a.x))});
  rw.rotation.z=0};
 g.spin=a=>{fw.rotation.z=-a;rw.rotation.z=-a};
 g.P=(x,y,z=0)=>g.localToWorld(V(x,y,z));g.apex=()=>g.localToWorld(loc2w(-.40,.24,g.u));g.FM=()=>g.localToWorld(FM.clone());g.UPT=()=>g.localToWorld(V(UPT.x,UPT.y,.15));g.C=()=>g.localToWorld(C.clone());
 g.xray=k=>{tankM.opacity=1-.75*k;plast.opacity=1-.7*k;tankM.depthWrite=plast.depthWrite=k<.05};
 g.setMode('mono');g.setSusp(0);return g}

// ---------- garage scene with the bike ----------
export function buildBike(){const sc=studioScene('#56648c','#3b4670','#1a2140');lights(sc,0xfff3e2,0x86a8ff,3.2,4);sc.add(new THREE.HemisphereLight(0xc9d6ff,0x3a3020,.6));
 const fl=mesh(new THREE.CircleGeometry(7,64),mat({color:0x6b5a45,roughness:.95}),[0,0,0],sc,[-PI/2,0,0]);fl.receiveShadow=true;
 const ring=mesh(new THREE.RingGeometry(1.25,1.32,96),new THREE.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:.45}),[0,.003,0],sc,[-PI/2,0,0]);
 const b=bike();sc.add(b);return{sc,b,ring}}

// ---------- shock cutaway (vertical, body on top, rod from below). Clip removes the half facing the camera (+z). ----------
export function buildCut(){const sc=studioScene('#4a5880','#343f66','#161c36');lights(sc,0xfff3e2,0x86a8ff,3,4.5);sc.add(new THREE.HemisphereLight(0xc9d6ff,0x2a2a30,.7));
 const clip=[new THREE.Plane(V(0,0,-1),0)];const g=new THREE.Group();sc.add(g);
 const H=1.6,R=.26,top=1.9; // body from y=top-H .. top
 const shellM=mat({color:0xc9a227,metalness:.75,roughness:.32,side:THREE.DoubleSide,clippingPlanes:clip});
 mesh(new THREE.CylinderGeometry(R,R,H,64,1,true),shellM,[0,top-H/2,0],g);
 mesh(new THREE.CylinderGeometry(R-.03,R-.03,H,64,1,true),mat({color:0x8a6d14,metalness:.6,roughness:.5,side:THREE.DoubleSide,clippingPlanes:clip}),[0,top-H/2,0],g);
 mesh(new THREE.CylinderGeometry(R+.04,R+.04,.12,64),mat({color:0x22252c,metalness:.6,roughness:.45,clippingPlanes:clip}),[0,top+.02,0],g);
 mesh(new THREE.CylinderGeometry(R+.02,R+.02,.08,64),mat({color:0x22252c,metalness:.6,roughness:.45,clippingPlanes:clip}),[0,top-H-.02,0],g);
 // cut faces (rings) so the wall reads as solid
 const face=new THREE.Shape();face.moveTo(-R,0);face.lineTo(-R+.03,0);face.lineTo(-R+.03,H);face.lineTo(-R,H);face.closePath();
 const fm=new THREE.MeshStandardMaterial({color:0xe3c35a,metalness:.4,roughness:.4,side:2});for(const sx of[1,-1]){const m=mesh(new THREE.ShapeGeometry(face),fm,[0,top-H,0],g);m.scale.x=sx}
 // oil (amber, translucent, inside)
 const oilM=new THREE.MeshPhysicalMaterial({color:0xffa31a,transparent:true,opacity:.38,roughness:.15,transmission:0,side:2,clippingPlanes:clip,depthWrite:false});
 const oil=mesh(new THREE.CylinderGeometry(R-.035,R-.035,H-.04,48,1,false),oilM,[0,top-H/2,0],g);oil.castShadow=false;
 // rod + piston (full, not clipped)
 const mv=new THREE.Group();g.add(mv);const rodL=1.2;
 mesh(cyl(.055,rodL,24),M.chrome(),[0,-rodL/2,0],mv);
 const pis=mesh(cyl(R-.04,.12,48),mat({color:0x3c4048,metalness:.8,roughness:.35}),[0,0,0],mv);
 mesh(new THREE.TorusGeometry(R-.04,.012,8,48),mat({color:0x111111,roughness:.6}),[0,0,0],mv,[PI/2,0,0]);
 const holes=[];for(let i=0;i<4;i++){const a=PI*.15+i/4*TAU;const h=mesh(cyl(.028,.125,16),new THREE.MeshBasicMaterial({color:0x07080b}),[Math.cos(a)*.14,0,Math.sin(a)*.14],mv);holes.push([Math.cos(a)*.14,Math.sin(a)*.14])}
 const eye=mesh(new THREE.TorusGeometry(.09,.035,12,32),M.dark(),[0,-rodL-.06,0],mv);
 const seatL=mesh(cyl(.42,.05,48),M.dark(),[0,-rodL+.12,0],mv);
 const seatT=mesh(cyl(.42,.05,48),M.dark(),[0,top-.06,0],g);
 // spring (back half only, so the inside stays visible)
 const sprM=mat({color:0xd8232a,metalness:.3,roughness:.35,clearcoat:1,clippingPlanes:clip});
 const spr=mesh(helix(.38,7,.022,600),sprM,null,g);
 // oil particles
 const N=220,pt=balls(N,.018,new THREE.MeshStandardMaterial({color:0xffd36a,emissive:0x6a3a00,roughness:.3}),g);
 const rest=top-H+.5; // piston y at rest (inside body)
 g.state={c:0,v:0};
 const set=(c,v,t)=>{ // c = compression (0..0.55), v = d c/dt
  const py=rest+c;mv.position.y=py;const ySeatL=py-rodL+.12;seatL.position.y=-rodL+.12;
  const s0=ySeatL+.03,s1=top-.09;spr.position.y=s0;spr.scale.set(1,s1-s0,1);
  // particles: jets through the 4 holes, going down when compressing (v>0), up when rebounding
  const flow=clamp(Math.abs(v)/1.4),dir=v>0?-1:1;
  for(let i=0;i<N;i++){const hh=i%4,[hx,hz]=holes[hh];const ph=((i*0.6180339)%1);
   if(i<120){const u=(ph+t*(.6+1.6*flow))%1;const y=py+dir*(.07+u*.42);const sp=.012+u*.05;const a=i*2.4;const x=hx+Math.cos(a)*sp,z=hz+Math.sin(a)*sp;const vis=flow>.05&&z<0.0+.2;pt.put(i,x,y,z,flow>.06?(1-u*.6):0)}
   else{const a=i*2.399,rr=.06+((i*37)%17)/17*.15;const yy=top-H+.06+((i*53)%29)/29*(H-.12);const x=Math.cos(a+t*.2)*rr,z=-Math.abs(Math.sin(a+t*.2))*rr;const inPiston=Math.abs(yy-py)<.08;pt.put(i,x,yy,z,inPiston?0:.55)}}
  pt.done()};
 set(0,0,0);return{sc,g,set,top,H,R,py:()=>mv.position.y,holeP:()=>V(holes[2][0],mv.position.y,holes[2][1]),sprP:()=>V(-.36,top-.35,-.05)}}
