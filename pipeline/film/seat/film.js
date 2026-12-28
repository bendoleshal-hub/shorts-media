import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {buildScene,crashScene} from './seat3d.js';
const BS=buildScene(),CR=crashScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0],q2=TM.quotes.q2[0][0],q3=TM.quotes.q3[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const _=0;const PAT=await img('assets/pat1-01.jpg'),PAT4=await img('assets/pat4-04.jpg'),NT1=await img('assets/nt1-01.jpg'),NT14=await img('assets/nt14-14.jpg');
const Q={S:1.45,A:q1-.05,B:L[1].t0-.1,P:L[4].t0-.1,F:w0('covered')-.15,G:q2-.05,Y:L[5].t0-.1,C:L[6].t0-.1,R3:q3-.05,R:L[7].t0-.1,N:L[8].t0-.1,N2:w0('engineers')-.3,E:L[9].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["This race car seat",4,"seat"],["was shaped by",3],["the driver's own body.",4,"own body"],
 ["Liquid foam goes",3,"Liquid foam"],["into a plastic bag",4,"plastic bag"],["inside the car.",3],
 ["The driver climbs in",4],["and sits like he's racing.",5,"racing"],
 ["The foam swells up",4,"swells up"],["around him and hardens",4,"hardens"],["in about 10 to 15 minutes.",6,"10 to 15 minutes"],
 ["Then it's trimmed",3,"trimmed"],["and covered,",2],["and it fits his body",5],["like a glove.",3,"glove"],
 ["Why does that matter?",4,"matter"],
 ["In a crash,",3,"crash"],["the car stops",3],["almost instantly,",2,"instantly"],["but the driver's body",4],["keeps going.",2,"keeps going"],
 ["IndyCars also carry",4,"IndyCars"],["crash recorders",2,"crash recorders"],["that measure how hard they hit.",6,"how hard"],
 ["So when NASA planned",4,"NASA"],["how to protect astronauts",4,"astronauts"],["in its Orion capsule,",4,"Orion"],
 ["its engineers asked IndyCar",5,"asked IndyCar"],["for that crash data.",4,"crash data"],
 ["From a bag of foam",5,"bag of foam"],["to a spaceship,",3,"spaceship"],["it's all about",3],["holding the body still.",4,"still"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const INDY='REAL FOOTAGE · INDIANAPOLIS 500, 2026 · DVIDS';
const N360='REAL FOOTAGE · NASA 360, EPISODE 3 (2008) · NASA';
const MCT=['LES McTAGGART','INDYCAR TECHNICAL DIRECTOR · NASA 360 (2008)'];
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const sp=(i)=>BS.seat.localToWorld(new THREE.Vector3(...i));
const S={
 async hook(t){film(await clip('hook',t,87),t,[1.0,1.05],1.5);source(INDY);chip('REAL INDYCARS · INDY 500, 2026',W/2,VY+VH-60,'#ffffff',kin(t,.2)*(1-ss(1.2,1.45,t)),40)},
 async seat(t){const l=t-Q.S;film(await clip('seat',l,96),l,[1.04,1.1],1.5);source(N360);
  chip('THE SEAT',W/2,VY+VH-60,'#ffc93c',kin(l,.1,.2),56)},
 async andr(t){const l=t-Q.A;film(await clip('andr',l,75),l,[1.0,1.03],2);source(N360);X.fillStyle='rgba(8,10,24,.8)';X.fillRect(0,VY+VH-120,W,120);
  nameplate('MARCO ANDRETTI','INDYCAR DRIVER · NASA 360 (2008)',kin(l,0,.2));quote([['“We have the seats',.2,VY+VH+262],['molded to us.”',.9,VY+VH+346,'#ffc93c']],l)},
 async build(t){const l=t-Q.B;
  const tb=w0('plastic')-.3,tl=w0('liquid')-.1,tc=w0('climbs')-.2,tr=w0('racing'),tsw=w0('swells')-.1,tm=w0('minutes')+.25,ta=w0('around');
  const pour=t>tl+.3&&t<tc?1:0,cupVis=t>tl&&t<tc+.1?1:0;
  const drvY=lerp(1.1,0,eout(ss(tc,tr+.2,t))),drvVis=t>tc-.05?1:0;
  const cutS=1;
  BS.set({bag:ss(tb,tb+.4,t),pour,cupVis,puddle:ss(tl+.4,tc,t),drvY,drvVis,swell:ss(tsw,tm,t),ribbon:cutS});
  const d=Q.P-Q.B;
  path3([[0,[.5,1.3,3.5],[-.15,.4,0],30],[tc-Q.B,[.3,1.2,3.8],[-.15,.5,0],30],[tsw-Q.B,[.1,.9,3.4],[-.2,.42,0],30],[ta-Q.B+.8,[-.1,.7,3.0],[-.2,.38,0],30],[d,[-.15,.65,2.8],[-.2,.36,0],30]],l);
  render(BS.sc);vig(.3);shade(1180,1920,.55);
  label('CARBON SEAT SHELL',[-.62,.62,-.3],-40,-300,kin(l,.15)*(1-ss(tb-.2,tb,t)),'#ffffff');
  label('PLASTIC BAG',[.05,.12,.1],120,-330,kin(t,tb)*(1-ss(tc-.3,tc,t)),'#cfe0ff');
  label('LIQUID FOAM',[.25,.97,-.05],-120,-220,kin(t,tl+.1)*(1-ss(tc-.3,tc,t)),'#ffc93c');
  if(t>tsw-.1){const k=kin(t,ta+.2);chip('FOAM FILLS EVERY GAP',W/2,VY+30,'#ffc93c',k,50);
   const m=Math.min(15,15*ss(tsw,tm,t));const kk=kin(t,w0('about')-.2);if(kk>0){X.save();X.globalAlpha=kk;txt('SETS IN',W/2,1060,50,'#ffffff','center',700);txt('10-15 MIN',W/2,1160,110,'#ffc93c','center',800,'BCI');X.restore()}}
  chip('CUTAWAY VIEW',W/2,1100,'#ffffff',kin(l,.1)*(1-ss(tsw-.4,tsw-.1,t)),40);source(A3)},
 async pat(t){const l=t-Q.P,d=Q.F-Q.P;doc(PAT,l,d,[.3,.07,1.5],[.3,.1,1.38]);source('REAL DOCUMENT · US PATENT 5,643,513 (1997) · FORM-FIT FOAM SEAT');
  chip('A 1997 PATENT FOR THIS METHOD',W/2,VY+VH-60,'#ffffff',kin(l,.1,.2),44)},
 async fin(t){const l=t-Q.F,d=Q.G-Q.F;const out=ss(.0,.7,l);
  BS.set({drvY:lerp(0,1.6,eout(out)),drvVis:out<.98?1:0,swell:1,cover:ss(.9,1.6,l),trim:ss(.5,1.2,l)});
  path3([[0,[1.6,2.0,2.8],[-.2,.3,0],30],[d,[1.1,2.3,2.2],[-.25,.25,0],30]],l);render(BS.sc);vig(.3);shade(1180,1920,.55);
  label('SHAPED BY HIS BODY',[-.25,.2,.0],80,-420,kin(l,.6),'#ffc93c');source(A3)},
 async fit(t){const l=t-Q.G;film(await clip('fit',l,126),l,[1.0,1.04],4);source(N360);X.fillStyle='rgba(8,10,24,.8)';X.fillRect(0,VY+VH-120,W,120);
  nameplate(MCT[0],MCT[1],kin(l,0,.2));quote([['“It fits every curvature of his body',.1,VY+VH+262],['to hold him very securely”',1.6,VY+VH+346,'#ffc93c']],l)},
 async why(t){const l=t-Q.Y;film(await clip('why',l,42),l,[1.02,1.08],1.2);source(INDY)},
 async crash(t,slow=false){let l=t-Q.C;const hit=1.7;if(slow)l=hit-.35+(t-Q.R3)*.33;
  CR.set(l,{x0:-6,hit});
  const sh=t-Q.C>hit&&!slow?.04*Math.exp(-(t-Q.C-hit)*8)*Math.sin((t-Q.C)*90):0;
  look([-3.2+sh,7.8,7.6],[.2,.1,0],30);render(CR.sc);vig(.3);shade(1180,1920,.55);if(!slow)flash(t,Q.C+hit,.14,.45);
  const kA=kin(l,.3),kB=kin(l,.5);
  label('LOOSE SEAT',[CR.A.g.position.x-.9,.5,-1.0],-40,-170,kA,'#ff8a7a');label('FITTED SEAT',[CR.B.g.position.x+.6,.5,1.0],160,-40,kB,'#9fe3ff');
  if(l>hit+.25){chip('BODY SLIDES',W/2,VY+30,'#ff8a7a',kin(l,hit+.25),52);chip('BODY HELD STILL',W/2,VY+130,'#9fe3ff',kin(l,hit+.5),52)}
  source(A3)},
 async q3(t){await S.crash(t,true);const l=t-Q.R3;X.fillStyle='rgba(8,10,24,.75)';X.fillRect(0,VY+VH-40,W,420);
  nameplate(MCT[0],MCT[1],kin(l,0,.2));quote([['“If he moves in the car,',.0,VY+VH+262],["that's when you get an injury.”",.9,VY+VH+346,'#ffc93c']],l)},
 async rec(t){const l=t-Q.R;film(await clip('rec',l,123),l,[1.0,1.06],4);source(INDY);
  chip('CRASH RECORDERS MEASURE THE G-FORCE',W/2,VY+VH-60,'#ffc93c',kin(t,w0('measure')-.1,.2),42)},
 async nasa1(t){const l=t-Q.N,d=Q.N2-Q.N;doc(NT1,l,d,[.5,.42,1.25],[.5,.5,1.05]);source('REAL DOCUMENT · "OCCUPANT PROTECTION AT NASA" · NASA JSC, 2010');
  chip('ORION',W/2,VY+VH-60,'#ffc93c',kin(t,w0('orion')-.1,.2),56)},
 async nasa2(t){const l=t-Q.N2,d=Q.E-Q.N2;doc(NT14,l,d,[.5,.2,1.2],[.5,.22,1.12]);source('REAL DOCUMENT · NASA JSC, 2010 · SLIDE "IRL RISK"');
  chip('INDYCAR CRASH DATA, 2003-2008',W/2,VY+VH-60,'#ffc93c',kin(l,.3,.2),46)},
 async end(t){const l=t-Q.E;film(await clip('end',l,124,.86),l,[1.0,1.07],Q.END-Q.E);source(INDY);
  stamp('HOLD THE BODY STILL',W/2,VY+VH-70,80,'#ffc93c',kin(t,w0('holding')-.05,.3))},
};
const order=[['hook',0],['seat',Q.S],['andr',Q.A],['build',Q.B],['pat',Q.P],['fin',Q.F],['fit',Q.G],['why',Q.Y],['crash',Q.C],['q3',Q.R3],['rec',Q.R],['nasa1',Q.N],['nasa2',Q.N2],['end',Q.E]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(!['andr','fit','q3'].includes(n))caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
