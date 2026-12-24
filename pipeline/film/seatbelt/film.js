import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {buildSled,buildRetractor} from './seat3d.js';
const SL=buildSled(),RT=buildRetractor();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const Q={B:2.5,C:4.0,D:L[1].t0-.08,E:L[3].t0-.1,F:L[4].t0-.06,G:L[5].t0+.6,H:L[6].t0-.08,I:L[7].t0-.12,J:q1-.06,K:L[10].t0-.1,K2:L[10].t0+1.4,K3:L[10].t0+4.0,M:L[11].t0-.12,END:TM.end};window.Q=Q;
const CAP=makeCaps([["In 1954,",3,"1954"],["this Air Force doctor",4],["rode a rocket sled",4,"rocket sled"],["at 632 miles an hour.",7,"632"],["Then he stopped",3],["in 1.4 seconds.",5,"1.4 seconds"],["On purpose.",2,"On purpose."],
 ["John Stapp felt",3,"John Stapp"],["about 40 times",3,"40 times"],["the pull of gravity.",4],["Why?",1],["The Air Force was losing",5],["almost as many men",4],["in car crashes",3,"car crashes"],["as in plane crashes.",4],["So he pushed",3],["for seat belts.",3,"seat belts"],
 ["Inside yours,",2],["the strap winds",3],["onto a spool.",3,"spool"],["Brake hard,",2,"Brake hard"],["and a little weight",4,"weight"],["swings forward,",2],["tipping a hook",3,"hook"],["into a toothed gear.",4,"toothed gear"],["The spool locks.",3,"locks"],
 ["In 1966,",3,"1966"],["he stood beside the President",5,"President"],["as a car safety law",5,"car safety law"],["was signed.",2],["Not bad for a man",5],["who hit the brakes",4,"brakes"],["at 632.",4,"632"]],TM,Object.values(Q));
const ARCH='REAL FOOTAGE · STAPP\'S ROCKET SLED TESTS, 1950s · U.S. AIR FORCE';
const clip=async(dir,l,n,speed=1)=>fr(dir,clamp(Math.floor(l*30*speed),0,n-1));
// ---------- 3D sled
function sledShot(t,tb,keys,counter){const x=SL.set(t,tb);const cx=Math.min(x,SL.v0*SL.T/2);const k=keys(cx);look(k[0],k[1],k[2]);render(SL.sc);vig(.25);shade(1080,1920,.55);
 const u=t-tb;if(counter==='watch'){const s=clamp(u,0,SL.T);chip((u<0?'0.0':s.toFixed(1))+' SEC',W/2,VY+190,u>=SL.T?'#ffc93c':'#fff',clamp((t-Q.D)/.2),78)}
 if(counter==='mph'){const v=u<0?632:Math.max(0,632*(1-u/SL.T));chip(Math.round(v)+' MPH',W/2,VY+190,v<1?'#ffc93c':'#fff',clamp((t-Q.M)/.2),78)}
 return u}
// ---------- retractor
function retr(t){const l=t-Q.I,b=w0('brake'),hk=w0('hook'),lk=w0('locks');
 let out=1.25*ss(Q.I+.15,Q.I+2.6,t);if(t>lk-.05)out+=.12*ss(lk-.05,lk+.12,t);
 const swing=-.5*ss(b+.05,b+.45,t),lift=ss(hk-.25,hk+.15,t);const sh=t>b?Math.exp(-(t-b)*7)*Math.sin((t-b)*70)*.05:0;
 RT.set({out,swing,lift,shake:sh});
 path3([[0,[3.6,1.6,6.6],[0,.35,0],31],[2.6,[2.9,1.0,5.6],[.1,.2,0],31],[b-Q.I+.2,[2.4,-.05,5.4],[.25,-.6,0],31],[Q.J-Q.I,[2.1,-.15,5.0],[.28,-.62,0],31]],l);
 render(RT.sc);vig(.28);shade(1080,1920,.6);
 const k=(a,d=.3)=>clamp((t-a)/d);const off=(a)=>1-ss(a-.25,a,t);
 label('STRAP',[.5,1.7,0],150,-120,k(w0('strap'))*off(b),'#fff');
 label('SPOOL',[-.3,.6,.46],-140,-260,k(w0('spool'))*off(b));
 label('WEIGHT',[.58+Math.sin(swing)*.46,-.62-Math.cos(swing)*.46,.6],230,-170,k(w0('weight')),'#ff7a66');
 label('HOOK',[.32,-.36,.66],180,-260,k(hk),'#58d8ff');
 label('TOOTHED GEAR',[-.3,-.3,.6],-40,150,k(w0('toothed')),'#ffd45e');
 if(t>lk){chip('LOCKED',W/2,VY+150,'#ff5a4a',k(lk,.15),80);flash(t,lk+.05,.14,.35)}
}
const S={
 async hook(t){film(await clip('sled1',t,75),t,[1.0,1.06],2.5);source(ARCH);stamp('632 MPH',W/2,VY+VH-90,150,'#ffc93c',clamp((t-w0('six')+.05)/.25))},
 async run(t){const l=t-Q.B;film(await clip('sledrun',l,45),l,[1.02,1.08],1.5);source(ARCH);stamp('632 MPH',W/2,VY+VH-90,150,'#ffc93c',1)},
 async spray(t){const l=t-Q.C;film(await clip('spray',l,66),l,[1.0,1.08],1.5);source(ARCH)},
 async brake3d(t){const l=t-Q.D,tb=w0('stopped')+.05;sledShot(t,tb,cx=>[[cx-1.2+.3*l,3.4,15.5],[cx+.5,.9,0],30],'watch');label('SCOOP HITS THE WATER',[SL.S.position.x+1.6,.45,.4],-80,-420,clamp((t-tb-.2)/.25)*(1-ss(Q.E-.5,Q.E-.2,t)),'#9fd3ff')},
 async face(t){const l=t-Q.E;film(await clip('face',l,84,.88),l,[1.0,1.1],3.2);source(ARCH);stamp('40 G',W/2,VY+VH-90,170,'#ff6a4a',clamp((t-w0('forty')+.05)/.25))},
 async why(t){const l=t-Q.F;film(await clip('crash1',l,43),l,[1.02,1.06],1.4);source('REAL FOOTAGE · AIR FORCE CAR CRASH TESTS, 1950s')},
 async crash(t){const l=t-Q.G;film(await clip('crash3',l,93,.87),l,[1.0,1.06],3.6);source('REAL FOOTAGE · AIR FORCE CAR CRASH TESTS, 1950s')},
 async buckle(t){const l=t-Q.H;film(await clip('buckle',l,78),l,[1.0,1.06],2);source('ARCHIVE FILM · U.S. AIR FORCE (VIA AFRL)')},
 async retr(t){retr(t);source('ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE')},
 async duford(t){const l=t-Q.J;film(await clip('duford',l,133),l,[1.0,1.04],4.5,.5,.5);nameplate('JEFF DUFORD','SENIOR HISTORIAN, AFRL HISTORY OFFICE',clamp(l/.25));quote([['“When you put your seat belt on today,',.1,VY+VH+262],['thank Dr. John Stapp…”',2.15,VY+VH+346,'#ff9a3c']],l);source('REAL INTERVIEW · AIR FORCE RESEARCH LABORATORY, 2022')},
 async lbj1(t){const l=t-Q.K;film(await clip('lbj1',l,45),l,[1.0,1.05],1.4);source('REAL PHOTO · WHITE HOUSE LAW SIGNING, 1966 (VIA AFRL)');stamp('1966',W/2,VY+VH-90,150,'#ffc93c',clamp((t-w0('nineteen',1)+.05)/.25))},
 async lbj2(t){const l=t-Q.K2;film(await clip('lbj2',l,78),l,[1.0,1.08],2.6);source('REAL PHOTO · WHITE HOUSE LAW SIGNING, 1966 (VIA AFRL)')},
 async act(t){const l=t-Q.K3;film(await clip('act',l,42),l,[1.0,1.06],1.4);source('THE 1966 LAW: NATIONAL TRAFFIC AND MOTOR VEHICLE SAFETY ACT')},
 async finale(t){const l=t-Q.M,tb=w0('brakes')+.1;sledShot(t,tb,cx=>[[cx+11.5,2.2+.4*l/4,7.5],[cx-.3,1.0,0],30],'mph')},
};
const order=[['hook',0],['run',Q.B],['spray',Q.C],['brake3d',Q.D],['face',Q.E],['why',Q.F],['crash',Q.G],['buckle',Q.H],['retr',Q.I],['duford',Q.J],['lbj1',Q.K],['lbj2',Q.K2],['act',Q.K3],['finale',Q.M]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 if(['brake3d','finale'].includes(n))source('ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE');brand();if(n!=='duford')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
const cv=document.getElementById('c');
