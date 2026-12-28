// Molded seat film: open-wheel cockpit tub with a cutaway side, carbon seat shell, plastic bag, two-part foam poured from a cup,
// a reclined driver, foam that swells into the gap and keeps a true imprint of the body (heightfield marched against the body's
// distance field), a cross-section ribbon, the finished covered insert, and a two-car crash comparison (loose vs fitted seat).
// Original geometry. Units ~metres. Car nose +x, up +y, side +z.
import {THREE,PI,TAU,clamp,lerp,ss,mat,mesh,M,rbox,cyl,lights} from './kit.js';
import {studioScene,gl} from './base.js';
gl.localClippingEnabled=true;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limb(parent,a,b,r,m){const A=V(...a),B=V(...b),d=B.clone().sub(A),len=d.length();const o=mesh(new THREE.CapsuleGeometry(r,Math.max(.01,len),8,16),m,null,parent);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
// ---------- driver (reclined open-wheel position) ----------
const CAPS=[ // [a,b,r] in driver space (seated pose)
 [[-.05,.2,-.075],[-.43,.6,-.075],.135],[[-.05,.2,.075],[-.43,.6,.075],.135], // torso (two lobes)
 [[.0,.19,-.1],[.45,.32,-.1],.085],[[.0,.19,.1],[.45,.32,.1],.085],             // thighs
 [[.45,.32,-.1],[.85,.18,-.1],.06],[[.45,.32,.1],[.85,.18,.1],.06],             // shins
 [[-.4,.6,-.2],[-.12,.46,-.24],.055],[[-.4,.6,.2],[-.12,.46,.24],.055],         // upper arms
 [[-.12,.46,-.24],[.12,.6,-.14],.048],[[-.12,.46,.24],[.12,.6,.14],.048],       // forearms to wheel
 [[-.5,.82,0],[-.5,.82,0],.16]];                                                 // helmet
function capD(p,[a,b,r]){const A=V(...a),B=V(...b),ab=B.clone().sub(A),t=ab.lengthSq()>0?clamp(p.clone().sub(A).dot(ab)/ab.lengthSq()):0;return p.distanceTo(A.addScaledVector(ab,t))-r}
const bodySDF=(p,dy=0)=>{const q=p.clone();q.y-=dy;let d=9;for(const c of CAPS)d=Math.min(d,capD(q,c));return d};
export const DCLIP=new THREE.Plane(V(0,0,-1),1e3);
export function driver(parent,suitCol=0xd23a2e,cl=false){const g=new THREE.Group();parent.add(g);const suit=mat({color:suitCol,roughness:.55,clearcoat:.25,side:2,clippingPlanes:cl?[DCLIP]:[]});
 CAPS.slice(0,10).forEach(([a,b,r])=>limb(g,a,b,r,suit));
 const hm=mat({color:0xf4f6fa,roughness:.22,clearcoat:1,metalness:.1,side:2,clippingPlanes:cl?[DCLIP]:[]});mesh(new THREE.SphereGeometry(.16,40,28),hm,[-.5,.82,0],g);
 mesh(new THREE.SphereGeometry(.162,40,28,-.95,1.9,1.15,.62),mat({color:0x15192a,roughness:.08,metalness:.6}),[-.5,.82,0],g,[0,PI/2,0]);
 mesh(new THREE.TorusGeometry(.157,.012,8,48),mat({color:0x2f5bff,roughness:.3}),[-.5,.82,0],g,[PI/2,0,0]);
 for(const z of[-.1,.1])mesh(rbox(.18,.09,.1,.03),M.black(),[.9,.15,z],g);
 return g}
// ---------- seat shell surface S(u,z) ----------
const PROF=[[.42,.09],[.2,-.01],[-.04,-.08],[-.27,-.02],[-.47,.21],[-.66,.5],[-.82,.8],[-.9,.98]];
const prof=new THREE.CatmullRomCurve3(PROF.map(([x,y])=>V(x,y,0)));
const NU=70,NZ=44,ZW=.36;
function shellPt(u,zf){const p=prof.getPointAt(u),tg=prof.getTangentAt(u);const n=V(-tg.y,tg.x,0);if(n.y<0)n.negate();// inward (up/forward)
 const e=Math.pow(Math.abs(zf),3.2);const P=p.clone().addScaledVector(n,.16*e);P.z=zf*ZW*(1-.18*e);const N=n.clone().multiplyScalar(1-e*.9);N.z=-Math.sign(zf)*e*1.3;N.normalize();return[P,N]}
function gridGeo(){const g=new THREE.BufferGeometry(),pos=new Float32Array((NU+1)*(NZ+1)*3),idx=[];for(let i=0;i<NU;i++)for(let j=0;j<NZ;j++){const a=i*(NZ+1)+j,b=a+NZ+1;idx.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);return g}
export function cockpit(sc,{cut=true}={}){
 const car=new THREE.Group();sc.add(car);const clip=[new THREE.Plane(V(0,0,-1),.5)];
 const cf=mat({color:0x1c1f27,roughness:.35,metalness:.35,clearcoat:1,clearcoatRoughness:.15,side:2,clippingPlanes:cut?clip:[]});
 const paint=mat({color:0x1f49e0,roughness:.3,clearcoat:1,clearcoatRoughness:.08,side:2,clippingPlanes:cut?clip:[]});
 mesh(rbox(2.6,.06,1.1,.03),cf,[.25,-.06,0],car);
 for(const z of[-.55,.55]){mesh(rbox(2.3,.62,.07,.03),z>0?cf:paint,[.15,.24,z],car)}
 mesh(rbox(.08,.7,1.1,.03),cf,[-.98,.3,0],car);
 const hoop=mesh(new THREE.TorusGeometry(.32,.05,12,40,PI),paint,[-1.02,.55,0],car,[0,PI/2,0]);
 {const g=new THREE.CylinderGeometry(.18,.52,1.7,4,1);g.rotateZ(-PI/2);g.rotateX(PI/4);mesh(g,paint,[2.1,.2,0],car).scale.set(1,.55,1)}
 const wheel=mesh(new THREE.TorusGeometry(.13,.02,10,40),mat({color:0x15171c,roughness:.5}),[.2,.62,0],car,[0,PI/2,0]);
 // seat shell (carbon) and foam / bag heightfields
 const seat=new THREE.Group();seat.position.set(0,.02,0);car.add(seat);
 const shellG=gridGeo(),shellM=mat({color:0x2a2d35,roughness:.3,metalness:.4,clearcoat:1,side:2,clippingPlanes:[DCLIP]});const shellO=mesh(shellG,shellM,null,seat);
 const foamG=gridGeo(),foamM=mat({color:0xf1d58a,roughness:.85,side:2,clippingPlanes:[DCLIP],transparent:true,opacity:1});const foamO=mesh(foamG,foamM,null,seat);
 const bagM=mat({color:0xdfe9ff,roughness:.15,transmission:.0,transparent:true,opacity:.35,side:2,depthWrite:false});const bagO=mesh(foamG,bagM,null,seat);bagO.scale.setScalar(1.0);
 const base=[],nor=[];for(let i=0;i<=NU;i++)for(let j=0;j<=NZ;j++){const[P,N]=shellPt(i/NU,j/NZ*2-1);base.push(P);nor.push(N);const k=(i*(NZ+1)+j)*3;shellG.attributes.position.array.set([P.x,P.y,P.z],k)}
 shellG.computeVertexNormals();
 // gap to the body along the inward normal (seated driver), capped by the bag
 const gap=base.map((P,k)=>{const f=t=>bodySDF(P.clone().addScaledVector(nor[k],t).add(seat.position));let t=0;for(;t<.32;t+=.012){if(f(t)<0)break}if(t>=.32)return .32;let a=Math.max(0,t-.012),b=t;for(let i=0;i<8;i++){const m=(a+b)/2;if(f(m)<0)b=m;else a=m}return a});
 // section ribbon at z=0: between shell and foam top
 const rib=new THREE.BufferGeometry();const rp=new Float32Array((NU+1)*2*3),ri=[];for(let i=0;i<NU;i++){const a=i*2;ri.push(a,a+2,a+1,a+1,a+2,a+3)}rib.setAttribute('position',new THREE.BufferAttribute(rp,3));rib.setIndex(ri);
 const ribO=mesh(rib,mat({color:0xe0b85c,roughness:.95,side:2}),null,seat);
 const drv=driver(car,0xd23a2e,true);
 // cup + stream + overflow bag
 const cup=new THREE.Group();car.add(cup);mesh(cyl(.07,.16,32,.06),mat({color:0xf3f3f0,roughness:.4,side:2}),[0,0,0],cup);mesh(cyl(.062,.02,32),mat({color:0xf1d58a,roughness:.6}),[0,.05,0],cup);
 const stream=mesh(cyl(.014,1,12),mat({color:0xf1d58a,roughness:.4}),null,car);
 function set({cutS=0,drvY=0,drvVis=1,bag=0,pour=0,puddle=0,swell=0,cover=0,trim=0,ribbon=0,cupVis=0,lean=0}={}){
  DCLIP.constant=cutS?0:1e3;drv.visible=drvVis>0;drv.position.set(.0,drvY,0);
  const P=foamG.attributes.position.array;
  for(let i=0;i<=NU;i++)for(let j=0;j<=NZ;j++){const k=i*(NZ+1)+j,u=i/NU,zf=Math.abs(j/NZ*2-1);
   const pud=puddle*.05*ss(.62,.2,u)*(1-zf*zf);let th=Math.max(pud,Math.min(gap[k],swell*.26));th=Math.max(th,.004);
   const tr=trim>0?ss(.9-.15*trim,1,zf)*trim:0;th*=1-tr*.85;
   const Q=base[k].clone().addScaledVector(nor[k],th);P.set([Q.x,Q.y,Q.z],k*3)}
  foamG.attributes.position.needsUpdate=true;foamG.computeVertexNormals();foamO.visible=puddle>0||swell>0;bagO.visible=bag>0;bagM.opacity=.35*bag;
  foamM.color.set(0xf1d58a).lerp(new THREE.Color(0x15161b),cover);foamM.roughness=lerp(.85,.95,cover);
  const R=rib.attributes.position.array;for(let i=0;i<=NU;i++){const k=i*(NZ+1)+NZ/2;const A=base[k],B=new THREE.Vector3(P[k*3],P[k*3+1],P[k*3+2]);R.set([A.x,A.y,0],i*6);R.set([B.x,B.y,0],i*6+3)}
  rib.attributes.position.needsUpdate=true;ribO.visible=ribbon>0;
  cup.visible=cupVis>0;cup.position.set(.25,.95,-.05);cup.rotation.z=lerp(0,1.9,pour>0?1:0)*cupVis;
  stream.visible=pour>0&&cupVis>0;const sy=.95,ey=.18;stream.position.set(.31,(sy+ey)/2-.05,-.05);stream.scale.set(1,sy-ey-.1,1);
 }
 return{car,seat,drv,set,clip}}
export function buildScene(){const sc=studioScene('#5d6c96','#3e4a78','#1a203c');const L=lights(sc,0xfff3e2,0x86a8ff,3.3,4.2);
 const fl=mesh(new THREE.PlaneGeometry(60,60),mat({color:0x262e4e,roughness:.55,metalness:.1}),[0,-.1,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 const C=cockpit(sc);return{sc,...C}}
// ---------- crash comparison: two tubs slam into a barrier ----------
export function crashScene(){const sc=studioScene('#5d6c96','#3e4a78','#1a203c');lights(sc,0xfff3e2,0x86a8ff,3.3,4.2);
 const fl=mesh(new THREE.PlaneGeometry(80,80),mat({color:0x2b3250,roughness:.6}),[0,-.1,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 for(let i=-20;i<20;i++)mesh(new THREE.BoxGeometry(.9,.01,.08),new THREE.MeshBasicMaterial({color:0x8090c0}),[i*2,-.09,0],sc).castShadow=false;
 const wall=new THREE.Group();sc.add(wall);mesh(rbox(.5,1.2,6,.06),mat({color:0xe8e9ee,roughness:.5}),[3.1,.5,0],wall);mesh(rbox(.52,.12,6.02,.03),mat({color:0xd8232a,roughness:.4}),[3.1,.8,0],wall);
 const mk=(z,fit)=>{const g=new THREE.Group();g.position.z=z;sc.add(g);const bodyM=mat({color:fit?0x1f49e0:0x8a8f9c,roughness:.3,clearcoat:1,side:2});
  mesh(rbox(2.6,.06,1.1,.03),bodyM,[.25,-.02,0],g);for(const s of[-.55,.55])mesh(rbox(2.3,.5,.07,.03),bodyM,[.15,.22,s],g);mesh(rbox(.08,.6,1.1,.03),bodyM,[-.98,.28,0],g);
  {const q=new THREE.CylinderGeometry(.16,.5,1.5,4,1);q.rotateZ(-PI/2);q.rotateX(PI/4);mesh(q,bodyM,[2.0,.2,0],g).scale.set(1,.5,1)}
  for(const[x,s]of[[1.6,-.75],[1.6,.75],[-.75,-.78],[-.75,.78]])mesh(cyl(.3,.3,32),M.rubber(),[x,.2,s],g,[PI/2,0,0]);
  // seat: fitted = foam shaped round the body; loose = flat plank seat with space all round
  const seatM=mat({color:fit?0x15161b:0x3a3d45,roughness:.8});
  if(fit){for(const s of[-.27,.27])mesh(rbox(.75,.2,.08,.04),seatM,[-.15,.2,s],g);mesh(rbox(.12,.75,.62,.05),seatM,[-.6,.45,0],g,[0,0,.6]);mesh(rbox(.6,.1,.5,.04),seatM,[0,.06,0],g)}
  else{mesh(rbox(.75,.06,.95,.03),seatM,[-.05,.03,0],g);mesh(rbox(.06,.75,.95,.03),seatM,[-.72,.38,0],g,[0,0,.5])}
  const d=new THREE.Group();g.add(d);const dr=driver(d,fit?0xd23a2e:0xd23a2e);dr.position.y=.03;
  const gh=new THREE.Group();g.add(gh);return{g,d,fit}};
 const A=mk(-1.0,false),B=mk(1.0,true);
 function set(t,{x0=-9,hit=1.2}){ // t local; car decelerates violently at the wall
  const xc=t<hit?x0+(t/hit)*(0-x0):0;
  for(const C of[A,B]){C.g.position.x=xc;const k=ss(hit,hit+.25,t);
   if(C.fit){C.d.position.x=.03*Math.sin(clamp((t-hit)/.3)*PI);C.d.rotation.z=0}
   else{C.d.position.x=.45*k;C.d.position.z=.16*k;C.d.position.y=.1*k;C.d.rotation.z=-.3*k;C.d.rotation.x=.22*k}}}
 return{sc,set,A,B}}
