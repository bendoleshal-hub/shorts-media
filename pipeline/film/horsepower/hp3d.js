// Horsepower film (2026-12-31): (1) a work horse walking a sweep arm (horse gin) that winds a rope and lifts a crate,
// with a 1-ft ruler; (2) an engine dynamometer: V8 on a stand, driveshaft, water-brake absorber in cutaway (rotor + vanes +
// swirling water), torque arm pressing on a load cell. Simplified and not to scale.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,rng,M,mat,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
import {gl,env} from './base.js';
gl.localClippingEnabled=true;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function texCanvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function dirtTex(){const R=rng(5);return texCanvas(512,512,(x,w,h)=>{x.fillStyle='#8a6a48';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=R();x.fillStyle=`rgba(${v>.5?60:180},${v>.5?42:150},${v>.5?28:110},${.12+R()*.18})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}})}
function woodTex(){const R=rng(9);return texCanvas(256,256,(x,w,h)=>{x.fillStyle='#7b5432';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=`rgba(${40+R()*40},${25+R()*25},${10+R()*15},${.25+R()*.3})`;x.lineWidth=1+R()*2;x.beginPath();const y=R()*h;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*w/8,y+Math.sin(k+i)*3*R());x.stroke()}})}
// ---------------- horse ----------------
function seg(par,a,b,r1,r2,m,n=24){const d=b.clone().sub(a);const o=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),n),m,null,par);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
export function horse(){const g=new THREE.Group();const coat=mat({color:0x74401f,roughness:.5,metalness:0,sheen:.7,sheenColor:0xe0b08a,clearcoat:.3,clearcoatRoughness:.55});
 const dark=mat({color:0x1f140f,roughness:.75}),hoof=mat({color:0x2a2420,roughness:.45}),white=mat({color:0xf1ebe0,roughness:.6}),eye=mat({color:0x050505,roughness:.1,metalness:.3});
 const body=new THREE.Group();g.add(body);
 // torso: one smooth lathe along x (rump -0.86 .. chest 0.82)
 const prof=[[-.9,0],[-.88,.12],[-.8,.27],[-.64,.37],[-.4,.4],[-.1,.39],[.2,.38],[.45,.37],[.64,.33],[.76,.24],[.82,.1],[.83,0]];
 const tor=mesh(new THREE.LatheGeometry(prof.map(([x,r])=>new THREE.Vector2(r,x)),48,),coat,[0,1.15,0],body);tor.rotation.z=-PI/2;tor.scale.set(1,1,.8);
 const sph=(r,p,sx=1,sy=1,sz=1,m=coat)=>{const o=mesh(new THREE.SphereGeometry(r,32,22),m,p,body);o.scale.set(sx,sy,sz);return o};
 sph(.3,[-.62,1.25,0],1.1,1.05,1.05);sph(.27,[.55,1.2,0],1,1.15,1.05); // rump + shoulder mass
 // neck, head
 const n0=V(.58,1.32,0),n1=V(1.02,1.92,0),m0=V(1.36,1.42,0);
 seg(body,n0,n1,.24,.13,coat,32);sph(.15,[n1.x,n1.y,0],1,1,.9);sph(.2,[n0.x+.05,n0.y,0],1.2,1.1,1);
 seg(body,n1,m0,.13,.08,coat,28);sph(.085,[m0.x,m0.y,0],1.1,.9,1);sph(.14,[1.07,1.83,0],1.2,1,.85);
 for(const z of[-1,1]){const ear=mesh(new THREE.ConeGeometry(.04,.15,12),coat,[.97,2.06,z*.07],body);ear.rotation.set(z*.25,0,.35);
  mesh(new THREE.SphereGeometry(.026,12,10),eye,[1.1,1.83,z*.105],body);mesh(new THREE.SphereGeometry(.016,8,8),dark,[1.4,1.43,z*.045],body)}
 seg(body,V(1.12,1.8,0),V(1.34,1.48,0),.03,.025,white,10).position.z=0; // blaze
 const blaze=body.children[body.children.length-1];blaze.position.x+=.03;
 // mane along the top of the neck
 seg(body,V(.5,1.5,0),V(.98,2.02,0),.05,.035,dark,10).position.x-=.07;
 // collar
 const col=mesh(new THREE.TorusGeometry(.215,.05,14,40),mat({color:0x3a2416,roughness:.55}),[.7,1.5,0],body);col.quaternion.setFromUnitVectors(V(0,0,1),n1.clone().sub(n0).normalize());
 // tail
 const tail=new THREE.Group();tail.position.set(-.88,1.36,0);body.add(tail);seg(tail,V(0,0,0),V(-.12,-.75,0),.07,.03,dark,14);sph;
 // legs
 const legs=[];for(const[x,s]of[[.5,1],[.5,-1],[-.62,1],[-.62,-1]]){const fr=x>0;const hip=new THREE.Group();hip.position.set(x,1.02,s*.17);body.add(hip);
  seg(hip,V(0,.05,0),V(0,-.45,0),fr?.11:.14,.075,coat,20);
  const knee=new THREE.Group();knee.position.y=-.45;hip.add(knee);mesh(new THREE.SphereGeometry(.072,14,10),coat,[0,0,0],knee);
  seg(knee,V(0,0,0),V(0,-.46,0),.055,.05,coat,16);mesh(new THREE.SphereGeometry(.065,12,10),coat,[0,-.46,0],knee);
  const fet=new THREE.Group();fet.position.y=-.46;knee.add(fet);seg(fet,V(0,0,0),V(.03,-.08,0),.06,.07,dark,16);mesh(new THREE.CylinderGeometry(.075,.088,.07,18),hoof,[.035,-.11,0],fet);
  legs.push({hip,knee,fet,fr,s})}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 g.walk=(p,amp=1)=>{legs.forEach(L=>{const o=(L.fr?(L.s>0?.25:.75):(L.s>0?0:.5));const a=TAU*(p+o);const sw=Math.sin(a)*.32*amp;L.hip.rotation.z=sw;
   const lift=Math.max(0,Math.cos(a));L.knee.rotation.z=L.fr?lift*.9*amp:-lift*.7*amp;L.fet.rotation.z=L.fr?-lift*.5*amp:lift*.4*amp});
  body.position.y=Math.sin(TAU*p*2)*.015*amp;tail.rotation.z=-.15+Math.sin(TAU*p)*.06};
 g.walk(0);return g}
// ---------------- horse gin scene ----------------
export function ginScene(){const sc=new THREE.Scene();sc.background=backdrop('#9fb4d8','#c9c3b0','#7d6a52');sc.environment=env;sc.environmentIntensity=.7;sc.fog=new THREE.Fog(0xc4bba6,26,60);
 const L=lights(sc,0xfff0d8,0x9db7ff,3.4,2.2);L.k.position.set(8,14,9);const sh=L.k.shadow.camera;sh.left=sh.bottom=-12;sh.right=sh.top=12;sh.far=50;sh.updateProjectionMatrix();sc.add(new THREE.HemisphereLight(0xdbe6ff,0x6b5236,.9));
 const dt=dirtTex();dt.wrapS=dt.wrapT=THREE.RepeatWrapping;dt.repeat.set(10,10);
 const ground=mesh(new THREE.CircleGeometry(60,64),mat({map:dt,roughness:.95}),[0,0,0],sc,[-PI/2,0,0]);
 const track=mesh(new THREE.RingGeometry(3.55,4.45,96),mat({color:0x6b4e33,roughness:1,transparent:true,opacity:.55}),[0,.01,0],sc,[-PI/2,0,0]);
 const wood=mat({map:woodTex(),roughness:.75}),iron=M.iron(),rope=mat({color:0xc9b58a,roughness:.9});
 // central post + drum
 const rot=new THREE.Group();sc.add(rot);
 mesh(cyl(.22,4.2,24),wood,[0,2.1,0],sc);mesh(cyl(.42,.25,32),wood,[0,.12,0],sc);
 const drum=new THREE.Group();drum.position.y=3.3;rot.add(drum);mesh(cyl(.55,.9,40),wood,[0,0,0],drum);mesh(cyl(.7,.08,40),wood,[0,.48,0],drum);mesh(cyl(.7,.08,40),wood,[0,-.48,0],drum);
 for(let i=0;i<9;i++)mesh(new THREE.TorusGeometry(.565,.035,8,48),rope,[0,-.38+i*.095,0],drum,[PI/2,0,0]);
 // sweep arm from drum to the horse collar (radius 4)
 const arm=mesh(rbox(4.0,.18,.2,.05),wood,[2.0,2.75,0],rot);mesh(rbox(1.1,.14,.16,.04),wood,[.62,3.05,0],rot,[0,0,-.55]);
 const H=horse();H.scale.setScalar(1.25);H.position.set(4.3,0,.0);H.rotation.y=PI/2;rot.add(H); // faces -z?  set below
 // traces from arm end to collar
 {const a=V(4.0,2.72,0),b=V(4.3,1.78,-.85),d=b.clone().sub(a);const tr=mesh(cyl(.03,d.length(),8),mat({color:0x2b1a10,roughness:.7}),null,rot);tr.position.copy(a.clone().add(b).multiplyScalar(.5));tr.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 // frame + pulley + crate (fixed, off to the side, rope from drum)
 const FX=-6.2,FZ=-3.0;const fr=new THREE.Group();fr.position.set(FX,0,FZ);sc.add(fr);
 for(const s of[-1,1]){const lg=mesh(rbox(.18,4.6,.18,.04),wood,[s*.9,2.25,0],fr);lg.rotation.z=-s*.12}
 mesh(rbox(2.2,.2,.24,.05),wood,[0,4.5,0],fr);
 const pul=new THREE.Group();pul.position.set(0,4.25,0);fr.add(pul);mesh(cyl(.32,.12,32),iron,[0,0,0],pul,[PI/2,0,0]);mesh(new THREE.TorusGeometry(.32,.04,8,32),iron,[0,0,0],pul);
 const crate=new THREE.Group();fr.add(crate);const cm=mat({map:woodTex(),roughness:.7});
 mesh(rbox(1.3,1.0,1.1,.06),cm,[0,.5,0],crate);for(const y of[.08,.92])mesh(rbox(1.36,.1,1.16,.03),iron,[0,y,0],crate);
 const lab=texCanvas(512,256,(x,w,h)=>{x.fillStyle='#f3e6c8';x.fillRect(0,0,w,h);x.fillStyle='#2b1a10';x.font='800 120px BC';x.textAlign='center';x.fillText('33,000',w/2,130);x.font='800 70px BC';x.fillText('POUNDS',w/2,215)});
 mesh(new THREE.PlaneGeometry(1.0,.5),new THREE.MeshStandardMaterial({map:lab,roughness:.8}),[0,.52,.561],crate);
 const ropeV=mesh(cyl(.03,1,8),rope,[0,0,0],fr);// vertical rope from pulley to crate (scaled each frame)
 const ropeD=mesh(cyl(.03,1,8),rope,[0,0,0],sc);// diagonal rope drum->pulley
 // 1-ft ruler next to crate
 const rul=texCanvas(64,512,(x,w,h)=>{x.fillStyle='#ffd84a';x.fillRect(0,0,w,h);x.fillStyle='#1b1b1b';for(let i=0;i<=12;i++){const y=h-i*h/12;x.fillRect(0,y-2,i%6==0?w:w*.5,4)}});
 const ruler=mesh(new THREE.BoxGeometry(.12,1.2,.04),new THREE.MeshStandardMaterial({map:rul,roughness:.6}),[.95,.6,.58],fr);
 const R={sc,H,rot,crate,top:V(FX,4.25,FZ)};
 R.set=(t,o={})=>{const th=o.theta??0;rot.rotation.y=th;H.walk(o.walk??0,o.amp??1);const lift=o.lift??0;crate.position.y=lift;
  // vertical rope pulley bottom -> crate top
  const yTop=4.25-.32,yBot=lift+1.0;ropeV.position.set(.32,(yTop+yBot)/2,0);ropeV.scale.y=yTop-yBot;ropeV.position.x=0;ropeV.position.z=.0;
  // diagonal: drum surface toward pulley
  const a=V(0,3.3,0),b=V(FX,4.25+.0,FZ),dir=b.clone().sub(a);const len=dir.length();ropeD.position.copy(a.clone().add(b).multiplyScalar(.5));ropeD.scale.y=len;ropeD.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());
  pul.rotation.z=-lift*3};
 // horse faces direction of travel: rot spins +y (counter-clockwise seen from above) so the horse at +x moves toward -z
 H.rotation.y=PI/2;
 return R}
// ---------------- dyno scene ----------------
export function dynoScene(){const sc=new THREE.Scene();sc.background=backdrop('#55607f','#3a4462','#1a2036');sc.environment=env;sc.environmentIntensity=.9;
 const L=lights(sc,0xfff3e2,0x86a8ff,3.2,4);const sh=L.k.shadow.camera;sh.left=sh.bottom=-8;sh.right=sh.top=8;sh.updateProjectionMatrix();
 const cp=new THREE.Plane(V(0,0,-1),50);const CPs=[cp];// cutaway: keeps z < constant
 const floorM=mat({color:0x2d3240,roughness:.6,metalness:.2});mesh(new THREE.PlaneGeometry(400,400),floorM,[0,-1.32,0],sc,[-PI/2,0,0]);
 const steel=mat({color:0x3d4352,metalness:.75,roughness:.4}),yel=mat({color:0xf2b632,metalness:.2,roughness:.4,clearcoat:.6});
 // base rails
 for(const z of[-.75,.75])mesh(rbox(9.2,.24,.3,.05),steel,[.6,-1.15,z],sc);for(const x of[-3.4,-1.2,2.6,4.6])mesh(rbox(.3,.22,1.8,.05),steel,[x,-1.15,0],sc);
 // ---- engine (crank axis along x)
 const eng=new THREE.Group();eng.position.x=-2.3;sc.add(eng);E:{}
 const blockM=mat({color:0x1d4fd8,metalness:.35,roughness:.35,clearcoat:.7,side:2,clippingPlanes:CPs}),aluM=mat({color:0xc4cad4,metalness:.85,roughness:.3,clippingPlanes:CPs}),chrome=M.chrome(),darkM=M.dark();
 mesh(rbox(2.6,1.2,1.3,.12),blockM,[0,0,0],eng);
 for(const s of[-1,1]){const bank=new THREE.Group();bank.position.set(0,.65,s*.42);bank.rotation.x=s*.72;eng.add(bank);mesh(rbox(2.5,.7,.6,.1),blockM,[0,.2,0],bank);
  const vc=mesh(rbox(2.4,.22,.5,.1),mat({color:0xd8232a,metalness:.3,roughness:.3,clearcoat:1}),[0,.62,0],bank);
  for(let i=0;i<4;i++){const p=mesh(cyl(.07,.5,16),chrome,[-.9+i*.6,-.05,s*.0],bank);p.position.set(-.9+i*.6,-.05,0);p.rotation.x=s*.0}
  // header pipes
  for(let i=0;i<4;i++){const hp=mesh(cyl(.07,.9,16),chrome,[-.9+i*.6,-.35,s*.55],eng,[s*1.1,0,0])}
  mesh(cyl(.13,2.6,20),chrome,[0,-.7,s*.85],eng,[0,0,PI/2])}
 mesh(rbox(2.2,.4,.5,.1),aluM,[0,1.05,0],eng);mesh(cyl(.32,.4,32),aluM,[.2,1.4,0],eng);mesh(cyl(.38,.12,32),M.black(),[.2,1.62,0],eng);// intake + air cleaner
 mesh(rbox(2.4,.55,1.0,.12),mat({color:0x22252c,metalness:.5,roughness:.5,clippingPlanes:CPs}),[0,-.85,0],eng); // oil pan
 // front pulley + belt
 mesh(cyl(.32,.14,32),darkM,[-1.4,-.1,0],eng,[0,0,PI/2]);mesh(cyl(.2,.14,32),darkM,[-1.4,.8,.3],eng,[0,0,PI/2]);
 // crankshaft (visible through the cutaway)
 const crank=new THREE.Group();eng.add(crank);crank.position.y=-.35;const cm=mat({color:0xe6eaf0,metalness:1,roughness:.15});
 mesh(cyl(.09,3.0,20),cm,[0,0,0],crank,[0,0,PI/2]);
 for(let i=0;i<4;i++){const th=new THREE.Group();th.position.x=-.9+i*.6;th.rotation.x=[0,PI/2,3*PI/2,PI][i];crank.add(th);
  mesh(rbox(.1,.5,.34,.05),cm,[-.12,.14,0],th);mesh(rbox(.1,.5,.34,.05),cm,[.12,.14,0],th);mesh(cyl(.08,.3,16),cm,[0,.26,0],th,[0,0,PI/2]);
  mesh(cyl(.3,.1,24,.3),cm,[-.12,-.02,0],th,[0,0,PI/2]).scale.set(1,1,.6)}
 // flywheel + coupling at the back (x = +1.3 of engine)
 const fly=new THREE.Group();fly.position.set(1.45,-.35,0);eng.add(fly);mesh(cyl(.62,.12,48),mat({color:0x9aa1ad,metalness:.9,roughness:.25}),[0,0,0],fly,[0,0,PI/2]);
 for(let i=0;i<8;i++){const a=i/8*TAU;mesh(cyl(.04,.14,8),darkM,[.02,Math.cos(a)*.45,Math.sin(a)*.45],fly,[0,0,PI/2])}
 mesh(rbox(.3,.22,.22,.04),M.black(),[.1,.5,0],fly);// paint mark so the spin shows
 // engine stand
 for(const x of[-1.0,1.0])mesh(rbox(.25,1.0,1.6,.05),steel,[x,-.65,0],eng);
 // ---- driveshaft (slides in/out)
 const ds=new THREE.Group();sc.add(ds);const dsm=mat({color:0xdfe3ea,metalness:1,roughness:.2});
 mesh(cyl(.13,1.6,24),dsm,[0,0,0],ds,[0,0,PI/2]);for(const x of[-.85,.85]){mesh(cyl(.24,.18,24),M.dark(),[x,0,0],ds,[0,0,PI/2])}
 mesh(rbox(.24,.2,.2,.04),yel,[0,.14,0],ds);
 // ---- absorber (water brake): housing on trunnions, rotor inside
 const ab=new THREE.Group();ab.position.set(2.75,-.35,0);sc.add(ab);
 const housing=new THREE.Group();ab.add(housing);
 const hM=mat({color:0xd8232a,metalness:.35,roughness:.35,clearcoat:.6,side:2,clippingPlanes:CPs});
 mesh(new THREE.CylinderGeometry(1.05,1.05,1.5,64,1,true),hM,[0,0,0],housing,[0,0,PI/2]);
 for(const x of[-.78,.78])mesh(new THREE.CylinderGeometry(1.12,1.12,.08,64),hM,[x,0,0],housing,[0,0,PI/2]);
 const cutM=new THREE.MeshStandardMaterial({color:0xf3ead6,roughness:.6,side:2});// cut face ring
 const ringF=mesh(new THREE.RingGeometry(.97,1.12,64,1,PI,PI),cutM,[0,0,.001],housing);ringF.rotation.set(0,PI/2,0);ringF.visible=false;
 // stator vanes (fixed to housing, front half clipped)
 for(let i=0;i<14;i++){const a=i/14*TAU;const v=mesh(rbox(.06,.28,.7,.02),mat({color:0x8a1215,metalness:.4,roughness:.4,clippingPlanes:CPs}),[0,Math.cos(a)*.88,Math.sin(a)*.88],housing);v.rotation.x=-a;v.position.x=0}
 const rotor=new THREE.Group();ab.add(rotor);const rm=mat({color:0xcfd5de,metalness:.95,roughness:.18});
 mesh(cyl(.72,.14,48),rm,[0,0,0],rotor,[0,0,PI/2]);mesh(cyl(.16,1.9,24),rm,[-.4,0,0],rotor,[0,0,PI/2]);
 for(let i=0;i<10;i++){const b=new THREE.Group();b.rotation.x=i/10*TAU;rotor.add(b);const o=mesh(rbox(.5,.3,.05,.02),rm,[0,.52,0],b);o.rotation.y=.5}
 for(const x of[-.95,.95]){mesh(rbox(.5,.9,.5,.06),steel,[x*1.05,-.5,0],ab);mesh(cyl(.2,.3,24),M.dark(),[x*1.05,0,0],ab,[0,0,PI/2])}// trunnion pedestals
 // water particles
 const NWp=260,R=rng(4);const water=balls(NWp,.045,new THREE.MeshStandardMaterial({color:0x8fe3ff,emissive:0x1a8fff,emissiveIntensity:.9,roughness:.2,transparent:true,opacity:.9}),ab);const wp=Array.from({length:NWp},()=>[R(),R(),R()]);
 // torque arm + load cell
 const arm=new THREE.Group();housing.add(arm);mesh(rbox(.18,.16,1.9,.04),yel,[.82,-.1,-1.6],arm);mesh(rbox(.2,.7,.18,.04),yel,[.82,-.4,-2.5],arm);
 const cell=new THREE.Group();cell.position.set(2.75+.82,-1.05,-2.5);sc.add(cell);
 mesh(rbox(.5,.18,.5,.04),steel,[0,-.12,0],cell);const cellBody=mesh(cyl(.17,.34,32),mat({color:0xd9dde4,metalness:.9,roughness:.25}),[0,.13,0],cell);
 const glow=mesh(new THREE.SphereGeometry(.35,24,16),new THREE.MeshBasicMaterial({color:0xffc93c,transparent:true,opacity:0,depthWrite:false}),[0,.2,0],cell);
 const wire=mesh(cyl(.02,1.2,8),M.black(),[.5,0,0],cell,[0,0,PI/2]);
 const D2={sc,eng,crank,fly,ds,ab,housing,rotor,cell,cp,glow,ringF,
  pos:{flyX:-2.3+1.45,abX:2.75}};
 D2.set=(t,o={})=>{const ang=o.ang??0;crank.rotation.x=ang;fly.rotation.x=ang;
  // shake when free revving
  const sh=o.shake??0;eng.position.y=Math.sin(t*67)*.012*sh;eng.rotation.x=Math.sin(t*53)*.006*sh;
  const conn=o.conn??1;// 1 = coupled, 0 = pulled back
  const x0=-2.3+1.45+.1+.85,x1=2.75-.95-.85;ds.position.set(lerp(x0+1.1,(x0+x1)/2,conn),-.35,lerp(0,0,conn));ds.position.y=-.35+(1-conn)*.0;ds.visible=conn>.02||true;ds.rotation.x=conn>.98?ang:0;
  rotor.rotation.x=conn>.98?ang:(o.rotAng??0);
  const tq=o.tq??0;housing.rotation.x=-tq*.05;cellBody.scale.y=1-tq*.12;glow.material.opacity=tq*.45*(.8+.2*Math.sin(t*20));
  cp.constant=o.cut==null?50:lerp(3,0.0,o.cut);ringF.visible=(o.cut??0)>.5;
  // water: swirl in a torus inside housing, speed with rotor
  const wk=o.water??0;for(let i=0;i<NWp;i++){const[a,b,c]=wp[i];const ph=a*TAU+(o.wAng??0)*(.6+b*.4);const rr=.55+b*.42;const x=(c-.5)*1.3;const y=Math.cos(ph)*rr,z=Math.sin(ph)*rr;const vis=wk>0&&(o.cut?z<.02:true);water.put(i,x,y,z,vis?wk*(.7+.6*c):0)}water.done();
 };
 return D2}
