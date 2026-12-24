import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,makeCaps,caption} from './base.js';
import {buildDriver,buildWeave,buildMolecule,buildFibres,buildStack,buildSleeve} from './fire3d.js';
const DR=buildDriver(),WV=buildWeave(),MO=buildMolecule(),FB=buildFibres(),ST=buildStack(),SL=buildSleeve();
await fonts();
const TM=await(await fetch('timing.json')).json();const L=TM.lines;
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const Q={B:L[1].t0-.1,C:L[2].t0-.1,C2:L[3].t0-.1,D:L[4].t0-.1,E:L[6].t0-.1,F:L[7].t0-.1,G:L[9].t0-.1,Hh:L[10].t0-.1,I:L[12].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["In 2020,",3,"2020"],["Romain Grosjean",2,"Romain Grosjean"],["was trapped in a burning",5],["Formula One car.",3],["27 seconds later,",3,"27 seconds"],["he climbed out.",3],
 ["The rules only ask a suit",6],["to hold back heat",4],["for 12 seconds.",3,"12 seconds"],["So what's inside it?",4],["It starts with Nomex.",4,"Nomex"],["An astronaut,",2,"astronaut"],["Pete Conrad,",2,"Pete Conrad"],["suggested it to racing",4],["in 1966.",3,"1966"],
 ["Its fibers are long chains",5,"long chains"],["of linked rings.",3,"linked rings"],["Heat them,",2],["and they don't melt or drip.",6,"don't melt"],["They char,",2,"char"],["and stop burning",3],["when the flame is gone.",5],["One layer isn't enough,",4],["so suits stack them.",4,"stack"],
 ["In one test,",3],["a racing suit held off",5],["a second-degree burn",3,"second-degree burn"],["for about 11 seconds.",4,"11 seconds"],["Add Nomex underwear,",3,"Nomex underwear"],["and it jumped to 16.",5,"16"],["27 seconds.",2,"27 seconds"],["Every layer bought time.",4,"Every layer"]],TM,Object.values(Q));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
function fin(sc,a=.28){render(sc);vig(a);shade(1150,1920,.62)}
const k=(t,a,d=.3)=>clamp((t-a)/d);
const S={
 fire(t){const l=t-0;DR.fx(t,1);DR.fire.intensity=18+6*Math.sin(t*23);DR.Lt.k.intensity=.5;DR.G.rotation.y=-.5+l*.06;DR.cut.visible=false;
  path3([[0,[3.4,.55,3.0],[0,1.05,0],30],[Q.B,[2.6,.8,2.6],[0,1.1,0],30]],l);fin(DR.sc,.35);chip('BAHRAIN GRAND PRIX · 2020',W/2,420,'#ffc93c',k(t,.4,.3),48)},
 out(t){const l=t-Q.B,f=1-ss(.2,1.6,l);DR.fx(t,f);DR.fire.intensity=f*20;DR.Lt.k.intensity=lerp(.5,1.43,1-f);DR.G.rotation.y=-.2+l*.1;
  path3([[0,[2.6,.8,2.6],[0,1.1,0],30],[Q.C-Q.B,[2.4,1.3,2.9],[0,1.05,0],30]],l);fin(DR.sc,.3);stamp('27 SECONDS',W/2,420,140,'#ffc93c',k(t,w0('twenty-seven')+.05,.25))},
 rules(t){const l=t-Q.C;DR.fx(t,0);DR.fire.intensity=0;DR.Lt.k.intensity=1.43;DR.G.rotation.y=.1+l*.25;DR.cut.visible=false;
  path3([[0,[2.4,1.3,2.9],[0,1.05,0],30],[Q.C2-Q.C,[2.0,1.25,3.3],[0,1.05,0],30]],l);fin(DR.sc);
  chip('RULE: 12 SECONDS',W/2,380,'#ffffff',k(t,w0('twelve')),56);chip('GROSJEAN: 27 SECONDS',W/2,480,'#ffc93c',k(t,w0('twelve')+.4),56)},
 inside(t){const l=t-Q.C2,d=Q.D-Q.C2;SL.set(t,{tele:ss(.05,1.1,l)});path3([[0,[4.8,2.4,3.0],[.4,.1,0],30],[d,[4.4,1.9,3.6],[.55,.15,0],30]],l);fin(SL.sc)},
 weave(t){const l=t-Q.D,d=Q.E-Q.D;WV.G.rotation.y=.5+l*.05;path3([[0,[3.0,2.6,3.4],[0,-.35,0],30],[d*.6,[2.2,1.6,2.4],[.3,-.25,0],30],[d,[1.9,.9,1.4],[.9,-.15,-.1],30]],l);fin(WV.sc);
  label('NOMEX YARN',[-.4,.06,.4],-120,-300,k(t,w0('nomex')),'#ffd45e');label('FIBERS',[1.45,.05,-.95],60,-330,k(t,w0('sixty-six')-.3),'#ffffff');
  chip('PETE CONRAD · ASTRONAUT · 1966',W/2,380,'#ffc93c',k(t,w0('pete')-.05,.25),50)},
 mol(t){const l=t-Q.E,d=Q.F-Q.E;path3([[0,[-3.8,1.2,4.6],[-3.0,0,0],30],[d,[.8,.6,4.8],[1.4,0,0],30]],l);fin(MO.sc);
  label('RING OF CARBON ATOMS',proj?[-1.86,.4,0]:0,-30,-330,k(t,w0('rings')-.3)*(1-ss(d-.3,d,l)),'#ffffff');label('LINK',[-.2,.1,0],120,-280,k(t,w0('linked')),'#9fd3ff')},
 fib(t){const l=t-Q.F,d=Q.G-Q.F;const heat=ss(w0('heat',1)-.1,w0('heat',1)+.4,t),melt=ss(w0('melt')-.1,w0('drip')+.8,t),ch=ss(w0('char')-.2,w0('char')+.6,t),nf=heat*(1-ss(w0('gone')-.35,w0('gone')+.2,t));FB.set(t,heat,melt,ch,nf);
  path3([[0,[0,.6,7.4],[0,-.1,0],30],[d,[0,.5,6.8],[0,-.15,0],30]],l);fin(FB.sc);
  track('ORDINARY POLYESTER',proj(-.9,1.5,0)[0],proj(0,1.55,0)[1],40,'#e9edf7','center',700,2);track('NOMEX',proj(.9,1.5,0)[0],proj(0,1.55,0)[1],44,'#ffd45e','center',700,3);
  chip('MELTS',proj(-.9,1.5,0)[0],proj(0,1.55,0)[1]+90,'#ff6a5a',k(t,w0('drip')),46);chip('CHARS',proj(.9,1.5,0)[0],proj(0,1.55,0)[1]+90,'#ffc93c',k(t,w0('char')+.2),46)},
 stack(t){const l=t-Q.G,d=Q.Hh-Q.G;ST.set(t,{spread:1-ss(w0('stack')-.5,w0('stack')+.5,t)*.7,under:0,heat:0});
  path3([[0,[3.6,2.6,4.6],[0,-.1,0],30],[d,[3.2,2.0,4.2],[0,-.15,0],30]],l);fin(ST.sc);
  ST.L.slice(0,3).forEach((o,i)=>label(o.n,[1.5,o.o.position.y,1.1],140,-60-i*10,k(t,Q.G+.3+i*.35),i?'#ffe9b0':'#9fb8ff'));label('SKIN',[1.5,-1.0,1.1],140,40,k(t,Q.G+1.4),'#ffb59a')},
 test(t){const l=t-Q.Hh,d=Q.I-Q.Hh,t0=w0('test'),u=ss(w0('underwear')-.6,w0('underwear')+.3,t);ST.set(t,{spread:.3,under:u,heat:ss(t0-.2,t0+.3,t)});
  path3([[0,[3.2,2.0,4.2],[0,-.15,0],30],[d*.55,[2.6,1.3,3.9],[0,-.3,0],30],[d,[3.6,1.6,3.6],[.3,-.3,0],30]],l);fin(ST.sc);
  if(u>.5)label('NOMEX UNDERWEAR',[1.5,ST.L[3].o.position.y,1.1],140,60,k(t,w0('underwear')),'#ffffff');
  const e=w0('eleven'),sx=w0('sixteen');const v=t<e?lerp(0,11,clamp((t-t0)/(e-t0))):(t<w0('add')?11:lerp(11,16,clamp((t-w0('add'))/(sx-w0('add')))));
  chip(`${Math.round(v)} SEC TO A BURN`,W/2,390,t>=sx?'#7ee787':(t>=e&&t<w0('add')?'#ffc93c':'#ffffff'),k(t,t0,.2),60);
  if(t>e+.2)track('ONE SUIT IN AN SFI LAB TEST',W/2,470,34,'#e9edf7','center',700,1.5)},
 end(t){const l=t-Q.I,d=Q.END-Q.I;SL.set(t,{tele:1,heat:1});path3([[0,[4.4,1.9,3.6],[.55,.15,0],30],[d,[4.0,1.5,4.2],[.45,.1,0],30]],l);fin(SL.sc);stamp('27 SECONDS',W/2,330,140,'#ffc93c',k(t,Q.I+.05,.25));
  chip('EVERY LAYER BUYS TIME',W/2,440,'#ffffff',k(t,w0('every')),50)},
};
const order=[['fire',0],['out',Q.B],['rules',Q.C],['inside',Q.C2],['weave',Q.D],['mol',Q.E],['fib',Q.F],['stack',Q.G],['test',Q.Hh],['end',Q.I]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);S[n](t);
 source(A3);brand();caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
