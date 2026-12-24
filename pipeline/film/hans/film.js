import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {buildDriver} from './hans3d.js';
const DR=buildDriver();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const A={p1:await img('assets/patent1.jpg'),p2:await img('assets/patent2.jpg')};
const Q={B:L[1].t0-.08,C:q1-.06,D:L[2].t0-.1,E:L[3].t0-.1,F:L[4].t0-.1,G:L[5].t0-.1,H:L[7].t0-.1,I:L[8].t0-.1,J:L[9].t0-.1,K:L[10].t0-.1,M:L[11].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["Race drivers wear",3],["this odd collar",3,"odd collar"],["on every run.",3],["A professor invented it.",4,"professor"],["In the early 1980s,",4,"early 1980s"],["their friend,",2],["racer Patrick Jacquemart,",3,"Patrick Jacquemart"],["was killed in a crash.",5],
 ["In a head-on crash,",4,"head-on"],["belts hold your body,",4,"belts"],["but your head",3],["keeps flying forward.",3,"flying forward"],["So professor Bob Hubbard",4,"Bob Hubbard"],["and racer Jim Downing",4,"Jim Downing"],["set out to stop that.",5],
 ["Their HANS device",3,"HANS"],["is a stiff collar",4,"stiff collar"],["that sits on your shoulders,",5],["under the belts.",3,"under the belts"],["Two straps",2,"Two straps"],["clip it to the helmet.",5,"helmet"],
 ["Now in a crash,",4],["the head moves with the body",6,"with the body"],["instead of snapping forward.",4],["For years,",2],["drivers laughed at it.",4,"laughed"],["Today NASCAR",2,"NASCAR"],["and Formula One",3,"Formula One"],["both require",2],["head and neck restraints.",4],["That neck restraint?",3],["A professor's idea,",3,"professor's idea"],["on every run.",3]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1)=>fr(dir,clamp(Math.floor(l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
// head angle during a frontal crash pulse starting at c (no HANS)
const whip=(t,c)=>{const u=t-c;if(u<0)return 0;return 1.15*ss(0,.55,u)-.35*ss(.9,1.6,u)};
function d3(keys,l){path3(keys,l);render(DR.sc);vig(.28);shade(1150,1920,.6)}
const S={
 async cockpit(t){film(await clip('cockpit',t,82),t,[1.0,1.08],2.8);source('REAL FOOTAGE · NHRA FUNNY CAR DRIVER, LAS VEGAS · U.S. AIR FORCE');},
 async patent1(t){const l=t-Q.B,d=Q.C-Q.B;doc(A.p1,l,d,[.5,.78,1.45],[.5,.8,1.9]);source('REAL DOCUMENT · U.S. PATENT 4,638,510 · ROBERT P. HUBBARD, 1987');stamp('PATENT · 1987',W/2,VY+120,96,'#ffc93c',clamp((l-.3)/.25))},
 async schu(t){const l=t-Q.C;film(await clip('schu',l,228),l,[1.0,1.05],7,.5,.5);nameplate('TONY SCHUMACHER','TOP FUEL DRAG RACING CHAMPION',clamp(l/.25));
  quote([['“I put on a fire suit. I say a prayer.',.05,VY+VH+262],['I put on a helmet, a neck restraint.',2.72,VY+VH+346,'#ffc93c'],['Everything tells me I’m in a dangerous job.”',5.06,VY+VH+430]],l);source('REAL INTERVIEW · NHRA WINTERNATIONALS, POMONA, 2013 · DVIDS')},
 async mood(t){const l=t-Q.D,d=Q.E-Q.D;DR.set({});DR.Lt.k.intensity=lerp(.9,1.6,l/d);d3([[0,[3.0,1.6,3.6],[0,.55,0],30],[d,[2.4,1.4,3.1],[0,.6,0],30]],l);chip('EARLY 1980s',W/2,VY+40,'#ffc93c',clamp((t-w0('early')+.1)/.2),66);DR.Lt.k.intensity=1.76;source(A3)},
 async crash(t){const l=t-Q.E,d=Q.F-Q.E,c=w0('head-on')+.15,hh=w0('head',0);const u=t-c;const jolt=u>0?-.25*ss(0,.25,u):0;const headA=whip(t,hh-.1),bodyA=.12*ss(c,c+.3,t)-.06*ss(c+.8,c+1.4,t);
  DR.set({headA,bodyA,stretch:.07*clamp(headA/1.1),jolt,neckRed:1.4*clamp(headA/1.1)});d3([[0,[.15,.95,4.4],[.05,.58,0],30],[d,[.1,.9,4.0],[.05,.6,0],30]],l);
  label('BELTS HOLD THE BODY',DR.P(DR.body,.17,.42,.09),200,120,clamp((t-w0('belts')+.05)/.25),'#8fb0ff');label('HEAD KEEPS GOING',DR.P(DR.head,.18,.09,0),60,-300,clamp((t-hh-.2)/.25),'#ff6a5a');
  if(u>0&&u<.4){X.save();X.globalAlpha=(1-u/.4)*.5;X.strokeStyle='#fff';X.lineWidth=6;for(let i=0;i<9;i++){const y=500+i*90;X.beginPath();X.moveTo(1080-u*1500-i*40,y);X.lineTo(1080-u*1500-i*40+260,y);X.stroke()}X.restore()}source(A3)},
 async patent2(t){const l=t-Q.F,d=Q.G-Q.F;doc(A.p2,l,d,[.62,.42,1.25],[.6,.45,1.55]);source('REAL DOCUMENT · U.S. PATENT 4,638,510, FILED 1985 (SHEET 1)');
  chip('BOB HUBBARD · MICHIGAN STATE PROFESSOR',W/2,VY+70,'#ffc93c',clamp((t-w0('bob')+.05)/.2),46);chip('JIM DOWNING · RACER',W/2,VY+170,'#9fd3ff',clamp((t-w0('jim')+.05)/.2),46)},
 async build(t){const l=t-Q.G,d=Q.H-Q.G,hn=w0('hahns'),st=w0('straps'),cl=w0('clip');DR.set({hansOn:eout(clamp((t-hn+.1)/.6)),tethers:ss(cl-.2,cl+.35,t),cut:1});
  d3([[0,[1.9,1.95,3.0],[-.3,.97,0],30],[d*.5,[-.1,1.95,3.25],[-.3,.97,0],30],[d,[-1.5,1.95,2.45],[-.3,.97,0],30]],l);
  label('STIFF COLLAR',DR.P(DR.hans,-.1,.77,0),-80,-200,clamp((t-w0('stiff')+.05)/.25)*(1-ss(st-.3,st-.1,t)),'#ffffff');
  label('UNDER THE BELTS',DR.P(DR.body,.12,.64,.11),180,200,clamp((t-w0('under')+.05)/.25)*(1-ss(st-.3,st-.1,t)),'#8fb0ff');
  label('2 TETHERS',DR.P(DR.head,-.03,.06,.165),200,-250,clamp((t-cl-.1)/.25),'#ffc93c');source(A3)},
 async hanscrash(t){const l=t-Q.H,d=Q.I-Q.H,c=w0('crash',2)-.05;const u=t-c;const g=whip(t,c+.1);DR.set({hansOn:1,tethers:1,headA:g*.22,bodyA:.12*ss(c,c+.3,t)-.06*ss(c+.8,c+1.4,t),jolt:u>0?-.25*ss(0,.25,u):0,ghostA:g});
  d3([[0,[.15,.95,4.2],[.0,.62,0],30],[d,[.1,.9,3.9],[.0,.64,0],30]],l);label('WITHOUT HANS',DR.P(DR.body,.38,.78,0),170,-200,clamp((u-.6)/.25),'#ff6a5a');label('WITH HANS',DR.P(DR.head,.1,.0,0),-250,250,clamp((u-.6)/.25),'#7ee787');source(A3)},
 async crew(t){const l=t-Q.I;film(await clip('pass',l,57),l,[1.0,1.06],2);source('REAL FOOTAGE · NHRA FUNNY CAR, LAS VEGAS · U.S. AIR FORCE')},
 async nascar(t){const l=t-Q.J;film(await clip('nascar',l,133),l,[1.0,1.05],4.2);source('REAL FOOTAGE · NASCAR COCA-COLA 600, 2024 · U.S. MARINE CORPS');
  chip('NASCAR · REQUIRED SINCE 2001',W/2,VY+70,'#ffc93c',clamp((t-w0('nascar')+.05)/.2),48);chip('FORMULA ONE · SINCE 2003',W/2,VY+170,'#ffffff',clamp((t-w0('formula')+.05)/.2),48)},
 async burnout(t){const l=t-Q.K;const im=l<1.7?await fr('launch',clamp(Math.floor(78+l*30),0,128)):await fr('run',clamp(Math.floor((l-1.7)*30),0,233));film(im,l,[1.0,1.1],Q.END-Q.K);source('REAL FOOTAGE · U.S. COAST GUARD DRAG RACER, MONTGOMERY, ALA., 2009 · DVIDS')},
 async hero(t){const l=t-Q.M,d=Q.END-Q.M;DR.set({hansOn:1,tethers:1,cut:1});d3([[0,[-1.5,1.95,2.45],[-.3,.97,0],30],[d,[-2.3,1.9,1.2],[-.3,.95,0],30]],l);source(A3)},
};
const order=[['cockpit',0],['patent1',Q.B],['schu',Q.C],['mood',Q.D],['crash',Q.E],['patent2',Q.F],['build',Q.G],['hanscrash',Q.H],['crew',Q.I],['nascar',Q.J],['burnout',Q.K]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='schu')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
