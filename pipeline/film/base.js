// Shared helpers for Motors and More documentary Shorts (based on pipeline/film/airless_tire/film.js)
import {THREE,PI,TAU,D,clamp,lerp,ss,eout} from './kit.js';
export const W=1080,H=1920,cv=document.getElementById('c'),X=cv.getContext('2d');
export const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H,false);gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;
export const cam=new THREE.PerspectiveCamera(30,W/H,.1,200);
function studio(){const s=new THREE.Scene();const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#c9d2e6');g.addColorStop(.42,'#9aa5c0');g.addColorStop(.55,'#5d6683');g.addColorStop(1,'#23283a');x.fillStyle=g;x.fillRect(0,0,8,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 s.add(new THREE.Mesh(new THREE.SphereGeometry(20,32,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));const box=(w,h,p,i,col=0xffffff)=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(i),side:2});const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(...p);o.lookAt(0,0,0);s.add(o)};
 box(12,8,[0,13,4],5);box(3,14,[-13,3,5],5,0xe8f0ff);box(3,14,[13,4,6],5,0xfff1dd);box(7,3,[4,7,14],3.2);box(5,9,[-6,1,15],.9);box(10,2,[0,-3,15],.35);box(14,3,[0,6,-14],3);return s}
export const env=new THREE.PMREMGenerator(gl).fromScene(studio(),.02).texture;
export async function fonts(){await Promise.all([600,700,800].map(w=>document.fonts.load(`${w} 40px BC`)).concat([document.fonts.load('800 40px BCI')]))}
export const img=s=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('img '+s));i.src=s});
const cache=new Map();export async function fr(dir,i){const k=`${dir}/${String(i).padStart(4,'0')}`;if(!cache.has(k)){cache.set(k,await img(`assets/${k}.jpg`));if(cache.size>16)cache.delete(cache.keys().next().value)}return cache.get(k)}
export const look=(p,t,fov=30)=>{cam.fov=2*Math.atan(Math.tan(fov*.82*D/2)/(W/H))/D;cam.position.set(...p);cam.lookAt(...t);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
export const proj=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
export const render=s=>{gl.render(s,cam);X.drawImage(gl.domElement,0,0)};
export const path3=(keys,t)=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],f=ss(a[0],b[0],t);const m=(p,q)=>p.map((v,k)=>lerp(v,q[k],f));look(m(a[1],b[1]),m(a[2],b[2]),lerp(a[3]??30,b[3]??30,f))};
export const font=(s,w=800,f='BC')=>X.font=`${w} ${s}px ${f}`;
export function txt(s,x,y,size,col='#fff',al='center',w=800,f='BC',sh=.55){font(size,w,f);X.textAlign=al;X.textBaseline='alphabetic';X.save();X.shadowColor=`rgba(5,8,20,${sh})`;X.shadowBlur=size*.22;X.shadowOffsetY=size*.04;X.fillStyle=col;X.fillText(s,x,y);X.shadowBlur=size*.08;X.fillText(s,x,y);X.restore()}
export function track(s,x,y,size,col,al='left',w=700,ls=3){X.letterSpacing=ls+'px';txt(s,x,y,size,col,al,w,'BC',.4);X.letterSpacing='0px'}
export function label(s,p3,dx,dy,k,col='#fff'){if(k<=0)return;const[x,y]=proj(...p3),a=eout(k);let ex=x+dx*a,ey=y+dy*a;X.save();X.globalAlpha=clamp(k*2);X.strokeStyle=col;X.lineWidth=4;X.beginPath();X.moveTo(x,y);X.lineTo(ex,ey);X.stroke();X.fillStyle=col;X.beginPath();X.arc(x,y,9,0,TAU);X.fill();const al=dx<-30?'right':dx>30?'left':'center';X.letterSpacing='2px';font(46,700);{const tw=X.measureText(s).width;if(al==='left')ex=Math.min(ex,1030-tw);if(al==='right')ex=Math.max(ex,50+tw)}txt(s,ex+(al==='left'?12:al==='right'?-12:0),ey+(al==='center'?(dy<0?-14:46):15),46,col,al,700);X.letterSpacing='0px';X.restore()}
export function brand(a=1){X.save();X.globalAlpha=a;const y=176;[['#e02b2b',0],['#fff',9],['#2f5bff',18]].forEach(([c,o])=>{X.fillStyle=c;X.fillRect(56,y-26+o,46,5)});track('MOTORS AND MORE',116,y,32,'#fff','left',700,3);X.restore()}
export function source(s,a=1){X.save();X.globalAlpha=a*.92;track(s,56,222,25,'#e9edf7','left',600,1.2);X.restore()}
export function vig(a=.35){const g=X.createRadialGradient(W/2,H*.45,H*.32,W/2,H*.5,H*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(4,6,16,${a})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
export function shade(y0,y1,a){const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(6,8,20,0)');g.addColorStop(1,`rgba(6,8,20,${a})`);X.fillStyle=g;X.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0));}
export function chip(s,x,y,c,k,size=54){if(k<=0)return;X.save();X.globalAlpha=clamp(k);font(size,800);X.letterSpacing='2px';const w=X.measureText(s).width+56;X.fillStyle='rgba(12,17,40,.84)';X.beginPath();X.roundRect(x-w/2,y-size*1.04,w,size*1.44,12);X.fill();X.fillStyle=c;X.fillRect(x-w/2,y-size*1.04,10,size*1.44);txt(s,x+5,y+2,size,c);X.letterSpacing='0px';X.restore()}
export function stamp(s,x,y,size,col,k){if(k<=0)return;X.save();const a=eout(clamp(k/.6));X.globalAlpha=clamp(k*3);X.translate(x,y);X.scale(1.5-.5*a,1.5-.5*a);txt(s,0,0,size,col,'center',800,'BCI',.7);X.restore()}
export const flash=(t,t0,d=.12,a=.5)=>{const k=1-(t-t0)/d;if(t>=t0&&k>0){X.fillStyle=`rgba(255,255,255,${a*k})`;X.fillRect(0,0,W,H)}};
export function bg(){const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a2348');g.addColorStop(1,'#0c1126');X.fillStyle=g;X.fillRect(0,0,W,H)}
// archival footage in a 4:3 window (1080x810) with tricolour bar under it
export const VY=330,VH=810;
export function film(im,l,zoom=[1,1.05],dur=3,cx=.5,cy=.5,bar=true){bg();const z=lerp(zoom[0],zoom[1],clamp(l/dur));X.save();X.beginPath();X.rect(0,VY,W,VH);X.clip();X.translate(W/2,VY+VH/2);X.scale(z,z);X.drawImage(im,-W/2-(cx-.5)*W*(z-1)/z*0,-VH/2,W,VH);X.restore();
 const g=X.createLinearGradient(0,VY,0,VY+60);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(0,VY,W,60);
 if(bar)[['#e02b2b',0],['#ffffff',12],['#2f5bff',24]].forEach(([c,o])=>{X.fillStyle=c;X.fillRect(0,VY+VH+o,W,8)})}
export function doc(im,l,dur,from,to){ // still document: from/to = [cx,cy,zoom] pan within the 4:3 window
 bg();const u=ss(0,1,clamp(l/dur)),cx=lerp(from[0],to[0],u),cy=lerp(from[1],to[1],u),z=lerp(from[2],to[2],u);const s=Math.max(W/im.width,VH/im.height)*z,w=W/s,h=VH/s;let x=clamp(cx*im.width-w/2,0,im.width-w),y=clamp(cy*im.height-h/2,0,im.height-h);X.drawImage(im,x,y,w,h,0,VY,W,VH);
 [['#e02b2b',0],['#ffffff',12],['#2f5bff',24]].forEach(([c,o])=>{X.fillStyle=c;X.fillRect(0,VY+VH+o,W,8)})}
export function nameplate(name,title,k){if(k<=0)return;X.save();X.globalAlpha=clamp(k);track(name,56,VY+VH+110,66,'#fff','left',800,1);track(title,58,VY+VH+160,36,'#ffc93c','left',700,2);X.restore()}
export function quote(lines,l){lines.forEach(([s,a,y,c])=>{const kk=clamp((l-a)/.14);if(kk>0){X.save();X.globalAlpha=kk;let sz=78;font(sz);const mw=X.measureText(s).width;if(mw>968)sz*=968/mw;txt(s,56,y+(1-eout(kk))*16,sz,c||'#fff','left',800);X.restore()}})}
// captions: CAP=[[text, nWords, highlight?],...] over TM.words
export function makeCaps(CAP,TM,cuts){let i=0;for(const c of CAP){const n=c[1];c.t0=TM.words[i][1];c.t1=TM.words[i+n-1][2];i+=n}if(i!==TM.words.length)console.error('CAPTION MISMATCH words',i,TM.words.length);
 CAP.forEach((c,k)=>{const nx=CAP[k+1];if(k===0)c.t0=-.1;c.end=nx&&nx.t0-c.t1<.55?nx.t0:c.t1+.2;for(const q of cuts)if(c.t1<=q+.08&&c.end-.04>q)c.end=q+.04});return CAP}
export function caption(CAP,t,y=1376){const c=CAP.find(c=>t>=c.t0-.04&&t<c.end-.04);if(!c)return;const k=clamp((t-c.t0+.04)/.09),s=c[0],hi=c[2];let size=100;font(size);let w=X.measureText(s).width;if(w>930){size*=930/w;font(size);w=930}
 X.save();X.globalAlpha=k;const yy=y+(1-eout(k))*14;const parts=hi?(()=>{const i=s.indexOf(hi);return[[s.slice(0,i),'#fff'],[hi,'#ffc93c'],[s.slice(i+hi.length),'#fff']]})():[[s,'#fff']];let x=W/2-w/2;for(const[p,cl]of parts){if(!p)continue;txt(p,x,yy,size,cl,'left',800,'BC',.8);font(size);x+=X.measureText(p).width}X.restore()}
export function studioScene(top='#4c5a80',mid='#39446a',bot='#1c2440'){const s=new THREE.Scene();const c=document.createElement('canvas');c.width=16;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,16,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.background=t;s.environment=env;s.environmentIntensity=.8;return s}
