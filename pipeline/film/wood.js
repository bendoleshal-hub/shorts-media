import {THREE,PI,TAU,D,clamp,lerp,ss,eout,back,rng,M,mat,rotorGeo,rotorCap,shell,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
function woodTex(a,b,seed,rep=1){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,512,512);const R=rng(seed);
 for(let i=0;i<230;i++){x.strokeStyle=b;x.globalAlpha=.05+R()*.22;x.lineWidth=.6+R()*2.6;const y=R()*512,am=R()*7,f=.006+R()*.01,p=R()*9;x.beginPath();for(let k=0;k<=512;k+=8)x.lineTo(k,y+Math.sin(k*f+p)*am);x.stroke()}
 for(let i=0;i<4;i++){const kx=R()*512,ky=R()*512;x.globalAlpha=.35;for(let r=3;r<18;r+=3){x.beginPath();x.ellipse(kx,ky,r*1.9,r,0,0,TAU);x.stroke()}}
 x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;return t}
export function buildWood(){
 const sc=new THREE.Scene();sc.background=backdrop('#a98256','#7d5c39','#3d2a18');lights(sc,0xffe2b8,0xffc58a,4.6,3);
 const W={sc,g:new THREE.Group()};sc.add(W.g);const g=W.g;
 const oak=mat({map:woodTex('#a9743f','#5a3313',5,.55),roughness:.75}),pale=mat({map:woodTex('#d8ab6e','#8a5a28',9,.7),roughness:.7}),wal=mat({map:woodTex('#7c4d27','#3a1f0c',3,.6),roughness:.7}),iron=M.iron();
 const sg=shell(-.6,.93,1.72,1.12,.5,1.7,.015);const s1=mesh(sg,[pale,oak],null,g),s2=mesh(sg,[pale,oak],null,g);s2.scale.x=-1;
 mesh(rbox(3.44,2.24,.1,.12),wal,[0,0,-.93],g);
 for(const sx of[-1,1])for(const z of[-.6,.6])mesh(rbox(.05,2.3,.14,.02),iron,[sx*1.76,0,z],g);
 for(const sx of[-1,1])for(const y of[-.75,0,.75])mesh(cyl(.06,.06,6),iron,[sx*1.55,y,.9],g,[PI/2,0,0]);
 // chute on top, legs
 for(const sx of[-1,1]){mesh(rbox(.1,.55,1.7,.02),oak,[sx*.56,1.38,0],g);mesh(rbox(.28,1.9,.28,.04),wal,[sx*1.4,-2.0,.6],g);mesh(rbox(.28,1.9,.28,.04),wal,[sx*1.4,-2.0,-.6],g)}
 mesh(rbox(1.22,.55,.08,.02),oak,[0,1.38,-.83],g);
 W.rA=new THREE.Group();W.rB=new THREE.Group();W.rA.position.x=-.6;W.rB.position.x=.6;g.add(W.rA,W.rB);
 const rg=rotorGeo(.6,2,1.62,0,30,2,.02),cg=rotorCap(.6,2,.02);const ra=mat({map:woodTex('#c98d4e','#6e3f16',21,1),roughness:.65,side:2}),rb=mat({map:woodTex('#b87840','#5e3412',22,1),roughness:.65,side:2});
 // planar uv for the caps
 const uv=(q,k)=>{const p=q.attributes.position,a=[];for(let i=0;i<p.count;i++)a.push(p.getX(i)*k+.5,p.getY(i)*k+.5);q.setAttribute('uv',new THREE.Float32BufferAttribute(a,2))};uv(cg,.5);uv(rg,.5);
 mesh(rg,ra,null,W.rA);mesh(rg,rb,null,W.rB);mesh(cg,ra,[0,0,.815],W.rA);mesh(cg,rb,[0,0,.815],W.rB);
 for(const r of[W.rA,W.rB]){mesh(cyl(.12,2.1),iron,null,r,[PI/2,0,0]);mesh(cyl(.2,.05,8),iron,[0,0,.86],r,[PI/2,0,0])}
 // crank handle
 mesh(rbox(.1,.62,.07,.03),iron,[0,.27,1.08],W.rB);mesh(cyl(.06,.42,20),wal,[0,.55,1.28],W.rB,[PI/2,0,0]);
 const fl=mesh(new THREE.PlaneGeometry(40,40),mat({map:woodTex('#6d4a2b','#2d1a0a',40,14),roughness:.85}),[0,-2.95,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 // hat
 W.hat=hat();sc.add(W.hat);
 W.NW=170;W.water=balls(W.NW,.085,mat({color:0x3fa9ff,roughness:.08,metalness:0,clearcoat:1,transparent:true,opacity:.92,emissive:0x0b4f9e,emissiveIntensity:.35}),sc);
 W.NA=70;W.puff=balls(W.NA,.07,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x9fe4ff,emissiveIntensity:.9,transparent:true,opacity:.9}),sc);
 const R=rng(77);W.wp=Array.from({length:W.NW},()=>[R(),R(),R(),R(),R()]);
 W.spin=(a,sw=1)=>{W.rA.rotation.z=a;W.rB.rotation.z=PI/2-a;W.rA.scale.set(sw,sw,1);W.rB.scale.set(sw,sw,1)};
 // water pours in the top. lt: seconds, ang rotor angle, jam: time it seizes (then it spills over the sides)
 W.setWater=(lt,on,jam)=>{for(let i=0;i<W.NW;i++){const[a,b,c,d,e]=W.wp[i];const per=1.5,ph=((lt/per+a)%1+1)%1,born=lt-ph*per;const side=b<.5?-1:1,z=(c-.5)*1.3;let x,y,s=on*(born>-.25?1:0);const x0=(d-.5)*.7;
   if(born+.38<jam){ // passes through
    if(ph<.25){const f=ph/.25;x=x0;y=lerp(3.4,.85,f*f*.6+f*.4)}
    else if(ph<.7){const f=(ph-.25)/.45,th=lerp(105,255,f)*D,rho=.62+e*.24;x=side*.6-side*0+(side<0?1:-1)*rho*Math.cos(th);y=rho*Math.sin(th)}
    else{const f=(ph-.7)/.3;x=side*.42*(1-f)+(d-.5)*.6;y=lerp(-.85,-3.0,f*f*.7+f*.3);}
   }else{ // jammed: overflows
    if(ph<.25){const f=ph/.25;x=x0;y=lerp(3.4,1.75,f)}
    else{const f=(ph-.25)/.75;x=side*(.35+f*(1.6+e*1.3));y=1.75+Math.sin(Math.min(1,f*2.1)*PI)*.35*(.6+e)-Math.pow(f,2)*4.9}
   }
   W.water.put(i,x,y,z,s*(.7+e*.6))}W.water.done()};
 W.setPuff=(lt,on)=>{for(let i=0;i<W.NA;i++){const[a,b,c,d,e]=W.wp[i];const f=((lt*1.7+a)%1+1)%1;W.puff.put(i,(b-.5)*(.7+f*1.1),1.3+f*(2.4+e),(c-.5)*1.1,on*(1-f)*(.5+d))}W.puff.done()};
 W.setWater(0,0,9);W.setPuff(0,0);return W}
export function hat(){const h=new THREE.Group();const felt=mat({color:0x2b2018,roughness:.92,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color(0x8a6a4a)});
 const p=[];const P=(x,y)=>p.push(new THREE.Vector2(x,y));P(.001,0);P(.98,.0);P(1.02,.03);P(.98,.075);P(.62,.06);P(.57,.12);P(.55,.55);P(.575,.84);P(.54,.93);P(.4,.96);P(.001,.93);
 const m=mesh(new THREE.LatheGeometry(p,64),felt,null,h);m.scale.z=.9;const band=mesh(new THREE.CylinderGeometry(.565,.585,.17,64,1,true),mat({color:0xb0232a,roughness:.6,side:2}),[0,.2,0],h);band.scale.z=.9;return h}
