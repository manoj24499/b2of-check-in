/*
 * The 3D children who run in when their card is picked, jump to say hello, and run off on "Let's go".
 * The running stride comes from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu),
 * subject 9, trial 1. The database was created with funding from NSF EIA-0196217.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const V=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI;
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

const tex=(w,h,draw)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
const weave=(base,a,b,rx,ry)=>{const t=tex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?a:b;g.globalAlpha=.13;g.fillRect(rnd()*w,rnd()*h,1.5,rnd()<.5?4:1.5);}});t.repeat.set(rx,ry);return t;};
const cloth=(color,map)=>new THREE.MeshStandardMaterial({color:map?0xffffff:color,...(map&&{map}),roughness:.86});
const std=(color,roughness=.6,{sheen,sheenColor,sheenRoughness,clearcoat,clearcoatRoughness,specularIntensity,...extra}={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});

function add(parent,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const joint=(parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;};
const ball=(p,r,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=add(p,new THREE.SphereGeometry(r,18,12),mat,x,y,z);m.scale.set(sx,sy,sz);return m;};
/** A smooth shape turned around the vertical axis; `rows` are [height, radius]. Folds ripple the surface like cloth. */
function lathe(rows,folds=0,seg=48){
  const curve=new THREE.SplineCurve(rows.map(([y,r])=>new THREE.Vector2(r,y)).sort((a,b)=>a.y-b.y));
  const g=new THREE.LatheGeometry(curve.getPoints(24),Math.ceil(seg*.5));
  if(folds){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
    const k=1+folds*(Math.sin(y*95+Math.sin(a*3)*2.2)*.6+Math.sin(a*7+y*40)*.4);p.setXYZ(i,x*k,y,z*k);}g.computeVertexNormals();}
  return g;
}
/** A limb hanging from y=0 down to y=-len, closed at both ends so joints stay round. */
const limb=(len,radii,folds)=>{const n=radii.length-1, rows=[[radii[0],.0001],[radii[0]*.7,radii[0]*.72]];
  radii.forEach((r,i)=>rows.push([-len*i/n,r])); rows.push([-len-radii[n]*.7,radii[n]*.72],[-len-radii[n],.0001]); return lathe(rows,folds,32);};
/** A single surface over two bones, so knees and elbows bend without a seam. `radii` run from the top down. */
function bendy(upper,lower,L1,L2,radii,mat,folds){
  const total=L1+L2, n=radii.length-1, pts=[];
  const top=radii[0], end=radii[n];
  for(let i=6;i>=1;i--){const a=i/6*PI/2; pts.push(new THREE.Vector2(Math.max(.0001,top*Math.cos(a)),top*Math.sin(a)));}
  const curve=new THREE.SplineCurve(radii.map((r,i)=>new THREE.Vector2(i/n,r)));
  for(let i=0;i<=32;i++){const q=curve.getPoint(i/32); pts.push(new THREE.Vector2(q.y,-total*i/32));}
  for(let i=1;i<=6;i++){const a=i/6*PI/2; pts.push(new THREE.Vector2(Math.max(.0001,end*Math.cos(a)),-total-end*.6*Math.sin(a)));}
  pts.reverse();
  const g=new THREE.LatheGeometry(pts,20); const at=g.attributes.position, idx=[], wt=[];
  for(let i=0;i<at.count;i++){
    let x=at.getX(i), y=at.getY(i), z=at.getZ(i); const a=Math.atan2(x,z);
    const near=Math.exp(-Math.pow((y+L1)/.045,2)), k=1+folds*(Math.sin(y*95+Math.sin(a*3)*2.2)*.6+Math.sin(a*7+y*40)*.4)*(1+1.5*near);
    at.setXYZ(i,x*k,y,z*k);
    const w=THREE.MathUtils.smoothstep(-y,L1-.045,L1+.045); idx.push(0,1,0,0); wt.push(1-w,w,0,0);
  }
  g.computeVertexNormals();
  g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(idx,4)); g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(wt,4));
  const m=new THREE.SkinnedMesh(g,mat); m.position.copy(upper.position); m.scale.copy(upper.scale); upper.parent.add(m);
  m.castShadow=true; m.receiveShadow=true; m.frustumCulled=false;
  upper.parent.updateWorldMatrix(true,true); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton([upper,lower]));
  return m;
}
function shortLeg(hips,thigh,s,mat){
  const R=22, C=32, pos=[], nor=[], uv=[], sk=[], wt=[], index=[];
  for(let j=0;j<=R;j++){ const v=j/R, t=THREE.MathUtils.smoothstep(v,.12,.66), y=THREE.MathUtils.lerp(.074,-.142,v);
    const A=.101-.004*(1-t), B=.089, r=THREE.MathUtils.lerp(.066,.058,v), w=THREE.MathUtils.smoothstep(v,.2,.75);
    for(let i=0;i<=C;i++){ const f=i/C*PI*2, dx=Math.cos(f), dz=Math.sin(f);
      const wx=dx>0?s*A*dx:0, wz=B*dz, lx=s*(.059+dx*r), lz=dz*r;
      pos.push(THREE.MathUtils.lerp(wx,lx,t),y,THREE.MathUtils.lerp(wz,lz,t));
      const n=(dx>0?V(s*dx/A,0,dz/B):V(-s*.001,0,dz||1)).normalize().lerp(V(s*dx,0,dz),t).normalize();
      nor.push(n.x,n.y,n.z); uv.push(i/C,v); sk.push(0,1,0,0); wt.push(1-w,w,0,0); } }
  for(let j=0;j<R;j++) for(let i=0;i<C;i++){ const a=j*(C+1)+i, b=a+C+1; if(s>0) index.push(a,a+1,b, a+1,b+1,b); else index.push(a,b,a+1, a+1,b,b+1); }
  const g=new THREE.BufferGeometry(); g.setIndex(index);
  for(const [name,data,size] of [["position",pos,3],["normal",nor,3],["uv",uv,2],["skinWeight",wt,4]]) g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(sk,4));
  const m=new THREE.SkinnedMesh(g,mat.clone()); m.material.side=THREE.DoubleSide; m.frustumCulled=false; m.castShadow=true; hips.add(m);
  hips.updateWorldMatrix(true,true); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton([hips,thigh]));
  add(thigh,new THREE.TorusGeometry(.0432,.0042,12,56),mat,s*.0067,-.17,0).rotation.x=PI/2;
}
/* a trainer: mesh upper with leather panels, on a cushioned sole that curves up at the toe */
const SHOE=[[-.044,.004,.012],[-.039,.021,.045],[-.028,.029,.055],[-.008,.0315,.052],[.012,.0315,.049],[.032,.033,.037],[.052,.0345,.028],[.07,.0325,.023],[.083,.025,.017],[.092,.005,.006]];
const spring=z=>Math.max(0,z-.04)**2*4.6+Math.max(0,-.028-z)**2*7;
function shoeAt(z){ let k=0; while(k<SHOE.length-2&&z>SHOE[k+1][0]) k++; const P0=SHOE[Math.max(0,k-1)],P1=SHOE[k],P2=SHOE[k+1],P3=SHOE[Math.min(SHOE.length-1,k+2)];
  const t=THREE.MathUtils.clamp((z-P1[0])/(P2[0]-P1[0]),0,1), cr=n=>.5*(2*P1[n]+(P2[n]-P0[n])*t+(2*P0[n]-5*P1[n]+4*P2[n]-P3[n])*t*t+(3*P1[n]-P0[n]-3*P2[n]+P3[n])*t*t*t);
  return [Math.max(.002,cr(1)),Math.max(.004,cr(2))]; }
const onShoe=(z,a,out=0)=>{const [w,h]=shoeAt(z), c=Math.cos(a), s=Math.max(0,Math.sin(a)); return V(Math.sign(c)*Math.abs(c)**.68*(w+out),-.029+spring(z)+s**.8*(h+out),z);};
function sheet(R,C,at,mat){ const pos=[],uv=[],index=[];
  for(let j=0;j<=R;j++) for(let i=0;i<=C;i++){const q=at(j/R,i/C); pos.push(q.x,q.y,q.z); uv.push(i/C,j/R);}
  for(let j=0;j<R;j++) for(let i=0;i<C;i++){const a=j*(C+1)+i,b=a+C+1; index.push(a,a+1,b,a+1,b+1,b);}
  const g=new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals();
  const m=mat.clone(); m.side=THREE.DoubleSide; return [g,m]; }
const patch=(foot,mat,z0,z1,from,to,out)=>add(foot,...sheet(14,10,(v,u)=>{const z=z0+(z1-z0)*v, a=from(v); return onShoe(z,a+(to(v)-a)*u,out);},mat),0,0,0);
const slab=(foot,mat,lo,hi,out)=>add(foot,...sheet(28,24,(v,u)=>{const z=-.0455+.14*v, f=u*PI*2, c=Math.cos(f), s=Math.sin(f);
  const w=shoeAt(THREE.MathUtils.clamp(z,-.043,.0915))[0]+out, end=Math.sqrt(Math.min(1,v*11,(1-v)*11));
  return V(Math.sign(c)*Math.abs(c)**.4*w*end,(lo+hi)/2+Math.sign(s)*Math.abs(s)**.4*(hi-lo)/2+spring(z),z);},mat),0,0,0);
function sneaker(foot,accent,white){
  const mesh=cloth(0xf2f0ea), suede=std(0xc4c2bd,.95), leather=std(accent.color.getHex(),.62), lace=std(0xfbfaf6,.8), stitch=std(0x8f8d89,.9), gum=std(0x6f5a48,.9), foam=std(0xf6f4ee,.72);
  const k=v=>()=>v, ease=(e0,e1,x)=>THREE.MathUtils.smoothstep(x,e0,e1);
  add(foot,...sheet(24,20,(v,u)=>onShoe(-.044+.136*v,u*PI),mesh),0,0,0);
  for(const side of [0,1]){ const m=a=>side?PI-a:a, band=(mat,z0,z1,from,to,out)=>patch(foot,mat,z0,z1,v=>m(from(v)),v=>m(to(v)),out);
    band(leather,-.0442,-.012,k(0),v=>1.2-.55*v,.0014);                                  /* heel counter */
    band(leather,-.013,.05,v=>.06+.3*ease(.25,1,v),v=>.34+.5*ease(.2,1,v),.0011);        /* side flash */
    band(suede,.004,.05,v=>.93-.1*v,v=>1.2-.08*v,.0022);                                 /* lace panel */
    band(suede,.05,.0915,k(0),v=>.62+1.0*ease(0,.8,v),.0016);                            /* toe guard */
    tube([.008,.02,.032,.044,.05].map(z=>onShoe(z,m(.96-(z-.004)*2.2),.003)),.00055,stitch,foot,false,30);
    tube([.05,.058,.068,.078,.086].map((z,i)=>onShoe(z,m([.66,.82,1.1,1.4,PI/2][i]),.0024)),.00055,stitch,foot,false,30);
  }
  patch(foot,mesh,-.004,.022,v=>1.12,v=>PI-1.12,.0036);                                   /* tongue */
  const top=(z,x,o=.0046)=>{const [w]=shoeAt(z), a=Math.acos(Math.sign(x)*Math.min(1,Math.abs(x)/(w+o))**(1/.68)); return onShoe(z,a,o);};
  for(let i=0;i<3;i++){const z=.015+i*.0115; for(const d of [-1,1]) tube([top(z,-.0135*d,.0034),top(z+.0055,0),top(z+.0105,.0135*d,.0034)],.0022,lace,foot,false,12);}
  const knot=top(.014,0,.0062); ball(foot,.0036,lace,knot.x,knot.y,knot.z);
  for(const d of [-1,1]){ const at=(x,y,z)=>V(knot.x+d*x,knot.y+y,knot.z+z);
    tube([knot,at(.008,.006,-.003),at(.017,.004,.001),at(.012,-.001,.005),knot],.0018,lace,foot,false,30);
    tube([knot,at(.007,.001,.008),at(.014,-.006,.013)],.0017,lace,foot,false,16); }
  add(foot,new THREE.TorusGeometry(.0252,.0042,16,48),leather,0,.02,-.0095).rotation.x=PI/2+.2;
  slab(foot,foam,-.0408,-.026,.0036);                                                     /* midsole */
  slab(foot,gum,-.0452,-.039,.0028);                                                      /* outsole */
  tube([-.038,-.02,0,.02,.04,.06,.078].map(z=>V(shoeAt(z)[0]+.0037,-.033+spring(z),z)),.0008,stitch,foot,false,50);
  tube([-.038,-.02,0,.02,.04,.06,.078].map(z=>V(-shoeAt(z)[0]-.0037,-.033+spring(z),z)),.0008,stitch,foot,false,50);
}
const bone=(parent,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);parent.add(b);return b;};
const tube=(pts,r,mat,parent,taper=false,seg=20)=>{const c=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(c,Math.ceil(seg*.6),r,5,false);
  if(taper){const p=g.attributes.position;seg=Math.ceil(seg*.6);for(let i=0;i<=seg;i++){const mid=c.getPointAt(i/seg),k=Math.max(.12,1-Math.pow(i/seg,2.2));
    for(let j=0;j<=5;j++){const at=i*6+j;const v=V(p.getX(at),p.getY(at),p.getZ(at)).sub(mid).multiplyScalar(k).add(mid);p.setXYZ(at,v.x,v.y,v.z);}}g.computeVertexNormals();}
  return add(parent,g,mat);};

/* head: radii of the skull */
const RX=.096,RY=.118,RZ=.102;
/** Where the face surface is for a point x,y on the front of the head. */
let JAW=.2;
const narrow=y=>{if(y>=0) return 1; const t=Math.min(1,-y/(RY*.93)); return 1-JAW*t*t*t+.035*Math.sin(PI*t);};
const faceZ=(x,y)=>RZ*Math.sqrt(Math.max(0,1-Math.pow(x/(RX*narrow(y)),2)-Math.pow(y/(y<0?RY*.93:RY),2)));
function skull(){const g=new THREE.SphereGeometry(1,48,36);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getY(i), y=u*(u<0?RY*.93:RY);p.setXYZ(i,p.getX(i)*RX*narrow(y),y,p.getZ(i)*RZ);}g.computeVertexNormals();return g;}
/** A point on the hair surface: `a` goes round the head from the front, `e` up from the middle. */
const onHead=(a,e,lift=1.07)=>V(Math.sin(a)*Math.cos(e)*RX*lift,Math.sin(e)*RY*lift+.006,Math.cos(a)*Math.cos(e)*RZ*lift-.004);

function makeEar(g,s,skin,shade){
  g.scale.x=s; const at=(u,y,x)=>V(x,y,-u);
  const o=new THREE.Shape(); o.moveTo(-.007,.01); o.bezierCurveTo(-.006,.024,.014,.027,.016,.009); o.bezierCurveTo(.017,-.003,.008,-.008,.006,-.015);
  o.bezierCurveTo(.004,-.025,-.008,-.024,-.008,-.012); o.lineTo(-.007,.01);
  const plate=add(g,new THREE.ExtrudeGeometry(o,{depth:.003,bevelEnabled:true,bevelThickness:.0035,bevelSize:.0028,bevelSegments:5,curveSegments:24}),skin,0,0,0); plate.rotation.y=PI/2;
  tube([at(-.006,.01,.006),at(-.002,.0205,.0085),at(.008,.0215,.0092),at(.0145,.012,.0092),at(.0135,0,.0085),at(.0075,-.008,.0072),at(.004,-.014,.0062)],.0031,skin,g,false,40);
  const bowl=ball(g,.0085,shade,.0052,-.001,-.0018,.3,1.15,.8); bowl.castShadow=false;
  tube([at(.004,.012,.0072),at(.0085,.004,.0082),at(.005,-.006,.0074)],.0022,skin,g,false,20);
  ball(g,.0042,skin,.0068,-.004,.0046,.8,1.15,.85);
}
function face(head,L){
  const skin=L.skin, iris=tex(512,256,(g,w,h)=>{g.fillStyle="#fdfbf9";g.fillRect(0,0,w,h);const x=w/2,y=h/2;
    const r=g.createRadialGradient(x,y+9,4,x,y,53);r.addColorStop(0,"#b0713a");r.addColorStop(.7,"#7a4520");r.addColorStop(1,"#2b140a");
    g.fillStyle=r;g.beginPath();g.arc(x,y,53,0,7);g.fill();g.fillStyle="#140906";g.beginPath();g.arc(x,y,26,0,7);g.fill();
    g.fillStyle="#fff";g.beginPath();g.arc(x-15,y-17,12,0,7);g.fill();g.beginPath();g.arc(x+17,y+15,5,0,7);g.fill();});
  const eyes=[], R=.0226;
  const glow=tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,"rgba(226,95,85,.55)");r.addColorStop(1,"rgba(226,95,85,0)");g.fillStyle=r;g.fillRect(0,0,64,64);});
  const rim=(r,a,b)=>Array.from({length:13},(_,i)=>{const f=a+(b-a)*i/12; return V(Math.sin(f)*r,0,Math.cos(f)*r);});
  for(const s of [-1,1]){
    const x=s*.036,y=-.008,z=faceZ(x,y)-.0122;
    const eye=add(head,new THREE.SphereGeometry(R,48,32),std(0xffffff,.15,{map:iris,emissive:0xffffff,emissiveMap:iris,emissiveIntensity:.16,clearcoat:.6}),x,y,z); eye.rotation.y=-PI/2; eye.castShadow=false;
    const lid=add(head,new THREE.SphereGeometry(R*1.07,48,16,0,PI*2,0,PI/2),skin,x,y,z); eyes.push(lid);
    tube(rim(R*1.085,L.hoops?-1.15:-.95,L.hoops?1.15:.95),L.hoops?.0021:.0009,L.lash,lid,true===false,24);
    if(L.hoops) tube([V(s*R*.95,0,R*.5),V(s*R*1.3,.004,R*.45)],.0016,L.lash,lid,true,8);
    const low=add(head,new THREE.SphereGeometry(R*1.05,48,16,0,PI*2,PI/2,PI/2),skin,x,y,z); low.rotation.x=.86; low.castShadow=false;
    const by=L.hoops?[.028,.034,.028]:[.0275,.0295,.0285];
    tube([[-.019,.0022],[0,.0026],[.023,.0018]].map(([dx,o],i)=>V(x+s*dx,by[i],faceZ(x+s*dx,by[i])+o)),L.hoops?.0021:.0034,L.brow,head,false,16);
    const ear=joint(head,s*RX*.95,-.012,-.004); ear.rotation.y=-s*.42; makeEar(joint(ear,0,0,0),s,skin,L.blushIn);
    if(L.hoops) add(ear,new THREE.TorusGeometry(.015,.002,12,40),std(0xffc933,.25,{metalness:1}),s*.008,-.036,.002);
        if(L.hoops){ const cheek=add(head,new THREE.PlaneGeometry(.042,.03),new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.7}),s*.052,-.037,faceZ(.052,-.037)+.0022); cheek.lookAt(cheek.getWorldPosition(V(0,0,0)).add(V(s*.052/(RX*RX),-.037/(RY*RY),faceZ(.052,-.037)/(RZ*RZ)).normalize())); cheek.castShadow=false; cheek.receiveShadow=false; }
  }
  ball(head,.0095,skin,0,-.03,faceZ(0,-.03)-.001,1.05,.82,1);
  for(const s of [-1,1]) ball(head,.0052,skin,s*.0075,-.0325,faceZ(.0075,-.0325)-.0005,1,.8,.9);
  const my=-.056, on=(x,y,o=.0014)=>V(x,y,faceZ(x,y)+o);
  /* two mouths: a relaxed closed one, and an open smile for saying hello */
  const centre=V(0,my,faceZ(0,my)), smile=joint(head,centre.x,centre.y,centre.z), grin=joint(smile,-centre.x,-centre.y,-centre.z);
  const shape=new THREE.Shape(); shape.moveTo(-.022,.004); shape.quadraticCurveTo(0,-.026,.022,.004); shape.quadraticCurveTo(0,-.002,-.022,.004);
  const mg=new THREE.ShapeGeometry(shape,32); const mp=mg.attributes.position; for(let i=0;i<mp.count;i++) mp.setZ(i,faceZ(mp.getX(i),my+mp.getY(i))+.0012); mg.computeVertexNormals();
  add(grin,mg,std(0x6e1f2b,.65),0,my,0).castShadow=false;
  tube([on(-.0165,my+.0015),on(0,my-.0028,.002),on(.0165,my+.0015)],.0024,std(0xfbf6f2,.3),grin);
  tube([on(-.023,my+.0052),on(-.012,my+.0022,.002),on(0,my+.0016,.0022),on(.012,my+.0022,.002),on(.023,my+.0052)],.0018,L.lip,grin,false,24);
  tube([on(-.022,my+.0042),on(-.012,my-.0095,.0018),on(0,my-.0128,.002),on(.012,my-.0095,.0018),on(.022,my+.0042)],.0027*(L.hoops?1:.7),L.lip,grin,false,24);
  const calm=joint(head,0,0,0);
  tube([on(-.016,my+.0019),on(-.007,my+.0012,.002),on(0,my+.0002,.0022),on(.007,my+.0012,.002),on(.016,my+.0019)],.0017,L.lip,calm,false,24);
  tube([on(-.0125,my-.0022),on(-.006,my-.0047,.0019),on(0,my-.0052,.002),on(.006,my-.0047,.0019),on(.0125,my-.0022)],.0021*(L.hoops?1.15:.85),L.lip,calm,false,24);
  tube([on(-.0163,my+.0019,.0026),on(0,my-.0019,.0036),on(.0163,my+.0019,.0026)],.0006,std(0x8a3f3c,.7),calm,false,16);
  head.userData.mouth={smile,calm}; smile.visible=false;
  return eyes;
}

/** Hair is a close cap under many separate tapered locks, so the light catches it like strands. */
function cap(head,mat,back){
  const g=new THREE.SphereGeometry(1,56,40);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i); const a=Math.atan2(x,z), side=THREE.MathUtils.smoothstep(Math.abs(a),.62,1.5);
    const line=THREE.MathUtils.lerp(.5-.05*Math.sin(a*3.1+.6)-.1*a*a,back,side);
    if(y<line){const r=Math.sqrt(x*x+z*z)||1, k=Math.sqrt(1-line*line)/r; x*=k; z*=k; y=line;}
    const k=1.066+.006*Math.sin(x*41)*Math.sin(z*37);
    p.setXYZ(i,x*RX*k,y*RY*k+.004,z*RZ*k-.003);}
  g.computeVertexNormals(); add(head,g,mat);
}
function boyHair(head){
  const mats=[0x1c141c,0x2a1d24,0x140e16,0x35262e].map(c=>std(c,.5,{sheen:.4,sheenColor:new THREE.Color(0x8d748a),sheenRoughness:.4}));
  const line=a=>{const s=Math.abs(a); return s<1.35?THREE.MathUtils.lerp(.55,.16,THREE.MathUtils.smoothstep(s,.55,1.3)):THREE.MathUtils.lerp(.16,-.34,THREE.MathUtils.smoothstep(s,1.75,2.5));};
  const g=new THREE.SphereGeometry(1,56,40);const q=g.attributes.position;
  for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i); const l=line(Math.atan2(x,z));
    if(y<l){const r=Math.sqrt(x*x+z*z)||1, k=Math.sqrt(1-l*l)/r; x*=k; z*=k; y=l;}
    q.setXYZ(i,x*RX*1.05,y*RY*1.05+.003,z*RZ*1.05-.002);}
  g.computeVertexNormals(); add(head,g,std(0x1c141c,.95,{envMapIntensity:.25,specularIntensity:.15}));
  for(let i=0;i<620;i++){
    const a=(rnd()*2-1)*PI, l=Math.asin(line(a)), e=l+.015+rnd()*(1.5-l-.015), top=THREE.MathUtils.smoothstep(e,.6,1.0);
    const quiff=top*Math.max(0,Math.cos(a));
    const start=onHead(a,e,1.045), mid=onHead(a-.16*top,e-.02+.04*top,1.07+.07*top+.07*quiff), end=onHead(a-.34*top-.04,e-.13+.04*quiff,1.05+.06*top+.08*quiff);
    tube([start,mid,end],.0034+rnd()*.0022,mats[i%4],head,true,8);
  }
}
function girlHair(head){
  const mats=[0x3a1f12,0x4a2917,0x2b160c,0x5d3720].map(c=>std(c,.45,{sheen:.7,sheenColor:new THREE.Color(0xc98d62),sheenRoughness:.35}));
  cap(head,mats[0],-.45);
  for(let i=0;i<190;i++){
    const s=i%2?1:-1, a=rnd()*PI*2, root=onHead(a,.05+rnd()*.75*(Math.cos(a)>.3?.4:1),1.065);
    if(Math.cos(a)>.3) root.copy(onHead(a,.5+rnd()*.35,1.07));
    const bun=V(s*.066,.108,-.016), mid=root.clone().lerp(bun,.5).normalize(); mid.set(mid.x*RX*1.15,mid.y*RY*1.13+.006,mid.z*RZ*1.15);
    if(Math.sign(root.x)===s||Math.abs(root.x)<.02) tube([root,mid,bun],.0028,mats[i%4],head,true,12);
  }
  for(const s of [-1,1]){
    const bun=joint(head,s*.077,.127,-.018); ball(bun,.04,mats[0],0,0,0);
    for(let i=0;i<70;i++){const u=rnd()*PI*2,w=Math.acos(2*rnd()-1);const m=add(bun,new THREE.TorusGeometry(.011+rnd()*.005,.0038,4,9,PI*1.6),mats[i%4],Math.sin(w)*Math.cos(u)*.042,Math.cos(w)*.042,Math.sin(w)*Math.sin(u)*.042);m.lookAt(bun.getWorldPosition(V(0,0,0)).add(m.position.clone().multiplyScalar(3)));m.rotateZ(rnd()*6);}
    add(bun,new THREE.TorusGeometry(.031,.006,10,32),std(0xff5fa8,.5),-s*.022,-.026,.004).rotation.set(PI/2,s*.7,0);
    tube([onHead(s*.75,.72,1.09),onHead(s*1.08,.3,1.12),onHead(s*1.08,-.02,1.17),V(s*.1,-.026,.042),V(s*.099,-.04,.047)],.0042,mats[1],head,true,28);
  }
  const pink=std(0xff4fa3,.4); for(let i=0;i<5;i++) tube([onHead(.05+i*.05,1.25,1.085),onHead(.55+i*.05,.85,1.1),onHead(.98+i*.03,.45,1.11),onHead(1.2+i*.02,.02,1.14)],.0022,pink,head,true,24);
}

const PEOPLE={
  m1:{phones:true,bag:0x9ad61f,skin:0xffd3b5,top:0x6a3fe0,pant:"#2b3148",pantHi:"#56618a",pantLo:"#151a2c",shoe:0xc6ff3d,hair:boyHair,girl:false},
  f1:{bag:0xff6fb4,skin:0xeaae86,top:0x26222f,pant:"#4f7bc0",pantHi:"#a9c6ee",pantLo:"#2c4a80",shoe:0xff6fb4,hair:girlHair,girl:true},
  /* a child with no character chosen */
  none:{bag:0x2f9e44,skin:0xe8b18a,top:0xf06400,pant:"#2f4a7d",pantHi:"#6f8fc4",pantLo:"#1a2b4d",shoe:0x3b82f6,hair:boyHair,girl:false}};

const looks=m=>[m.type,m.color?.getHex(),m.roughness,m.metalness,m.map?.uuid,m.emissive?.getHex(),m.side,m.transparent,m.opacity,m.depthWrite].join();
/** Joins the still pieces that move together. `keep` are meshes that move or change by themselves. */
function merge(root,keep){
  const parents=[]; root.traverse(o=>{if(o.children.length>1) parents.push(o);});
  for(const parent of parents){
    const same=new Map();
    for(const m of parent.children) if(m.isMesh&&!m.isSkinnedMesh&&!m.children.length&&!keep.includes(m)){const key=looks(m.material); (same.get(key)??same.set(key,[]).get(key)).push(m);}
    for(const list of same.values()){ if(list.length<2) continue;
      const parts=list.map(m=>{m.updateMatrix(); const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(); g.applyMatrix4(m.matrix);
        for(const name of Object.keys(g.attributes)) if(!["position","normal","uv"].includes(name)) g.deleteAttribute(name);
        if(!g.attributes.uv) g.setAttribute("uv",new THREE.Float32BufferAttribute(g.attributes.position.count*2,2));
        g.clearGroups(); return g;});
      const joined=mergeGeometries(parts); if(!joined) continue;
      parent.add(new THREE.Mesh(joined,list[0].material));
      for(const m of list){parent.remove(m); m.geometry.dispose();}
      for(const g of parts) g.dispose();
    }
  }
}

function build(P){
  JAW=P.girl?.2:.11;
  const skinMap=tex(64,64,(g,w,h)=>{g.fillStyle="#"+new THREE.Color(P.skin).getHexString();g.fillRect(0,0,w,h);});
  const L={skin:std(P.skin,.55,{sheen:.35,sheenColor:new THREE.Color(0xff9a86),clearcoat:.08,clearcoatRoughness:.5}),
    lash:std(0x1d100c,.7),lip:std(P.girl?0xbd5c58:0xc08270,.42,{clearcoat:.35}), brow:std(P.girl?0x3a2014:0x241a1e,.8),hoops:P.girl,
    blush:std(0xe2705f,.8,{transparent:true,opacity:.3,depthWrite:false}),blushIn:std(0xbd7058,.7)};
  const top=cloth(P.top,weave("#"+new THREE.Color(P.top).getHexString(),"#ffffff","#000000",3,2)), jeans=cloth(new THREE.Color(P.pant).getHex(),weave(P.pant,P.pantHi,P.pantLo,2,3));
  const rib=cloth(P.top), white=std(0xf4f2ee,.55), shoe=std(P.shoe,.42,{clearcoat:.3}), dark=std(0x1a1722,.4);
  const root=new THREE.Group(), hips=joint(root,0,.478,0), legs=[], arms=[];
    for(const s of [-1,1]){
    const thigh=bone(hips,s*.05,-.01,0); thigh.scale.set(1.34,.76,1.34); 
    const shin=bone(thigh,0,-.265,0); bendy(thigh,shin,.265,.255,[.038,.035,.0285,.0318,.0305,.0245,.0212],L.skin,0);
    shortLeg(hips,thigh,s,jeans);
    { ball(shin,.0165,L.skin,0,.002,.0212,1.05,1.12,.66);
      const line=L.skin.clone(); line.color.multiplyScalar(.9);
      tube([V(-.0135,-.017,.0262),V(-.006,-.0215,.0292),V(.006,-.0215,.0292),V(.0135,-.017,.0262)],.0009,line,shin,false,20); }
    add(shin,limb(.042,[.0252,.024]),white,0,-.232,0); add(shin,new THREE.TorusGeometry(.0248,.0022,10,40),white,0,-.232,0).rotation.x=PI/2;
    const foot=joint(shin,0,-.282,0);
    sneaker(foot,shoe,white);
    legs.push({thigh,shin,foot});
  }
  if(P.girl){ const skirt=add(hips,lathe([[-.118,.152],[-.07,.136],[-.02,.116],[.03,.103],[.07,.092]],.014,96),jeans); skirt.scale.z=.9; skirt.material=jeans.clone(); skirt.material.side=THREE.DoubleSide;
    add(hips,new THREE.TorusGeometry(.152,.0045,10,80),skirt.material,0,-.115,0).rotation.set(PI/2,0,0); hips.children[hips.children.length-1].scale.y=.9; }
  const spine=joint(hips,0,.045,0); spine.scale.set(1.12,.96,1.16);
  const trunk=add(spine,lathe([[0,.095],[.028,.108],[.085,.106],[.14,.106],[.19,.104],[.228,.097],[.258,.083],[.286,.062],[.312,.034]],.005,72),top); trunk.scale.z=.84;
  const band=add(spine,new THREE.TorusGeometry(.096,.016,20,72),rib,0,.014,0); band.rotation.x=PI/2; band.scale.y=.84;
  const collar=add(spine,new THREE.TorusGeometry(.043,.0085,14,56),rib,0,.303,.004); collar.rotation.x=PI/2+.2;
  if(P.girl){const h=new THREE.Shape();h.moveTo(0,-.022);h.bezierCurveTo(-.04,.004,-.018,.032,0,.012);h.bezierCurveTo(.018,.032,.04,.004,0,-.022);
    add(spine,new THREE.ExtrudeGeometry(h,{depth:.004,bevelEnabled:true,bevelSize:.002,bevelThickness:.002}),std(0xff4f9d,.35),.04,.19,.089).rotation.y=.42;}
  else if(P.phones){const set=joint(spine,0,.285,.004); const band2=add(set,new THREE.TorusGeometry(.078,.008,10,48,PI*1.35),dark,0,0,0); band2.rotation.set(-PI/2-.25,0,PI*.825);
    for(const s of [-1,1]){const cup=add(set,new THREE.CylinderGeometry(.031,.031,.022,32),dark,s*.066,-.022,.062);cup.rotation.set(PI/2-.3,0,s*.35);ball(cup,.022,std(0xc6ff3d,.35),0,.012,0,1,.35,1);}}
  /* a school backpack, with a strap over each shoulder */
  const bagMat=cloth(P.bag), trim=std(P.girl?0x6d2a75:0x2b2350,.55);
  const bag=joint(spine,0,.15,-.092);
  add(bag,new RoundedBoxGeometry(.172,.2,.088,6,.038),bagMat,0,0,-.044);
  add(bag,new RoundedBoxGeometry(.132,.092,.034,6,.016),bagMat,0,-.038,-.096);
  tube([V(-.05,.004,-.114),V(0,.01,-.117),V(.05,.004,-.114)],.0036,trim,bag);
  tube([V(-.062,.052,-.084),V(0,.064,-.09),V(.062,.052,-.084)],.0036,trim,bag);
  add(bag,new THREE.TorusGeometry(.022,.0055,10,28,PI),trim,0,.098,-.044);
  if(P.girl) ball(bag,.014,std(0xffffff,.4),.052,-.07,-.12); else add(bag,new RoundedBoxGeometry(.03,.02,.006,3,.003),std(0x6a3fe0,.5),0,-.046,-.116);
  for(const s of [-1,1]) tube([V(s*.052,.232,-.104),V(s*.064,.287,-.052),V(s*.064,.292,.016),V(s*.064,.25,.07),V(s*.066,.18,.082),V(s*.074,.11,.082),V(s*.094,.07,.03),V(s*.078,.066,-.1)],.0095,trim,spine,false,60);
  for(const s of [-1,1]){
    ball(spine,.038,top,s*.072,.226,0,1.1,1,1.05); const arm=bone(spine,s*.097,.224,0); arm.scale.set(1.3,.95,1.3); 
    const fore=bone(arm,0,-.155,0); bendy(arm,fore,.155,.128,[.026,.026,.023,.022,.023,.02,.0175],L.skin,0);
    add(arm,limb(.082,[.034,.037,.035],.006),top); add(arm,new THREE.TorusGeometry(.035,.0048,12,40),rib,0,-.084,0).rotation.x=PI/2;
    const hand=joint(fore,0,-.128,0); hand.scale.setScalar(1.08);
    add(hand,lathe([[.008,.015],[-.006,.0178],[-.022,.0245],[-.036,.0245],[-.043,.017],[-.046,.0001]],0,32),L.skin).scale.set(.66,1,1);
    [.026,.032,.031,.024].forEach((len,i)=>{const f=joint(hand,0,-.037,(i-1.5)*.0122); f.rotation.set(-(i-1.5)*.17,0,-s*(.1+i*.04));
      add(f,limb(len,[.0064,.0058,.005]),L.skin);});
    const thumb=joint(hand,-s*.004,-.01,.018); thumb.rotation.set(-.85,0,-s*.2); add(thumb,limb(.026,[.0078,.0064,.0056]),L.skin);
    arms.push({arm,fore,hand,s});
  }
  root.userData.bag=bag;
  const neck=joint(spine,0,.29,0); add(neck,limb(.055,[.031,.033]),L.skin,0,.058,0);
  const head=joint(neck,0,.175,.006); head.scale.set(1.53/1.12,1.53/.96,1.53/1.16); head.position.y=.19; add(head,skull(),L.skin);
  head.name="head"; const lids=face(head,L); P.hair(head);
  const blob=add(root,new THREE.PlaneGeometry(.5,.3),new THREE.MeshBasicMaterial({map:tex(128,128,(g)=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,"rgba(23,20,38,.5)");r.addColorStop(1,"rgba(23,20,38,0)");g.fillStyle=r;g.fillRect(0,0,128,128);}),transparent:true,depthWrite:false}),0,.002,0); blob.rotation.x=-PI/2; blob.castShadow=false;
  root.visible=false; merge(root,[...lids,blob]);
  return {root,hips,spine,neck,head,legs,arms,lids};
}

const mix=(a,b,w)=>a+(b-a)*w, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>t*t*(3-2*t);
/* One running stride recorded from a person (CMU motion capture, subject 9, trial 1). Angles in radians. */
const STRIDE={"hip":[0.4095,0.3835,0.3325,0.262,0.1772,0.0823,-0.016,-0.1155,-0.2165,-0.3231,-0.4421,-0.5546,-0.6095,-0.5937,-0.551,-0.5031,-0.4416,-0.3677,-0.2882,-0.2026,-0.1031,0.0122,0.1368,0.2659,0.3903,0.4963,0.579,0.6409,0.6841,0.7094,0.7151,0.7022,0.676,0.6387,0.5958,0.5535,0.5106,0.4688,0.4377,0.421],"knee":[0.6197,0.7011,0.7379,0.7402,0.7178,0.6745,0.6146,0.5416,0.4538,0.3427,0.201,0.0702,0.0529,0.1754,0.3513,0.5328,0.7266,0.9303,1.134,1.3293,1.5114,1.6744,1.8065,1.8964,1.938,1.9312,1.8813,1.7959,1.6806,1.5381,1.3709,1.1842,0.9863,0.7924,0.6239,0.4988,0.4202,0.3894,0.4205,0.5106],"foot":[1.2408,1.2136,1.1876,1.1548,1.1092,1.0435,0.9482,0.8225,0.6611,0.4699,0.2745,0.1117,0.0264,-0.0205,-0.1121,-0.2457,-0.3942,-0.5387,-0.6544,-0.7356,-0.7846,-0.7941,-0.7476,-0.65,-0.5247,-0.3757,-0.1981,-0.0026,0.1919,0.384,0.5786,0.7654,0.9328,1.0792,1.2063,1.2997,1.3332,1.3115,1.2803,1.2623],"arm":[-0.5232,-0.4346,-0.3399,-0.2531,-0.1843,-0.1342,-0.0998,-0.0772,-0.0617,-0.0522,-0.051,-0.0564,-0.0668,-0.086,-0.1157,-0.1539,-0.1981,-0.2424,-0.2835,-0.3264,-0.3758,-0.4309,-0.4876,-0.5394,-0.5839,-0.6233,-0.6596,-0.6937,-0.7259,-0.7567,-0.7846,-0.807,-0.8206,-0.8222,-0.8111,-0.7882,-0.7555,-0.7144,-0.6633,-0.5997],"elbow":[1.6884,1.7105,1.7254,1.7393,1.7597,1.7876,1.82,1.851,1.8756,1.8918,1.9006,1.9027,1.8957,1.8796,1.8548,1.8187,1.7707,1.7123,1.6483,1.589,1.5408,1.5052,1.4823,1.467,1.4603,1.4674,1.4847,1.5051,1.525,1.543,1.5587,1.5744,1.5899,1.6023,1.6086,1.6089,1.6098,1.6179,1.6362,1.6618],"lean":0.2291,"flat":1.3349,"bob":[-0.0172,-0.0307,-0.0407,-0.0463,-0.0472,-0.0404,-0.0312,-0.0186,-0.0063,0.0066,0.0178,0.0289,0.0387,0.0427,0.0433,0.0384,0.033,0.0236,0.0108,-0.005,-0.0172,-0.0307,-0.0407,-0.0463,-0.0472,-0.0404,-0.0312,-0.0186,-0.0063,0.0066,0.0178,0.0289,0.0387,0.0427,0.0433,0.0384,0.033,0.0236,0.0108,-0.005],"stride":3.012};
function at(k,t){ t=((t%1)+1)%1*k.length; const i=Math.floor(t), f=t-i; return k[i%k.length]*(1-f)+k[(i+1)%k.length]*f; }
/** How high the hips must be for the lower foot to touch the ground. */
const ground=t=>Math.max(...[0,.5].map(o=>{const h=at(STRIDE.hip,t+o),k=at(STRIDE.knee,t+o); return .063+.2014*Math.cos(h)+.214*Math.cos(h-k);}));
const BASE=(()=>{const s=[...Array(80).keys()].map(i=>[ground(i/80),ground(i/80)-at(STRIDE.bob,i/80)*.415]).sort((x,y)=>y[0]-x[0]).slice(0,40); return s.reduce((n,x)=>n+x[1],0)/s.length;})();
/* Seconds to run on and to run off: the same on every screen, so a wider one only means a faster run. */
const RUN_IN=2, RUN_OFF=1.7;
/** How far along a move is (0 to 1) when `u` of its time has gone. */
const PATHS={
  in:(u)=>{const a=.65, v=2/(1+a); return u<a?v*u:v*(u-(u-a)**2/(2*(1-a)));},
  off:(u)=>{const b=.25, v=1/(1-b/2); return u<b?v*u*u/(2*b):v*(u-b/2);},
  step:(u)=>u*u*(3-2*u),
};

/**
 * Draws the picked children into `host`. `select` takes everyone now picked, `runOff` sends them away and then
 * calls `done`, and `dispose` frees the graphics memory (and cancels a `done` still on its way).
 * Throws if the device cannot draw 3D.
 */
export function createStage(host) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.toneMapping=THREE.NeutralToneMapping; host.appendChild(renderer.domElement);
  const scene=new THREE.Scene(), pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment();
  const env=pmrem.fromScene(room,.04); scene.environment=env.texture; scene.environmentIntensity=.55; pmrem.dispose(); room.dispose();
  const camera=new THREE.PerspectiveCamera(16,1,.1,60);
  scene.add(new THREE.HemisphereLight(0xdcefff,0xffd9b8,1.05));
  const sun=new THREE.DirectionalLight(0xfff0dc,2.1); sun.position.set(-.5,5,1.6); scene.add(sun);
  const backLight=new THREE.DirectionalLight(0xbcd8ff,1.3); backLight.position.set(2.5,1.8,-2.5); scene.add(backLight);

  const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const kids=new Map(), puffs=[];
  let picked=[], W=4, leaving=null, gone=false, running=false, last=0, clock=0;

  const puffTex=tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,"rgba(214,186,160,.9)");r.addColorStop(1,"rgba(214,186,160,0)");g.fillStyle=r;g.fillRect(0,0,64,64);});
  function puff(x){ for(let i=0;i<10;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false}));
    s.position.set(x+(rnd()-.5)*.16,.02+rnd()*.03,.05+rnd()*.08); scene.add(s); puffs.push({s,age:0,vx:(i%2?1:-1)*(.12+rnd()*.2),vy:.04+rnd()*.1});}}
  /** Starts a move. `enter` comes on already at speed, `exit` leaves without slowing down. */
  function send(c,to,{enter=false,exit=false,delay=0}={}){
    const dist=Math.abs(to-c.x), path=exit?"off":enter||c.v>.5?"in":"step";
    const time=exit?RUN_OFF:enter?RUN_IN:Math.min(RUN_IN,.35+dist/1.1);
    c.m={from:c.x,to,dist,gone:0,t:0,time,path,exit,delay}; c.dir=to<c.x?-1:1; c.wave=0;
    if(enter){c.run=1; c.root.rotation.y=c.dir*1.3;}
  }
  function travel(c,dt){
    const m=c.m; if(!m){c.v=0; return;}
    if(still){c.x=m.to; m.gone=m.dist;}
    else if(m.delay>0){m.delay-=dt; return;}
    else{
      m.t=Math.min(m.time,m.t+dt);
      const gone=m.dist*PATHS[m.path](m.t/m.time), step=Math.max(0,gone-m.gone);
      m.gone=gone; c.x=m.from+gone*c.dir; c.v=dt>0?step/dt:c.v;
      /* a faster run takes longer strides as well as quicker ones */
      c.phase+=step/(mix(.55,1.2,c.run)*Math.sqrt(Math.max(1,m.dist/m.time/1.4)));
    }
    if(m.gone>=m.dist-.002){
      c.x=m.to; c.m=null; c.v=0;
      if(c.on&&!c.leaving){ if(!still){c.wave=GREET; c.settle=.55; puff(c.x);} }
      else {c.on=false; c.root.visible=false;}
    }
  }

  const GREET=2.1;
  /** Moves a value a share of the way to its target, the same at any frame rate. */
  const toward=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-dt*rate));
  function pose(c,time,dt){
    const w=c.run, v=1-w, ph=c.phase;
    c.off??=rnd()*6; c.gaze??={x:0,y:0,tx:0,ty:0,next:0}; c.ready??=0; c.smooth??=null;
    const o=c.off, left=c.m?c.m.dist-c.m.gone:0;
    const facing=c.m&&(c.m.exit||left>.14)?c.dir*1.3:0;
    const turning=clamp(Math.abs(facing-c.root.rotation.y)/.9,0,1)*v;
    c.ready=toward(c.ready,c.m&&c.m.exit&&c.m.delay>0?1:0,14,dt);
    const crouch=c.ready*v, settle=c.settle>0?Math.sin((1-c.settle/.55)*PI)*(c.settle/.55)*1.6:0;
  
    /* the greeting: crouch, jump with both arms up, land softly and lower the arms */
    const greeting=c.wave>0&&!c.m, age=greeting?GREET-c.wave-c.late:0;
    const dip=!greeting?0:age<.28?ease(clamp(age/.28,0,1)):1-ease(clamp((age-.28)/.1,0,1));
    const flight=greeting?clamp((age-.34)/.54,0,1):0, air=Math.sin(PI*flight);
    const height=4*flight*(1-flight)*.17;
    const land=greeting?Math.sin(PI*clamp((age-.86)/.36,0,1)):0;
    const raise=greeting?ease(clamp((age-.27)/.2,0,1))*(1-ease(clamp((age-1.3)/.5,0,1))):0;
    c.jump=height;
  
    /* relaxed by default; a smile while saying hello, which fades a moment later */
    if(greeting&&age>.15) c.happy=1; else c.happy=Math.max(0,(c.happy||0)-dt);
    c.grin=toward(c.grin||0,c.happy>0?1:0,9,dt);
    c.mouth??=c.root.getObjectByProperty("name","head").userData.mouth;
    c.mouth.smile.visible=c.grin>.25; c.mouth.calm.visible=!c.mouth.smile.visible; c.mouth.smile.scale.y=mix(.35,1,clamp((c.grin-.25)/.75,0,1));
  
    /* standing: weight rolls from one leg to the other */
    const shift=Math.tanh(Math.sin(time*.66+o)*2.4)*v*(1-crouch), breath=Math.sin(time*2.1+o);
    const hipX=shift*.017, hipZ=-shift*.045;
  
    let lowest=0;
    c.legs.forEach((leg,i)=>{
      const t=ph+(i?0:.5), side=i?1:-1;
      const loose=Math.max(0,-shift*side)*.26;
      const shuffle=turning*Math.max(0,Math.sin(time*15+(i?0:PI)))*.75;
      const bend=v*(.05+loose*(1-raise)+shuffle+crouch*(i?.75:.45)+settle*.34+dip*.85+land*.7+air*(i?.6:.42));
      const hip=w*at(STRIDE.hip,t)+bend*.5+v*crouch*(i?.12:-.3);
      const knee=w*at(STRIDE.knee,t)+bend;
      const roll=v*((i?.035:-.035)-hipZ-hipX/.42);
      leg.thigh.rotation.set(-hip,0,roll); leg.shin.rotation.x=knee;
      leg.foot.rotation.set(-w*(at(STRIDE.foot,t)-STRIDE.flat)-(knee-hip)+v*air*.6,v*side*.16,-(roll+v*hipZ));
      lowest=Math.max(lowest,.2014*Math.cos(hip)+.214*Math.cos(hip-knee));
    });
    c.hips.position.x=hipX;
    c.hips.position.y=mix(.063+lowest,Math.max(.063+lowest,BASE+at(STRIDE.bob,ph)*.415),w)+height;
    const beat=Math.cos(2*PI*(ph+.05));
    c.hips.rotation.set(0,-w*.1*beat+shift*.05,hipZ);
    c.spine.rotation.set(w*STRIDE.lean*.9+v*(.01+breath*.012)+crouch*.34+settle*.1+dip*.2+land*.14-raise*.07, w*.19*beat+shift*.04, -hipZ*1.35);
    c.spine.scale.y=.96*(1+v*breath*.008);
    c.neck.rotation.set(-w*.14-crouch*.22-settle*.06,-w*.07*beat,0);
  
    const bag=c.root.userData.bag, jolt=w*Math.sin(4*PI*ph-.9);
    bag.position.y=.15+jolt*.009-air*.012+land*.01; bag.rotation.x=w*.05+jolt*.06+air*.14-land*.08;
    const want=c.arms.map((arm,i)=>{
      const s=arm.s, t=ph+(i?0:.5);
      let ax=mix(.03+Math.sin(time*1.6+o+i*2)*.03+crouch*(i?-.5:.6)-settle*.28+dip*.75+land*.1, .1-at(STRIDE.arm,t)*1.1, w);
      let az=s*(mix(.12+breath*.018+dip*.12,.15,w)+Math.max(0,shift*s)*.04);
      let ex=mix(-.24-Math.sin(time*1.2+o+i)*.05-crouch*.8-settle*.2-dip*.35,-at(STRIDE.elbow,t),w), ez=-s*w*.22;
      ax=mix(ax,-.18,raise); az=mix(az,s*2.55,raise); ex=mix(ex,-.12,raise); ez=mix(ez,s*(.22+Math.sin(age*16)*.08),raise);
      return [ax,az,ex,ez,s*mix(mix(.55,1.5,raise),0,w)];
    });
    c.smooth??=want.map(a=>[...a]);
    c.arms.forEach((arm,i)=>{
      const a=c.smooth[i].map((v0,k)=>c.smooth[i][k]=toward(v0,want[i][k],26,dt));
      arm.arm.rotation.set(a[0],0,a[1]); arm.fore.rotation.set(a[2],0,a[3]); arm.hand.rotation.set(0,a[4],0);
    });
  
    /* looking about: mostly at the parent, sometimes at the friend */
    const g=c.gaze;
    if(time>g.next){ g.next=time+1.5+rnd()*2.6; const pick=rnd(), friend=[...kids.values()].find(k=>k!==c&&k.on);
      g.tx=0; g.ty=0;
      if(!greeting&&friend&&pick<.3){ g.ty=Math.sign(friend.x-c.x)*.55; }
      else if(!greeting&&pick<.55){ g.ty=(rnd()-.5)*.6; g.tx=(rnd()-.4)*.16; } }
    if(greeting){g.tx=0; g.ty=0;}
    g.x=toward(g.x,g.tx,6,dt); g.y=toward(g.y,g.ty,6,dt);
    c.blink-=dt; if(c.blink<-.14) c.blink=1.8+rnd()*2.6;
    const shut=c.blink<0?Math.sin(-c.blink/.14*PI):0;
    c.lids.forEach(l=>l.rotation.x=mix(-.74,.86,shut));
    c.root.rotation.y=toward(c.root.rotation.y,facing,8,dt);
    c.head.rotation.set(w*.03-v*.02+v*g.x+dip*.14-raise*.14, -c.root.rotation.y*.3+v*g.y, v*Math.sin(time*.9+o)*.03-hipZ*.3);
  }
  function figure(child){
    let c=kids.get(child.id);
    if(c) return c;
    const look=PEOPLE[child.avatar]??PEOPLE.none, tag=document.createElement("span");
    c=build(look); scene.add(c.root); tag.className=`k-runner-name is-${child.colour}`; host.appendChild(tag);
    const initial=document.createElement("b"), label=document.createElement("span"); initial.textContent=[...child.name][0]?.toUpperCase()??""; label.textContent=child.name; tag.append(initial,label);
    Object.assign(c,{tag,x:-9,run:0,phase:0,dir:1,wave:0,on:false,v:0,m:null,settle:0,leaving:false,late:look.girl?.12:0,blink:1+rnd()*2});
    kids.set(child.id,c); return c;
  }

  function arrange(){
    /* far enough apart that the name bubbles do not cover each other, however small the children are drawn */
    const gap=Math.min(Math.max(.66,112*W/(host.clientWidth||1)),W/(picked.length+.15));
    picked.forEach((id,i)=>{const c=kids.get(id); const x=(i-(picked.length-1)/2)*gap, fresh=!c.on;
      if(fresh){c.x=still?x:-W/2-.45; c.on=true; c.root.visible=true; c.phase=rnd(); c.m=null; c.smooth=null; c.root.rotation.y=0;}
      if(fresh||Math.abs(x-(c.m?c.m.to:c.x))>.01) send(c,x,{enter:fresh&&!still});});
  }

  /** Moves everyone on by `dt` seconds and draws them. */
  function draw(dt){
    clock+=dt;
    const width=host.clientWidth, height=host.clientHeight;
    for(const c of kids.values()){
      travel(c,dt);
      const target=c.m&&c.m.delay<=0?ease(clamp(c.v/.95,0,1)):0;
      c.run+=(target-c.run)*(1-Math.exp(-dt*11));
      c.wave=Math.max(0,c.wave-dt); c.settle=Math.max(0,c.settle-dt);
      c.root.position.x=c.x; pose(c,clock,dt);
      const top=V(c.x,1.29+(c.jump||0),0).project(camera);
      c.tag.style.visibility=c.root.visible?"visible":"hidden";
      c.tag.style.transform=`translate(${(top.x+1)/2*width}px,${(1-top.y)/2*height}px) translate(-50%,-100%)`;
    }
    for(let i=puffs.length-1;i>=0;i--){const q=puffs[i]; q.age+=dt; const t=q.age/.6;
      if(t>=1){scene.remove(q.s); q.s.material.dispose(); puffs.splice(i,1); continue;}
      q.s.position.x+=q.vx*dt; q.s.position.y+=q.vy*dt; q.s.scale.setScalar(.04+.11*t); q.s.material.opacity=.55*(1-t);}
    renderer.render(scene,camera);
    if(leaving&&![...kids.values()].some(c=>c.root.visible&&c.x<W/2+.2)) finish();
  }

  /* draws only while someone is on screen, so an empty step costs the tablet nothing */
  function loop(now){
    const busy=puffs.length||leaving||[...kids.values()].some(c=>c.m||c.wave>0||c.run>.02);
    if(!busy&&now-last<31) return;
    const dt=Math.max(0,Math.min(.12,(now-last)/1000)); last=now; draw(dt);
    if(!puffs.length&&![...kids.values()].some(c=>c.root.visible)) rest();
  }
  function rest(){running=false; renderer.setAnimationLoop(null);}
  function wake(){if(running||gone) return; running=true; last=performance.now(); renderer.setAnimationLoop(loop);}

  function finish(){ if(!leaving) return; const {done,timer}=leaving; leaving=null; clearTimeout(timer); done(); }

  function fit(){
    const width=host.clientWidth, height=host.clientHeight; if(!width||!height) return;
    renderer.setSize(width,height,false); camera.aspect=width/height;
    const H=1.64; W=H*camera.aspect; const d=H/2/Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    camera.position.set(0,.97,d); camera.lookAt(0,.74,0); camera.updateProjectionMatrix(); arrange(); draw(0);
  }
  const watch=new ResizeObserver(fit); watch.observe(host); fit();

  const api={
    select(children){
      if(gone||leaving) return;
      const ids=children.map(c=>c.id);
      for(const id of picked) if(!ids.includes(id)){const c=kids.get(id); c.on=false;
        if(still){c.root.visible=false; c.m=null;} else send(c,-W/2-.6,{exit:true,delay:.12});}
      children.forEach(figure); picked=ids; arrange(); draw(0); wake();
    },
    runOff(done){
      if(gone||leaving) return;
      if(still||!picked.length) return done();
      /* the timer covers a tablet too slow, or a hidden page, so that the parent is never left waiting */
      leaving={done,timer:setTimeout(finish,3200)};
      [...picked].reverse().forEach((id,i)=>{const c=kids.get(id); c.leaving=true; send(c,W/2+.6,{exit:true,delay:.3+i*.16});});
      wake();
    },
    dispose(){
      gone=true; if(leaving){clearTimeout(leaving.timer); leaving=null;}
      rest(); watch.disconnect();
      scene.traverse(o=>{o.geometry?.dispose(); o.skeleton?.dispose(); for(const m of [o.material].flat()) if(m){for(const v of Object.values(m)) if(v?.isTexture) v.dispose(); m.dispose();}});
      puffTex.dispose(); env.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      for(const c of kids.values()) c.tag.remove();
    },
  };
  return api;
}
