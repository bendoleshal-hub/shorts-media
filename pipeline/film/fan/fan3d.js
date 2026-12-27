// Downforce / fan car film: airfoil that flips, modern open-wheel car with floor-flow cutaway, upside-down ceiling run,
// 1978-style fan car (BT46B-like layout, no logos) with spinning fan, skirts and air sucked from under the floor.
// Units ~metres. Car nose +x, up +y, side +z.
import {THREE,PI,TAU,D,clamp,lerp,ss,eout,M,mat,rbox,mesh,cyl,lights,backdrop} from './kit.js';
import {env} from './base.js';
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);

// ---------- helpers ----------
export function airfoilShape(c=1,t=.14,m=.05,p=.4,n=60){ // NACA 4-digit
 const up=[],lo=[];for(let i=0;i<=n;i++){const b=i/n*PI,x=(1-Math.cos(b))/2;const yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4);
  const yc=x<p?m/(p*p)*(2*p*x-x*x):m/((1-p)**2)*((1-2*p)+2*p*x-x*x),dy=x<p?2*m/(p*p)*(p-x):2*m/((1-p)**2)*(p-x),th=Math.atan(dy);
  up.push([(x-yt*Math.sin(th))*c,(yc+yt*Math.cos(th))*c]);lo.push([(x+yt*Math.sin(th))*c,(yc-yt*Math.cos(th))*c])}
 const s=new THREE.Shape();up.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));for(let i=lo.length-1;i>=0;i--)s.lineTo(lo[i][0],lo[i][1]);s.closePath();return s}
export function wingGeo(c,span,t=.14,m=.05){const g=new THREE.ExtrudeGeometry(airfoilShape(c,t,m),{depth:span,bevelEnabled:false,curveSegments:4});g.translate(-c/2,0,-span/2);return g}
function profile(pts,w,bev=.03){const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:12});g.translate(0,0,-w/2+bev);return g}
export function streaks(n,col,parent,op=1){const m=new THREE.MeshBasicMaterial({color:col,transparent:op<1,opacity:op,depthWrite:op>=1});const o=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6),m,n);o.frustumCulled=false;parent.add(o);const d=new THREE.Object3D();
 o.put=(i,x,y,z,len,r)=>{d.position.set(x,y,z);d.scale.set(Math.max(1e-4,len),Math.max(1e-4,r),Math.max(1e-4,r));d.updateMatrix();o.setMatrixAt(i,d.matrix)};o.done=()=>{o.instanceMatrix.needsUpdate=true};return o}
export function arrow(col,parent){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.55,roughness:.4});
 const sh=mesh(cyl(.05,1,20),m,[0,.5,0],g),hd=mesh(new THREE.ConeGeometry(.13,.3,24),m,[0,1.12,0],g);sh.castShadow=hd.castShadow=false;
 g.set=(from,dir,len)=>{g.position.copy(from);g.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());const L=Math.max(.001,len);sh.scale.set(1,Math.max(.001,L-.3),1);sh.position.y=(L-.3)/2;hd.position.y=L-.15;g.visible=len>.02};parent.add(g);return g}
function asphalt(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#3d4048';x.fillRect(0,0,512,512);const im=x.getImageData(0,0,512,512);for(let i=0;i<im.data.length;i+=4){const v=(Math.random()-.5)*26;im.data[i]+=v;im.data[i+1]+=v;im.data[i+2]+=v}x.putImageData(im,0,0);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function stripes(){const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.clearRect(0,0,512,64);x.fillStyle='rgba(255,255,255,.9)';x.fillRect(0,26,300,12);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function wheel(r,w,rimCol=0x22252b){const g=new THREE.Group();const tyre=mesh(cyl(r,w,48),M.rubber(),null,g);tyre.rotation.x=PI/2;
 const side=mat({color:0x1a1b1f,roughness:.6});for(const s of[1,-1]){const sw=mesh(new THREE.TorusGeometry(r*.92,r*.08,10,48),side,[0,0,s*w/2],g)}
 const rim=mesh(cyl(r*.62,w*1.02,36),mat({color:rimCol,metalness:.8,roughness:.3}),null,g);rim.rotation.x=PI/2;
 for(let i=0;i<10;i++){const sp=mesh(rbox(r*.55,.035,.03,.01),mat({color:0x9aa1ab,metalness:.9,roughness:.25}),null,g);sp.position.set(Math.cos(i/10*TAU)*r*.28,Math.sin(i/10*TAU)*r*.28,w*.52);sp.rotation.z=i/10*TAU}
 const nut=mesh(cyl(.05,w*1.08,16),M.chrome(),null,g);nut.rotation.x=PI/2;return g}
function ground(sc,size=60){const tex=asphalt();tex.repeat.set(size/4,size/4);const g=mesh(new THREE.PlaneGeometry(size,size),mat({color:0xffffff,map:tex,roughness:.85}),null,sc);g.rotation.x=-PI/2;g.receiveShadow=true;
 const st=stripes();st.repeat.set(size/6,1);const lines=[];for(const z of[-1.6,1.6]){const l=mesh(new THREE.PlaneGeometry(size,.14),new THREE.MeshBasicMaterial({map:st,transparent:true}),[0,.003,z],sc);l.rotation.x=-PI/2;lines.push(l)}
 return{g,tex,st,scroll:x=>{tex.offset.x=x/4;st.offset.x=x/6}}}

// ---------- modern open-wheel car (simplified, IndyCar-like layout) ----------
export function modern(){const g=new THREE.Group();const paint=mat({color:0xf4f5f7,metalness:.1,roughness:.25,clearcoat:1,clearcoatRoughness:.06,transparent:true}),red=mat({color:0xd8232a,roughness:.3,clearcoat:1,transparent:true}),blue=mat({color:0x1f49e0,roughness:.3,clearcoat:1,transparent:true}),carbon=mat({color:0x16181d,metalness:.3,roughness:.45,transparent:true});
 const tub=mesh(profile([[2.35,.2],[2.0,.24],[1.2,.4],[.55,.55],[.25,.58],[-.15,.60],[-.45,.95],[-.75,.98],[-1.15,.72],[-1.95,.5],[-2.05,.3],[-1.95,.14],[2.3,.13]],.62),paint,null,g);
 const pods=[];for(const z of[.56,-.56]){pods.push(mesh(profile([[.55,.16],[.6,.42],[.3,.5],[-.6,.46],[-1.5,.3],[-1.55,.12]],.46,.05),paint,[0,0,z],g))}
 const stripe=mesh(rbox(2.2,.05,.64,.02),red,[.9,.36,0],g);stripe.rotation.z=-.2;const stripe2=mesh(rbox(1.3,.04,.47,.02),blue,[-.5,.48,.56],g),stripe3=mesh(rbox(1.3,.04,.47,.02),blue,[-.5,.48,-.56],g);
 const floor=mesh(rbox(3.9,.035,1.55,.02),carbon,[-.05,.075,0],g);
 const fw1=mesh(wingGeo(.42,1.95,.1,.07),carbon,[2.3,.12,0],g);fw1.rotation.z=PI+.12;fw1.rotation.x=0;// inverted (downforce) wing: flip airfoil
 const fw2=mesh(wingGeo(.25,1.7,.1,.07),red,[2.12,.22,0],g);fw2.rotation.z=PI+.35;
 for(const z of[.99,-.99])mesh(rbox(.55,.26,.02,.01),carbon,[2.25,.2,z],g);
 const rw1=mesh(wingGeo(.45,1.05,.12,.08),carbon,[-2.2,.9,0],g);rw1.rotation.z=PI+.15;const rw2=mesh(wingGeo(.28,1.05,.12,.08),red,[-2.0,1.02,0],g);rw2.rotation.z=PI+.5;
 for(const z of[.54,-.54])mesh(rbox(.7,.55,.02,.02),carbon,[-2.15,.82,z],g);mesh(rbox(.08,.4,.06,.02),carbon,[-1.95,.62,0],g);
 const helmet=mesh(new THREE.SphereGeometry(.14,24,16),mat({color:0xffc93c,roughness:.3,clearcoat:1}),[-.02,.72,0],g);
 const screen=mesh(new THREE.TorusGeometry(.28,.025,8,30,PI),carbon,[.05,.62,0],g);screen.rotation.y=PI/2;
 const W=[];for(const [x,z,r,w] of [[1.5,.86,.31,.34],[1.5,-.86,.31,.34],[-1.55,.82,.34,.42],[-1.55,-.82,.34,.42]]){const wh=wheel(r,w);wh.position.set(x,r,z);g.add(wh);W.push(wh);
  for(const s of[.25,-.25])mesh(cyl(.018,Math.abs(z)-.3,8),carbon,[x+s*.3,r+.05,z/2+Math.sign(z)*.15],g).rotation.x=PI/2}
 g.spin=a=>W.forEach(w=>w.rotation.z=-a);g.ghost=k=>{for(const m of[paint,red,blue,carbon]){m.opacity=1-k*.82;m.depthWrite=k<.3}};g.floor=floor;g.paint=paint;
 g.top=x=>{const P=[[2.35,.24],[1.2,.42],[.55,.58],[-.15,.64],[-.45,1.0],[-.75,1.02],[-1.15,.76],[-1.95,.55],[-2.4,1.1]];for(let i=0;i<P.length-1;i++)if(x<=P[i][0]&&x>=P[i+1][0]){const f=(P[i][0]-x)/(P[i][0]-P[i+1][0]);return lerp(P[i][1],P[i+1][1],f)}return .3};
 g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}

// ---------- 1978-style fan car (layout only, no logos) ----------
export function fanCar(){const g=new THREE.Group();const paint=mat({color:0xc8141c,roughness:.3,clearcoat:1,clearcoatRoughness:.08,transparent:true}),white=mat({color:0xf3f3f0,roughness:.35,clearcoat:1,transparent:true}),blk=mat({color:0x15171c,roughness:.5,metalness:.3,transparent:true});
 const body=mesh(profile([[2.25,.14],[2.2,.22],[1.0,.40],[.35,.52],[0,.55],[-.3,.62],[-.6,.92],[-.9,.92],[-1.2,.6],[-1.8,.5],[-1.85,.12]],.56),paint,null,g);
 const nose=mesh(profile([[2.4,.08],[2.3,.16],[1.6,.2],[1.6,.06]],1.3,.02),white,null,g);
 const pods=[];for(const z of[.55,-.55]){pods.push(mesh(profile([[1.0,.06],[1.0,.36],[-1.6,.42],[-1.6,.06]],.52,.04),white,[0,0,z],g))}
 const skirts=[];for(const z of[.82,-.82]){const sk=mesh(rbox(2.7,.08,.025,.008),blk,[-.3,.045,z],g);skirts.push(sk)}
 const floor=mesh(rbox(2.9,.03,1.6,.01),blk,[-.3,.07,0],g);
 const airbox=mesh(profile([[-.3,.62],[-.42,1.05],[-.75,1.05],[-.95,.8]],.36,.03),blk,null,g);
 // fan in a duct at the back (axis = x), driven from the gearbox
 const fan=new THREE.Group();fan.position.set(-1.95,.42,0);g.add(fan);const duct=mesh(new THREE.TorusGeometry(.36,.04,14,48),blk,null,fan);duct.rotation.y=PI/2;
 const hub=mesh(cyl(.08,.12,24),mat({color:0x9aa1ab,metalness:.9,roughness:.3}),null,fan);hub.rotation.z=PI/2;const blades=new THREE.Group();fan.add(blades);
 for(let i=0;i<6;i++){const b=mesh(rbox(.02,.3,.11,.01),mat({color:0xd9dde3,metalness:.7,roughness:.3}),[0,.19,0],null);const p=new THREE.Group();p.add(b);b.rotation.y=.5;p.rotation.x=i/6*TAU;blades.add(p)}
 const lid=mesh(cyl(.36,.04,40),blk,[-.06,0,0],fan);lid.rotation.z=PI/2;lid.visible=false;
 const rw=mesh(wingGeo(.35,1.0,.12,.08),blk,[-1.85,.92,0],g);rw.rotation.z=PI+.2;for(const z of[.5,-.5])mesh(rbox(.45,.36,.02,.01),blk,[-1.85,.85,z],g);
 const helmet=mesh(new THREE.SphereGeometry(.14,24,16),mat({color:0xf3f3f0,roughness:.3,clearcoat:1}),[.1,.68,0],g);mesh(rbox(.3,.12,.5,.03),mat({color:0x8fb4ff,transparent:true,opacity:.35,roughness:.1}),[.5,.6,0],g).rotation.z=.6;
 const W=[];for(const [x,z,r,w] of [[1.45,.82,.3,.3],[1.45,-.82,.3,.3],[-1.45,.8,.36,.5],[-1.45,-.8,.36,.5]]){const wh=wheel(r,w,0x2a2d33);wh.position.set(x,r,z);g.add(wh);W.push(wh)}
 g.spin=a=>W.forEach(w=>w.rotation.z=-a);g.fanSpin=a=>blades.rotation.x=a;g.lid=v=>lid.visible=v;g.ghost=k=>{for(const m of[paint,white,blk]){m.opacity=1-k*.8;m.depthWrite=k<.3}};g.fan=fan;
 g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
export function rival(){const g=fanCar();g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){const c=o.material.color.getHex();if(c===0xc8141c){o.material=o.material.clone();o.material.color.setHex(0x0f3d26)}else if(c===0xf3f3f0){o.material=o.material.clone();o.material.color.setHex(0xd4af37)}}});g.fan.visible=false;return g}

// ---------- scenes ----------
function base(top,mid,bot){const sc=new THREE.Scene();sc.background=backdrop(top,mid,bot);sc.environment=env;sc.environmentIntensity=.85;const L=lights(sc);sc.add(new THREE.HemisphereLight(0xdde6ff,0x30333c,.6));return{sc,L}}

// 1) airfoil + flow; flip angle a (0 = lifting wing, PI = inverted)
export function wingScene(){const {sc}=base('#5a6aa0','#3b4672','#1b2240');const g=new THREE.Group();sc.add(g);
 const wm=mat({color:0xdfe3ea,metalness:.7,roughness:.25,clearcoat:.6});const wing=mesh(wingGeo(2.2,2.6,.15,.06),wm,null,g);
 const capM=mat({color:0xd8232a,roughness:.3,clearcoat:1});for(const z of[1.31,-1.31]){const c=mesh(new THREE.ShapeGeometry(airfoilShape(2.2,.15,.06)),capM,null,wing);c.geometry.translate(-1.1,0,0);c.position.z=z;if(z<0)c.rotation.y=PI}
 const N=60,top=streaks(N,0xffffff,g,.9),bot=streaks(N,0x58d8ff,g,.9);const up=arrow(0x6fe27a,g),dn=arrow(0xffc93c,g);const R=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const P=[...Array(N)].map(()=>[R(),R(),R()*2.2-1.1]);
 return{sc,set(t,a){wing.rotation.x=a;// flip around the chord (x) axis keeps it in view
  const sgn=Math.cos(a);for(let i=0;i<N;i++){const [p,q,z]=P[i];for(const [o,side] of[[top,1],[bot,-1]]){const sp=side*sgn>0?1.5:1.0;const x=((p*6+t*sp*1.6)%6)-3;const base_=side*(.18+q*.9);const bump=Math.exp(-(x*x)/.9)*(side*sgn>0?.22:.05)*side;
     const y=base_+bump;o.put(i,x,y*Math.abs(sgn)+base_*(1-Math.abs(sgn)),z,.22*sp,.008)}}top.done();bot.done();
  const k=Math.abs(sgn);up.set(V(0,.3,1.45),V(0,1,0),sgn>.2?1.3*sgn:0);dn.set(V(0,-.3,1.45),V(0,-1,0),sgn<-.2?-1.3*sgn:0)},wing}}

// 2) modern car on track (moving), x-ray floor flow and low-pressure layer
export function carScene(){const {sc,L}=base('#6f84b8','#4a5a8c','#1c2440');const gr=ground(sc);const car=modern();sc.add(car);
 const N=120,above=streaks(N,0xffffff,sc,.85),below=streaks(N,0x58d8ff,sc,.95);const lp=mesh(new THREE.PlaneGeometry(3.7,1.45),new THREE.MeshBasicMaterial({color:0x2f8bff,transparent:true,opacity:0,depthWrite:false}),[-.05,.03,0],sc);lp.rotation.x=-PI/2;
 const arrs=[-1.5,0,1.5].map(x=>({x,a:arrow(0xffc93c,sc)}));const R=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();const P=[...Array(N)].map(()=>[R(),R(),R()*1.3-.65]);
 return{sc,car,lp,set(t,{flow=0,arrows=0,ghost=0,squat=0,speed=30}={}){gr.scroll(t*speed);car.spin(t*speed/.33);car.ghost(ghost);car.position.y=-squat;
  for(let i=0;i<N;i++){const [p,q,z]=P[i];const xa=3.2-((p*6.6+t*2.2)%6.6),xb=3.2-((p*6.6+t*3.6)%6.6);const vis=flow;
   above.put(i,xa,car.top(xa)+.06+q*.35,z*1.1,.16*vis,.008*vis);const yb=.045+q*.02;below.put(i,xb,yb,z,.34*vis,.016*vis)}above.done();below.done();
  arrs.forEach(({x,a})=>a.set(V(x,1.9+.08*Math.sin(t*6+x),0),V(0,-1,0),arrows*.75))},L}}

// 3) car upside down under a ceiling
export function ceilingScene(){const sc=new THREE.Scene();sc.background=backdrop('#20263f','#30395c','#4a5578');sc.environment=env;sc.environmentIntensity=.9;sc.add(new THREE.HemisphereLight(0xdde6ff,0x30333c,.9));
 const k=new THREE.DirectionalLight(0xfff3e2,2.2);k.position.set(3,-6,4);sc.add(k);const tex=asphalt();tex.repeat.set(12,12);const ceil=mesh(new THREE.PlaneGeometry(48,48),mat({color:0xffffff,map:tex,roughness:.85}),[0,0,0],sc);ceil.rotation.x=PI/2;
 const st=stripes();st.repeat.set(8,1);for(const z of[-1.6,1.6]){const l=mesh(new THREE.PlaneGeometry(48,.14),new THREE.MeshBasicMaterial({map:st,transparent:true,side:2}),[0,-.003,z],sc);l.rotation.x=PI/2}
 const car=modern();car.rotation.x=PI;sc.add(car);const arrs=[-1.4,1.4].map(x=>({x,a:arrow(0xffc93c,sc)}));
 return{sc,car,set(t,ar=1){tex.offset.x=t*30/4;st.offset.x=t*30/6;car.spin(-t*30/.33);arrs.forEach(({x,a})=>a.set(V(x,-1.95,0),V(0,1,0),.8*ar))}}}

// 4) fan car: studio reveal / cutaway with air sucked out; race against a rival; garage
export function fanScene(){const {sc,L}=base('#5d5068','#3d3552','#1a1626');const gr=ground(sc);const car=fanCar();sc.add(car);const riv=rival();riv.visible=false;sc.add(riv);
 const N=200,under=streaks(N,0x58d8ff,sc,.95),jet=streaks(N,0xffffff,sc,.8);const R=(()=>{let s=5;return()=>(s=(s*16807)%2147483647)/2147483647})();const P=[...Array(N)].map(()=>[R(),R(),R()*1.4-.7,R()]);
 return{sc,car,riv,gr,L,set(t,{flow=0,ghost=0,move=0,fan=1,lid=false,carX=0,rivX=-99,suck=0}={}){gr.scroll(t*move);car.spin(t*move/.36);car.fanSpin(t*40*fan);car.lid(lid);car.ghost(ghost);car.position.set(carX,-suck*.03,0);
  riv.visible=rivX>-50;riv.position.set(rivX,0,0);riv.spin(t*move/.36);
  for(let i=0;i<N;i++){const [p,q,z,s]=P[i];// under floor: x from 1.0 to -1.9 then into fan, then jet backwards
   const u=(p+t*.9)%1;let x,y,zz,len,r;if(u<.62){const f=u/.62;x=carX+lerp(1.1,-1.7,f);y=.03+q*.025;zz=z*lerp(1,.5,f*f);len=.12+.12*f;r=.012}else{const f=(u-.62)/.38;x=carX-1.95-f*3.2;const sp=f*.9;y=.42+(q-.5)*(.25+sp);zz=(z*.4)*(1+sp*2);len=.25;r=.014}
   under.put(i,x,y,zz,(u<.62?len:0)*flow,r*flow);jet.put(i,x,y,zz,(u>=.62?len:0)*flow,r*flow)}under.done();jet.done()}}}
