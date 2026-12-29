import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {tunnelScene,carScene} from './tunnel3d.js';
const TS=tunnelScene(),CS=carScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const T11=await img('assets/t2011.jpg'),BUF=await img('assets/buf.jpg'),MER=await img('assets/merc.jpg'),P423=await img('assets/p423.jpg');
const Q={P:w0('airplanes')-.2,B:L[1].t0-.1,F:L[2].t0-.1,A:L[3].t0-.1,M:L[4].t0-.1,D:L[5].t0-.1,S:L[6].t0-.1,K:w0('sensors')-.25,Q:q1-.04,FS:q1+2.33,N:L[8].t0-.1,E:L[9].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["NASCAR teams once",3,"NASCAR"],["tested their cars",3],["in a wind tunnel",4,"wind tunnel"],["built for airplanes",3,"airplanes"],["in 1931.",2,"1931"],
 ["When it opened,",3],["it was the biggest",4,"biggest"],["wind tunnel in the world.",5,"in the world"],
 ["Two giant fans,",3,"giant fans"],["each with a",3],["4,000-horsepower motor,",2,"4,000-horsepower"],["made the wind.",3,"wind"],
 ["Fighter planes came here",4,"Fighter planes"],["so engineers could find",4],["every bump",2,"every bump"],["that slowed them.",3],
 ["Later,",1],["even a space capsule.",4,"space capsule"],
 ["That slowing push of air",5,"push of air"],["is called drag.",3,"drag"],
 ["In the tunnel,",3],["the car stands still",4,"stands still"],["while the wind rushes past,",5,"wind"],["and sensors",2,"sensors"],["under the wheels",3],["measure the push.",3,"measure"],
 ["Less drag means",3,"Less drag"],["more speed",2,"more speed"],["from the same engine.",4],
 ["In the late 1990s,",4,"1990s"],["35 of NASCAR's",3,"35"],["50 teams",2,"50 teams"],["tested there.",2],
 ["A tunnel built for airplanes",5,"airplanes"],["helped make",2],["stock cars faster.",3,"faster"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const N360='REAL FOOTAGE · NASA 360, EPISODE 3 (2008) · NASA';
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const S={
 async hook(t){film(await clip('hook',t,103),t,[1.0,1.06],3.3);source('REAL FOOTAGE · DAYTONA 500, 2023 · DVIDS');
  chip('REAL NASCAR CUP CARS',W/2,VY+VH-60,'#ffffff',kin(t,.25)*(1-ss(Q.P-.3,Q.P,t)),44)},
 async photo(t){const l=t-Q.P,d=Q.B-Q.P;doc(T11,l,d,[.5,.42,1.0],[.5,.36,1.12]);source('REAL PHOTO · INSIDE THE FULL-SCALE TUNNEL, 2011 · NASA');
  stamp('BUILT 1931',W/2,VY+VH-70,92,'#ffc93c',kin(t,w0('1931')-.05,.3))},
 async big(t){const l=t-Q.B,d=Q.F-Q.B;TS.set(t,{plane:1});
  path3([[0,[-24,24,26],[.5,2.2,0],30],[d,[-21,20,23],[.8,2,0],30]],l);render(TS.sc);vig(.3);shade(1180,1920,.55);
  chip('BIGGEST WIND TUNNEL IN THE WORLD (1931)',W/2,VY+10,'#ffc93c',kin(t,w0('biggest')-.15),40);
  label('TEST SECTION',[-1.3,1.6,0],-60,-240,kin(l,.3)*(1-ss(w0('world')-.4,w0('world')-.2,t)),'#ffffff');label('AIR GOES AROUND AND BACK',[0,1.7,-3.7],120,-200,kin(l,1.1)*(1-ss(w0('world')-.4,w0('world')-.2,t)),'#7fe3ff');
  label('A REAL PLANE FITS HERE',[-1.3,1.1,0],60,-330,kin(t,w0('world')-.2),'#ffc93c');source(A3)},
 async fans(t){const l=t-Q.F,d=Q.A-Q.F;TS.set(t,{plane:1});
  path3([[0,[-6,10,16],[3.8,1.9,0],30],[d,[-2,7,13],[4.8,1.7,0],30]],l);render(TS.sc);vig(.3);shade(1180,1920,.55);
  label('TWO GIANT FANS',[4.6,2.25,1.0],-120,-260,kin(t,w0('giant')-.1),'#ffffff');
  label('MOTOR',[5.6,1.25,-1.0],80,-220,kin(t,w0('motor')-.3),'#9fe3ff');
  stamp('4,000 HP EACH',W/2,VY+70,96,'#ffc93c',kin(t,w0('four-thousand-horsepower')+.1,.3));source(A3)},
 async buf(t){const l=t-Q.A,d=Q.M-Q.A;doc(BUF,l,d,[.5,.5,1.02],[.55,.48,1.14]);source('REAL PHOTO · BREWSTER BUFFALO FIGHTER IN THE TUNNEL, 1938 · NACA');
  chip('NAVY FIGHTER, 1938',W/2,VY+VH-60,'#ffffff',kin(l,.2,.2),46)},
 async merc(t){const l=t-Q.M,d=Q.D-Q.M;doc(MER,l,d,[.42,.42,1.12],[.42,.38,1.25]);source('REAL PHOTO · SPACE CAPSULE IN THE FULL-SCALE TUNNEL, 1959 · NASA');
  chip('SPACE CAPSULE, 1959',W/2,VY+VH-60,'#ffc93c',kin(t,w0('capsule')-.2,.2),48)},
 async drag(t){const l=t-Q.D,d=Q.S-Q.D;const dr=ss(w0('drag',0)-.3,w0('drag',0)+.3,t);CS.set(t,{wind:ss(Q.D-.2,Q.D+.4,t),drag:dr});
  path3([[0,[-8,7,15],[2.2,.8,0],30],[d,[-6.5,6,14],[2.4,.8,0],30]],l);render(CS.sc);vig(.3);shade(1180,1920,.55);
  label('WIND',[-5.4,1.3,0],-20,-260,kin(l,.2),'#9fe3ff');label('DRAG',[3.9,.8,0],-30,-230,kin(t,w0('drag',0)-.1),'#ff8a7a');source(A3)},
 async sense(t){const l=t-Q.S;const k=t>=Q.K;CS.set(t,{wind:1,drag:1,near:t>=Q.K,gauge:ss(Q.K+.3,Q.K+1,t)});
  if(!k){const d=Q.K-Q.S;path3([[0,[-6.5,6,14],[2.4,.8,0],30],[d,[-1,9,15],[1.6,.6,0],30]],l);}
  else{const d=Q.Q-Q.K;path3([[0,[1.5,2.4,7.5],[-1.2,.0,.6],30],[d,[.6,1.9,6.6],[-1.5,-.1,.7],30]],t-Q.K)}
  render(CS.sc);vig(.3);shade(1180,1920,.55);
  if(!k){chip('THE CAR STANDS STILL',W/2,VY+10,'#ffffff',kin(t,w0('stands')-.15),48);chip('THE WIND MOVES',W/2,VY+110,'#9fe3ff',kin(t,w0('rushes')-.15),48);label('DRAG',[3.9,.8,0],-30,-230,1,'#ff8a7a')}
  else{label('SENSOR UNDER EACH WHEEL',[-1.55,.12,.83],-40,-330,kin(t,w0('sensors')),'#ffc93c');chip('MEASURES THE PUSH',W/2,VY+10,'#ffc93c',kin(t,w0('measure')-.15),48)}
  source(A3)},
 async day(t){const l=t-Q.Q;film(await clip('day',l,74),l,[1.0,1.03],2.4);source(N360);X.fillStyle='rgba(8,10,24,.8)';X.fillRect(0,VY+VH-120,W,120);
  nameplate('DR. KENT DAY','TECHNICAL DIRECTOR, PENSKE RACING · NASA 360 (2008)',kin(l,0,.2));
  quote([['“We’ll take these full cars',.05,VY+VH+262],['and we’ll blow them in a wind tunnel.”',1.25,VY+VH+346,'#ffc93c']],l)},
 async fst(t){const l=t-Q.FS,d=Q.N-Q.FS;film(await clip('fst',l,144),l,[1.0,1.08],d);source('REAL FOOTAGE · NASCAR CAR IN THE LANGLEY FULL-SCALE TUNNEL · NASA 360 (2008)');
  if(t<L[7].t0-.05){X.fillStyle='rgba(8,10,24,.8)';X.fillRect(0,VY+VH-40,W,420);nameplate('DR. KENT DAY','TECHNICAL DIRECTOR, PENSKE RACING · NASA 360 (2008)',1);
   quote([['“We’ll take these full cars',-1,VY+VH+262],['and we’ll blow them in a wind tunnel.”',-1,VY+VH+346,'#ffc93c']],5)}
  else chip('LESS DRAG = MORE SPEED',W/2,VY+VH-60,'#ffc93c',kin(t,w0('speed')-.2,.2),48)},
 async teams(t){const l=t-Q.N,d=Q.E-Q.N;doc(P423,l,d,[.5,.5,1.0],[.3,.42,1.25]);source('REAL DOCUMENT · "CAVE OF THE WINDS," NASA SP-2014-614, P. 423');
  chip('35 OF THE 50 NASCAR TEAMS',W/2,VY+VH-60,'#ffc93c',kin(t,w0('thirty-five')-.05,.25),52)},
 async end(t){const l=t-Q.E;film(await clip('end',l,145),l,[1.0,1.06],Q.END-Q.E);source('REAL FOOTAGE · CHARLOTTE MOTOR SPEEDWAY, 2023 · DVIDS');
  stamp('FASTER',W/2,VY+VH-70,100,'#ffc93c',kin(t,w0('faster')-.05,.3))},
};
const order=[['hook',0],['photo',Q.P],['big',Q.B],['fans',Q.F],['buf',Q.A],['merc',Q.M],['drag',Q.D],['sense',Q.S],['day',Q.Q],['fst',Q.FS],['teams',Q.N],['end',Q.E]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(!['day'].includes(n)&&!(n==='fst'&&t<L[7].t0-.05))caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
