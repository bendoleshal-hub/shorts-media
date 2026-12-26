import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {buildBike,buildCut} from './mono3d.js';
const B=buildBike(),K=buildCut(),b=B.b;
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const A={p1:await img('assets/still/pat01.jpg'),p2:await img('assets/still/pat02.jpg')};
const Q={B:L[1].t0-.08,C:L[2].t0-.1,Dd:L[3].t0-.1,E:L[4].t0-.1,F:L[5].t0-.1,G:L[6].t0-.1,Hh:L[7].t0-.1,I:q1-.08,J:L[8].t0-.1,K:L[9].t0-.1,M:L[10].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["When a dirt bike lands a jump,",7,"lands a jump"],["one hidden part takes the hit.",6,"hidden part"],
 ["It's the rear shock,",4,"rear shock"],["and the story goes",4,"story goes"],["a dad reinvented it",4,"dad"],["after his son crashed.",4,"son crashed"],
 ["Old bikes had",3],["two short shocks,",3,"two short shocks"],["one on each side.",4,"each side"],
 ["The chain and wheel",4,"chain"],["were in the way,",4,"in the way"],["so they couldn't get longer.",5,"longer"],
 ["Belgian engineering professor",3,"engineering professor"],["Lucien Tilkens",2,"Lucien Tilkens"],["tried one long shock,",4,"one long shock"],["under the fuel tank.",4,"fuel tank"],
 ["A spring takes the hit,",5,"spring"],["and oil squeezing",3,"oil"],["through tiny holes",3,"tiny holes"],["stops the bounce.",3,"bounce"],
 ["The back wheel could move",5],["nearly twice as far.",4,"twice as far"],["Yamaha bought his patent.",4,"patent"],
 ["In 1973,",3,"1973"],["Håkan Andersson",2,"Håkan Andersson"],["rode one to",3],["Yamaha's first",2,"first"],["motocross world title.",3,"world title"],
 ["Almost every motocross bike",4,"every"],["now has one rear shock.",5,"one rear shock"],["All because one dad",4,"one dad"],["watched one crash.",3,"one crash"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const YOD='REAL FOOTAGE · HUNTER YODER, 2026 · U.S. ARMY COMBAT READINESS CENTER';
const PAT='REAL DOCUMENT · US PATENT 3,877,539 (1975), L. TILKENS';
// hit envelope: fast compression, smooth damped return (no bounce)
const hit=(t,t0,a=1,up=.09,dn=.55)=>{const x=t-t0;if(x<0)return 0;if(x<up)return a*Math.sin(x/up*PI/2);const y=(x-up)/dn;return a*Math.exp(-y*2.2)*(1+y*2.2)};
const ground=()=>{};
const S={
 async hook(t){film(await clip('hook',t,109),t,[1.0,1.07],3.5);source(YOD);chip('REAL JUMP',W/2,VY+VH-60,'#ffffff',clamp((t-.4)/.2)*(1-ss(2.6,2.9,t)),44)},
 // drop test: bike falls, rear shock takes the hit
 async drop(t){const l=t-Q.B,d=Q.C-Q.B;b.setMode('mono');b.rotation.set(0,0,0);const tl=w0('shock')-.25-Q.B;const fall=l<tl?.55*(1-Math.pow(l/tl,2)):0;b.position.set(0,fall,0);
  const u=.27*hit(l,tl,1,.1,.6),xr=ss(tl+.25,tl+.6,l);b.setSusp(u);b.xray(xr);b.spin(0);
  path3([[0,[2.6,1.35,3.3],[-.05,.66,0],34],[d,[1.6,1.15,3.3],[-.12,.7,0],32]],l);render(B.sc);vig(.3);shade(1150,1920,.6);flash(t,Q.B+tl,.12,.35);
  label('REAR SHOCK',b.P(-.15,.78,0),-40,-330,clamp((l-tl-.3)/.25),'#ffc93c');chip('DROP TEST',W/2,VY+40,'#ffffff',clamp(l/.2)*(1-ss(tl+.2,tl+.4,l)),50);
  chip('THE STORY GOES · BELGIUM, 1972',W/2,VY+40,'#ffffff',clamp((t-w0('story')+.05)/.2),48);source(A3)},
 async twin(t){const l=t-Q.C,d=Q.Dd-Q.C;b.position.set(0,0,0);b.rotation.set(0,0,0);b.setMode('twin');b.xray(0);
  const u=.14*(hit(l,.5,1,.1,.35)+hit(l,1.6,.9,.1,.35)+hit(l,2.5,1,.1,.35));b.setSusp(Math.min(.15,u));b.spin(l*3);
  path3([[0,[-2.7,1.35,2.5],[-.3,.66,0],32],[d,[-2.4,1.05,-2.7],[-.35,.64,0],32]],l);render(B.sc);vig(.3);shade(1150,1920,.6);
  const k=clamp((t-w0('two')+.05)/.25);label('SHOCK',b.UPT().lerp(b.P(-.58,.45,.15),.5),-160,-160,k,'#ffc93c');
  const pz=b.P(-.57,.62,-.15);label('SHOCK',pz,170,-200,clamp((t-w0('each')+.05)/.25),'#ffc93c');
  chip('2 SHORT SHOCKS',W/2,VY+40,'#ffc93c',k,56);source(A3)},
 async pat1(t){const l=t-Q.Dd,d=Q.E-Q.Dd;doc(A.p2,l,d,[.40,.2,1.12],[.36,.22,1.4]);source(PAT);
  chip('FIG. 1 · THE OLD "PRIOR ART" BIKE',W/2,VY+70,'#ffffff',clamp(l/.25),44);
  chip('PATENT: CHAIN AND WHEEL WERE IN THE WAY',W/2,VY+VH-50,'#ffc93c',clamp((t-w0('chain')+.05)/.25),40)},
 async mono(t){const l=t-Q.E,d=Q.F-Q.E,tt=w0('tried');b.position.set(0,0,0);b.rotation.set(0,0,0);const sw=t>=tt;b.setMode(sw?'mono':'twin');
  b.xray(ss(tt-.4,tt,t));const u=.1+.1*Math.sin(Math.max(0,t-tt-.8)*2.4)*ss(tt+.6,tt+1.2,t);b.setSusp(sw?u*(t>tt+.6?1:0):0);b.mono.spring.material.emissive.setRGB(.5*(1-ss(tt,tt+1.2,t)),.08*(1-ss(tt,tt+1.2,t)),0);
  path3([[0,[-.4,1.3,3.7],[-.15,.7,0],32],[d,[1.1,1.4,3.2],[-.12,.74,0],30]],l);render(B.sc);vig(.3);shade(1150,1920,.6);flash(t,tt,.12,.35);
  chip('LUCIEN TILKENS · ENGINEERING PROFESSOR',W/2,VY+40,'#ffffff',clamp(l/.2),46);
  label('ONE LONG SHOCK',b.P(-.1,.79,0),-120,-300,clamp((t-w0('long')+.05)/.25),'#ffc93c');
  label('FUEL TANK',b.P(.30,1.08,0),120,-250,clamp((t-w0('tank')+.05)/.25),'#ff8a7a');
  label('TRIANGLE ON SWINGARM',b.apex(),-60,330,clamp((t-w0('tank')-.55)/.25),'#9fe3ff');source(A3)},
 async cut(t){const l=t-Q.F,d=Q.G-Q.F;const t1=w0('hit',1)-.1,t2=w0('bounce')-.2;const c=.5*hit(t,t1,1,.11,.5)+.45*hit(t,t2,1,.11,.5);const dt=.01;const v=(.5*hit(t+dt,t1,1,.11,.5)+.45*hit(t+dt,t2,1,.11,.5)-c)/dt;
  K.set(c,v,t);path3([[0,[1.5,1.3,6.4],[0,.42,0],30],[d,[.9,1.1,5.9],[0,.45,0],30]],l);render(K.sc);vig(.3);shade(1150,1920,.55);
  chip('INSIDE THE SHOCK · CUTAWAY',W/2,VY+40,'#ffffff',clamp(l/.2),48);
  label('SPRING',K.sprP(),-90,160,clamp((t-w0('spring')+.05)/.25),'#ff8a7a');
  label('OIL',V3(.12,K.top-.3,-.1),190,40,clamp((t-w0('oil')+.05)/.25),'#ffc93c');
  label('TINY HOLES',K.holeP(),190,170,clamp((t-w0('holes')+.05)/.25),'#9fe3ff');
  chip('NO BOUNCE',W/2,1250,'#9fe3ff',clamp((t-w0('stops')+.05)/.2),54);source(A3)},
 async travel(t){const l=t-Q.G,d=Q.Hh-Q.G;b.position.set(0,0,0);b.rotation.set(0,0,0);b.setMode('mono');b.xray(.6);
  const u=.30*ss(.2,.8,l)*(1-ss(1.6,2.2,l))+.30*ss(2.2,2.6,l);b.setSusp(u);
  look([-.25,.95,5.0],[-.25,.5,0],32);render(B.sc);vig(.3);shade(1150,1920,.55);
  // wheel travel bars (proportional to axle rise: twin 0.15 rad vs mono 0.30 rad)
  const rise=v=>b.axle(v).y-b.axle(0).y,full=rise(.30),tw=rise(.15)/full;const k=clamp((l-.2)/.3);if(k>0){X.save();X.globalAlpha=k;const x0=300,yb=640,hmax=200;
   [[tw,'TWO SHOCKS','#cfd6e6',x0],[1,'ONE LONG SHOCK','#ffc93c',x0+300]].forEach(([f,s,c,x],i)=>{const g=ss(.3+i*.5,1.1+i*.5,l)*f;X.fillStyle='rgba(10,14,34,.85)';X.fillRect(x-14,yb-hmax-20,148,hmax+34);X.fillStyle=c;X.fillRect(x,yb-hmax*g,120,hmax*g);track(s,x+60,yb+52,30,c,'center',700,2)});X.restore()}
  chip('NEARLY 2× THE WHEEL TRAVEL',W/2,1240,'#ffc93c',clamp((t-w0('twice')+.05)/.2),50);
  label('REAR WHEEL MOVES UP',b.P(-.72,.36+rise(u),.2),-10,120,clamp((l-.3)/.25),'#9fe3ff');source(A3)},
 async pat2(t){const l=t-Q.Hh,d=Q.I-Q.Hh;doc(A.p1,l,d,[.3,.1,1.75],[.3,.1,1.95]);source(PAT);
  chip('INVENTOR: LUCIEN TILKENS',W/2,VY+VH-150,'#ffffff',clamp(l/.25),46);chip('ASSIGNEE: YAMAHA',W/2,VY+VH-50,'#ffc93c',clamp((t-w0('bought')+.05)/.25),48)},
 async yoder(t){const l=t-Q.I;film(await clip('quote',l,134),l,[1.0,1.04],4.4);nameplate('HUNTER YODER','PRO SUPERCROSS RACER, 250 WEST',clamp(l/.2));
  quote([['“At the race, it\'s all about speed',.1,VY+VH+262],['and how fast we can finish.”',2.3,VY+VH+346,'#ffc93c']],l);source('REAL INTERVIEW · U.S. ARMY COMBAT READINESS CENTER PSA, 2026')},
 async champ(t){const l=t-Q.J,d=Q.K-Q.J;b.position.set(0,0,0);b.setMode('mono');b.xray(.35);b.rotation.set(0,-.6+l*.32,0);b.setSusp(.12+.1*Math.sin(l*2.6));
  look([0,1.2,3.9],[0,.66,0],34);render(B.sc);vig(.35);shade(1150,1920,.6);
  stamp('1973',W/2,VY+150,150,'#ffc93c',clamp((t-w0('nineteen')+.05)/.3));
  chip('HÅKAN ANDERSSON · 250cc',W/2,VY+290,'#ffffff',clamp((t-w0('hawkon')+.05)/.2),50);
  chip("YAMAHA'S FIRST MOTOCROSS WORLD TITLE",W/2,1215,'#ffc93c',clamp((t-w0('first')+.05)/.2),44);source(A3+' · FACTS: YAMAHA MOTOR')},
 async ride1(t){const l=t-Q.K;film(await clip('ride1',l,103),l,[1.0,1.06],3.5);source(YOD);chip('ONE REAR SHOCK',W/2,VY+VH-60,'#ffc93c',clamp((t-w0('one',4)+.05)/.2),48)},
 async ride2(t){const l=t-Q.M;film(await clip('ride2',l,105),l,[1.0,1.08],Q.END-Q.M);source(YOD)},
};
function V3(x,y,z){return new THREE.Vector3(x,y,z)}
const order=[['hook',0],['drop',Q.B],['twin',Q.C],['pat1',Q.Dd],['mono',Q.E],['cut',Q.F],['travel',Q.G],['pat2',Q.Hh],['yoder',Q.I],['champ',Q.J],['ride1',Q.K],['ride2',Q.M]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='yoder')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
