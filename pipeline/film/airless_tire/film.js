import {THREE,PI,TAU,D,clamp,lerp,ss,eout,back,rng,mat,mesh,M,backdrop,lights} from './kit.js';
import {buildTire,buildAtoms,buildStretch,ROCKS} from './tire.js';
const W=1080,H=1920,cv=document.getElementById('c'),X=cv.getContext('2d');
const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H,false);gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;
const cam=new THREE.PerspectiveCamera(30,W/H,.1,100);
function studio(){const s=new THREE.Scene();const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#c9d2e6');g.addColorStop(.42,'#9aa5c0');g.addColorStop(.55,'#5d6683');g.addColorStop(1,'#23283a');x.fillStyle=g;x.fillRect(0,0,8,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));const box=(w,h,p,i,col=0xffffff)=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(i),side:2});const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(...p);o.lookAt(0,0,0);s.add(o)};
 box(12,8,[0,13,4],5);box(3,14,[-13,3,5],5,0xe8f0ff);box(3,14,[13,4,6],5,0xfff1dd);box(7,3,[4,7,14],3.2);box(5,9,[-6,1,15],.9);box(10,2,[0,-3,15],.35);box(14,3,[0,6,-14],3);return s}
const env=new THREE.PMREMGenerator(gl).fromScene(studio(),.02).texture;

const T=buildTire(),AT=buildAtoms(),ST=buildStretch();for(const s of[T.sc,AT.sc,ST.sc]){s.environment=env;s.environmentIntensity=.8}T.sc.environmentIntensity=.7;
await Promise.all([600,700,800].map(w=>document.fonts.load(`${w} 40px BC`)).concat([document.fonts.load('800 40px BCI')]));
const TM=await(await fetch('timing.json')).json();
const img=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('img '+s));i.src=s});
const A={inv:await img('assets/inventor.jpg'),lrv:await img('assets/lrv.jpg')};
const cache=new Map();async function fr(dir,i){const k=`${dir}/${String(i).padStart(4,'0')}`;if(!cache.has(k)){cache.set(k,await img(`assets/${k}.jpg`));if(cache.size>12)cache.delete(cache.keys().next().value)}return cache.get(k)}
const w0=(txt,n=0)=>{const f=TM.words.filter(w=>w[0].toLowerCase().replace(/[^a-z0-9']/g,'')===txt);return f[n][1]};
const L=TM.lines,q1=TM.quotes.q1,q2=TM.quotes.q2;
const Q={B:L[1].t0-.05,C:q1[0][0]-.04,D:q1[1][0]-.04,E:L[2].t0-.1,F:w0('woven')-.06,G:L[3].t0-.1,H:L[5].t0-.12,I:w0('who')-.08,J:L[6].t0-.14,K:L[8].t0-.14,L:q2[0][0]-.05,M:L[9].t0-.12,N:L[10].t0-.1,O:L[11].t0-.12,END:TM.end};window.Q=Q;
const look=(p,t,fov=30)=>{cam.fov=2*Math.atan(Math.tan(fov*.82*D/2)/(W/H))/D;cam.position.set(...p);cam.lookAt(...t);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const proj=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
const render=s=>{gl.render(s,cam);X.drawImage(gl.domElement,0,0)};
const path3=(keys,t)=>{ // keys: [t,[pos],[target],fov]
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],f=ss(a[0],b[0],t);const m=(p,q)=>p.map((v,k)=>lerp(v,q[k],f));look(m(a[1],b[1]),m(a[2],b[2]),lerp(a[3]??30,b[3]??30,f))};
// ------------------------------------------------ 2D helpers
const font=(s,w=800,f='BC')=>X.font=`${w} ${s}px ${f}`;
function txt(s,x,y,size,col='#fff',al='center',w=800,f='BC',sh=.55){font(size,w,f);X.textAlign=al;X.textBaseline='alphabetic';X.save();X.shadowColor=`rgba(5,8,20,${sh})`;X.shadowBlur=size*.22;X.shadowOffsetY=size*.04;X.fillStyle=col;X.fillText(s,x,y);X.shadowBlur=size*.08;X.fillText(s,x,y);X.restore()}
function track(s,x,y,size,col,al='left',w=700,ls=3){X.letterSpacing=ls+'px';txt(s,x,y,size,col,al,w,'BC',.4);X.letterSpacing='0px'}
function label(s,p3,dx,dy,k,col='#fff'){if(k<=0)return;const[x,y]=proj(...p3),a=eout(k);let ex=x+dx*a,ey=y+dy*a;X.save();X.globalAlpha=clamp(k*2);X.strokeStyle=col;X.lineWidth=4;X.beginPath();X.moveTo(x,y);X.lineTo(ex,ey);X.stroke();X.fillStyle=col;X.beginPath();X.arc(x,y,9,0,TAU);X.fill();const al=dx<-30?'right':dx>30?'left':'center';X.letterSpacing='2px';font(46,700);{const tw=X.measureText(s).width;if(al==='left')ex=Math.min(ex,1030-tw);if(al==='right')ex=Math.max(ex,50+tw)}txt(s,ex+(al==='left'?12:al==='right'?-12:0),ey+(al==='center'?(dy<0?-14:46):15),46,col,al,700);X.letterSpacing='0px';X.restore()}
function brand(a=1){X.save();X.globalAlpha=a;const y=176;[['#e02b2b',0],['#fff',9],['#2f5bff',18]].forEach(([c,o])=>{X.fillStyle=c;X.fillRect(56,y-26+o,46,5)});track('MOTORS AND MORE',116,y,32,'#fff','left',700,3);X.restore()}
function source(s,a=1){X.save();X.globalAlpha=a*.92;track(s,56,222,25,'#e9edf7','left',600,1.2);X.restore()}
function cover(im,cx,cy,z){ // cover-fit with centre (0-1) and zoom
 const s=Math.max(W/im.width,H/im.height)*z,w=W/s,h=H/s;let x=clamp(cx*im.width-w/2,0,im.width-w),y=clamp(cy*im.height-h/2,0,im.height-h);X.drawImage(im,x,y,w,h,0,0,W,H)}
function vig(a=.35){const g=X.createRadialGradient(W/2,H*.45,H*.32,W/2,H*.5,H*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(4,6,16,${a})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
function shade(y0,y1,a){const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(6,8,20,0)');g.addColorStop(1,`rgba(6,8,20,${a})`);X.fillStyle=g;X.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0));}

const CAP=[["This tire can never","never"],["go flat.","flat"],["There's no air in it!","no air"],["So NASA and Goodyear"],["built a tire from"],["hundreds of springs,","springs"],["woven into a mesh.","woven"],["The first ones were steel.","steel"],["And steel that bends"],["too far,"],["stays bent.","stays bent"],["The fix came from"],["a chance run-in","chance run-in"],["with a coworker,"],["who was working on metal"],["that remembers its shape.","remembers"],["Bend it,","Bend"],["and its atoms slide","atoms"],["into a new pattern.","new pattern"],["Let go,"],["and they snap right back.","snap right back"],["It can stretch"],["about twenty times farther","twenty times"],["than spring steel,"],["and still recover.","recover"],["And the first car"],["anyone drove on the Moon?","Moon"],["Woven metal tires too,","Woven metal"],["back in 1971.","1971"],["No air.","air"],["No flats.","flats"],["No spare.","spare"]];
{let i=0;for(const c of CAP){const n=c[0].split(' ').length;c.t0=TM.words[i][1];c.t1=TM.words[i+n-1][2];const a=c[0].replace(/[^A-Za-z0-9]/g,''),b=TM.words.slice(i,i+n).map(w=>w[0]).join('').replace(/[^A-Za-z0-9]/g,'');if(a!==b)console.error('CAPTION MISMATCH',c[0],b);i+=n}if(i!==TM.words.length)console.error('caption words',i,TM.words.length);CAP.forEach((c,k)=>{const nx=CAP[k+1];if(k===0)c.t0=-.1;c.end=nx&&nx.t0-c.t1<.55?nx.t0:c.t1+.18;for(const q of Object.values(Q))if(c.t1<=q+.08&&c.end-.04>q)c.end=q+.04})}
function caption(t,y=1376){const c=CAP.find(c=>t>=c.t0-.04&&t<c.end-.04);if(!c)return;const k=clamp((t-c.t0+.04)/.09),s=c[0],hi=c[1];let size=104;font(size);let w=X.measureText(s).width;if(w>900){size*=900/w;font(size);w=900}
 X.save();X.globalAlpha=k;const yy=y+(1-eout(k))*14;const parts=hi?(()=>{const i=s.indexOf(hi);return[[s.slice(0,i),'#fff'],[hi,'#ffc93c'],[s.slice(i+hi.length),'#fff']]})():[[s,'#fff']];let x=W/2-w/2;for(const[p,cl]of parts){if(!p)continue;txt(p,x,yy,size,cl,'left',800,'BC',.8);font(size);x+=X.measureText(p).width}X.restore()}
const flash=(t,t0,d=.12,a=.5)=>{const k=1-(t-t0)/d;if(t>=t0&&k>0){X.fillStyle=`rgba(255,255,255,${a*k})`;X.fillRect(0,0,W,H)}};

const full=async(dir,i,n,cx,z)=>{const im=await fr(dir,clamp(Math.round(i),0,n-1));cover(im,cx,.5,z)};
function panel(im,l,name,title,lines,src,first=true){X.fillStyle='#141c3a';X.fillRect(0,0,W,H);const vy=250,vh=890,z=lerp(1,1.04,clamp(l/5));X.save();X.beginPath();X.rect(0,vy,W,vh);X.clip();X.translate(W/2,vy+vh/2);X.scale(z,z);X.drawImage(im,-W/2,-vh/2,W,vh);X.restore();
 [['#e02b2b',0],['#ffffff',12],['#2f5bff',24]].forEach(([c,o],i)=>{X.fillStyle=c;X.fillRect(0,vy+vh+o,first?lerp(0,W,eout(clamp((l-.05*i)/.4))):W,8)});const k=first?clamp((l-.1)/.2):1;X.save();X.globalAlpha=k;track(name,56,1246,70,'#fff','left',800,1);track(title,58,1296,38,'#ffc93c','left',700,2);X.restore();
 lines.forEach(([s,a,y,c],i)=>{const kk=clamp((l-a)/.14);if(kk>0){X.save();X.globalAlpha=kk;let sz=82;font(sz);const mw=X.measureText(s).width;if(mw>968)sz*=968/mw;txt(s,56,y+(1-eout(kk))*16,sz,c||'#fff','left',800);X.restore()}});source(src)}
// crumpled wire that turns back into a spring
const WS=new THREE.Scene();WS.background=backdrop('#4c5a80','#39446a','#1c2440');lights(WS,0xfff3e2,0x86a8ff,2.8,4);WS.environment=env;WS.environmentIntensity=.8;const wm=mesh(new THREE.BufferGeometry(),mat({color:0xd9a23a,metalness:.85,roughness:.26}),null,WS);
const wfl=mesh(new THREE.PlaneGeometry(40,40),mat({color:0x2a3354,roughness:.5,metalness:.1}),[0,-1.75,0],WS,[-PI/2,0,0]);wfl.castShadow=false;
const crum=(()=>{const R=rng(31),c=[];for(let i=0;i<15;i++)c.push(new THREE.Vector3(lerp(-1.25,1.25,i/14)+(R()-.5)*1.3,(R()-.5)*1.9,(R()-.5)*1.6));return new THREE.CatmullRomCurve3(c)})();
function wire(k,t){const p=[];for(let i=0;i<=360;i++){const f=i/360,a=f*9*TAU,h=new THREE.Vector3(lerp(-1.75,1.75,f),Math.cos(a)*.78,Math.sin(a)*.78),c=crum.getPoint(f);p.push(c.lerp(h,k))}wm.geometry.dispose();wm.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),560,.075,10);wm.rotation.y=.35+t*.25}
const vis=(n)=>{T.steel.g.visible=n==='steel';T.gold.g.visible=n==='gold'};
const V=3.4;
const S={
 async rocks(t){await full('rocks',t*30,60,lerp(.52,.5,t/Q.B),lerp(1.0,1.07,t/Q.B));shade(1150,1920,.55);shade(420,0,.55);source('REAL FOOTAGE · NASA GLENN RESEARCH CENTER')},
 async fist(t){const l=t-Q.B,d=Q.C-Q.B;await full('fist',l*30,45,lerp(.56,.52,l/d),lerp(1.0,1.06,l/d));shade(1150,1920,.55);shade(420,0,.55);source('REAL FOOTAGE · NASA GLENN RESEARCH CENTER')},
 async heather(t){const l=t-Q.C;panel(await fr('heather',clamp(Math.round(l*30),0,95)),l,'DR. HEATHER ORAVEC','NASA TIRE ENGINEER',[['“The tires on your car go flat,',.05,1384],['you’re not getting very far.',1.70,1468]],'REAL INTERVIEW · NASA, 2023')},
 async apollo(t){const l=t-Q.D;panel(await fr('apollo',clamp(Math.round(l*30),0,160)),l,'DR. HEATHER ORAVEC','NASA TIRE ENGINEER',[['So if we send a rover up to the Moon',.1,1384],['and our tires fail, there’s nobody',2.0,1468],['up there that can fix it.”',3.95,1552,'#ff9a3c']],'REAL APOLLO FILM · MOON BUGGY, EARLY 1970s · NASA',false)},
 async build(t){const l=t-Q.E,d=Q.F-Q.E,off=ss(.55,1.35,l);vis('gold');T.gold.g.visible=false;T.steel.g.visible=true;T.rub.visible=off<.99;const s=0;T.steel.set(s,l*.5,T.h(s)+.0,clamp((l-1.0)/1.7));T.land.position.z=0;T.rub.position.set(off*off*7,T.h(s)+Math.sin(off*PI)*.5,0);T.rub.rotation.x=l*.5;
  path3([[0,[5.2,3.0,8.6],[0,2.0,0],31],[d,[6.6,2.9,6.6],[0,2.0,0],30]],l);render(T.sc);vig(.3);shade(1080,1920,.6);label('RUBBER + AIR: GONE',[.8,3.3,.9],-60,-330,clamp((l-.5)/.25)*(1-ss(1.5,1.7,l)));label('METAL SPRINGS',[.3,3.95,.2],120,-150,clamp((l-(w0('hundreds')-Q.E))/.3))},
 async macro(t){const l=t-Q.F,d=Q.G-Q.F;await full('macro',7+l*30,51,lerp(.45,.5,l/d),lerp(1.05,1.12,l/d));shade(1150,1920,.55);shade(420,0,.55);source('REAL FOOTAGE · NASA GLENN RESEARCH CENTER')},
 async dent(t){const l=t-Q.G,d=Q.H-Q.G;vis('steel');T.rub.visible=false;const hit=w0('far')-Q.G+.05,s0=ROCKS[3][1]-hit*V;let s=s0+l*V;s=Math.min(s,s0+hit*V+Math.min(1,Math.max(0,(l-hit)/1.05)*1.25-.25*Math.pow(clamp((l-hit)/1.05),5))*3.5);T.roll(T.steel,s);const U=T.steel.U;U.uDent.value.set(PI-(ROCKS[3][1])/R0c,.80*ss(hit-.12,hit+.06,l),.33);const sh=Math.exp(-Math.abs(l-hit)*9)*.04;
  path3([[0,[10.6,3.0,7.0],[0,1.35,0],31],[hit,[10.8,2.4,4.4],[0,1.3,0],31],[d,[11.6,3.0,-2.6],[0,1.3,-.2],31]],l);cam.position.y+=Math.sin(l*80)*sh;cam.updateMatrixWorld();render(T.sc);vig(.3);shade(1080,1920,.6);
  const rot=s/R0c,a=PI-ROCKS[3][1]/R0c+rot;label('STEEL SPRINGS',[.4,3.8,.2],120,-190,clamp((l-.3)/.3)*(1-ss(hit-.5,hit-.3,l)));label('STAYS BENT',[.6,T.h(s)+Math.cos(a)*1.5,Math.sin(a)*1.5],-40,-600,clamp((l-hit-.62)/.2),'#ff6a5a')},
 async inventor(t){const l=t-Q.H,d=Q.I-Q.H;cover(A.inv,lerp(.36,.31,l/d),lerp(.5,.56,l/d),lerp(1.0,1.22,l/d));vig(.3);shade(1050,1920,.8);shade(420,0,.65);source('A CO-INVENTOR WITH THE FIRST PROTOTYPE · NASA, 2020')},
 async wire(t){const l=t-Q.I,r=w0('remembers')-Q.I,k=l<r?0:1-Math.exp(-(l-r)*7)*Math.cos((l-r)*15);wire(k,l);path3([[0,[0,1.5,9.4],[0,.35,0],30],[Q.J-Q.I,[0,1.1,8.4],[0,.35,0],30]],l);render(WS);vig(.3);shade(1080,1920,.6);label('NICKEL + TITANIUM',[0,.8,0],0,-430,clamp((l-(w0('metal')-Q.I))/.3),'#ffd45e')},
 async atoms(t){const l=t-Q.J,b=w0('bend')-Q.J,g=w0('snap')-Q.J,h=w0('go')-Q.J;let k=l<g?ss(b+.05,w0('pattern')-Q.J+.1,l):Math.exp(-(l-g)*6.5)*Math.cos((l-g)*17);AT.set(k,l);path3([[0,[1.2,.3,13.6],[0,-.15,0],31],[Q.K-Q.J,[.5,.0,12.8],[0,-.15,0],31]],l);render(AT.sc);vig(.28);shade(1130,1920,.6);
  const p0=proj(...AT.front(5,6));track('THE SPRING',70,310,42,'#e9edf7','left',700,2);track('ITS ATOMS, ZOOMED IN',70,690,42,'#e9edf7','left',700,2);if(k>.8&&l<g)chip('NEW PATTERN',820,690,'#ffc93c',clamp((l-(w0('new')-Q.J))/.2));if(l>g+.12)chip('SNAPS BACK',830,690,'#7ee787',clamp((l-g-.12)/.15))},
 async stretch(t){const l=t-Q.K,a=w0('stretch')-Q.K,b=w0('farther')-Q.K+.1,r=w0('recover')-Q.K;const rel=1-(l>r?1-Math.exp(-(l-r)*8)*Math.cos((l-r)*16):0);ST.steel.set(.005*ss(a,a+.35,l)*rel);ST.niti.set(.10*ss(a+.25,b,l)*rel);path3([[0,[.15,-.2,12.8],[-.15,-.12,0],31],[Q.L-Q.K,[-.15,-.3,12.0],[-.15,-.12,0],31]],l);render(ST.sc);vig(.28);shade(1130,1920,.6);
  const[xa,ya]=proj(-1.95,2.45,0),[,yb]=proj(-1.95,-.1,0);track('SPRING STEEL',xa-20,ya,46,'#cfd6e6','left',700,2);track('NICKEL-TITANIUM',xa-20,yb,46,'#ffd45e','left',700,2);const k1=clamp((l-a-.1)/.2),k2=clamp((l-b+.2)/.2);X.save();X.globalAlpha=k1;const[xe]=proj(1.95,0,0);txt('0.5%',xe,ya+4,96,'#ff6a5a','right');X.restore();X.save();X.globalAlpha=k2;txt('10%',xe,yb+4,120,'#ffd45e','right');X.restore();track('MOST IT CAN STRETCH AND STILL SPRING BACK · TO SCALE',W/2,306,34,'#e9edf7','center',700,1.2)},
 async row(t){const l=t-Q.L;panel(await fr('row',clamp(Math.round(l*30),1,98)),l,'DR. HEATHER ORAVEC','NASA TIRE ENGINEER',[['“That’s why we call this',.05,1384],['the reinvention of the wheel.”',1.35,1468,'#ff9a3c']],'REAL INTERVIEW · NASA, 2023')},
 async moon(t){const l=t-Q.M,d=Q.N-Q.M;await full('apollo2',l*30,78,lerp(.52,.47,l/d),lerp(1.02,1.1,l/d));shade(1050,1920,.7);shade(420,0,.55);source('REAL APOLLO FILM · MOON BUGGY, EARLY 1970s · NASA')},
 async lrv(t){const l=t-Q.N,d=Q.O-Q.N;{const u=ss(0,1,l/d);cover(A.lrv,lerp(.5,.20,u),lerp(.5,.36,u),lerp(1.0,1.75,u))};vig(.3);shade(1050,1920,.8);shade(420,0,.65);source('THE ACTUAL MOON BUGGY WHEEL, 1971 · NASA')},
 async end(t){const l=t-Q.O,d=Q.END-Q.O;vis('gold');T.rub.visible=false;const s=ROCKS[4][1]-1.9+l*V*.62;T.roll(T.gold,s);path3([[0,[4.6,1.5,8.6],[0,1.9,0],32],[d,[3.2,1.2,7.6],[0,1.9,.2],32]],l);render(T.sc);vig(.3);shade(1080,1920,.6)},
};
const R0c=2.0;
function chip(s,x,y,c,k){if(k<=0)return;X.save();X.globalAlpha=k;font(54,800);X.letterSpacing='2px';const w=X.measureText(s).width+56;X.fillStyle='rgba(12,17,40,.82)';X.beginPath();X.roundRect(x-w/2,y-56,w,78,12);X.fill();X.fillStyle=c;X.fillRect(x-w/2,y-56,10,78);txt(s,x+5,y+2,54,c);X.letterSpacing='0px';X.restore()}
const order=[['rocks',0],['fist',Q.B],['heather',Q.C],['apollo',Q.D],['build',Q.E],['macro',Q.F],['dent',Q.G],['inventor',Q.H],['wire',Q.I],['atoms',Q.J],['stretch',Q.K],['row',Q.L],['moon',Q.M],['lrv',Q.N],['end',Q.O]];
window.draw=async t=>{let i=order.length-1;while(i>0&&t<order[i][1]-1e-6)i--;const n=order[i][0];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.clearRect(0,0,W,H);await S[n](t);
 if(['build','dent','wire','atoms','stretch','end'].includes(n))source('ORIGINAL 3D ANIMATION · SIMPLIFIED');brand();if(!['heather','apollo','row'].includes(n))caption(t);if(t>Q.END-.12){X.fillStyle=`rgba(0,0,0,${ss(Q.END-.12,Q.END,t)*.5})`;X.fillRect(0,0,W,H)}};
window.grab=q=>cv.toDataURL('image/jpeg',q||.95);window.ready=true;
