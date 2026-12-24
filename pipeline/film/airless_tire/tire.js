import {THREE,PI,TAU,D,clamp,lerp,ss,eout,back,rng,GOLD,CREAM,M,mat,rbox,mesh,cyl,balls,backdrop,lights} from './kit.js';
// Airless spring tire. Axle = x, rolls toward +z. Every coil is a real helix; a shader lets the mesh sink onto the ground.
const R0=2.0,WD=.78,NS=108;
export const ROCKS=[[.15,7.5,.62,.55,.5],[-.55,11.6,.42,.42,.4],[.5,13.1,.5,.45,.45],[0,17.2,.7,.6,.55],[-.4,21,.45,.45,.45],[.45,23,.55,.5,.5]];// x,z,height,sx,sz
const bump=(x,z,r)=>{const a=(x-r[0])/r[3],b=(z-r[1])/r[4],q=a*a+b*b;return r[2]*Math.exp(-q*q)};
export const ground=(x,z)=>{let h=0;for(const r of ROCKS)h=Math.max(h,bump(x,z,r));return h};
function archGeo(phase){const pc=[],P=[];const N=330,rc=.074,turns=27,wire=.0155;
 const cl=t=>{const a=lerp(PI+.28,-.28,t);return new THREE.Vector3(WD*Math.cos(a)*(1+.10*Math.sin(a)),1.33+(R0-.075-1.33)*Math.sin(a),0)};
 const pts=[],cen=[];for(let i=0;i<=N;i++){const t=i/N,c=cl(t),c2=cl(t+.001),T=c2.clone().sub(c).normalize(),B=new THREE.Vector3(0,0,1),n=T.clone().cross(B);const f=t*turns*TAU+phase;pts.push(c.clone().addScaledVector(n,rc*Math.cos(f)).addScaledVector(B,rc*Math.sin(f)));cen.push(c)}
 const pos=[],nor=[],cb=[],idx=[],K=5;for(let i=0;i<=N;i++){const T=pts[Math.min(N,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();const n=new THREE.Vector3(0,0,1).cross(T);if(n.lengthSq()<1e-4)n.set(1,0,0).cross(T);n.normalize();const b=T.clone().cross(n);
  for(let k=0;k<K;k++){const a=k/K*TAU,d=n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));const p=pts[i].clone().addScaledVector(d,wire);pos.push(p.x,p.y,p.z);nor.push(d.x,d.y,d.z);cb.push(cen[i].x,cen[i].y,cen[i].z)}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){const a=i*K+k,b=i*K+(k+1)%K;idx.push(a,a+K,b,b,a+K,b+K)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('cb',new THREE.Float32BufferAttribute(cb,3));g.setIndex(idx);return g}
const GEO=[archGeo(0),archGeo(PI)];
export function springTire(color,parent){const U={uH:{value:R0},uS:{value:0},uRot:{value:0},uDent:{value:new THREE.Vector3(0,0,.3)},uRk:{value:ROCKS.map(r=>new THREE.Vector4(r[0],r[1],r[2],r[3]))},uRz:{value:ROCKS.map(r=>r[4])}};
 const m=mat({color,metalness:.7,roughness:.36});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=`attribute vec3 cb;uniform float uH,uS,uRot;uniform vec3 uDent;uniform vec4 uRk[${ROCKS.length}];uniform float uRz[${ROCKS.length}];
  float gnd(vec2 p){float h=0.;for(int i=0;i<${ROCKS.length};i++){vec4 r=uRk[i];float a=(p.x-r.x)/r.w,b=(p.y-r.y)/uRz[i],q=a*a+b*b;h=max(h,r.z*exp(-q*q));}return h;}
  float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
 `+s.vertexShader.replace('#include <project_vertex>',`
  vec4 P=instanceMatrix*vec4(transformed,1.);vec4 B=instanceMatrix*vec4(cb,1.);float rad=length(B.yz);
  float ang=atan(B.z,B.y),da=mod(ang-uDent.x-uRot+3.14159265,6.2831853)-3.14159265;float dk=uDent.y*exp(-pow(da/uDent.z,2.))*smoothstep(1.35,1.8,rad);
  vec2 dir=B.yz/max(rad,.001);P.yz-=dir*dk;B.yz-=dir*dk;
  float g=gnd(vec2(B.x,B.z+uS))-uH+.085;float d=smx(B.y,g,.12)-B.y;d*=smoothstep(1.15,1.45,rad);P.y+=d;P.x+=sign(B.x)*d*.16*smoothstep(.2,.7,abs(B.x));
  vec4 mvPosition=modelViewMatrix*P;gl_Position=projectionMatrix*mvPosition;`)};
 const T={U,g:new THREE.Group(),im:[]};parent.add(T.g);for(let k=0;k<2;k++){const im=new THREE.InstancedMesh(GEO[k],m,NS/2);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=false;T.g.add(im);T.im.push(im)}
 T.rim=rim(T.g);const M4=new THREE.Matrix4(),S4=new THREE.Matrix4();
 T.set=(s,rot,h,grow=1)=>{U.uS.value=s;U.uRot.value=rot;U.uH.value=h;T.g.position.y=h;T.rim.rotation.x=rot;for(let i=0;i<NS;i++){const f=clamp(grow*1.12*NS/NS*1-(i/NS))*8,k=grow>=1?1:back(clamp(f));M4.makeRotationX(i/NS*TAU+rot);S4.makeScale(1,Math.max(.001,k),Math.max(.001,k));M4.multiply(S4);T.im[i%2].setMatrixAt(i>>1,M4)}T.im.forEach(q=>q.instanceMatrix.needsUpdate=true)};
 return T}
export function rim(parent){const g=new THREE.Group();parent.add(g);const al=mat({color:0xc4cad6,metalness:.85,roughness:.3}),dk=mat({color:0x2a2e38,metalness:.6,roughness:.45});
 const p=(x,y)=>new THREE.Vector2(x,y);const pr=[p(1.0,-.8),p(1.22,-.8),p(1.24,-.74),p(1.2,-.62),p(1.12,-.5),p(1.1,0),p(1.12,.5),p(1.2,.62),p(1.24,.74),p(1.22,.8),p(1.0,.8),p(1.0,-.8)];const l=mesh(new THREE.LatheGeometry(pr,96),al,null,g,[0,0,PI/2]);l.material.side=2;
 for(const sx of[-1,1]){const s=new THREE.Shape();s.absarc(0,0,1.02,0,TAU);for(let i=0;i<6;i++){const a=i/6*TAU+.52,h=new THREE.Path();h.absellipse(Math.cos(a)*.66,Math.sin(a)*.66,.22,.2,0,TAU,true,a);s.holes.push(h)}const q=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,curveSegments:48});q.rotateY(PI/2);mesh(q,al,[sx>0?.62:-.7,0,0],g)
  for(let i=0;i<24;i++){const a=i/24*TAU;mesh(cyl(.028,.05,8),dk,[sx*.82,Math.cos(a)*1.17,Math.sin(a)*1.17],g,[0,0,PI/2])}}
 mesh(cyl(.26,1.75),dk,null,g,[0,0,PI/2]);mesh(cyl(.17,1.9,6),al,null,g,[0,0,PI/2]);for(let i=0;i<5;i++){const a=i/5*TAU;for(const sx of[-1,1])mesh(cyl(.045,.08,6),dk,[sx*.76,Math.cos(a)*.38,Math.sin(a)*.38],g,[0,0,PI/2])}return g}
export function rubber(parent){const g=new THREE.Group();parent.add(g);const m=mat({color:0x1a1b20,roughness:.82}),p=[];const P=(x,y)=>p.push(new THREE.Vector2(y,x));P(-.7,1.2);P(-.8,1.4);P(-.82,1.65);P(-.7,1.88);P(-.55,1.95);P(.55,1.95);P(.7,1.88);P(.82,1.65);P(.8,1.4);P(.7,1.2);
 const l=mesh(new THREE.LatheGeometry(p,96),m,null,g,[0,0,PI/2]);l.material.side=2;const b=rbox(.3,.07,.17,.02);const im=new THREE.InstancedMesh(b,m,64*4);const o=new THREE.Object3D();let n=0;for(let i=0;i<64;i++)for(let k=0;k<4;k++){const a=(i+(k%2)*.5)/64*TAU,x=-.48+k*.32;o.position.set(x,Math.cos(a)*1.965,Math.sin(a)*1.965);o.rotation.set(a,0,0);o.updateMatrix();im.setMatrixAt(n++,o.matrix)}im.castShadow=true;g.add(im);
 const w=mesh(new THREE.TorusGeometry(1.52,.018,8,96),mat({color:0xdadde6,roughness:.6}),[.84,0,0],g,[0,PI/2,0]);return g}
export function buildTire(){const sc=new THREE.Scene();sc.background=backdrop('#5b6a92','#46527a','#2a3252');const L=lights(sc,0xfff0dc,0x9ab4ff,3.4,4);const c=L.k.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;L.k.position.set(5,8,5);
 const T={sc};T.steel=springTire(0xd2d3d6,sc);T.gold=springTire(0xd9a23a,sc);T.rub=rubber(sc);
 // ground strip with the same rocks the shader uses
 const g=new THREE.PlaneGeometry(26,46,260,900);g.rotateX(-PI/2);g.translate(0,0,13);const p=g.attributes.position,col=[],R=rng(5);const nz=(x,z)=>Math.sin(x*3.1+z*1.7)*.012+Math.sin(x*7.3-z*5.1)*.007+Math.sin(z*11.3+x*2.2)*.005;const cs=new THREE.Color(0xb99a74),cr=new THREE.Color(0x8d5a3c),tmp=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=ground(x,z);const k=ss(.04,.16,h);const rough=k*(Math.sin(x*19+z*13)*.018+Math.sin(z*27-x*9)*.014);p.setY(i,h+nz(x,z)*(1-k)-.004+rough-.01*k);tmp.copy(cs).lerp(cr,k);const v=.92+R()*.16;col.push(tmp.r*v,tmp.g*v,tmp.b*v)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();T.land=mesh(g,mat({vertexColors:true,roughness:.95}),null,sc);T.land.castShadow=false;
 // small stones for motion cues
 const st=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.09,0),mat({color:0x9a7c5c,roughness:.9,flatShading:true}),420),o=new THREE.Object3D();for(let i=0;i<420;i++){let x=(R()-.5)*22,z=-9+R()*43;if(Math.abs(x)<1.15)x=(x<0?-1:1)*(1.2+R()*3);o.position.set(x,.02,z);o.rotation.set(R()*6,R()*6,R()*6);o.scale.setScalar(.3+R()*1.5);o.updateMatrix();st.setMatrixAt(i,o.matrix)}st.castShadow=true;T.land.add(st);
 // height of the axle: tire squats a little and climbs partly over rocks
 T.h=s=>{let q=0;for(const r of ROCKS)q=Math.max(q,r[2]*Math.exp(-Math.pow((s-r[1])/.95,2)));return R0-.10+q*.42};
 T.roll=(w,s,grow=1)=>{T.land.position.z=-s;w.set(s,s/R0,T.h(s),grow)};
 return T}
// ---- atoms: checkerboard nickel / titanium that shears into a new pattern and springs back
export function buildAtoms(){const sc=new THREE.Scene();sc.background=backdrop('#4c5a80','#39446a','#1c2440');lights(sc,0xfff3e2,0x86a8ff,2.6,4);const A={sc};const nx=7,ny=5,nz=2,a=.6;
 const ni=balls(nx*ny*nz,.2,mat({color:0x8fb4ff,metalness:.15,roughness:.25,clearcoat:1}),sc),ti=balls(nx*ny*nz,.2,mat({color:0xf2b632,metalness:.15,roughness:.25,clearcoat:1}),sc);ni.castShadow=ti.castShadow=true;
 const bg=new THREE.CylinderGeometry(.035,.035,1,8);const bn=nx*ny*nz*2,bm=new THREE.InstancedMesh(bg,mat({color:0xd6dcea,metalness:.3,roughness:.4}),bn);bm.frustumCulled=false;sc.add(bm);
 const v=new THREE.Vector3(),w=new THREE.Vector3(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),m=new THREE.Matrix4(),S=new THREE.Vector3();
 // the spring being bent above
 A.sm=mat({color:0xd9a23a,metalness:.85,roughness:.28});A.sp=mesh(new THREE.BufferGeometry(),A.sm,null,sc);A.c1=mesh(rbox(.34,.9,.7,.06),M.iron(),[-1.75,2.5,0],sc);A.c2=mesh(rbox(.34,.9,.7,.06),mat({color:0xc4141c,metalness:.1,roughness:.3,clearcoat:1}),[1.2,2.5,0],sc);
 A.set=(k,t)=>{ // k: 0 relaxed .. 1 fully bent (can overshoot)
  const P=(i,j,l)=>{const row=ny-1-j;const d=.085;const kk=k<0?k:clamp((k-(ny-1-row)*.0)/(1));let sh=0;for(let r=0;r<j;r++)sh+=.21*(k<0?k:ss(r*.09,r*.09+.45,k));return[(i-(nx-1)/2)*a+sh-.21*(ny-1)/2*clamp(k,-.3,1),(j-(ny-1)/2)*a-.60-Math.abs(clamp(k,0,1))*.0+Math.sin(t*9+i*1.7+j*2.3+l)*.008,(l-.5)*a]};
  let n1=0,n2=0,b=0;const put=(p0,p1)=>{v.set(...p0);w.set(...p1);const L=v.distanceTo(w);q.setFromUnitVectors(up,w.clone().sub(v).normalize());S.set(1,L,1);m.compose(v.clone().add(w).multiplyScalar(.5),q,S);bm.setMatrixAt(b++,m)};
  for(let l=0;l<nz;l++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=P(i,j,l);((i+j+l)%2?ti.put(n2++,...p):ni.put(n1++,...p));if(i<nx-1)put(p,P(i+1,j,l));if(j<ny-1)put(p,P(i,j+1,l))}
  for(let i=n1;i<nx*ny*nz;i++)ni.put(i,0,0,-99,0);for(let i=n2;i<nx*ny*nz;i++)ti.put(i,0,0,-99,0);S.set(0,0,0);for(;b<bn;){m.makeScale(0,0,0);bm.setMatrixAt(b++,m)}ni.done();ti.done();bm.instanceMatrix.needsUpdate=true;
  const x0=-1.6,x1=1.05+k*.75,sag=-.38*k;A.c2.position.set(x1+.15,2.5+sag*1.2,0);A.c2.rotation.z=-k*.35;const pts=[],tr=13;for(let i=0;i<=420;i++){const f=i/420,x=lerp(x0,x1,f),y=2.5+sag*f*f*1.2,r=.27-.03*k;pts.push(new THREE.Vector3(x,y+Math.cos(f*tr*TAU)*r,Math.sin(f*tr*TAU)*r))}
  A.sp.geometry.dispose();A.sp.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),520,.05,8)};
 A.front=(i,j)=>[(i-3)*a,(j-2)*a-1.15,.5*a];return A}
// ---- true-scale stretch comparison
export function buildStretch(){const sc=new THREE.Scene();sc.background=backdrop('#4c5a80','#39446a','#1c2440');lights(sc,0xfff3e2,0x86a8ff,2.8,4);const B={sc};const L=3.0;B.L=L;
 const mk=(y,c)=>{const o={y};o.wall=mesh(rbox(.3,1.1,.9,.06),M.iron(),[-1.95,y,0],sc);o.rod=mesh(cyl(.15,1,40),mat({color:c,metalness:.85,roughness:.28}),[0,y,0],sc,[0,0,PI/2]);o.ext=mesh(cyl(.156,1,40),new THREE.MeshStandardMaterial({color:c===0xb9c1cf?0xff4a3d:0xffd45e,emissive:c===0xb9c1cf?0xff2a1a:0xffb000,emissiveIntensity:.7}),[0,y,0],sc,[0,0,PI/2]);o.grip=mesh(rbox(.28,.62,.62,.06),mat({color:0xc4141c,metalness:.1,roughness:.3,clearcoat:1}),[0,y,0],sc);
  o.set=e=>{const x0=-1.8;o.rod.scale.y=L;o.rod.position.x=x0+L/2;const d=Math.max(.0001,L*e);o.ext.scale.y=d;o.ext.position.x=x0+L+d/2;o.ext.visible=e>0.0002;o.grip.position.x=x0+L+d+.14};return o};
 B.steel=mk(1.55,0xb9c1cf);B.niti=mk(-1.0,0xd9a23a);return B}
