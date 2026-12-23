import {THREE,PI,TAU,D,clamp,lerp,ss,eout,back,rng,RED,BLUE,GOLD,CREAM,M,mat,rbox,mesh,cyl,balls,backdrop,lights,flameTex} from './kit.js';
export function buildCyl(){const sc=new THREE.Scene();sc.background=backdrop('#4c5a80','#39446a','#1c2440');lights(sc);const C={sc,u:[]};
 const mk=(x,nAir,nFuel,seed,acc)=>{const g=new THREE.Group();g.position.x=x;sc.add(g);const U={g,nAir,nFuel};
  const wall=(r,m)=>{const q=new THREE.CylinderGeometry(r,r,3.5,64,1,true,PI/2,PI);const o=mesh(q,m,[0,0,0],g);return o};
  const inn=mat({color:0xaab1bd,metalness:.9,roughness:.3,side:2});wall(.86,inn);const out=M.iron();out.side=2;wall(1.06,out);
  for(const sx of[-1,1])mesh(rbox(.2,3.5,.06,.02),mat({color:CREAM,roughness:.5}),[sx*.96,0,.0],g); // cut faces
  // head, valve, plug
  mesh(rbox(2.16,.5,2.1,.1),M.alu(),[0,2.0,-.0],g);mesh(rbox(2.1,.3,2.0,.1),acc(),[0,2.38,0],g);
  U.valve=mesh(cyl(.3,.06),M.polished(),[-.36,1.72,.1],g);U.stem=mesh(cyl(.05,1.0),M.polished(),[-.36,2.2,.1],g);
  mesh(cyl(.09,.5,20),mat({color:0xf4f4f0,roughness:.3}),[.34,2.75,.2],g);mesh(cyl(.11,.16,6),M.polished(),[.34,1.75,.2],g);U.tip=mesh(cyl(.025,.12),M.chrome(),[.34,1.63,.2],g);
  // piston + rod
  U.p=new THREE.Group();g.add(U.p);mesh(cyl(.83,.72),M.alu(),null,U.p);for(let i=0;i<3;i++)mesh(new THREE.TorusGeometry(.832,.022,10,64),M.black(),[0,.24-i*.13,0],U.p,[PI/2,0,0]);mesh(cyl(.13,.2),M.polished(),[0,-.1,.82],U.p,[PI/2,0,0]);
  U.rod=new THREE.Group();g.add(U.rod);mesh(rbox(.22,2.0,.16,.06),M.polished(),[0,-1.1,0],U.rod);mesh(cyl(.24,.22),M.polished(),[0,-2.2,0],U.rod,[PI/2,0,0]);mesh(cyl(.13,.24),M.dark(),[0,-2.2,0],U.rod,[PI/2,0,0]);
  U.crank=new THREE.Group();U.crank.position.set(0,-2.25,-.05);g.add(U.crank);mesh(rbox(.5,1.9,.2,.2),M.iron(),[0,.42,-.15],U.crank);mesh(cyl(.72,.2),M.iron(),[0,-.35,-.15],U.crank,[PI/2,0,0]);mesh(cyl(.26,.5),M.polished(),[0,0,0],U.crank,[PI/2,0,0]);
  U.air=balls(nAir,.085,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x35c6ff,emissiveIntensity:1,roughness:.35}),g);
  U.fuel=balls(nFuel,.09,new THREE.MeshStandardMaterial({color:0xffb02e,emissive:0xff7a00,emissiveIntensity:.9,roughness:.3}),g);
  const R=rng(seed);U.a=Array.from({length:nAir},()=>[R(),R(),R(),R()]);U.f=Array.from({length:nFuel},()=>[R(),R(),R(),R()]);
  U.fl=[];const R2=rng(seed+40);for(let i=0;i<22;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:C.ft||(C.ft=flameTex('puff')),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.z=.55;g.add(m);U.fl.push([m,R2(),R2(),R2(),R2()])}
  U.l=new THREE.PointLight(0xff8a2a,0,9,1.6);U.l.position.set(0,1.1,1.2);g.add(U.l);C.u.push(U);return U};
 mk(-1.24,9,3,5,M.iron);mk(1.24,30,11,8,M.red);
 const fl=mesh(new THREE.PlaneGeometry(60,60),mat({color:0x2a3354,roughness:.45,metalness:.2}),[0,-4.1,0],sc,[-PI/2,0,0]);fl.castShadow=false;
 // lt local seconds, tb = time of the bang
 C.set=(lt,tb,tf)=>{const TOP=1.05,BOT=-1.15;C.u.forEach((U,k)=>{const boost=k?1:.45;
   let y;const comp=tb-.75;if(lt<1.0)y=lerp(TOP,BOT,ss(0,1.0,lt));else if(lt<comp)y=BOT;else if(lt<tb)y=lerp(BOT,TOP-.12,ss(comp,tb-.03,lt));else y=lerp(TOP-.12,k?BOT:BOT+1.15,eout((lt-tb)/(k?.3:.55)));
   U.p.position.y=y;{const yc=-2.25,r=1.1,Lr=2.2,h=y-.1-yc+.1;let lo=0,hi=PI;for(let n=0;n<24;n++){const m=(lo+hi)/2,v=r*Math.cos(m)+Math.sqrt(Lr*Lr-r*r*Math.sin(m)**2);v>h?lo=m:hi=m}let th=(lo+hi)/2;if(lt>=comp&&lt<tb)th=-th;U.rod.position.set(0,y,.28);U.rod.rotation.z=Math.asin(clamp(r*Math.sin(th)/Lr,-1,1));U.crank.rotation.z=-th}const vo=ss(-.1,.15,lt)*(1-ss(comp-.25,comp-.05,lt))*.28;U.valve.position.y=1.72-vo;U.stem.position.y=2.2-vo;
   const crown=y+.36,roof=1.62,burn=lt>=tb;
   U.a.forEach((q,i)=>{const t0=.05+i/U.nAir*1.05,f=clamp((lt-t0)/.55);const wob=Math.sin(lt*6+q[3]*9)*.03;const tx=(q[0]-.5)*1.25,tz=.1+q[1]*.5,ty=lerp(crown+.1,roof-.1,q[2]);const x=lerp(-.36+(q[0]-.5)*.3,tx,f)+wob,yy=lerp(2.9-(1-f)*0,ty,eout(f));U.air.put(i,f<=0?0:x,f<=0?50:(f<.35?lerp(1.65,ty,f):ty)+wob,lerp(.15,tz,f),burn?1-ss(tb,tb+.06,lt):ss(0,.1,f))});U.air.done();
   U.f.forEach((q,i)=>{const t0=tf+i/U.nFuel*.7,f=clamp((lt-t0)/.35);const tx=(q[0]-.5)*1.2,tz=.25+q[1]*.45,ty=lerp(crown+.1,roof-.12,q[2]);U.fuel.put(i,lerp(-.2,tx,f),f<=0?50:lerp(1.62,ty,f)+Math.sin(lt*7+q[3]*9)*.03,tz,burn?1-ss(tb,tb+.06,lt):ss(0,.1,f))});U.fuel.done();
   const b=lt-tb;const I=b<0?0:Math.exp(-b*(k?2.2:3.6))*boost;const h=(roof-crown);U.fl.forEach(([m,p,q,v,w],i)=>{const k2=b<0?0:clamp(I*1.35-(i%5)*.03);const sz=(k?1.05:.72)*(.55+w*.6)*(.55+.45*clamp(b/.12));m.scale.set(sz,sz*1.15,1);const rx=.83-sz*.36;m.position.x=clamp((p-.5)*1.7,-rx,rx);m.position.y=lerp(crown+.12,roof-.18,(q+Math.sin(lt*19+v*9)*.06+1)%1);m.material.rotation=w*6+lt*3*(v-.5);m.material.opacity=k2*(k?.44:.42)});U.l.intensity=I*46;U.l.position.y=(roof+crown)/2});};
 return C}
