import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {raceScene,scaleScene} from './weight3d.js';
const RS=raceScene(),SS=scaleScene();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const Q={H2:2.9,R:L[1].t0-.1,E:L[3].t0-.1,P:L[4].t0-.1,Q:q1-.04,S:L[5].t0-.1,ROLL:L[7].t0-.1,ST:L[8].t0-.1,U:L[9].t0-.1,B:L[10].t0-.1,C:L[11].t0-.1,F:L[12].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["In 2024,",3,"2024"],["a NASCAR driver",3],["was knocked out",3,"knocked out"],["of the playoffs,",3],["because his car",3],["was too light.",3,"too light"],
 ["Why would light",3],["be a problem?",3],["Because weight",2,"weight"],["is speed.",2,"speed"],
 ["Put the same engine",4,"same engine"],["in a lighter car,",4,"lighter car"],["and it speeds up faster.",5,"faster"],
 ["Racers call that",3],["power to weight.",3,"power to weight"],
 ["So NASCAR",2],["sets a minimum.",3,"minimum"],["A Cup car must weigh",5],["about 3,400 pounds,",4,"3,400 pounds"],["without the driver.",3],
 ["After the race,",3],["it rolls onto scales.",4,"scales"],
 ["At the Charlotte Roval",4,"Charlotte Roval"],["in October 2024,",4],["Alex Bowman",2,"Alex Bowman"],["finished 18th.",2,"18th"],
 ["But his car came in",5],["lighter than",2,"lighter"],["the rules allow.",3],
 ["He was disqualified,",3,"disqualified"],["and Joey Logano",3,"Joey Logano"],["took his playoff spot.",4],
 ["A month later,",3],["Logano won",2],["the championship.",2,"championship"],
 ["All because",2],["one car",2],["was too light.",3,"too light"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE';
const kin=(t,a,d=.25)=>clamp((t-a)/d);
const CO=()=>window.CO;const P3=(keys,l)=>{if(CO()){look(...CO());return}path3(keys,l)};
// 2D digital readout panel
function readout(x,y,val,k,red=false,sz=54,lbl=''){if(k<=0)return;X.save();X.globalAlpha=clamp(k);font2(sz);const s=val;const w=Math.max(X.measureText(s).width+44,sz*2.4);X.fillStyle='rgba(8,12,28,.88)';X.beginPath();X.roundRect(x-w/2,y-sz*1.02,w,sz*1.3,10);X.fill();X.strokeStyle=red?'#ff4a3a':'#ffc93c';X.lineWidth=3;X.stroke();
 txt(s,x,y,sz,red?'#ff6a5a':'#ffe28a','center',800,'BC',.2);if(lbl)txt(lbl,x,y-sz*1.15,sz*.5,'#e9edf7','center',700,'BC',.6);X.restore()}
const font2=s=>X.font=`800 ${s}px BC`;
const fmt=n=>Math.round(n).toLocaleString('en-US');
const CORN=[885,885,815,815];
function scaleHud(t,tot,k,red,labels=true){SS.pads.forEach((p,i)=>{const[x,y]=proj(p.position.x,.02,p.position.z);})}
function bigTotal(val,k,red,sub){if(k<=0)return;X.save();X.globalAlpha=clamp(k);X.fillStyle='rgba(8,12,28,.9)';X.beginPath();X.roundRect(170,VY-10,740,200,18);X.fill();X.strokeStyle=red?'#ff4a3a':'#ffc93c';X.lineWidth=5;X.stroke();
 track(sub,W/2,VY+42,34,'#e9edf7','center',700,3);txt(val,W/2,VY+160,118,red?'#ff6a5a':'#ffe28a','center',800,'BC',.2);X.restore()}
const S={
 async hook(t){if(t<Q.H2){film(await clip('hook',t,103),t,[1.0,1.06],3.3);source('REAL FOOTAGE · DAYTONA 500, 2023 · DVIDS')}
  else{const l=t-Q.H2;film(await clip('oval1',l,70),l,[1.0,1.05],2.2);source('REAL FOOTAGE · CHARLOTTE MOTOR SPEEDWAY, 2023 · DVIDS')}
  chip('REAL NASCAR CUP CARS',W/2,VY+VH-60,'#ffffff',kin(t,.25)*(1-ss(2.5,2.8,t)),44);
  stamp('TOO LIGHT',W/2,VY+VH-70,104,'#ff6a5a',kin(t,w0('light')-.05,.3))},
 async race(t){const l=t-Q.R;const run=t-(w0('speeds')-.45);const o=RS.set(t,{run,glow:ss(w0('engine')-.3,w0('engine'),t)*(1-ss(Q.P-.2,Q.P+.2,t)),shake:1});
  const xa=o.xA,xb=o.xB,mid=(xa+xb)/2;
  if(CO())look(...CO());else if(t<Q.E)path3([[0,[11.8,5.6,-4.9],[-1.3,.4,.2],34],[Q.E-Q.R,[11,5.2,-4.5],[-1.3,.4,.2],34]],l);
  else{const m=Math.max(mid,0);look([m-7.5,12,-.45],[m+1.2,0,-.45],38)}
  render(RS.sc);vig(.3);shade(1000,1920,.88);
  if(t<Q.E){label('SAME CAR',[.2,1.3,1.3],-40,-230,kin(l,.2)*(1-ss(w0('weight')-.3,w0('weight')-.1,t)),'#ffffff');
   label('+ EXTRA WEIGHT',[-1.8,1.9,-2.2],60,-250,kin(t,w0('light',1)-.1),'#ff8a7a');
   chip('MORE WEIGHT = LESS SPEED',W/2,VY+10,'#ffc93c',kin(t,w0('weight')-.1),46)}
  else if(t<Q.P){const gk=kin(t,w0('engine')-.2)*(1-ss(w0('speeds')-.4,w0('speeds')-.2,t));label('SAME ENGINE',[1.62+xa,1.2,1.3],70,-230,gk,'#ffc93c');label('SAME ENGINE',[1.62+xb,1.2,-2.2],-70,-300,gk,'#ffc93c');
   label('LIGHTER CAR',[-1.5+xa,1.3,1.3],90,120,kin(t,w0('lighter')-.1)*(1-ss(w0('speeds')-.4,w0('speeds')-.2,t)),'#9fe3ff');
   chip('LIGHTER CAR PULLS AHEAD',W/2,VY+10,'#9fe3ff',kin(t,w0('faster')-.15),46)}
  else{label('LIGHT',[.2+xa,1.35,1.3],-60,-120,kin(l,Q.P-Q.R+.1),'#9fe3ff');label('HEAVY',[-1.6+xb,2.0,-2.2],60,-120,kin(l,Q.P-Q.R+.2),'#ff8a7a');
   stamp('POWER ÷ WEIGHT',W/2,VY+70,100,'#ffc93c',kin(t,w0('power')-.05,.3))}
  source(A3)},
 async q(t){const src=191.28+(t-Q.Q-.04);let im;if(src<193.95)im=await fr('garage',clamp(Math.floor((src-191.2)*30),0,83));else im=await fr('miller',clamp(Math.floor((src-193.95)*30),0,104));
  film(im,0,[1,1],1);source('REAL FOOTAGE · NASA CONNECT "TESS - NASCAR" (2005) · NASA');X.fillStyle='rgba(8,10,24,.82)';X.fillRect(0,VY+VH-40,W,430);
  nameplate('DON MILLER','PRESIDENT, PENSKE RACING SOUTH · NASA (2005)',kin(t,Q.Q,.2));
  const l=t-Q.Q;if(l<2.8)quote([['“You want lots of power',.0,VY+VH+262],['and minimal weight.',1.5,VY+VH+346,'#ffc93c']],l);
  else quote([['So the first place to start, Ryan,',2.8,VY+VH+262],['is by cleaning out your trunk.”',4.85,VY+VH+346,'#ffc93c']],l)},
 async scale(t){let x=0,red=false,tot=3400,k=1;
  if(t<Q.ROLL){const l=t-Q.S;SS.set(t,{x:0,pulse:1});P3([[0,[7.4,4.8,8.6],[0,.4,0],30],[Q.ROLL-Q.S,[6,3.8,7.4],[.2,.4,0],30]],l);}
  else{const l=t-Q.ROLL;x=lerp(-7,0,eout(clamp(l/1.9)));SS.set(t,{x,pulse:1});P3([[0,[6,2.6,6.6],[-1.2,.3,0],30],[1.6,[2.9,.8,3.4],[1.5,.05,.7],30],[Q.ST-Q.ROLL,[2.5,.9,3.0],[1.55,.05,.8],30]],l);tot=3400*clamp((x+7)/7)**3}
  render(SS.sc);vig(.3);shade(1000,1920,.88);
  if(t<Q.ROLL){chip('NASCAR MINIMUM WEIGHT',W/2,VY+VH-120,'#ffffff',kin(t,w0('minimum')-.2)*(1-ss(L[6].t0-.2,L[6].t0,t)),46);
   bigTotal('≈ 3,400 LB',kin(t,w0('thirty-four')-.15),false,'CUP CAR · WITHOUT DRIVER');;source(A3)}
  else{label('SCALE UNDER EACH TIRE',[1.9,.16,.83],-40,-420,kin(t,w0('scales')-.1),'#ffc93c');label('LOAD CELL',[1.55,.08,.83],60,300,kin(t,w0('scales')+.3),'#9fe3ff');
   readout(W/2,VY+120,fmt(tot)+' LB',kin(t,Q.ROLL+.3),false,72,'TOTAL');source(A3)}},
 async story(t){const l=t-Q.ST;film(await clip('story',l,150),l,[1.0,1.05],5);source('REAL FOOTAGE · CHARLOTTE MOTOR SPEEDWAY (OVAL), 2023 · DVIDS');
  chip('CHARLOTTE ROVAL · OCT. 13, 2024',W/2,VY+VH-60,'#ffffff',kin(l,.2)*(1-ss(w0('eighteenth')-.35,w0('eighteenth')-.15,t)),44);
  stamp('FINISHED 18TH',W/2,VY+VH-70,100,'#ffc93c',kin(t,w0('eighteenth')-.05,.3))},
 async under(t){const l=t-Q.U;SS.set(t,{x:0,red:t>w0('lighter',1)-.1,pulse:1});P3([[0,[6.4,4.2,7.8],[.2,.4,0],30],[Q.B-Q.U,[5.4,3.5,6.9],[.2,.4,0],30]],l);render(SS.sc);vig(.3);shade(1000,1920,.88);
  const r=t>w0('lighter',1)-.1;bigTotal(r?'BELOW MINIMUM':'WEIGHING...',kin(l,.1),r,'POST-RACE INSPECTION · 2024');
  chip('TOO LIGHT, EVEN WITH THE SMALL ALLOWANCE',W/2,VY+VH-60,'#ff8a7a',kin(t,w0('allow')-.2),38);source(A3)},
 async board(t){const l=t-Q.B;bg();
  X.save();X.fillStyle='rgba(255,255,255,.05)';X.fillRect(60,VY,W-120,VH);X.restore();
  track('2024 NASCAR CUP PLAYOFFS',W/2,VY+80,44,'#ffc93c','center',800,4);track('ROUND OF 8 · LAST SPOT',W/2,VY+140,36,'#e9edf7','center',700,3);
  const y1=VY+330,y2=VY+560;const dq=kin(t,w0('disqualified')-.1,.2),inn=kin(t,w0('joey')-.1,.35);
  X.save();X.globalAlpha=1-.55*dq;X.fillStyle='rgba(12,17,40,.9)';X.beginPath();X.roundRect(120,y1-95,840,140,14);X.fill();X.fillStyle='#8a99c0';X.fillRect(120,y1-95,12,140);txt('#48  ALEX BOWMAN',W/2,y1,84,'#ffffff','center',800);X.restore();
  if(dq>0){X.save();X.strokeStyle='#ff4a3a';X.lineWidth=12;X.beginPath();X.moveTo(150,y1-25);X.lineTo(150+680*dq,y1-25);X.stroke();X.restore();stamp('DISQUALIFIED',W/2,y1+120,86,'#ff6a5a',dq)}
  if(inn>0){X.save();X.globalAlpha=inn;const dy=(1-eout(inn))*60;X.fillStyle='rgba(12,17,40,.92)';X.beginPath();X.roundRect(120,y2-95+dy,840,140,14);X.fill();X.fillStyle='#ffc93c';X.fillRect(120,y2-95+dy,12,140);txt('#22  JOEY LOGANO',W/2,y2+dy,84,'#ffc93c','center',800);X.restore();stamp('IN',W/2+380,y2-10,80,'#7dff9a',kin(t,w0('spot')-.1,.3))}
  source('SOURCE: NASCAR.COM, OCT. 13, 2024')},
 async champ(t){const l=t-Q.C;film(await clip('champ',l,103),l,[1.0,1.05],3.3);source('REAL FOOTAGE · CHARLOTTE MOTOR SPEEDWAY, 2023 · DVIDS');
  chip('NOV. 10, 2024 · PHOENIX',W/2,VY+VH-60,'#ffffff',kin(l,.15)*(1-ss(w0('championship')-.3,w0('championship')-.1,t)),46);
  stamp('LOGANO: CHAMPION',W/2,VY+VH-70,96,'#ffc93c',kin(t,w0('championship')-.05,.3))},
 async fin(t){const l=t-Q.F;SS.set(t,{x:0,red:true,pulse:1});P3([[0,[3.6,1.6,4.6],[.6,.3,0],30],[Q.END-Q.F,[8,5.6,10.5],[0,.4,0],30]],l);render(SS.sc);vig(.3);shade(1000,1920,.88);
  bigTotal('TOO LIGHT',kin(t,w0('light',2)-.15),true,'ONE CAR · ONE SCALE');source(A3)},
};
const order=[['hook',0],['race',Q.R],['q',Q.Q],['scale',Q.S],['story',Q.ST],['under',Q.U],['board',Q.B],['champ',Q.C],['fin',Q.F]];
window.draw=async t=>{if(window.SCN){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[window.SCN](t);return}let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='q')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
