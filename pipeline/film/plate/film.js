import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
import {W,H,X,cam,fonts,fr,img,look,proj,render,path3,txt,track,label,brand,source,vig,shade,chip,stamp,flash,bg,film,doc,nameplate,quote,makeCaps,caption,VY,VH} from './base.js';
import {buildTrack,buildIntake} from './plate3d.js';
const T=buildTrack(),I=buildIntake();
await fonts();
const TM=await(await fetch('timing.json')).json();
const L=TM.lines,q1=TM.quotes.q1[0][0],q2=TM.quotes.q2[0][0];
const w0=(s,n=0)=>TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9'-]/g,'')===s)[n][1];
const A={nel:await img('assets/still/nelson.jpg')};
const Q={B:L[1].t0-.08,C:L[2].t0-.1,Dd:L[3].t0+.35,E:L[4].t0-.1,F:q1-.06,G:L[5].t0-.1,Hh:L[6].t0-.1,I:q2-.06,J:L[7].t0-.1,K:L[8].t0-.1,M:L[9].t0-.1,N:L[10].t0-.1,END:TM.end};window.Q=Q;
const CAP=makeCaps([["This little plate",3,"little plate"],["slowed down NASCAR.",3,"NASCAR"],["In 1987,",3,"1987"],["cars at Talladega",3,"Talladega"],["topped 210 miles an hour.",7,"210"],
 ["Then Bobby Allison's car",4,"Bobby Allison's"],["cut a tire,",3,"cut a tire"],["spun,",1],["and flew into the fence.",5,"flew into the fence"],["NASCAR needed slower cars.",4,"slower"],["Its answer:",2],["this plate.",2,"this plate"],
 ["It sits under the carburetor,",5,"carburetor"],["so air must squeeze",4,"squeeze"],["through four small holes.",4,"four small holes"],["Less air,",2,"air"],["less fuel burned,",3,"fuel"],["less power.",2,"less power"],
 ["Without a plate,",3,"Without"],["about 850 hp.",4,"850 hp"],["And with less power,",4],["no one could pull away,",5,"pull away"],["so cars raced",3],["in giant packs.",3,"giant packs"],
 ["In 2019,",3,"2019"],["a tapered spacer",3,"tapered spacer"],["took over the job.",4],["All because one car",4],["flew into a fence.",4,"a fence"]],TM,Object.values(Q));
const clip=async(dir,l,n,speed=1,o=0)=>fr(dir,clamp(Math.floor(o+l*30*speed),0,n-1));
const A3='ORIGINAL 3D ANIMATION · SIMPLIFIED, NOT TO SCALE',R3='ORIGINAL 3D RECONSTRUCTION · SIMPLIFIED, NOT TO SCALE';
const NASA='REAL FOOTAGE · NASA CONNECT “TEAM EXTREME”, 2005 · NASA LANGLEY';
// HP gauge (2D)
function gauge(x,y,r,val,k,col='#ffc93c'){if(k<=0)return;X.save();X.globalAlpha=clamp(k*1.5);X.fillStyle='rgba(10,14,34,.86)';X.beginPath();X.arc(x,y,r+34,PI,0);X.lineTo(x+r+34,y+40);X.lineTo(x-r-34,y+40);X.closePath();X.fill();
 const a0=PI*1.0,a1=PI*2.0,ang=v=>lerp(a0,a1,clamp(v/900));X.lineWidth=16;X.strokeStyle='rgba(255,255,255,.18)';X.beginPath();X.arc(x,y,r,a0,a1);X.stroke();X.strokeStyle=col;X.beginPath();X.arc(x,y,r,a0,ang(val));X.stroke();
 for(let v=0;v<=900;v+=100){const a=ang(v);X.strokeStyle='#fff';X.lineWidth=v%300?2:4;X.beginPath();X.moveTo(x+Math.cos(a)*(r-26),y+Math.sin(a)*(r-26));X.lineTo(x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12));X.stroke()}
 const a=ang(val);X.strokeStyle='#ff5a4a';X.lineWidth=7;X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(a)*(r-30),y+Math.sin(a)*(r-30));X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(x,y,12,0,TAU);X.fill();
 txt(Math.round(val/10)*10+' HP',x,y+8-r*.32,64,col,'center',800);track('HORSEPOWER',x,y+34,24,'#cfd6e6','center',700,3);X.restore()}
function speedLines(k,seed=1){if(k<=0)return;X.save();X.globalAlpha=.22*k;X.strokeStyle='#fff';X.lineWidth=3;for(let i=0;i<14;i++){const y=420+((i*137+seed*53)%900),x=((i*331+performance.now?0:0)+seed*977)%1080;X.beginPath();X.moveTo(x,y);X.lineTo(x-220,y);X.stroke()}X.restore()}
// ---------- crash kinematics ----------
const v0=24,ZL=-1.6;
function crashState(t){const c=Q.C,tc=w0('cut')+.05,tsp=w0('spun'),tfl=w0('flew'),tfe=w0('flew')+.32;let x=-70,tt=c;const dt=.01;while(tt<t){const v=v0*(1-.72*ss(tc,tfe+.8,tt)-.28*ss(tfe,tfe+1.6,tt));x+=v*dt;tt+=dt}
 const yaw=ss(tc+.05,tsp+.45,t)*PI*.5+ss(tsp+.45,tfe+.1,t)*PI*.55;
 const air=ss(tsp+.25,tfl+.3,t)*(1-ss(tfe+.15,tfe+1.0,t));const y=2.1*air+.35*Math.max(0,Math.sin(clamp((t-tfe-1.0)/.5)*PI))*(t>tfe+1?1:0);
 const z=lerp(ZL,-5.35,ss(tsp,tfe,t))+.8*ss(tfe+.1,tfe+1.2,t);const roll=.42*ss(tsp+.2,tfe,t)*(1-ss(tfe+.2,tfe+1.1,t));const pitch=-.25*air;
 return{x,y,z,yaw,roll,pitch,tc,tsp,tfl,tfe}}
let XIMP=null;
function crashScene(t,hold=0){const s=crashState(t);if(XIMP===null)XIMP=crashState(s.tfe).x-1.2;const car=T.cars[1];T.cars.forEach(c=>c.visible=false);car.visible=true;car.position.set(s.x,s.y,s.z);car.rotation.set(s.roll,s.yaw,s.pitch,'YXZ');car.spin(s.x/.34);
 T.fence(XIMP,ss(s.tfe-.06,s.tfe+.4,t));
 // smoke from the cut tire, debris from the fence
 for(let i=0;i<60;i++){const u=t-s.tc-i*.018;if(u<0||u>2.2){T.smoke.put(i,0,-99,0,0);continue}const st=crashState(s.tc+i*.018);const sz=.4+u*1.2;T.smoke.put(i,st.x-1.6+Math.sin(i*1.7)*.3-u*1.5,.3+u*.9,st.z+.8+Math.cos(i*2.3)*.4,sz*(1-u/2.2))}T.smoke.done();
 for(let i=0;i<140;i++){const u=t-s.tfe;if(u<0||u>2.4){T.debris.put(i,0,-99,0,0);continue}const a=i*2.399,vx=Math.cos(a)*3+2,vy=2+((i*37)%10)*.55,vz=-Math.abs(Math.sin(a))*2.5;const y=2.0+vy*u-4.9*u*u;T.debris.put(i,XIMP+vx*u,Math.max(.05,y),-5.9+vz*u+(i%3)*.4,1)}T.debris.done();return s}
const S={
 async hook(t){film(await clip('charlotte',t,321),t,[1.0,1.06],2.5);source('REAL FOOTAGE · NASCAR CUP RACE, CHARLOTTE, 2024 · U.S. MARINE CORPS')},
 async speed(t){const l=t-Q.B,d=Q.C-Q.B,v=30;T.fence(0,0);T.hideFx();T.cars.forEach(c=>c.visible=false);
  for(let i=0;i<3;i++){const c=T.cars[[1,0,2][i]];c.visible=true;c.rotation.set(0,0,0);c.position.set(-80+v*l-i*5.7+4,0,ZL-(i%2)*.15);c.spin((v*l)/.34)}
  const cx=-80+v*.9*l;look([cx-3.2,1.0,4.6],[cx+3.5,.75,-1.2],34);render(T.sc);vig(.3);shade(1150,1920,.6);speedLines(1,Math.floor(l*30));
  chip('TALLADEGA · 1987',W/2,VY+40,'#ffffff',clamp((t-w0('nineteen')+.05)/.2),60);chip('BILL ELLIOTT POLE LAP: 212.809 MPH',W/2,VY+150,'#ffc93c',clamp((t-w0('topped')+.05)/.2),50);source(R3)},
 async crash(t){const s=crashScene(t);const cx=s.x;path3([[Q.C,[cx+7.5,2.4,8.8],[cx+.5,1.0,-2.5],34],[s.tfe,[cx+5.5,3.2,10.5],[cx-1.5,1.6,-4],34],[Q.Dd,[cx+4,3.6,11.5],[cx-2.5,1.4,-4.5],34]],t);
  render(T.sc);vig(.3);shade(1150,1920,.6);flash(t,s.tfe,.16,.6);
  chip('MAY 1987 · TALLADEGA',W/2,VY+40,'#ffffff',clamp((t-Q.C)/.2),56);
  label('TIRE CUT',[s.x-1.6,.4,s.z+.8],-120,-220,clamp((t-s.tc-.05)/.25)*(1-ss(s.tsp+.2,s.tsp+.4,t)),'#ff6a5a');
  label('CATCH FENCE',[XIMP+6,3.4,-6.5],60,-170,clamp((t-s.tfl+.1)/.25),'#9fd3ff');source(R3)},
 async after(t){const l=t-Q.Dd,d=Q.E-Q.Dd;const s=crashScene(Q.Dd+.0001+Math.min(l,.6));const s0=crashState(Q.Dd);const mx=s0.x-2.5;path3([[0,[mx+6.5,3.6,11.5],[mx,1.4,-4.5],34],[d,[mx+6,6.0,16],[mx-1,1.6,-5],34]],l);render(T.sc);vig(.3);shade(1150,1920,.6);
  stamp('NEARLY 100 FT OF FENCE',W/2,VY+150,92,'#ffc93c',clamp((l-.1)/.3));stamp('TORN DOWN',W/2,VY+250,92,'#ffc93c',clamp((l-.25)/.3));chip('ALLISON WAS NOT HURT',W/2,VY+340,'#ffffff',clamp((l-.7)/.25),46);source('3D RECONSTRUCTION · FACTS: NASCAR HALL OF FAME')},
 async plate(t){const l=t-Q.E;film(await clip('plate',l,226,1,26),l,[1.0,1.07],2.4);source(NASA);chip('RESTRICTOR PLATE',W/2,VY+VH+120,'#ffc93c',clamp((t-w0('this',1)+.05)/.2),60)},
 async nelson(t){const l=t-Q.F;film(A.nel,l,[1.0,1.05],2);nameplate('MIKE NELSON','TEAM ENGINEER FOR RYAN NEWMAN',clamp(l/.2));quote([['“An engine is an air pump.”',.05,VY+VH+262,'#ffc93c']],l);source('REAL INTERVIEW · NASA CONNECT “TEAM EXTREME”, 2005 · NASA LANGLEY')},
 async cut1(t){const l=t-Q.G,d=Q.Hh-Q.G;I.plate.visible=true;I.spacer.visible=false;I.carb.position.y=0;I.plate.position.x=lerp(3.4,0,eout(clamp(l/.7)));const pk=ss(.3,.9,l);I.flow(t,pk);
  path3([[0,[5.6,5.4,9.6],[0,.25,0],30],[d,[4.4,3.6,8.6],[0,.2,0],30]],l);render(I.sc);vig(.3);shade(1150,1920,.55);
  label('CARBURETOR: MIXES AIR + FUEL',I.P(-.9,1.6,-.6),60,-230,clamp((t-w0('carburetor')+.05)/.25),'#ffc93c');
  label('RESTRICTOR PLATE',I.P(-1.15,.5,.6),-30,250,clamp((t-w0('squeeze')+.05)/.25),'#ffffff');label('4 SMALL HOLES',I.P(.5,.5,.5),170,230,clamp((t-w0('four')+.05)/.25),'#9fe3ff');source(A3)},
 async cut2(t){const l=t-Q.Hh,d=Q.I-Q.Hh;I.plate.visible=true;I.plate.position.x=0;I.spacer.visible=false;I.carb.position.y=0;I.flow(t,1);
  path3([[0,[4.4,3.6,8.6],[0,.2,0],30],[d,[4.6,2.4,8.0],[0,-.2,0],30]],l);render(I.sc);vig(.3);shade(1150,1920,.55);
  chip('LESS AIR',205,VY+60,'#9fe3ff',clamp((t-w0('less',0)+.05)/.2),48);chip('LESS FUEL',W/2,VY+60,'#ffc93c',clamp((t-w0('fuel')+.05)/.2),48);chip('LESS POWER',870,VY+60,'#ff6a5a',clamp((t-w0('less',2)+.05)/.2),48);
  const pw=w0('power',0);gauge(W/2,1170,150,lerp(850,450,ss(pw-.3,pw+.5,t)),clamp((t-w0('less',2)+.1)/.25));source(A3)},
 async q2(t){const l=t-Q.I;film(await clip('q2plate',l,126,1,9),l,[1.0,1.04],3.5);nameplate('MIKE NELSON','TEAM ENGINEER FOR RYAN NEWMAN',clamp(l/.2));
  quote([['“These restricted plate engines make',.05,VY+VH+262],['an average of 450 horsepower.”',1.25,VY+VH+346,'#ffc93c']],l);source('REAL INTERVIEW · NASA CONNECT “TEAM EXTREME”, 2005 · NASA LANGLEY')},
 async open(t){const l=t-Q.J,d=Q.K-Q.J;I.plate.visible=true;I.spacer.visible=false;I.carb.position.y=0;const out=ss(.05,.8,l);I.plate.position.x=-3.6*out;I.flow(t,1-out);
  path3([[0,[4.8,3.8,8.8],[0,.2,0],30],[d,[5.2,3.0,8.4],[0,0,0],30]],l);render(I.sc);vig(.3);shade(1150,1920,.55);
  chip('NO PLATE: FULL AIRFLOW',W/2,VY+60,'#9fe3ff',clamp((l-.4)/.2),54);gauge(W/2,1170,150,lerp(450,850,ss(.4,1.6,l)),1);source(A3+' · HP FIGURES: NASA CONNECT, 2005')},
 async pack(t){const l=t-Q.K;film(await clip('daytona',l,109,.72,12),l,[1.0,1.08],4.3);source('REAL FOOTAGE · DAYTONA 500, 2023 · U.S. AIR FORCE');chip('SUPERSPEEDWAY PACK',W/2,VY+VH-60,'#ffc93c',clamp((t-w0('giant')+.05)/.2),52)},
 async spacer(t){const l=t-Q.M,d=Q.N-Q.M,tp=w0('tapered');const k=ss(tp-.25,tp+.45,t);I.plate.visible=k<.5;I.plate.position.x=0;I.spacer.visible=k>.02;I.spacer.position.y=.34;I.spacer.scale.set(1,Math.max(.05,k),1);I.carb.position.y=.35*k;I.flow(t,1);
  path3([[0,[4.6,3.4,8.2],[0,.4,0],30],[d,[3.6,2.6,6.8],[0,.6,0],30]],l);render(I.sc);vig(.3);shade(1150,1920,.55);
  chip('2019',W/2,VY+60,'#ffffff',clamp((t-w0('twenty')+.05)/.2),66);label('TAPERED SPACER',I.P(1.15,.7,.6),-40,260,clamp((t-tp-.3)/.25),'#ffc93c');label('CONE-SHAPED HOLES',I.P(-.5,.68,-.5),-120,-360,clamp((t-tp-.6)/.25),'#9fe3ff');source(A3)},
 async end(t){const l=t-Q.N;film(await clip('charlotte',l,321,1,110),l,[1.0,1.08],Q.END-Q.N);source('REAL FOOTAGE · NASCAR CUP RACE, CHARLOTTE, 2024 · U.S. MARINE CORPS');chip('CATCH FENCE',W/2,VY+VH-60,'#9fd3ff',clamp((l-.5)/.2),48)},
};
const order=[['hook',0],['speed',Q.B],['crash',Q.C],['after',Q.Dd],['plate',Q.E],['nelson',Q.F],['cut1',Q.G],['cut2',Q.Hh],['q2',Q.I],['open',Q.J],['pack',Q.K],['spacer',Q.M],['end',Q.N]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 brand();if(n!=='nelson'&&n!=='q2')caption(CAP,t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
const cv=document.getElementById('c');window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
