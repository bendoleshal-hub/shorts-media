import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {ginScene,dynoScene} from './hp3d.js';
const G=ginScene(),DY=dynoScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0],q2=TM.quotes.q2[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const WATT=await img('assets/watt.jpg');
const Q={W:L[1].t0-.1,G:L[2].t0-.1,F:L[3].t0-.1,R:L[4].t0-.1,Q1:q1-.06,B:L[5].t0-.1,N:L[6].t0-.1,Q2:q2-.06,K:L[7].t0-.1,S:L[8].t0-.1,HR:L[10].t0-.1,END0:L[12].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["Why is a race engine's power",6],["measured in horses?",3,"horses"],
 ["In the 1780s,",3,"1780s"],["James Watt",2,"James Watt"],["sold steam engines",3,"steam engines"],["to mines and mills",4],["that used horses.",3,"horses"],
 ["So he measured",3],["how hard a working horse pulled.",6,"working horse"],
 ["One horsepower:",2,"One horsepower"],["lifting 33,000 pounds",4,"33,000 pounds"],["one foot",2,"one foot"],["in one minute.",3,"one minute"],
 ["Race teams still",3],["chase horsepower.",2,"horsepower"],
 ["A dyno is",3],["a giant brake.",3,"giant brake"],
 ["Without it,",2],["a floored engine",3,"floored"],["just revs higher and higher.",5,"higher and higher"],
 ["So the dyno grabs",4,"grabs"],["the spinning crankshaft",3,"crankshaft"],["and pushes back.",3,"pushes back"],
 ["A sensor reads",3,"sensor"],["the twist",2,"twist"],["and the speed.",3,"speed"],
 ["Together,",1],["that's horsepower.",2,"horsepower"],
 ["And a real horse?",4,"real horse"],
 ["It can sprint",3,"sprint"],["to about 15 horsepower,",4,"15 horsepower"],["for a few seconds.",4,"few seconds"],
 ["Watt's horse was working",4],["a long, steady day,",4,"long, steady day"],["not sprinting.",2]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const NAS='REAL FOOTAGE · NASCAR COCA-COLA 600, 2023 · U.S. MARINE CORPS / DVIDS';
const DAY='REAL FOOTAGE · DAYTONA 500, 2023 · U.S. AIR FORCE / DVIDS';
const NC='REAL FOOTAGE · PENSKE RACING ENGINE SHOP · NASA CONNECT, 2005';
const R3=sc=>{if(window.CO)look(...window.CO);render(sc)};
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const spinAt=(t,t0,r0,r1,ramp)=>{const l=Math.max(0,t-t0);const k=Math.min(l,ramp);return r0*l+(r1-r0)*(k*k/(2*ramp)+Math.max(0,l-ramp))};
// horse gin motion: steady walk, one continuous clock from Q.G
const gTheta=t=>.42*(t-Q.G+3),gWalk=t=>1.0*(t-Q.G+3);
function tach(rpm,x,y,R,k,red=8000){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);X.fillStyle='rgba(10,14,34,.86)';X.beginPath();X.arc(x,y,R+26,0,TAU);X.fill();
 const a0=PI*.75,a1=PI*2.25,ang=v=>a0+(a1-a0)*clamp(v/10000);X.lineWidth=16;X.strokeStyle='rgba(255,255,255,.16)';X.beginPath();X.arc(x,y,R,a0,a1);X.stroke();
 X.strokeStyle='#e02b2b';X.beginPath();X.arc(x,y,R,ang(red),a1);X.stroke();
 for(let i=0;i<=10;i++){const a=ang(i*1000);X.strokeStyle='#fff';X.lineWidth=4;X.beginPath();X.moveTo(x+Math.cos(a)*(R-26),y+Math.sin(a)*(R-26));X.lineTo(x+Math.cos(a)*(R-10),y+Math.sin(a)*(R-10));X.stroke();txt(String(i),x+Math.cos(a)*(R-52),y+Math.sin(a)*(R-52)+11,30,'#dfe6f5','center',700)}
 const a=ang(rpm);X.strokeStyle=rpm>red?'#ff4a3a':'#ffc93c';X.lineWidth=8;X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(a)*(R-18),y+Math.sin(a)*(R-18));X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(x,y,12,0,TAU);X.fill();
 txt(Math.round(rpm/10)*10+'',x,y+R*.55,44,rpm>red?'#ff6a5a':'#fff','center',800);track('RPM',x,y+R*.55+34,24,'#dfe6f5','center',700,3);X.restore()}
function readout(lbl,val,unit,x,y,col,k){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);X.fillStyle='rgba(10,14,34,.86)';X.beginPath();X.roundRect(x-150,y-92,300,128,14);X.fill();X.fillStyle=col;X.fillRect(x-150,y-92,8,128);
 track(lbl,x+4,y-56,26,'#dfe6f5','center',700,3);txt(val,x+4,y+12,64,col,'center',800);track(unit,x+4,y+30,0.1,'#fff','center',600,0);X.restore()}
function clock(x,y,r,f,k){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);X.fillStyle='rgba(250,246,236,.95)';X.beginPath();X.arc(x,y,r,0,TAU);X.fill();X.lineWidth=8;X.strokeStyle='#2b1a10';X.stroke();
 X.fillStyle='rgba(242,182,50,.55)';X.beginPath();X.moveTo(x,y);X.arc(x,y,r-10,-PI/2,-PI/2+TAU*f);X.closePath();X.fill();
 for(let i=0;i<12;i++){const a=i/12*TAU;X.strokeStyle='#2b1a10';X.lineWidth=i%3?3:6;X.beginPath();X.moveTo(x+Math.sin(a)*(r-10),y-Math.cos(a)*(r-10));X.lineTo(x+Math.sin(a)*(r-26),y-Math.cos(a)*(r-26));X.stroke()}
 const a=TAU*f;X.strokeStyle='#d8232a';X.lineWidth=6;X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.sin(a)*(r-20),y-Math.cos(a)*(r-20));X.stroke();X.fillStyle='#2b1a10';X.beginPath();X.arc(x,y,8,0,TAU);X.fill();
 track(Math.round(f*60)+' SEC',x,y+r+44,34,'#fff','center',800,2);X.restore()}
function arrowArc(cx,cy,r,a0,a1,col,k,w=10){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);X.strokeStyle=col;X.lineWidth=w;X.lineCap='round';X.beginPath();X.arc(cx,cy,r,a0,a0+(a1-a0)*eout(k),a1<a0);X.stroke();
 const a=a0+(a1-a0)*eout(k),dir=a1>a0?1:-1;const tx=cx+Math.cos(a)*r,ty=cy+Math.sin(a)*r,hx=-Math.sin(a)*dir,hy=Math.cos(a)*dir;X.fillStyle=col;X.beginPath();X.moveTo(tx+hx*26,ty+hy*26);X.lineTo(tx-hy*18-hx*4,ty+hx*18-hy*4);X.lineTo(tx+hy*18-hx*4,ty-hx*18-hy*4);X.closePath();X.fill();X.restore()}
// dyno spin: angle integrates speed so nothing jumps
const dAng=t=>{if(t<Q.N)return spinAt(t,Q.B-1,9,9,1);const a=spinAt(Q.N,Q.B-1,9,9,1);if(t<Q.K)return a+spinAt(t,Q.N,9,26,2.6);const b=a+spinAt(Q.K,Q.N,9,26,2.6);return b+spinAt(t,Q.K,26,14,1.2)};
const rpmFree=t=>lerp(3800,9400,ss(Q.N+.2,Q.Q2-.25,t));
const S={
 async hook(t){film(await clip('hook',t,103),t,[1.0,1.1],Q.W);source(NAS);
  chip('WHY "HORSE" POWER?',W/2,VY+VH-70,'#ffc93c',kin(t,w0('horses')-.25),56)},
 async watt(t){const l=t-Q.W,d=Q.G-Q.W;doc(WATT,l,d,[.5,.36,1.15],[.5,.31,1.45]);source('REAL DOCUMENT · PORTRAIT OF JAMES WATT, PUBLISHED 1856 · LIBRARY OF CONGRESS');
  stamp('1780s',W/2,VY+150,120,'#ffc93c',kin(t,w0('seventeen-eighties')-.05,.3)*(1-ss(w0('james')-.3,w0('james')-.1,t)));
  chip('JAMES WATT · 1736-1819',W/2,VY+VH-60,'#ffffff',kin(t,w0('james')-.15),46);
  chip('SOLD STEAM ENGINES',W/2,VY+VH-170,'#ffc93c',kin(t,w0('steam')-.15),44)},
 async gin(t){const l=t-Q.G,d=Q.F-Q.G;G.set(t,{theta:gTheta(t),walk:gWalk(t),lift:0});
  path3([[0,[7,6.5,10],[-1.2,1.6,-1.5],38],[d,[5,4.5,7.5],[-1.5,1.6,-1.5],36]],l);R3(G.sc);vig(.3);shade(1100,1920,.75);
  chip('A WORK HORSE TURNS A SWEEP ARM',W/2,VY+10,'#ffffff',kin(l,.15),46);
  const hp=G.H.getWorldPosition(new THREE.Vector3());label('HOW HARD DOES IT PULL?',[hp.x,2.3,hp.z],0,-200,kin(t,w0('hard')-.25),'#ffc93c');source(A3)},
 async lift(t){const l=t-Q.F,d=Q.R-Q.F;const lf=ss(w0('lifting')-.1,w0('minute')+.2,t);G.set(t,{theta:gTheta(t),walk:gWalk(t),lift:lf*1.2});
  path3([[0,[-11.8,3.8,5.2],[-6.2,1.6,-3],34],[d,[-10.4,2.6,3.2],[-6.2,1.25,-3],32]],l);R3(G.sc);vig(.3);shade(1100,1920,.75);
  chip('1 HORSEPOWER',W/2,VY+10,'#ffc93c',kin(t,w0('horsepower')-.3),62);
  label('1 FOOT',[-6.2+.95,1.25,-3+.6],170,0,kin(t,w0('foot')-.25),'#ffd84a');
  clock(W-170,VY+330,95,clamp((t-w0('lifting'))/(w0('minute')+.25-w0('lifting'))),kin(t,w0('in',2)-.6));
  if(kin(t,w0('in',2)-.6)>0){X.save();X.globalAlpha=kin(t,w0('in',2)-.6);track('SPED UP',W-170,VY+500,22,'#dfe6f5','center',700,3);X.restore()}
  stamp('33,000 LB × 1 FT ÷ 1 MIN',W/2,VY+VH-30,64,'#ffffff',kin(t,w0('minute')-.1,.3));source(A3)},
 async race(t){const l=t-Q.R;film(await clip('race',l,75),l,[1.0,1.06],Q.Q1-Q.R);source(DAY)},
 async q1(t){const l=t-Q.Q1;film(await clip('borl',l,102),l,[1.0,1.03],3.4);source(NC);X.fillStyle='rgba(8,10,24,.82)';X.fillRect(0,VY+VH-30,W,450);
  nameplate('MATT BORLAND','CREW CHIEF FOR RYAN NEWMAN · 2005',kin(l,0,.2));
  quote([['“If you want to know the horsepower',.1,VY+VH+262],['of an engine, you hook it up',1.2,VY+VH+346],['to one of these machines.”',2.0,VY+VH+430,'#ffc93c']],l)},
 async brake(t){const l=t-Q.B,d=Q.N-Q.B;DY.set(t,{ang:dAng(t),conn:1,tq:.35,water:0});
  path3([[0,[9,5.5,15],[.4,-.3,0],34],[d,[7.5,4.5,12.5],[.4,-.3,0],32]],l);R3(DY.sc);vig(.3);shade(1150,1920,.8);
  chip('ENGINE DYNO',W/2,VY+10,'#ffc93c',kin(l,.1),60);
  label('ENGINE',[-2.3,1.5,0],-40,-170,kin(t,w0('dyno')-.1),'#9fe3ff');label('THE "BRAKE"',[2.75,.75,0],40,-200,kin(t,w0('giant')-.15),'#ffc93c');source(A3)},
 async free(t){const l=t-Q.N,d=Q.Q2-Q.N;const k=ss(Q.N+.2,Q.Q2-.2,t);DY.set(t,{ang:dAng(t),conn:0,tq:0,shake:k,rotAng:0});
  path3([[0,[2.5,3,12],[-2,-.1,0],30],[d,[1,2.2,9.5],[-2.1,-.1,0],30]],l);R3(DY.sc);vig(.3);
  X.fillStyle=`rgba(255,40,30,${.18*ss(Q.N+1.6,Q.Q2-.2,t)*(.6+.4*Math.sin(t*30))})`;X.fillRect(0,0,W,H);shade(1150,1920,.8);
  chip('NOTHING TO PUSH AGAINST',W/2,VY+10,'#ffffff',kin(l,.1),48);tach(rpmFree(t),W-200,VY+300,140,kin(l,.2));source(A3)},
 async q2(t){const l=t-Q.Q2;film(await clip('screen',l,102),l,[1.0,1.04],3.2);source('REAL FOOTAGE · DYNO SCREEN, PENSKE RACING · NASA CONNECT, 2005');X.fillStyle='rgba(8,10,24,.82)';X.fillRect(0,VY+VH-30,W,450);
  nameplate('MATT BORLAND','CREW CHIEF FOR RYAN NEWMAN · 2005',kin(l,0,.2));
  quote([['“Eventually the engine would run',.1,VY+VH+262],['so fast it would explode.”',1.25,VY+VH+346,'#ffc93c']],l)},
 async grab(t){const l=t-Q.K,d=Q.S-Q.K;const cut=ss(Q.K,Q.K+.7,t);DY.set(t,{ang:dAng(t),conn:ss(Q.K+.2,w0('grabs')+.25,t)>.99?1:ss(Q.K+.2,w0('grabs')+.25,t),tq:ss(w0('pushes')-.3,w0('back')+.2,t)*.6,cut,water:ss(w0('spinning'),w0('crankshaft')+.3,t),wAng:dAng(t)*.35,rotAng:0});
  path3([[0,[6,3.5,12],[.4,-.4,0],32],[d,[5.5,2.2,9],[1.4,-.4,0],30]],l);R3(DY.sc);vig(.3);shade(1150,1920,.8);
  label('CRANKSHAFT',[-2.3+.4,-.35,0],-60,-260,kin(t,w0('crankshaft')-.3),'#9fe3ff');label('WATER BRAKE',[2.75,.4,0],60,-300,kin(t,w0('grabs')-.1),'#ffc93c');
  const[cx,cy]=proj(2.75,-.35,0);arrowArc(cx,cy,230,-PI*.85,-PI*.15,'#9fe3ff',kin(t,w0('spinning')-.2,.4));arrowArc(cx,cy,290,-PI*.2,-PI*.8,'#ff6a5a',kin(t,w0('pushes')-.2,.4));
  chip('PUSHES BACK',W/2,1180,'#ff6a5a',kin(t,w0('back')-.2),54);source(A3)},
 async sensor(t){const l=t-Q.S,d=Q.HR-Q.S;const tq=.6+.15*Math.sin(t*3);DY.set(t,{ang:dAng(t),conn:1,tq,cut:1,water:1,wAng:dAng(t)*.35});
  path3([[0,[10,2.2,6],[3.4,-.7,-1.8],32],[d*.6,[9.2,1.7,4.8],[3.5,-.8,-2.2],32],[d,[10.5,3,8.5],[2.6,-.6,-1.2],34]],l);R3(DY.sc);vig(.3);shade(1000,1920,.85);
  label('LOAD CELL',[2.75+.82,-.8,-2.5],-80,-260,kin(t,w0('sensor')-.2),'#ffc93c');
  const kt=kin(t,w0('twist')-.25),ks=kin(t,w0('speed')-.25);readout('TWIST (TORQUE)',Math.round(560+25*Math.sin(t*3))+' LB-FT','',W/2-170,VY+80,'#ffc93c',kt);readout('SPEED',Math.round(7950+60*Math.sin(t*2))+' RPM','',W/2+170,VY+80,'#9fe3ff',ks);
  const kh=kin(t,w0('together')-.1,.3);if(kh>0){const tqv=560+25*Math.sin(t*3),rp=7950+60*Math.sin(t*2);stamp(Math.round(tqv*rp/5252)+' HP',W/2,VY+250,120,'#ffc93c',kh);track('TORQUE × RPM ÷ 5,252 = HORSEPOWER · EXAMPLE NUMBERS',W/2,VY+300,26,'#ffffff','center',700,2)}
  source(A3)},
 async horse(t){const l=t-Q.HR;film(await clip('horse',l,148),l,[1.0,1.06],Q.END0-Q.HR);source('REAL FOOTAGE · 1ST CAVALRY DIVISION HORSE DETACHMENT, 2025 · U.S. ARMY / DVIDS');
  stamp('UP TO ~15 HP',W/2,VY+VH-70,104,'#ffc93c',kin(t,w0('fifteen')-.1,.3));chip('FOR A FEW SECONDS',W/2,VY+90,'#ffffff',kin(t,w0('few')-.2),50)},
 async end(t){const l=t-Q.END0;film(await clip('end',l,135),l,[1.0,1.06],Q.END-Q.END0);source(NAS);
  stamp('1 HP = A STEADY DAY\'S WORK',W/2,VY+VH-70,76,'#ffc93c',kin(t,w0('steady')-.15,.3))},
};
const order=[['hook',0],['watt',Q.W],['gin',Q.G],['lift',Q.F],['race',Q.R],['q1',Q.Q1],['brake',Q.B],['free',Q.N],['q2',Q.Q2],['grab',Q.K],['sensor',Q.S],['horse',Q.HR],['end',Q.END0]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='q1'&&n!=='q2')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
