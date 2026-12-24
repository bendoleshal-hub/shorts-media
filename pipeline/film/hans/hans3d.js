// HANS film: a seated, belted crash dummy whose head whips forward in a frontal crash, and the HANS collar + tethers. Original geometry.
import {THREE,PI,TAU,clamp,lerp,ss,mat,mesh,M,rbox,cyl,lights} from './kit.js';
import {studioScene} from './base.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function limb(parent,a,b,r,m){const A=V(...a),B=V(...b),d=B.clone().sub(A),len=d.length();const o=mesh(new THREE.CapsuleGeometry(r,Math.max(.01,len-2*r*.2),8,16),m,null,parent);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function strap(parent,pts,m,r=.02){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));const g=new THREE.TubeGeometry(c,40,r,8);const o=mesh(g,m,null,parent);o.scale.set(1,1,1);return o}
export function buildDriver(){
 const sc=studioScene('#5a6992','#3d4874','#1a203c');const Lt=lights(sc,0xfff3e2,0x86a8ff,3.2,4.2);
 const fl=mesh(new THREE.PlaneGeometry(60,60),mat({color:0x262e4e,roughness:.55,metalness:.1}),[0,-.02,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 const car=new THREE.Group();sc.add(car);
 // racing seat + floor + steering wheel
 const seatM=mat({color:0x22252e,roughness:.55,metalness:.25});
 mesh(new THREE.BoxGeometry(2.2,.06,1.3),mat({color:0x3a3f4c,metalness:.6,roughness:.4}),[.3,.03,0],car);
 mesh(rbox(.7,.12,.62,.05),seatM,[-.15,.47,0],car);
 const sb=new THREE.Group();sb.position.set(-.5,.5,0);sb.rotation.z=.2;car.add(sb);
 mesh(rbox(.1,1.05,.62,.05),seatM,[0,.52,0],sb);for(const z of[-.33,.33]){mesh(rbox(.3,.75,.06,.03),seatM,[.12,.45,z],sb);mesh(rbox(.22,.28,.06,.03),seatM,[.08,1.0,z*.75],sb)}
 for(const z of[-.33,.33])mesh(rbox(.62,.22,.06,.03),seatM,[-.12,.58,z],car);
 mesh(cyl(.035,.5,10),M.dark(),[-.15,.2,0],car);
 const wheel=mesh(new THREE.TorusGeometry(.17,.022,10,40),mat({color:0x15171c,roughness:.5}),[.42,.98,0],car,[0,PI/2,0]);wheel.rotation.x=0;wheel.rotation.z=.35;
 mesh(cyl(.02,.5,8),M.dark(),[.62,.86,0],car,[0,0,.9]);
 // dummy: body group pivots at the hips
 const suit=mat({color:0xd23a2e,roughness:.55,clearcoat:.25}),joint=mat({color:0xf0c22e,roughness:.45});
 const body=new THREE.Group();body.position.set(-.2,.6,0);car.add(body);const BASE=.2;
 mesh(new THREE.CapsuleGeometry(.15,.22,8,16),suit,[.0,.08,0],body,[PI/2,0,0]);
 mesh(new THREE.CapsuleGeometry(.17,.22,8,16),suit,[.0,.32,0],body);
 mesh(rbox(.3,.24,.5,.11),suit,[0,.53,0],body);
 for(const z of[-.25,.25]){mesh(new THREE.SphereGeometry(.07,16,12),suit,[0,.58,z],body);limb(body,[0,.56,z],[.17,.34,z*1.08],.055,suit);mesh(new THREE.SphereGeometry(.05,12,10),joint,[.17,.34,z*1.08],body)}
 const forearms=[];for(const z of[-.25,.25]){forearms.push(limb(car,[-.1,.967,z*1.08],[.4,.98,z*.62],.048,suit));mesh(new THREE.SphereGeometry(.045,12,10),joint,[.42,.98,z*.6],car)}
 // legs stay in the car (feet on the pedals)
 for(const z of[-.11,.11]){limb(car,[-.2,.62,z],[.28,.68,z*1.2],.075,suit);mesh(new THREE.SphereGeometry(.07,16,12),joint,[.28,.68,z*1.2],car);limb(car,[.28,.68,z*1.2],[.62,.2,z*1.2],.06,suit);mesh(rbox(.2,.08,.1,.03),M.black(),[.68,.14,z*1.2],car)}
 const neckPivot=new THREE.Group();neckPivot.position.set(0,.66,0);body.add(neckPivot);
 const neckM=mat({color:0xf0c22e,roughness:.45,emissive:0xff2a00,emissiveIntensity:0});mesh(cyl(.055,.14,20),neckM,[0,.06,0],neckPivot);
 const head=new THREE.Group();head.position.set(0,.12,0);neckPivot.add(head);
 const hm=mat({color:0xf4f6fa,roughness:.22,clearcoat:1,metalness:.1,transparent:true,opacity:1});mesh(new THREE.SphereGeometry(.165,40,28),hm,[.02,.09,0],head);
 mesh(new THREE.SphereGeometry(.167,40,28,-.95,1.9,1.15,.62),mat({color:0x15192a,roughness:.08,metalness:.6}),[.02,.09,0],head,[0,PI/2,0]);
 mesh(new THREE.TorusGeometry(.16,.012,8,48),mat({color:0x2f5bff,roughness:.3}),[.02,.09,0],head,[PI/2,0,0]);
 mesh(new THREE.TorusGeometry(.163,.01,8,48),mat({color:0xd8232a,roughness:.3}),[.02,.09,0],head,[0,0,0]);
 // belts: two shoulder straps over the chest, lap belt, buckle
 const beltM=mat({color:0x2a4fe0,roughness:.7});const belts=new THREE.Group();body.add(belts);
 for(const z of[-.11,.11]){strap(belts,[[-.2,.5,z*1.1],[-.06,.66,z],[.12,.64,z],[.17,.45,z*.8],[.17,.18,z*.35]],beltM,.022)}
 strap(belts,[[-.05,.05,-.2],[.13,.07,-.16],[.17,.1,0],[.13,.07,.16],[-.05,.05,.2]],beltM,.024);mesh(rbox(.04,.09,.09,.02),M.chrome(),[.18,.15,0],belts);
 // HANS: U-shaped yoke on the shoulders/chest + upright collar behind the neck
 const hans=new THREE.Group();body.add(hans);const cf=mat({color:0x7d889e,roughness:.28,metalness:.45,clearcoat:1,clearcoatRoughness:.12});
 {const s=new THREE.Shape();s.moveTo(.2,.15);s.quadraticCurveTo(.02,.16,-.07,.1);s.quadraticCurveTo(-.12,0,-.07,-.1);s.quadraticCurveTo(.02,-.16,.2,-.15);s.lineTo(.2,-.08);s.quadraticCurveTo(.04,-.08,.0,-.04);s.lineTo(.0,.04);s.quadraticCurveTo(.04,.08,.2,.08);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelSize:.01,bevelThickness:.008,bevelSegments:2});g.rotateX(-PI/2);mesh(g,cf,[-.02,.645,0],hans,[0,0,-.42])}
 mesh(rbox(.04,.26,.26,.04),cf,[-.1,.77,0],hans,[0,0,-.2]);mesh(rbox(.045,.03,.27,.012),mat({color:0xf2b632,metalness:.6,roughness:.3}),[-.075,.895,0],hans,[0,0,-.2]);
 const tm=mat({color:0xf2b632,roughness:.5}),teth=[mesh(new THREE.BufferGeometry(),tm,null,sc),mesh(new THREE.BufferGeometry(),tm,null,sc)];
 // ghost head: where the head goes without HANS
 const gp=new THREE.Group();gp.position.copy(neckPivot.position);body.add(gp);const ghost=new THREE.Group();ghost.position.set(0,.12,0);gp.add(ghost);
 const gm=new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.3,depthWrite:false});mesh(new THREE.SphereGeometry(.17,32,20),gm,[.02,.09,0],ghost).castShadow=false;
 const v=new THREE.Vector3(),w=new THREE.Vector3();
 function set({hansOn=0,tethers=0,headA=0,bodyA=0,stretch=0,ghostA=null,jolt=0,neckRed=0,cut=0}={}){
  sb.visible=cut<.5;hm.opacity=1-.55*cut;hm.depthWrite=cut<.5;
  body.rotation.z=BASE-bodyA;neckPivot.rotation.z=-headA;neckPivot.position.x=stretch;car.position.x=jolt;neckM.emissiveIntensity=neckRed;
  hans.visible=hansOn>0;hans.position.y=(1-hansOn)*.9;hans.position.x=-(1-hansOn)*.2;
  gp.visible=ghostA!==null;if(ghostA!==null){gp.rotation.z=-ghostA;gp.position.x=.04*clamp(ghostA/1.1)}
  sc.updateMatrixWorld(true);
  for(const[i,z] of[[0,.085],[1,-.085]]){const t=teth[i];t.visible=tethers>0&&hansOn>=1;if(!t.visible)continue;
   hans.localToWorld(v.set(-.08,.88,z));head.localToWorld(w.set(-.03,.06,z*1.95));const e=v.clone().lerp(w,clamp(tethers));const mid=v.clone().lerp(e,.5);mid.x-=.02;
   t.geometry.dispose();t.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v.clone(),mid,e),20,.014,8)}
 }
 const P=(o,x,y,z)=>{o.updateMatrixWorld(true);return o.localToWorld(new THREE.Vector3(x,y,z)).toArray()};
 return{sc,set,car,body,head,neckPivot,hans,P,Lt,sb}
}
