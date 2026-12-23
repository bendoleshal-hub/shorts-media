import * as THREE from 'three';
export {THREE};
export const PI=Math.PI, TAU=PI*2, D=PI/180;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const eout=t=>1-Math.pow(1-clamp(t),3);
export const back=t=>{t=clamp(t);const c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
export const RED=0xd8232a, BLUE=0x1f49e0, GOLD=0xf2b632, CREAM=0xf3ead6, CYAN=0x58d8ff;
export function mat(o){return new THREE.MeshPhysicalMaterial(o)}
export const M={
 alu:()=>mat({color:0xaeb5c2,metalness:.85,roughness:.38}),
 polished:()=>mat({color:0xdfe3ea,metalness:1,roughness:.18}),
 dark:()=>mat({color:0x23262d,metalness:.6,roughness:.5}),
 black:()=>mat({color:0x0c0d10,metalness:.2,roughness:.55}),
 iron:()=>mat({color:0x30343c,metalness:.75,roughness:.45}),
 red:()=>mat({color:0xc4141c,metalness:.1,roughness:.3,clearcoat:1,clearcoatRoughness:.08}),
 blue:()=>mat({color:0x1539d6,metalness:.1,roughness:.3,clearcoat:1,clearcoatRoughness:.08}),
 chrome:()=>mat({color:0xf2f4f7,metalness:1,roughness:.06}),
 rubber:()=>mat({color:0x15161a,metalness:0,roughness:.8}),
};
// Roots rotor cross-section: epicycloid lobes + hypocycloid valleys (true conjugate profile). Rp = pitch radius, N lobes.
export function rotorPts(Rp,N,seg=22,off=0){const r=Rp/(2*N),span=PI/N,p=[];
 for(let k=0;k<N;k++){const a0=k*TAU/N-span/2;
  for(let i=0;i<seg;i++){const th=span*i/seg,x=(Rp+r)*Math.cos(th)-r*Math.cos((Rp+r)/r*th),y=(Rp+r)*Math.sin(th)-r*Math.sin((Rp+r)/r*th);p.push(rot(x,y,a0,off))}
  for(let i=0;i<seg;i++){const th=span*i/seg,x=(Rp-r)*Math.cos(th)+r*Math.cos((Rp-r)/r*th),y=(Rp-r)*Math.sin(th)-r*Math.sin((Rp-r)/r*th);p.push(rot(x,y,a0+span,off))}}
 return p}
function rot(x,y,a,off){const R=Math.hypot(x,y),k=(R-off)/R;x*=k;y*=k;return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]}
export function rotorGeo(Rp,N,len,twist,seg=22,slices=40,off=.012){const pts=rotorPts(Rp,N,seg,off),n=pts.length,pos=[],idx=[];
 for(let j=0;j<=slices;j++){const z=len*(j/slices-.5),a=twist*(1-j/slices);const c=Math.cos(a),s=Math.sin(a);for(const [x,y] of pts)pos.push(x*c-y*s,x*s+y*c,z)}
 for(let j=0;j<slices;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
export function rotorCap(Rp,N,off=.012){const s=new THREE.Shape();rotorPts(Rp,N,30,off).forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ShapeGeometry(s)}
// C-shaped half shell of the case (left side); mirror x for the right one
export function shell(cx,R,hw,hh,open,len,bev=.02){const s=new THREE.Shape();const yi=Math.sqrt(Math.max(0,R*R-Math.pow(-open-cx,2)));const a1=Math.atan2(yi,-open-cx);
 const r=.22;s.moveTo(-open,hh);s.lineTo(-hw+r,hh);s.quadraticCurveTo(-hw,hh,-hw,hh-r);s.lineTo(-hw,-hh+r);s.quadraticCurveTo(-hw,-hh,-hw+r,-hh);s.lineTo(-open,-hh);s.lineTo(-open,-yi);
 for(let i=0;i<=60;i++){const a=-a1-(TAU-2*a1)*i/60;s.lineTo(cx+R*Math.cos(a),R*Math.sin(a))}
 s.lineTo(-open,hh);const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:16});g.translate(0,0,-len/2);return g}
export function rbox(w,h,d,r=.08){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const b=Math.min(.03,r/2),g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+b);return g}
export function mesh(g,m,p,parent,r){const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);o.castShadow=o.receiveShadow=true;if(parent)parent.add(o);return o}
export const cyl=(r,h,s=48,r2)=>new THREE.CylinderGeometry(r2??r,r,h,s);
export function balls(n,r,m,parent){const o=new THREE.InstancedMesh(new THREE.SphereGeometry(r,14,10),m,n);o.frustumCulled=false;o.castShadow=false;parent.add(o);const d=new THREE.Object3D();
 o.put=(i,x,y,z,s=1)=>{d.position.set(x,y,z);d.scale.setScalar(Math.max(1e-4,s));d.updateMatrix();o.setMatrixAt(i,d.matrix)};o.done=()=>{o.instanceMatrix.needsUpdate=true};return o}
export function backdrop(top,mid,bot){const c=document.createElement('canvas');c.width=16;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,16,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export function lights(sc,key=0xfff3e2,rim=0x86a8ff,ki=3,ri=4){const k=new THREE.DirectionalLight(key,ki*.55);k.position.set(4,7,6);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=6;k.shadow.bias=-.0006;k.shadow.normalBias=.02;const c=k.shadow.camera;c.left=c.bottom=-6;c.right=c.top=6;c.far=25;sc.add(k);const r=new THREE.DirectionalLight(rim,ri*.4);r.position.set(-6,4,-5);sc.add(r);return{k,r}}

export function flameTex(kind){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');if(kind==='puff'){c.height=128;const g=x.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.28,'rgba(255,190,80,.85)');g.addColorStop(.6,'rgba(245,95,20,.45)');g.addColorStop(1,'rgba(160,20,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 else{const im=x.createImageData(128,256);for(let j=0;j<256;j++)for(let i=0;i<128;i++){const v=1-j/255,u=(i-64)/64;const w=.55*Math.pow(1-v,.7)*(.35+.65*Math.min(1,v*5))+.02,q=Math.max(0,1-Math.abs(u)/w),a=Math.pow(q,1.2)*Math.min(1,(1-v)*1.6);const o=(j*128+i)*4;const hot=q*(1-v*.8);im.data[o]=255;im.data[o+1]=90+150*hot;im.data[o+2]=20+190*Math.pow(hot,3);im.data[o+3]=255*a}x.putImageData(im,0,0)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
