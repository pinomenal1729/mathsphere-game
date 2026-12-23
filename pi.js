/* Pi, the guide: ANUPAM's logo as a 3D character. Feet at y=0, looks along +z, about 1.15 m tall with the hat. */
const Pi=(()=>{
const col=c=>new THREE.Color(c).convertSRGBToLinear(),mat=(c,r=.5,o)=>new THREE.MeshStandardMaterial({color:col(c),roughness:r,...o});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},group=(p,x=0,y=0,z=0)=>{const g=new THREE.Group;g.position.set(x,y,z);p.add(g);return g};
/* a rod with round ends that hangs down from 0 to -l; r0 at the top, r1 at the bottom */
const cap=(r0,r1,l,n=16)=>{const p=[];for(let i=0;i<=6;i++){const a=i/12*Math.PI;p.push(new THREE.Vector2(Math.max(1e-4,r1*Math.sin(a)),-l-r1*Math.cos(a)))}for(let i=0;i<=6;i++){const a=i/12*Math.PI;p.push(new THREE.Vector2(Math.max(1e-4,r0*Math.cos(a)),r0*Math.sin(a)))}return new THREE.LatheGeometry(p,n)};
const solid=(draw,d,b=.045)=>{const s=new THREE.Shape;draw(s);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:5,curveSegments:22});g.translate(0,0,-(d-2*b)/2);return g};
/* cloth of the hat, drawn once */
const weave=()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.fillStyle='#808080';q.fillRect(0,0,64,64);for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){q.fillStyle=(x+y)%8?'#6a6a6a':'#a0a0a0';q.fillRect(x,y,3,3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(14,6);return t};
const eyePic=()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle='#fbfaf6';q.fillRect(0,0,512,256);
 /* the iris is at the pole of the ball, so it is a band at the top of the picture */
 const g=q.createLinearGradient(0,0,0,54);g.addColorStop(0,'#0c1414');g.addColorStop(.44,'#0c1414');g.addColorStop(.47,'#4f7f7d');g.addColorStop(.75,'#7fa9a6');g.addColorStop(.93,'#5d8b89');g.addColorStop(.97,'#38605f');g.addColorStop(1,'#fbfaf6');q.fillStyle=g;q.fillRect(0,0,512,54);
 q.strokeStyle='rgba(220,240,235,.35)';for(let i=0;i<90;i++){const x=i*5.7;q.beginPath();q.moveTo(x,26);q.lineTo(x+2,32+(i*7%17));q.stroke()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
function make(){
 const M=mat('#7f1735',.42),white=mat('#f7f4ee',.7),pink=mat('#e7a598',.85,{bumpMap:weave(),bumpScale:.004,side:THREE.DoubleSide}),navy=mat('#27324f',.8),btn=mat('#8e1b3b',.4),seam=mat('#c9a9a9',.8);
 const root=new THREE.Group,all=group(root);all.scale.setScalar(.47);const B=group(all);
 /* the top bar: its left end goes down into the arm, as in the logo */
 add(B,solid(s=>{s.moveTo(.68,1.62);s.lineTo(-.42,1.62);s.bezierCurveTo(-.66,1.62,-.8,1.52,-.86,1.34);s.bezierCurveTo(-.76,1.3,-.68,1.32,-.62,1.36);s.lineTo(.68,1.36);s.quadraticCurveTo(.74,1.49,.68,1.62)},.27),M);
 const LL=group(B,-.17,1.42),RL=group(B,.2,1.42);
 add(LL,solid(s=>{s.moveTo(-.1,.06);s.lineTo(.13,.06);s.bezierCurveTo(.11,-.4,.08,-.8,-.04,-1.12);s.bezierCurveTo(-.1,-1.34,-.22,-1.42,-.34,-1.42);s.bezierCurveTo(-.52,-1.42,-.58,-1.26,-.48,-1.14);s.bezierCurveTo(-.26,-.92,-.12,-.5,-.1,.06)},.25),M);
 add(RL,solid(s=>{s.moveTo(-.12,.06);s.lineTo(.13,.06);s.bezierCurveTo(.1,-.4,.06,-.75,.12,-1);s.bezierCurveTo(.17,-1.16,.32,-1.14,.38,-.92);s.lineTo(.47,-.94);s.bezierCurveTo(.47,-1.24,.32,-1.42,.12,-1.42);s.bezierCurveTo(-.12,-1.42,-.2,-1.24,-.18,-.98);s.bezierCurveTo(-.16,-.6,-.1,-.3,-.12,.06)},.25),M);
 /* shirt, bow tie, buttons */
 const shirt=add(B,solid(s=>{s.moveTo(-.13,1.42);s.lineTo(.17,1.42);s.quadraticCurveTo(.17,1.02,.02,.72);s.quadraticCurveTo(-.13,1.02,-.13,1.42)},.2,.03),white);
 for(const y of[1.12,1,.88])add(B,new THREE.SphereGeometry(.017,10,8),btn,.02,y,.1);
 const bow=group(B,.02,1.27,.14);for(const s of[-1,1]){const c=add(bow,new THREE.ConeGeometry(.075,.13,18),btn,s*.06,0,0);c.rotation.z=s*Math.PI/2;c.scale.z=.55}add(bow,new THREE.SphereGeometry(.032,12,10),btn);
 /* eyes */
 const pic=eyePic(),eyes=[[-.33,1.83,.07,.265],[.19,1.79,.09,.245]].map(([x,y,z,r])=>{const g=group(B,x,y,z),b=new THREE.SphereGeometry(r,40,28);b.rotateX(Math.PI/2);const e=add(g,b,new THREE.MeshStandardMaterial({map:pic,roughness:.12}));const l=add(g,new THREE.SphereGeometry(r*1.035,30,14,0,Math.PI*2,0,Math.PI/2),M);l.visible=false;return{g,e,l}});
 /* the floppy hat */
 const hat=group(B,.1,2.05,-.05);hat.rotation.set(-.2,0,-.3);{const R=30,A=72,g=new THREE.BufferGeometry,p=[],uv=[],ix=[];for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const a=j/A*Math.PI*2,t=i/R,r=.24+t*.42*(1+.12*Math.cos(a*2)),w=t*t;p.push(Math.cos(a)*r*1.08,w*(.05*Math.sin(a*3+.6)+.09*Math.cos(a*2)+.13*Math.max(0,Math.sin(a))-.03)-.01,Math.sin(a)*r*.86);uv.push(j/A,t)}for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;ix.push(a,a+1,b,b,a+1,b+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(hat,g,pink)}
 const crown=[];for(let i=0;i<=20;i++){const t=i/20,a=t*Math.PI/2;crown.push(new THREE.Vector2(Math.max(1e-4,.275*Math.pow(Math.cos(a),.62)),.34*Math.pow(Math.sin(a),.85)))}const cr=add(hat,new THREE.LatheGeometry(crown,40),pink);cr.scale.z=.86;
 const bd=add(hat,new THREE.CylinderGeometry(.272,.283,.095,40,1,true),mat('#27324f',.8,{side:THREE.DoubleSide}),0,.052,0);bd.scale.z=.87;
 {const p=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*2;p.push(new THREE.Vector3(Math.cos(a)*.281,.055+.02*Math.sin(a*12),Math.sin(a)*.281*.87))}add(hat,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),160,.006,5,true),mat('#7f93c0',.7))}
 const hb=group(hat,.17,.05,.225);hb.rotation.y=.6;for(const s of[-1,1]){const c=add(hb,new THREE.TorusGeometry(.045,.017,8,20),navy,s*.05,.02,0);c.scale.y=.65;c.rotation.z=s*.5;const q=add(hb,cap(.014,.018,.09,8),navy,s*.012,0,0);q.rotation.z=s*.45}add(hb,new THREE.SphereGeometry(.026,10,8),navy);
 /* arms and white gloves */
 const arm=(x,y,s)=>{const u=group(B,x,y,0);add(u,cap(.085,.065,.3),M);const f=group(u,0,-.3,0);add(f,cap(.065,.055,.26),M);const h=group(f,0,-.3,0);h.scale.setScalar(1.28);const c=add(h,new THREE.TorusGeometry(.062,.026,10,24),white,0,.0,0);c.rotation.x=Math.PI/2;const pm=add(h,new THREE.SphereGeometry(.105,22,16),white,0,-.1,0);pm.scale.set(.72,1,1);
  /* fingers: [group, open angle, closed angle] */
  const F=[-.066,-.022,.022,.066].map((z,i)=>{const a=group(h,0,-.17,z);add(a,cap(.029,.027,.055,12),white);const b=group(a,0,-.055,0);add(b,cap(.027,.025,.05,12),white);return[a,b,i]});
  const th=group(h,0,-.085,.085);add(th,cap(.032,.03,.1,12),white);for(const z of[-.03,0,.03])add(h,cap(.004,.004,.05,6),seam,s*.077,-.075,z);return{u,f,h,F,th,s}};
 const AL=arm(-.8,1.4,-1),AR=arm(.6,1.44,1);
 const grip=(A,k,up)=>{for(const[a,b,i]of A.F){a.rotation.z=-A.s*(.12+k*1.45);b.rotation.z=-A.s*(.1+k*1.55);a.rotation.x=(1.5-i)*.09*(1-k)}A.th.rotation.x=up?-Math.PI+.25:-.75-.2*k;A.th.position.y=up?-.06:-.085};
 const H={root,ph:0,t:Math.random()*9,mv:0,jump:0,blink:2,wave:0,thumb:0,sad:0,talk:0,look:{x:0,y:0},base:0};
 const mix=THREE.MathUtils.lerp,S=Math.sin,C=Math.cos;let thumb=0,wave=0,sad=0,hop=0;
 /* mv: 0 standing, 1 running */
 H.tick=(dt,mv=0)=>{H.t+=dt;const k=Math.min(1,dt*8),t=H.t;H.mv=mix(H.mv,mv,k);const m=H.mv;H.ph+=dt*(5+m*8)*(m>.04?1:0);const p=H.ph;
  for(const n of['wave','thumb','sad','jump'])H[n]=Math.max(0,H[n]-dt);thumb=mix(thumb,H.thumb>0?1:0,k);wave=mix(wave,H.wave>0?1:0,k);sad=mix(sad,H.sad>0?1:0,k);
  const sw=Math.min(1,m*2.2);LL.rotation.x=-S(p)*.62*sw;RL.rotation.x=S(p)*.62*sw;
  hop=H.jump>0?Math.abs(S(H.jump*Math.PI/.55)):mix(hop,0,k);const br=S(t*2.1),bob=Math.abs(C(p))*.07*sw;all.position.y=hop*.3;const sq=1+br*.008*(1-sw)+hop*.05-sad*.04+H.talk*.035;all.scale.set(.47/Math.sqrt(sq),.47*sq,.47/Math.sqrt(sq));B.position.y=bob;
  B.rotation.set(.1*m+sad*.12,S(p)*.07*sw,S(p)*.05*sw+S(t*1.3)*.018*(1-sw)+H.talk*S(t*9)*.03);hat.rotation.z=-.3+S(p*2)*.03*sw+S(t*2.1)*.012+hop*.05;hat.position.y=2.05+hop*.05+bob*.3;
  /* arms: hang, swing, wave, thumb up */
  const L0=[S(p)*.7*sw,0,-.32-.05*br],R0=[-S(p)*.7*sw,0,.32+.05*br];AL.u.rotation.set(mix(L0[0],0,wave),0,mix(L0[2],-2.2+S(t*9)*.1,wave));AL.f.rotation.set(-.5*sw,0,mix(.2,-.35+S(t*9)*.5,wave));AL.h.rotation.y=wave*1.4;
  AR.u.rotation.set(mix(R0[0],-.35,thumb),0,mix(R0[2],1.0,thumb));AR.f.rotation.set(mix(-.5*sw,-.25,thumb),0,mix(-.2,.55,thumb));AR.h.rotation.set(0,0,0);
  grip(AL,wave>.5?0:.35,false);grip(AR,mix(.4,1,thumb),thumb>.5);if(thumb>.01){/* keep the thumb pointing to the sky */AR.h.rotation.z=(Math.PI/2-1.55)*thumb;AR.th.scale.y=1+.45*thumb;AR.th.rotation.set(0,0,mix(0,1.6,thumb));AR.th.position.set(mix(0,.02,thumb),mix(-.085,-.1,thumb),mix(.085,.0,thumb))}else AR.th.position.set(0,-.085,.085);
  H.blink-=dt;if(H.blink<0)H.blink=2+Math.random()*3;const c=H.blink<.14?S(H.blink/.14*Math.PI):0,sh=Math.max(c,sad*.45);for(const e of eyes){e.e.rotation.set(THREE.MathUtils.clamp(-H.look.x+S(t*.7)*.04,-.6,.6),THREE.MathUtils.clamp(H.look.y+S(t*.53)*.08,-.8,.8),0);e.l.visible=sh>.05;e.l.rotation.x=-1.15+sh*1.7}};
 if(LITE)all.traverse(o=>{if(o.isGroup&&!eyes.some(e=>e.g===o))Nature.fuse(o)});H.tick(0);return H}
return{make}})();
