import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {boxScene,setBox,gripScene,setGrip,TR,TRACK} from './burn3d.js';
const B=boxScene(),G=gripScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,QQ=TM.quotes.q1;
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const PAT=await img('assets/patent.jpg');
const Q={B:L[1].t0-.35,T:L[2].t0-.1,P:L[2].t0+1.35,SP:L[3].t0-.1,GR:L[4].t0-.1,CL:L[5].t0-.1,Q1:QQ[0][0]-.06,QB:QQ[1][0]-.06,PS:L[6].t0-.1,BL:L[7].t0-.1,GA:L[8].t0-.1,NH:L[9].t0-.1,EN:L[10].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["Why do drag racers",4],["smoke their tires",3,"smoke their tires"],["before every run?",3],
 ["It's called a burnout.",4,"burnout"],
 ["Drag tires are slicks:",4,"slicks"],["soft, smooth rubber",3,"smooth rubber"],["with no tread.",3,"no tread"],
 ["Water lets them",3,"Water"],["spin in place,",3,"spin"],["and the spinning",3],["heats the rubber.",3,"heats"],
 ["Hot rubber gets sticky,",4,"sticky"],["so it grips",3,"grips"],["the track harder.",3],
 ["The burnout also",3],["cleans off dirt",3,"cleans off dirt"],["and lays fresh rubber",4,"fresh rubber"],["on the starting line.",4],
 ["Racers haven't always",3],["used water.",2,"water"],
 ["In the late 1960s,",4,"1960s"],["some poured",2],["household bleach",2,"bleach"],["in front of their tires.",5],
 ["According to Don Garlits,",4,"Don Garlits"],["a sticky traction compound",4,"traction compound"],["once splashed onto",3],["his hot exhaust pipes,",4,"exhaust pipes"],["and his burnout",3],["caught fire.",2,"caught fire"],
 ["NHRA later banned",3,"banned"],["traction compounds",2],["at its national events.",4],
 ["Today it's plain water,",4,"plain water"],["and a whole lot of smoke.",6,"smoke"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const NV='REAL FOOTAGE · NHRA NATIONALS, LAS VEGAS · U.S. AIR FORCE / DVIDS';
const CG='REAL FOOTAGE · U.S. COAST GUARD DRAG RACER, MONTGOMERY, ALA., 2009 · DVIDS';
const R3=sc=>{if(window.CO)look(...window.CO);render(sc)};
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const spinAt=(t,t0,r0,r1,ramp)=>{const l=Math.max(0,t-t0);const k=Math.min(l,ramp);return r0*l+(r1-r0)*(k*k/(2*ramp)+Math.max(0,l-ramp))};
function heatBar(h,x,y,k){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);X.fillStyle='rgba(10,14,34,.86)';X.beginPath();X.roundRect(x-230,y-70,460,120,14);X.fill();
 track('TREAD HEAT',x,y-30,28,'#dfe6f5','center',700,3);const g=X.createLinearGradient(x-190,0,x+190,0);g.addColorStop(0,'#3aa0ff');g.addColorStop(.5,'#ffc93c');g.addColorStop(1,'#ff3a1a');
 X.fillStyle='rgba(255,255,255,.15)';X.fillRect(x-190,y-8,380,26);X.fillStyle=g;X.save();X.beginPath();X.rect(x-190,y-8,380*clamp(h),26);X.clip();X.fillRect(x-190,y-8,380,26);X.restore();
 track('COLD',x-190,y+46,22,'#9fd0ff','left',700,2);track('HOT',x+190,y+46,22,'#ff7a5a','right',700,2);X.restore()}
const S={
 async hook(t){film(await clip('hook',t,99),t,[1.0,1.1],Q.B);source(NV);chip('WHY ALL THE SMOKE?',W/2,VY+VH-60,'#ffc93c',1,62)},
 async burn(t){const l=t-Q.B;film(await clip('burn',l,57),l,[1.02,1.1],Q.T-Q.B);source(CG);stamp('BURNOUT',W/2,VY+VH-70,130,'#ffc93c',kin(t,w0('burnout')-.2,.3))},
 async tire(t){const l=t-Q.T;film(await clip('tire',l,47),l,[1.0,1.08],Q.P-Q.T);source(NV);chip('A DRAG SLICK',W/2,VY+VH-60,'#ffc93c',kin(t,w0('slicks')-.3),56)},
 async pat(t){const l=t-Q.P,d=Q.SP-Q.P;doc(PAT,l,d,[.5,.2,1.0],[.34,.19,1.55]);source('REAL DOCUMENT · U.S. PATENT 5,137,069 "DRAG RACING TIRE", 1992');
  chip('SMOOTH · NO TREAD',W/2,VY+VH-60,'#ffffff',kin(t,w0('no')-.2),54)},
 async spin(t){const l=t-Q.SP,d=Q.GR-Q.SP;const t0=w0('spin')-.35;const ang=spinAt(t,t0,0,26,1.0);const hk=ss(w0('spinning'),w0('rubber',1)+.3,t);
  setBox(B,{x:0,ang,heat:hk*.95,spray:ss(t0,t0+.5,t),smoke:ss(t0+.3,Q.GR,t)*.9,pud:{k:1,x:-.1}},t);
  path3([[0,[5.2,2.2,7.6],[0,1.0,1.0],30],[d,[4.2,1.6,6.4],[-.2,.95,1.1],30]],l);R3(B.sc);vig(.3);shade(1100,1920,.8);
  label('SLICK',[.4,1.9,TRACK/2+.2],120,-190,kin(l,.15),'#ffffff');label('WATER',[1.1,.02,TRACK/2+.9],150,120,kin(t,w0('water')-.1),'#9fe3ff');
  heatBar(hk,W/2,VY+40,kin(t,w0('heats')-.5));source(A3)},
 async grip(t){const l=t-Q.GR,d=Q.CL-Q.GR;const c=ss(w0('sticky')-.2,w0('grips')+.1,t);setGrip(G,c,c*.9,.0);
  path3([[0,[.15,.95,4.1],[0,-.26,0],22],[d,[0,.75,3.5],[0,-.24,0],22]],l);R3(G.sc);vig(.3);shade(1150,1920,.8);
  chip('ZOOMED IN: TIRE ON THE TRACK',W/2,VY+10,'#ffffff',kin(l,.1),44);
  label('RUBBER',[-.2,.3,1.7],90,-160,kin(l,.2),'#ffffff');label('ASPHALT',[.3,-.1,1.7],40,150,kin(l,.35),'#cfd6e6');
  if(c<.5)chip('COLD: TOUCHES ONLY THE TOPS',W/2,1200,'#9fd0ff',kin(l,.6)*(1-ss(.35,.5,c)),46);
  else chip('HOT: SINKS INTO THE GAPS',W/2,1200,'#ffc93c',ss(.5,.65,c),46);
  stamp('MORE GRIP',W/2,VY+200,110,'#ffc93c',kin(t,w0('grips')-.1,.3));source(A3)},
 async clean(t){const l=t-Q.CL,d=Q.Q1-Q.CL;const ang=spinAt(t,Q.CL-2,26,26,.1);const creep=ss(w0('lays')-.4,Q.Q1,t);const x=lerp(-1.2,1.0,creep);
  setBox(B,{x,ang,heat:.9,spray:.35,smoke:.8,smokeA:.75,pebbles:ss(w0('cleans')-.1,w0('dirt')+.5,t)+(t<w0('cleans')-.1?-1:0)*0,strip:[-1.2,x],pud:{k:.8,x:-1.4}},t);
  path3([[0,[3.6,1.7,6.2],[-.6,.9,1.2],30],[d*.45,[3.6,1.7,6.2],[-.6,.9,1.2],30],[d,[6.5,6.5,8.5],[0,0,0],34]],l);R3(B.sc);vig(.3);shade(1100,1920,.8);
  label('DIRT FLUNG OFF',[-2.2,.5,TRACK/2],-40,-220,kin(t,w0('dirt')-.1)*(1-kin(t,w0('lays')+.2)),'#ffffff');
  label('FRESH RUBBER',[lerp(-1.2,x,.5),.02,TRACK/2+.5],60,160,kin(t,w0('rubber',3)-.1),'#ffc93c');
  label('STARTING LINE',[3.2,.02,-2.6],40,-150,kin(t,w0('starting')-.2),'#ffffff');source(A3)},
 async q1(t){const l=t-Q.Q1,isB=t>=Q.QB;film(isB?await clip('qb',t-Q.QB,52,1,3):await clip('qa',l,87),isB?t-Q.QB:l,[1.0,1.04],3);source(CG);X.fillStyle='rgba(8,10,24,.82)';X.fillRect(0,VY+VH-30,W,460);
  nameplate('MK2 JEFF "DUNNIT" DUNN','CREW CHIEF · U.S. COAST GUARD DRAG TEAM · 2009',kin(l,0,.2));
  quote([['“Sometimes when it gets late',.1,VY+VH+262],['and the dew starts falling…',1.5,VY+VH+346],['cars get kind of crazy',Q.QB-Q.Q1+.05,VY+VH+430,'#ffc93c'],['at these speeds.”',Q.QB-Q.Q1+1.2,VY+VH+514,'#ffc93c']],l)},
 async pass(t){const l=t-Q.PS;film(await clip('pass',l,78),l,[1.0,1.06],Q.BL-Q.PS);source(CG)},
 async bleach(t){const l=t-Q.BL,d=Q.GA-Q.BL;const pour=ss(w0('poured')-.3,w0('poured')+.1,t)*(1-ss(w0('tires',2)+.1,w0('tires',2)+.4,t));const tilt=lerp(0,-2.0,ss(w0('poured')-.8,w0('poured')-.1,t))*(1-ss(w0('tires',2)+.2,w0('tires',2)+.8,t));
  const pk=ss(w0('poured'),w0('front')+.2,t);const t2=w0('tires',2)+.2;const ang=spinAt(t,t2,0,20,.8);
  setBox(B,{x:-1.3,ang,heat:ss(t2,t2+1.5,t)*.6,spray:ss(t2,t2+.4,t)*.8,smoke:ss(t2+.2,Q.GA,t)*.7,pud:{k:pk,x:-.5,col:0xf1f4f8,op:.7},jug:{x:.6,y:1.0,z:TRACK/2+.1,tilt,pour,s:.8}},t);
  path3([[0,[4.6,2.6,7.2],[-.3,.9,.8],30],[d,[3.8,2.0,6.4],[-.5,.8,.9],30]],l);R3(B.sc);vig(.3);shade(1100,1920,.8);
  stamp('LATE 1960s',W/2,VY+120,120,'#ffc93c',kin(l,.05,.3)*(1-kin(t,w0('household')-.35,.2)));label('HOUSEHOLD BLEACH',[.6,2.1,TRACK/2+.1],-60,-120,kin(t,w0('household')-.1),'#ffffff');source(A3)},
 async garlits(t){const l=t-Q.GA,d=Q.NH-Q.GA;const back=ss(Q.GA+.2,w0('compound')+.2,t);const x=lerp(2.2,0,back);const ts=w0('once')-.2;const ang=spinAt(t,Q.GA,-1.5,-1.5,.1)*(1-back)+ (t>ts?spinAt(t,ts,0,22,.6):0)-2.2*back/TR*0;
  const gk=ss(w0('splashed')-.1,w0('splashed')+.3,t),fk=ss(w0('caught')-.15,w0('fire')+.2,t);
  setBox(B,{x,ang:x/TR*-1+(t>ts?spinAt(t,ts,0,22,.6):0),eng:true,heat:.5,pud:{k:.55,x:.3,col:0xd9962a,op:.8},goo:{k:gk*(1-fk*.5)},fire:fk,smoke:fk*.6+ss(ts,ts+1,t)*.4},t);
  path3([[0,[5.5,2.6,6.6],[1.0,1.2,.6],30],[d*.5,[4.8,2.4,5.6],[1.0,1.35,.6],30],[d,[6.2,2.9,7.0],[.8,1.3,.4],32]],l);R3(B.sc);vig(.3);shade(1100,1920,.8);
  chip('THE STORY, AS DON GARLITS TOLD IT',W/2,VY+10,'#ffc93c',kin(l,.1),44);
  label('TRACTION COMPOUND',[-.8,.02,TRACK/2+.6],-30,170,kin(t,w0('compound')-.2)*(1-kin(t,w0('caught')-.3)),'#ffc93c');
  label('HOT EXHAUST PIPES',[1.6,TR+1.1,TRACK/2-.1],60,-210,kin(t,w0('exhaust')-.2),'#ffffff');
  if(fk>0){X.fillStyle=`rgba(255,120,30,${.12*fk*(.7+.3*Math.sin(t*25))})`;X.fillRect(0,0,W,H)}source(A3)},
 async nhra(t){const l=t-Q.NH;film(await clip('nhra',l,117,.93),l,[1.0,1.06],Q.EN-Q.NH);source(NV);
  chip('TRACTION COMPOUNDS: BANNED',W/2,VY+VH-60,'#ff6a5a',kin(t,w0('banned')-.2),54)},
 async end(t){const l=t-Q.EN;film(await clip('launch',l,120),l,[1.0,1.07],Q.END-Q.EN);source(CG);
  stamp('JUST WATER',W/2,VY+VH-70,110,'#9fe3ff',kin(t,w0('water',2)-.15,.3))},
};
const order=[['hook',0],['burn',Q.B],['tire',Q.T],['pat',Q.P],['spin',Q.SP],['grip',Q.GR],['clean',Q.CL],['q1',Q.Q1],['pass',Q.PS],['bleach',Q.BL],['garlits',Q.GA],['nhra',Q.NH],['end',Q.EN]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='q1')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
