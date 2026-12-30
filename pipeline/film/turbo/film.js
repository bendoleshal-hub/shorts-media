import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {turboScene,peakScene} from './turbo3d.js';
import {buildCyl} from './cylsc.js';
const TS=turboScene(),PS=peakScene(),CY=buildCyl();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const PAT=await img('assets/pat.jpg');
const Q={B:1.62,W:L[1].t0-.1,E:L[3].t0-.1,A:L[4].t0-.1,C:L[5].t0-.1,P:L[6].t0-.1,K:w0('hauled')-.15,T:L[7].t0-.1,O:L[8].t0-.1,Q:q1-.06,N:L[9].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["These two metal snails",4,"metal snails"],["turn this drag car",4],["into a monster.",3,"monster"],
 ["They're turbochargers.",2,"turbochargers"],
 ["Each one is",3],["two wheels",2,"two wheels"],["on one shaft.",3,"one shaft"],
 ["Hot exhaust",2,"Hot exhaust"],["from the engine",3],["spins the first wheel,",4,"spins"],["like a pinwheel.",3,"pinwheel"],
 ["The second wheel",3],["spins with it",3],["and crams fresh air",4,"fresh air"],["into the engine.",3],
 ["More air",2,"More air"],["lets it burn more fuel,",5,"more fuel"],["and that means",3],["more power.",2,"more power"],
 ["In 1918,",3,"1918"],["an engineer named",3],["Sanford Moss",2,"Sanford Moss"],["hauled a turbo airplane engine",5,"airplane engine"],["up Pikes Peak,",3,"Pikes Peak"],["more than 14,000 feet high.",6,"14,000 feet"],
 ["Up there,",2],["the air is so thin",5,"so thin"],["the engine made just",4],["230 horsepower.",4,"230"],
 ["With his turbo,",3,"turbo"],["it made more than 350.",7,"350"],
 ["A trick built",3],["for thin mountain air",4,"mountain air"],["now pushes cars like this",5],["down the drag strip.",4,"drag strip"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const CG='REAL FOOTAGE · TEAM DUNNIT DRAG RACING, 2009 · U.S. COAST GUARD / DVIDS';
const kin=(t,a,d=.25)=>clamp((t-a)/d);
// spin angle: integrate a speed ramp so the wheels never jump
const spinAt=(t,t0,r0,r1,ramp)=>{const l=Math.max(0,t-t0);const k=Math.min(l,ramp);return r0*l+(r1-r0)*(k*k/(2*ramp)+Math.max(0,l-ramp))};
function gauge(v,k,cy=1150,lbl='HORSEPOWER'){if(k<=0)return;X.save();X.globalAlpha=clamp(k*2);const cx=W/2,R=190;
 X.fillStyle='rgba(10,14,34,.82)';X.beginPath();X.arc(cx,cy,R+34,PI,TAU);X.closePath();X.fill();
 X.lineWidth=22;X.strokeStyle='rgba(255,255,255,.18)';X.beginPath();X.arc(cx,cy,R,PI,TAU);X.stroke();
 const f=v/400;X.strokeStyle=v>300?'#ffc93c':'#7fe3ff';X.beginPath();X.arc(cx,cy,R,PI,PI+PI*f);X.stroke();
 for(let i=0;i<=8;i++){const a=PI+PI*i/8;X.strokeStyle='#fff';X.lineWidth=4;X.beginPath();X.moveTo(cx+Math.cos(a)*(R-30),cy+Math.sin(a)*(R-30));X.lineTo(cx+Math.cos(a)*(R-14),cy+Math.sin(a)*(R-14));X.stroke();
  if(i%2==0)txt(String(i*50),cx+Math.cos(a)*(R-62),cy+Math.sin(a)*(R-62)+12,32,'#dfe6f5','center',700)}
 const a=PI+PI*f;X.strokeStyle='#ff4a3a';X.lineWidth=8;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20));X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(cx,cy,14,0,TAU);X.fill();
 track(lbl,cx,cy+44,28,'#dfe6f5','center',700,3);X.restore()}
const S={
 async hook(t){film(await clip('turbos',t,60,1,0),t,[1.0,1.12],Q.B);source(CG);
  chip('REAL DRAG CAR, 2009',W/2,VY+VH-60,'#ffffff',kin(t,.15)*(1-ss(Q.B-.25,Q.B,t)),44);
  },
 async burn(t){const l=t-Q.B;film(await clip('burn',l,51),l,[1.04,1.1],Q.W-Q.B);source(CG)},
 async what(t){const l=t-Q.W,d=Q.E-Q.W;const cut=ss(w0('each')-.1,w0('wheels')+.2,t);TS.set(t,{cut,spin:spinAt(t,Q.W,1.2,3,1)});
  path3([[0,[3.8,3.2,10.5],[0,.95,0],30],[d*.45,[2.8,2.7,8.8],[0,.95,0],30],[d,[1.8,2.4,7.6],[0,.9,0],30]],l);render(TS.sc);vig(.3);shade(1180,1920,.5);
  chip('TURBOCHARGER',W/2,VY+10,'#ffc93c',kin(t,w0('turbochargers')-.2),56);
  const k=kin(t,w0('wheels')-.15);label('WHEEL 1',[-.78,1.45,.1],-90,-260,k,'#ff9a6a');label('WHEEL 2',[.86,1.5,.1],90,-260,kin(t,w0('wheels')),'#9fe3ff');
  label('ONE SHAFT',[0,.9,.06],0,190,kin(t,w0('shaft')-.25),'#ffffff');source(A3)},
 async exh(t){const l=t-Q.E,d=Q.A-Q.E;TS.set(t,{cut:1,kE:ss(Q.E,Q.E+.6,t),spin:spinAt(t,Q.W,1.2,9,2.2)});
  path3([[0,[.2,2.2,7.2],[-.6,.75,0],30],[d,[-1.4,1.9,6.2],[-.7,.7,0],30]],l);render(TS.sc);vig(.3);shade(1180,1920,.5);
  label('HOT EXHAUST IN',[-.78,-.05,.15],-120,330,kin(t,w0('exhaust')-.2),'#ffb070');label('TURBINE WHEEL',[-.78,1.3,.1],-40,-330,kin(t,w0('first')-.2),'#ffc93c');
  chip('EXHAUST SPINS IT',W/2,1180,'#ffb070',kin(t,w0('pinwheel')-.3),52);source(A3)},
 async air(t){const l=t-Q.A,d=Q.C-Q.A;TS.set(t,{cut:1,kE:1,kA:ss(Q.A+.4,Q.A+1,t),spin:spinAt(t,Q.W,1.2,9,2.2)});
  path3([[0,[.6,2.2,7.0],[.7,.9,0],30],[d,[2.2,1.9,6.2],[.9,.9,0],30]],l);render(TS.sc);vig(.3);shade(1180,1920,.5);
  label('COMPRESSOR WHEEL',[.86,1.5,.1],40,-330,kin(t,w0('second')-.1),'#9fe3ff');label('FRESH AIR IN',[2.1,.9,.0],-90,260,kin(t,w0('fresh')-.25),'#9fe3ff');
    chip('AIR PACKED INTO THE ENGINE',W/2,1180,'#9fe3ff',kin(t,w0('crams')-.2),46);source(A3)},
 async cyl(t){const l=t-Q.C,d=Q.P-Q.C;CY.set(l,2.25,1.15);
  look([0,.2,12.5],[0,-.15,0],30);render(CY.sc);vig(.3);shade(1180,1920,.5);
  chip('NO TURBO',W/2-250,VY+20,'#dfe6f5',kin(l,.1),46);chip('TURBO',W/2+250,VY+20,'#ffc93c',kin(l,.1),46);
  stamp('MORE AIR + MORE FUEL',W/2,1170,74,'#9fe3ff',kin(t,w0('fuel')-.3,.3)*(1-ss(w0('power')-.35,w0('power')-.2,t)));stamp('= MORE POWER',W/2,1170,96,'#ffc93c',kin(t,w0('power')-.2,.3));source(A3)},
 async pat(t){const l=t-Q.P,d=Q.K-Q.P;doc(PAT,l,d,[.5,.36,1.0],[.38,.34,1.32]);source('REAL DOCUMENT · S. A. MOSS, U.S. PATENT 1,413,418 (FILED 1919)');
  stamp('1918',W/2,VY+150,120,'#ffc93c',kin(t,w0('nineteen')-.05,.3)*(1-ss(w0('sanford')-.4,w0('sanford')-.2,t)));
  chip('SANFORD MOSS · GENERAL ELECTRIC ENGINEER',W/2,VY+VH-60,'#ffffff',kin(t,w0('sanford')-.2),40)},
 async peak(t){const l=t-Q.K,d=Q.T-Q.K;const top=PS.top;PS.set(t,{prop:t*14,spin:0,dens:.3});
  path3([[0,[30,7,34],[0,6,0],34],[d*.55,[-6,12.5,16],[0,8.6,0],30],[d,[-6.6,11.6,5.6],[-.45,9.75,.1],30]],l);render(PS.sc);vig(.25);shade(1000,1920,.85);
  chip('PIKES PEAK, COLORADO',W/2,VY+10,'#ffffff',kin(t,w0('pikes')-.2),50);
  stamp('14,000+ FT',W/2,VY+150,104,'#ffc93c',kin(t,w0('fourteen')-.05,.3));
  label('AIRPLANE ENGINE + TURBO',[-.5,top+1.25,0],-60,330,kin(t,w0('feet')),'#ffffff');source(A3+' · 1918 TEST RIG RECREATED')},
 async thin(t){const l=t-Q.T,d=Q.O-Q.T;PS.set(t,{prop:t*9,spin:0,dens:.22});
  path3([[0,[-6.0,11.4,5.0],[-.45,9.8,.1],30],[d,[-5.3,11.2,4.4],[-.45,9.8,.15],30]],l);render(PS.sc);vig(.25);shade(900,1920,.85);
  chip('THIN AIR',W/2,VY+10,'#9fe3ff',kin(t,w0('thin')-.2),56);
  gauge(lerp(0,230,ss(w0('just')-.3,w0('horsepower')-.1,t)),kin(l,.2),1230);source(A3)},
 async boost(t){const l=t-Q.O,d=Q.Q-Q.O;PS.set(t,{prop:t*16,spin:spinAt(t,Q.O,0,16,1),dens:ss(Q.O,Q.O+.8,t)*.78+.22,kA:ss(Q.O+.2,Q.O+.8,t),kE:ss(Q.O,Q.O+.5,t)});
  path3([[0,[-5.3,11.2,4.4],[-.45,9.8,.15],30],[d,[-4.7,11.0,3.9],[-.45,9.8,.15],30]],l);render(PS.sc);vig(.25);shade(900,1920,.85);
  chip('TURBO ON',W/2,VY+10,'#ffc93c',kin(l,.1),56);
  gauge(lerp(230,362,ss(w0('three')-.4,w0('fifty')+.1,t)),1,1230);stamp('350+ HP',W/2,980,84,'#ffc93c',kin(t,w0('fifty')-.1,.3));source(A3)},
 async quote(t){const l=t-Q.Q;film(await clip('launch',l,141),l,[1.0,1.05],4.6);source(CG);X.fillStyle='rgba(8,10,24,.8)';X.fillRect(0,VY+VH-30,W,440);
  nameplate('TEAM DUNNIT DRAG RACING','U.S. COAST GUARD VIDEO · 2009',kin(l,0,.2));
  quote([['“…run an eighth of a mile…',.1,VY+VH+262],['4.5 seconds… 170 miles per hour.”',1.25,VY+VH+346,'#ffc93c']],l)},
 async end(t){const l=t-Q.N;film(await clip('pass',l,168),l,[1.0,1.06],Q.END-Q.N);source(CG);
  stamp('BUILT FOR THIN AIR',W/2,VY+VH-70,84,'#ffc93c',kin(t,w0('mountain')-.1,.3)*(1-ss(w0('drag',1)-.5,w0('drag',1)-.3,t)));
  stamp('NOW ON THE DRAG STRIP',W/2,VY+VH-70,80,'#ffffff',kin(t,w0('drag',1)-.3,.3))},
};
const order=[['hook',0],['burn',Q.B],['what',Q.W],['exh',Q.E],['air',Q.A],['cyl',Q.C],['pat',Q.P],['peak',Q.K],['thin',Q.T],['boost',Q.O],['quote',Q.Q],['end',Q.N]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='quote')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
