import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {wingScene,carScene,ceilingScene,fanScene} from './fan3d.js';
const WS=wingScene(),CS=carScene(),CE=ceilingScene(),FS=fanScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0],q2=TM.quotes.q2[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const Q={B:q1-.05,C:L[1].t0-.1,Dd:L[2].t0-.1,E:L[3].t0-.1,F:q2-.05,G:q2+2.42,Hh:L[5].t0-.1,I:L[6].t0-.1,J:L[7].t0-.1,K:L[8].t0-.1,M:L[10].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["IndyCar's tech chief once said",5,"tech chief"],["a car like this",4],["could drive on the ceiling.",5,"ceiling"],
 ["Flip an airplane wing",4,"airplane wing"],["upside down,",2,"upside down"],["and instead of lifting,",4,"lifting"],["it pushes down.",3,"pushes down"],
 ["That's called downforce.",3,"downforce"],["The car's floor",3,"floor"],["works the same way.",4],
 ["Air rushing underneath",3,"underneath"],["speeds up,",2,"speeds up"],["its pressure drops,",3,"pressure drops"],["and the car gets sucked",5,"sucked"],["onto the track.",3],
 ["In 1978,",2,"1978"],["Formula One designer",3],["Gordon Murray",2,"Gordon Murray"],["went even further.",3,"further"],
 ["His Brabham had",3,"Brabham"],["a giant fan",3,"giant fan"],["that sucked the air out",5,"sucked"],["from under the car.",4],
 ["Niki Lauda won",3,"Niki Lauda"],["its very first race",4,"first race"],["by over half a minute.",5,"half a minute"],
 ["Rival teams were furious.",4,"furious"],["Brabham pulled the car,",4,"pulled"],["and it never raced",4,"never"],["in Formula One again.",4],
 ["One race, one win,",4,"one win"],["a perfect record forever.",4,"perfect record"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const R3='ORIGINAL 3D RECONSTRUCTION · 1978 BRABHAM BT46B LAYOUT, NOT TO SCALE';
const INDY='REAL FOOTAGE · INDIANAPOLIS 500, 2026 · DVIDS';
const NASA='REAL INTERVIEW · NASA "LAUNCHPAD" VIDEO, 2008';
const MCT=['LES McTAGGART','INDYCAR SENIOR TECHNICAL DIRECTOR (2008)'];
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const S={
 async hook(t){film(await clip('hook',t,120),t,[1.0,1.06],3.9);source(INDY);chip('REAL INDYCARS · INDY 500, 2026',W/2,VY+VH-60,'#ffffff',kin(t,.3)*(1-ss(2.9,3.3,t)),40)},
 async mct1(t){const l=t-Q.B;film(await clip('mct1',l,102),l,[1.0,1.04],3.4);X.fillStyle='#141b3a';X.fillRect(0,VY,W,62);nameplate(MCT[0],MCT[1],kin(l,0,.2));
  quote([['“The whole car is designed',.05,VY+VH+262],['like an upside-down wing.”',1.35,VY+VH+346,'#ffc93c']],l);source(NASA)},
 async wing(t){const l=t-Q.C,d=Q.Dd-Q.C;const tf=w0('upside')-.25,a=PI*ss(tf,tf+1.0,t);WS.set(l,a);
  path3([[0,[1.2,.9,7.6],[0,0,0],30],[d,[.6,.5,7.0],[0,0,0],30]],l);render(WS.sc);vig(.3);
  chip('AIRPLANE WING',W/2,VY+40,'#ffffff',kin(t,Q.C)*(1-ss(tf+.6,tf+.9,t)),52);chip('FLIPPED: RACE CAR WING',W/2,VY+40,'#ffc93c',kin(t,tf+.9),52);
  const k1=kin(t,Q.C+.2)*(1-ss(tf+.5,tf+.8,t));if(k1>0)label('LIFT',[0,1.7,1.45],0,-60,k1,'#6fe27a');
  label('PUSHES DOWN',[0,-1.2,1.45],150,40,kin(t,w0('pushes')-.05),'#ffc93c');
  source(A3)},
 async pit(t){const l=t-Q.Dd;film(await clip('pit',l,57),l,[1.02,1.08],1.8);source(INDY);chip('DOWNFORCE',W/2,VY+VH-60,'#ffc93c',kin(t,w0('downforce')-.1,.15),64)},
 async car(t){const l=t-Q.E,d=Q.F-Q.E;const tx=w0('floor')-.1,tf=w0('rushing')-.1,tp=w0('pressure'),ts=w0('sucked')-.1;
  const ghost=ss(tx,tx+.6,t),flow=ss(tf-.3,tf+.3,t),ar=ss(ts,ts+.3,t),sq=.035*ss(ts,ts+.35,t);CS.set(t,{flow,arrows:ar,ghost,squat:sq});
  CS.lp.material.opacity=.8*ss(tp-.2,tp+.3,t);
  path3([[0,[5.5,2.4,10.5],[0,.5,0],30],[tx-Q.E+.4,[1.5,.9,11.5],[0,.4,0],30],[tf-Q.E+.6,[.2,.45,11.5],[0,.35,0],30],[ts-Q.E,[0,.9,12.0],[0,.5,0],30],[d,[-3,1.8,11],[0,.5,0],32]],l);
  render(CS.sc);vig(.3);shade(1200,1920,.55);
  label('FLOOR',[1.3,.07,.7],80,-260,kin(t,tx+.1),'#ffffff');label('FAST AIR UNDER',[-1.2,.05,.6],-40,-330,kin(t,w0('speeds')-.05),'#9fe3ff');
  chip('LOW PRESSURE',W/2,VY+40,'#58b8ff',kin(t,tp-.05),58);chip('SUCKED DOWN',W/2,VY+40,'#ffc93c',kin(t,ts+.05),58);source(A3)},
 async ceil(t){const l=t-Q.F;CE.set(t,ss(.2,.6,l));path3([[0,[6.5,-3.6,13],[0,-.6,0],30],[2.5,[4,-3,13.5],[0,-.6,0],30]],l);render(CE.sc);vig(.3);shade(1150,1920,.7);
  chip('HIS IDEA: UPSIDE DOWN ON A CEILING',W/2,VY+40,'#ffffff',kin(l,.05,.2),44);
  nameplate(MCT[0],MCT[1],kin(l,0,.2));quote([['“You could run this car',.0,VY+VH+262],['on the ceiling...”',1.0,VY+VH+346,'#ffc93c']],l);source(A3)},
 async mct2(t){const l=t-Q.G;film(await clip('mct2',l,57),l,[1.0,1.03],2.4);nameplate(MCT[0],MCT[1],1);
  quote([['“...at 180 miles an hour',.0,VY+VH+262],["and it wouldn't fall off.”",1.0,VY+VH+346,'#ffc93c']],l);source(NASA)},
 async reveal(t){const l=t-Q.Hh,d=Q.I-Q.Hh;FS.set(t,{fan:.25,carX:0});FS.gr.scroll(0);
  path3([[0,[-7.5,2.0,7.5],[-.3,.45,0],30],[d,[-5,1.5,9.5],[-.2,.45,0],30]],l);render(FS.sc);vig(.35);shade(1150,1920,.6);flash(t,Q.Hh+.02,.14,.4);
  stamp('1978',W/2,VY+150,150,'#ffc93c',kin(t,w0('1978')-.05,.3));chip('FORMULA ONE',W/2,VY+290,'#ffffff',kin(t,w0('formula')-.05,.2),48);
  label('GORDON MURRAY’S BRABHAM',[-.6,1.0,0],160,-90,kin(t,w0('gordon')),'#ffffff');source(R3)},
 async fan(t){const l=t-Q.I,d=Q.J-Q.I;const tf=w0('fan')-.1,tsk=w0('sucked',1)-.05;FS.set(t,{fan:1,ghost:ss(tf,tf+.5,t),flow:ss(tsk-.3,tsk+.2,t),carX:0});
  path3([[0,[-7.5,1.8,6.5],[-1.3,.4,0],30],[d,[-6.8,1.1,5.6],[-1.2,.35,0],30]],l);render(FS.sc);vig(.3);shade(1150,1920,.6);
  label('GIANT FAN',[-1.95,.8,0],-60,-260,kin(t,tf),'#ffc93c');chip('AIR SUCKED OUT THROUGH THE FAN',W/2,VY+40,'#ffffff',kin(t,tsk+.2),46);label('FROM UNDER THE CAR',[-.4,.04,.75],160,-300,kin(t,w0('under')-.1),'#9fe3ff');source(R3)},
 async race(t){const l=t-Q.J,d=Q.K-Q.J;const gap=ss(.4,d,l);FS.set(t,{fan:1,move:34,carX:1.5*gap,rivX:-3.4-2.5*gap,flow:0});
  {const mx=(1.5*gap+(-3.4-2.5*gap))/2;look([mx+3,4.8,23],[mx,.3,0],30)}render(FS.sc);vig(.3);shade(1150,1920,.6);
  chip('SWEDISH GP · JUNE 17, 1978',W/2,VY+40,'#ffffff',kin(l,.05,.2),48);label('NIKI LAUDA',[1.5*gap+.1,.95,0],40,-180,kin(t,w0('nicky')-.05),'#ffc93c');
  const k=kin(t,w0('half')-.4,.2);if(k>0){X.save();X.globalAlpha=k;txt('WON BY',W/2,1150,54,'#ffffff','center',700);txt('+'+Math.round(34*ss(w0('half')-.4,w0('minute')+.2,t))+' SEC',W/2,1255,110,'#ffc93c','center',800,'BCI');X.restore()}source('ORIGINAL 3D RECONSTRUCTION · NOT TO SCALE · RESULT: 1978 SWEDISH GP')},
 async pulled(t){const l=t-Q.K,d=Q.M-Q.K;const tp=w0('pulled')-.05;const back_=ss(tp,Q.M,t);FS.set(t,{fan:1-ss(tp-.2,tp+.6,t),lid:t>tp+.6,carX:-2.5*back_});
  FS.L.k.intensity=1.65*(1-.6*ss(tp+.5,Q.M,t));path3([[0,[-7,2,7],[-.5,.45,0],30],[d,[-9,2.6,9],[-2,.45,0],30]],l);render(FS.sc);vig(.35+.3*back_);shade(1150,1920,.6);
  chip('RIVAL TEAMS PROTESTED',W/2,VY+40,'#ff8a7a',kin(l,.05,.2)*(1-ss(tp-.2,tp,t)),50);chip('WITHDRAWN AFTER ONE RACE',W/2,VY+40,'#ffffff',kin(t,tp),50);
  chip('NEVER RACED IN F1 AGAIN',W/2,1210,'#ffc93c',kin(t,w0('never')-.05),52);source(R3)},
 async end(t){const l=t-Q.M;film(await clip('end',l,127),l,[1.0,1.07],Q.END-Q.M);source(INDY);
  stamp('1 RACE · 1 WIN',W/2,VY+VH-70,92,'#ffc93c',kin(t,w0('win')-.05,.3))},
};
const order=[['hook',0],['mct1',Q.B],['wing',Q.C],['pit',Q.Dd],['car',Q.E],['ceil',Q.F],['mct2',Q.G],['reveal',Q.Hh],['fan',Q.I],['race',Q.J],['pulled',Q.K],['end',Q.M]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(!['mct1','mct2','ceil'].includes(n))caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
