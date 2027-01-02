/* The Tangle: a living rope knot that floats over the sea. Two strands are twisted round a ring; with n half twists it is the (2, n) torus knot, which has n crossings.
   Each solved question takes one crossing out. Without crossings two free golden rings are left, and the core becomes a small happy light.
   Knot.make(n) gives {g, set(k), hit(), pull(), free(on), tick(t, dt), look: Vector3 or null}. New rope is made only when the number of crossings changes. */
const Knot=(()=>{
 const R=1.5,RHO=.4,TUBE=.235,V3=THREE.Vector3;
 /* strand j with k crossings; w pulls the knot tight */
 class Strand extends THREE.Curve{constructor(j,k){super();this.j=j;this.k=k}
  getPoint(u,o=new V3){/* a little longer than one turn, so that no gap shows where the ends meet */const a=(-.004+u*1.008)*Math.PI*2,k=this.k,x=a*k/2;/* the strands run side by side for a while and then cross quickly, so each crossing can be seen and counted */const f=x-.3*Math.sin(2*x)+this.j*Math.PI,r=R+RHO*Math.cos(f);return o.set(Math.sin(a)*r,Math.cos(a)*r,RHO*.95*Math.sin(f))}}
 const DARK=[new THREE.Color('#5b1240'),new THREE.Color('#1c5a74')],GOLD=[new THREE.Color('#d98a12'),new THREE.Color('#ffc445')],c_=new THREE.Color;
 function rope(k,small){const L=small?110:190,S=small?8:12,out=[];for(const j of[0,1]){const g=new THREE.TubeGeometry(new Strand(j,k),L,TUBE,S,false),p=g.attributes.position,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const ring=Math.floor(i/(S+1)),sd=(i%(S+1))/S,b=Math.pow(Math.max(0,Math.sin((sd*3+ring/L*Math.round(L/9))*Math.PI*2)),2)*Math.min(1,Math.min(ring,L-ring)/L*9)/* plain near the ends, so that the join cannot be seen */;
   if(k){const m=.5+.5*Math.sin(Math.atan2(p.getX(i),p.getY(i))*1+.6);c_.copy(DARK[0]).lerp(DARK[1],m).multiplyScalar(.72+.75*b)}else c_.copy(GOLD[0]).lerp(GOLD[1],b);c_.convertSRGBToLinear();c_.toArray(col,i*3)}g.setAttribute('color',new THREE.BufferAttribute(col,3));out.push(g)}return out}
 let dot_=null;const dot=()=>{if(dot_)return dot_;const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d'),r=q.createRadialGradient(16,16,1,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.45,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,32,32);return dot_=new THREE.CanvasTexture(c)};
 function make(n,small){
  const g=new THREE.Group,body=new THREE.Group,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12,emissive:'#3a1450',emissiveIntensity:.22}),gold=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.35,emissive:'#5a2c00',emissiveIntensity:.35});g.add(body);
  const S=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry,mat);m.castShadow=true;body.add(m);return m}),ball=(r,c,o)=>new THREE.Mesh(new THREE.SphereGeometry(r,small?18:28,small?12:20),new THREE.MeshStandardMaterial({color:c,roughness:.25,...o}));
  /* the core with a face */
  const core=new THREE.Group,skin=ball(.74,'#170620',{roughness:.3,emissive:'#3a0d3a',emissiveIntensity:.12});skin.castShadow=true;core.add(skin);body.add(core);
  const eyes=[-1,1].map(s=>{const e=new THREE.Group;e.position.set(s*.27,.1,.6);const w=ball(.2,'#fff3c4',{emissive:'#ffc94a',emissiveIntensity:.55});w.scale.set(1,1.15,.55);const p=ball(.095,'#1a0714');p.position.z=.09;p.scale.z=.45;const sp=ball(.03,'#ffffff',{emissive:'#ffffff',emissiveIntensity:1});sp.position.set(.035,.045,.135);const b=new THREE.Mesh(new THREE.BoxGeometry(.36,.085,.09),new THREE.MeshStandardMaterial({color:'#120414',roughness:.5}));b.position.set(0,.235,.1);e.add(w,p,sp,b);core.add(e);return{e,w,p,sp,b,s}});
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.17,.032,8,20,Math.PI),new THREE.MeshStandardMaterial({color:'#ffcf6a',emissive:'#ff9d2e',emissiveIntensity:.7}));mouth.position.set(0,-.3,.655);core.add(mouth);
  /* a bead of light sits at every crossing, so the player can count them */
  const beads=Array.from({length:n},()=>{const b=ball(.085,'#ffae1a',{emissive:'#ff8a00',emissiveIntensity:.45});body.add(b);return b});
  /* sparks for one crossing that opens */
  const N=46,sp=new Float32Array(N*3),sv=Array.from({length:N},()=>new V3),sg=new THREE.BufferGeometry;sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const spark=new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffdf7a',size:.2,map:dot(),transparent:true,depthWrite:false,toneMapped:false}));spark.frustumCulled=false;spark.visible=false;body.add(spark);let st=9;
  const rip=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.93,1,48),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false}));m.rotation.x=-Math.PI/2;g.add(m);return m});
  let k=-1,mood=0,open=0,hitT=9,pullT=9,blink=2,v=new V3;
  const at=i=>{/* the place of crossing i, on the outside of the ring */const a=(i+.5)/Math.max(1,k)*Math.PI*2;return v.set(Math.sin(a)*R,Math.cos(a)*R,RHO+TUBE+.04)};
  const api={g,body,look:null,sea:-3,get k(){return k},
   set(x){x=Math.max(0,x);if(x===k)return;k=x;const G=rope(k,small);S.forEach((m,j)=>{m.geometry.dispose();m.geometry=G[j];m.material=k?mat:gold;m.position.set(0,0,0);m.rotation.set(0,0,0)});beads.forEach((b,i)=>{b.visible=i<k;if(b.visible)b.position.copy(at(i))});open=0},
   /* one crossing opens */
   hit(){const p=at(k-1).clone();for(let i=0;i<N;i++){p.toArray(sp,i*3);const a=i*2.4,q=1-2*(i+.5)/N,r=Math.sqrt(1-q*q);sv[i].set(Math.cos(a)*r,Math.sin(a)*r,q).multiplyScalar(1.6+(i*7%10)/5)}sg.attributes.position.needsUpdate=true;spark.visible=true;st=0;hitT=0;api.set(k-1)},
   /* the knot pulls itself tight */
   pull(){pullT=0},
   tick(t,dt,to){const e=Math.min(1,dt*3);mood+=((k?1-k/n:1.2)-mood)*e;hitT+=dt;pullT+=dt;st+=dt;if(!k)open=Math.min(1,open+dt*.7);const o=open*open*(3-2*open),b=Math.sin(t*1.3);
    body.position.y=b*.13;body.rotation.z=k?Math.sin(t*.4)*.16:0;body.rotation.y=Math.sin(t*.55)*.13;const q=1+.018*Math.sin(t*2.1)-(pullT<1.1?.16*Math.sin(pullT/1.1*Math.PI):0)+(hitT<.8?.13*Math.exp(-hitT*4)*Math.cos(hitT*22):0);body.scale.setScalar(q);
    if(hitT<.6)body.rotation.z+=Math.sin(hitT*40)*.07*(1-hitT/.6);if(pullT<1.1)body.rotation.z+=Math.sin(pullT*46)*.05;
    /* the two rings swing apart */
    if(!k){S[0].rotation.set(o*(.62+Math.sin(t*.6)*.16),o*.22*Math.sin(t*.45),0);S[1].rotation.set(-o*(.5+Math.sin(t*.7)*.14),o*.3,0)}
    core.position.z=.05;core.scale.setScalar(k?1:1-.22*o);skin.material.color.set('#170620');if(mood>0)skin.material.color.lerp(c_.set('#f09a10'),Math.min(1,Math.max(0,mood-.15)*(k?.35:1)));skin.material.emissiveIntensity=.12;
    /* eyes follow the player; brows go up and the mouth turns round while the knot opens */
    let lx=Math.sin(t*.7)*.3,ly=0;if(to){v.copy(to);g.worldToLocal(v);lx=Math.max(-.8,Math.min(.8,Math.atan2(v.x,v.z)));ly=Math.max(-.5,Math.min(.5,Math.atan2(v.y,Math.hypot(v.x,v.z))))}core.rotation.y+=(lx*.6-core.rotation.y)*e;core.rotation.x+=(-ly*.5-core.rotation.x)*e;
    blink-=dt;const cl=blink<.13?.12:hitT<.45?.25:1;if(blink<0)blink=2+(t*37%3);const an=.42*(1-Math.min(1,mood*1.05));for(const x of eyes){x.e.scale.y+=(cl-x.e.scale.y)*Math.min(1,dt*26);x.b.rotation.z=x.s*an;x.b.position.y=.2+.05*Math.min(1,mood);x.p.position.x=lx*.07;x.p.position.y=ly*.07;x.sp.position.x=.035+lx*.07}
    const up=mood>.55;mouth.rotation.z=up?Math.PI:0;mouth.position.y=up?-.2:-.36;mouth.scale.set(k?.85:1.15,up?.8:.55,1);
    beads.forEach((x,i)=>{if(x.visible)x.scale.setScalar(1+.22*Math.sin(t*3+i*1.7))});
    if(spark.visible){if(st>1.3)spark.visible=false;else{for(let i=0;i<N;i++){sp[i*3]+=sv[i].x*dt;sp[i*3+1]+=(sv[i].y-st*2.2)*dt;sp[i*3+2]+=sv[i].z*dt}sg.attributes.position.needsUpdate=true;spark.material.opacity=1-st/1.3}}
    rip.forEach((m,i)=>{const u=(t*.22+i*.5)%1;m.position.y=api.sea+.05;m.scale.setScalar(1+u*2.6);m.material.opacity=.34*(1-u)})}};
  api.set(n);return api}
 /* the place to call it from: a low stone with three small lamps */
 function stone(g){const M=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o}),st=M('#b9ab95'),add=(q,m,x,y,z)=>{const e=new THREE.Mesh(q,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e};add(new THREE.CylinderGeometry(.62,.74,.3,28),st,0,.15,0);add(new THREE.CylinderGeometry(.5,.56,.42,28),st,0,.5,0);add(new THREE.CylinderGeometry(.66,.56,.1,28),M('#8f2340'),0,.76,0);
  return[-1,0,1].map(i=>{const x=i*.36,z=i?.06:.2,d=add(new THREE.SphereGeometry(.13,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M('#b5522a',{side:THREE.DoubleSide}),x,.95,z);d.scale.y=.75;const f=new THREE.Mesh(new THREE.ConeGeometry(.045,.17,10),new THREE.MeshBasicMaterial({color:'#ffd257',toneMapped:false}));f.position.set(x,1.02,z);g.add(f);return f})}
 return{make,stone}})();
