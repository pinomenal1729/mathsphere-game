/* Ganit Island: walking, levels, challenges, experiments and worlds, for one player. Uses people.js + human.js (people), nature.js + life.js, objects.js, labs.js, worlds.js, sound.js and the word files. */
{
const $=i=>document.getElementById(i),TEST=location.hash==='#test';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k){try{return localStorage.getItem('ganit-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('ganit-'+k,v)}catch(e){}}};
let lang=store.get('lang')==='hi'?'hi':'en',t=WORDS[lang];
const RAD=Math.PI/180,SEA=Nature.SEA,PEAK=5.5,R0=10,SP=4.6;
const COL=['#c8324a','#e07a1f','#1f7fa3','#6a4a9c','#2e8b57'];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),ease=q=>q*q*(3-2*q),step01=(a,b,x)=>ease(clamp((x-a)/(b-a),0,1));

/* The numbers. Everyone gets the same order, so friends share one world. */
const ap=(n,d,miss)=>({n,d,miss,H:Array.from({length:n+1},(_,i)=>(n-i)*d)});
const SETS=[
 [{R:8,U:4},{a:6,b:8,c:10},ap(5,2,3),{d:10,h:10,A:45},{D:14},{r:8,u:4,A:30},{T:[12,5],w:[4,-1]},{K:8,m:1,x:4,l:8}],
 [{R:12,U:3},{a:8,b:6,c:10},ap(6,1,4),{d:7,h:12,A:60},{D:16},{r:8,u:7,A:60,about:1},{T:[14,6],w:[5,2]},{K:12,m:1,x:6,l:6}],
 [{R:8,U:2},{a:12,b:5,c:13},ap(6,1,3),{d:12,h:7,A:30},{D:12},{r:10,u:7,A:45,about:1},{T:[12,4],w:[3,-2]},{K:16,m:.5,x:4,l:8}],
 [{R:12,U:6},{a:12,b:9,c:15},ap(4,3,2),{d:8,h:8,A:45},{D:18},{r:10,u:5,A:30},{T:[15,5],w:[6,1]},{K:8,m:.5,x:2,l:10}],
 [{R:8,U:6},{a:8,b:6,c:10},ap(6,2,4),{d:5,h:8.66,A:60},{D:20},{r:6,u:3,A:30},{T:[13,6],w:[4,-1]},{K:12,m:.5,x:3,l:9}]];
SETS[4][3]={d:4,h:7,A:60};
/* Who and what stands on each island: [person, their object], then one more wonder */
const PLACES=[[['euclid','solids'],['brahmagupta','zero']],[['pythagoras','squares'],[0,'sierpinski']],[['gauss','stairs'],[0,'sunflower']],[['khwarizmi','complete'],[0,'mobius']],[['archimedes','archimedes'],[0,'cones']],[['aryabhata','jya'],['noether','symmetry']],[['euler','euler'],[0,'menger']],[['newton','apple'],[0,'pascal']],[['ramanujan','taxi'],[0,'sundial']]];
const NP=11,NO=18;

let wld=0,NL=8,WX=null,focus=null,nearTo=.08,cards={},host=null,lab=null,quiz=null;try{cards=JSON.parse(store.get('cards')||'{}')||{}}catch(e){}
let ver=0,stage=0,mode='intro',G,LV=[],dial=[0],tries=0,shut=false,view=null,night=0,nightTo=0,snd=clamp(+(store.get('snd')??2)|0,0,2),info=null,infoOff=null;
const me={x:0,s:-6,y:0,h:0,mv:0,name:'',c:0,g:0,walk:null},cam={yaw:0,pitch:.2,off:0,pos:null,at:null};
const T=()=>wld?t.w[wld]:t,PT=i=>T().p[i];
const found=new Set((store.get('found')||'').split(',').filter(Boolean));
const tasks=new Set,run=(len,fn,end)=>{const k={t:0,len,fn,end};tasks.add(k);return k};

let ren=null;try{ren=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}catch(e){}
if(!ren){$('go').textContent='3D ✕';$('t1').textContent=t.nogl}else setTimeout(main,30);

function main(){
const V=(x,s,y)=>new THREE.Vector3(x,y,-s),scene=new THREE.Scene,eye=new THREE.PerspectiveCamera(50,1,.08,1600);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const SK=Nature.sky(ren,scene),SW=Nature.sea(scene,SK),fly=Nature.birds(scene),bfly=Life.butterflies(scene),petal=Life.petals(scene),boat=Life.boats(scene),dolph=Life.dolphins(scene),WD=Worlds(ren,scene),soft=new THREE.PointLight('#ffe9d2',0,9,1.2);scene.add(soft);scene.fog=new THREE.FogExp2(0,.0034);const F0=new THREE.Color(.56,.70,.80),F1=new THREE.Color(.62,.44,.38);
const sun=new THREE.DirectionalLight('#ffedd2',2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.045;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:130});scene.add(sun,sun.target);
const {O,put,rod,mats}=Objects,S=Nature.surf,wood=S('#93683f',{scale:1.2,amt:.9,bump:1.3}),wood2=S('#7d5734',{scale:1.2,amt:.9,bump:1.3}),rope=S('#cbb489',{scale:2,bump:1.5}),glow=(c,k=.8)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),emissive:new THREE.Color(c).convertSRGBToLinear(),emissiveIntensity:k,roughness:.5}),
 G_A=glow('#0a6f86',.5),G_U=glow('#c8321f',.6),G_Y=glow('#ffc629',.9),G_K=mats.dark,G_G=glow('#2f9a57',.6);
const mesh=(g,m,x,y,s,p)=>{const o=new THREE.Mesh(g,m);o.position.copy(V(x,s,y));o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o},box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n);

function label(txt,bg,fg='#fff',size=.05){const c=document.createElement('canvas'),q=c.getContext('2d'),f='800 56px "Baloo 2",Mukta,sans-serif';q.font=f;const w=Math.ceil(q.measureText(txt).width)+52;c.width=w;c.height=92;q.font=f;q.fillStyle=bg;const r=26;q.beginPath();q.moveTo(r,0);q.arcTo(w,0,w,92,r);q.arcTo(w,92,0,92,r);q.arcTo(0,92,0,0,r);q.arcTo(0,0,w,0,r);q.fill();q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,w/2,51);
 const x=new THREE.CanvasTexture(c);x.minFilter=THREE.LinearFilter;x.generateMipmaps=false;x.encoding=THREE.sRGBEncoding;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthTest:false,transparent:true,sizeAttenuation:false,fog:false,toneMapped:false}));s.scale.set(size*w/92,size,1);s.renderOrder=9;return s}

/* ---------- Building the world ---------- */
let world=null,isles=[],strips=[],blocks=[],spots=[],zones=[],beam,star,avatar,puz=null;const people={};
const strip=(s0,s1,y0,y1,w=1.0,ramp)=>strips.push({s0,s1,y0,y1,w,ramp});
function planks(s0,y0,R,m,p){const g=new THREE.Group,a=Math.atan(m),l=Math.hypot(1,m);p.add(g);for(let i=0;i<R*2;i++){const b=mesh(box(2.3+Math.sin(i*7.3)*.08,.09,l*.46),i%3?wood:wood2,0,y0+m*(i/2+.25)-.05,s0+i/2+.25,g);b.rotation.x=a}return g}
function bridge(s0,y0,R,m,p){planks(s0,y0,R,m,p);for(const x of[-1.14,1.14]){for(let i=0;i<=R;i+=2)mesh(cyl(.05,.06,1.15,8),wood2,x,y0+i*m+.45,s0+i,p);for(const h of[.95,.55]){const c=[];for(let i=0;i<=R;i+=.5)c.push(V(x,s0+i,y0+i*m+h-.10*Math.abs(Math.sin(i*Math.PI/2))));const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),Math.ceil(R*4),.022,6),rope);o.castShadow=true;p.add(o)}for(const k of[-.13]){const o=rod(p,V(x*.9,s0,y0+k),V(x*.9,s0+R,y0+R*m+k),.05,wood2)}}strip(s0,s0+R,y0,y0+R*m)}
const bar=(x,s0,y0,s1,y1,w,m,p)=>rod(p,V(x,s0,y0),V(x,s1,y1),w,m);
/* squared paper in the air behind each puzzle */
function paper(s0,w,y0,h,p){const v=[],x=-1.9;w=Math.ceil(w);h=Math.ceil(h);for(let i=0;i<=w;i++)v.push(x,y0,-s0-i,x,y0+h,-s0-i);for(let j=0;j<=h;j++)v.push(x,y0+j,-s0,x,y0+j,-s0-w);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));p.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:.75})));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}));m.rotation.y=Math.PI/2;m.position.copy(V(x-.02,s0+w/2,y0+h/2));p.add(m)}
const tag=(txt,c,s,y,p=puz,x=1.4)=>{const l=label(txt,c);l.position.copy(V(x,s,y));p.add(l);return l};
const cost={across:'#0a6f86',up:'#c8321f'};

/* Each level: gap and rise to the next island, things that always stand there, the puzzle, and the trip across. */
const mk=[
 (g,e,y)=>({gap:g.R,rise:g.U,lim:[[0,6]],start:[0],fmt:frac,done(p){bridge(e,y,g.R,g.U/g.R,p)},
  open(){paper(e,g.R,y,Math.max(4,g.U),puz);bar(1.35,e,y,e+g.R,y,.07,G_A,puz);bar(1.35,e+g.R,y,e+g.R,y+g.U,.07,G_U,puz);tag(t.across(g.R),cost.across,e+g.R/2,y-.7);tag(t.up(g.U),cost.up,e+g.R+1.3,y+g.U/2);return{s0:e-3,s1:e+g.R+3.5,y0:y-1.5,y1:y+g.U+2.5}},
  go([k],ok,bad){const m=k/4,b=planks(e,y,g.R,m,world);b.children.forEach(c=>c.visible=false);let n=0;run(calm?.3:1.6,q=>{const w=Math.min(g.R*2,Math.floor(q*g.R*2+.999));while(n<w){b.children[n++].visible=true;if(n%2)beep([300+n*12],.04)}},()=>{if(k*g.R===g.U*4){world.remove(b);ok(true)}else{run(1.6,()=>{},()=>run(1,(q,dt)=>b.children.forEach((c,i)=>{c.position.y-=dt*(4+q*16+i%3);c.rotation.z+=dt*(i%2?1:-1)}),()=>world.remove(b)));bad(k*g.R>g.U*4)}})}}),
 (g,e,y)=>({gap:g.a,rise:g.b,lim:[[3,20]],start:[5],eager:1,done(p){bar(0,e,y+.1,e+g.a,y+g.b+.1,.05,G_K,p)},
  always(p){for(const[s,h]of[[e-.25,y],[e+g.a+.4,y+g.b]]){mesh(cyl(.4,.5,.25),mats.stone,0,h+.1,s,p)}},
  open(){paper(e,g.a,y,g.b,puz);bar(1.35,e,y,e+g.a,y,.07,G_A,puz);bar(1.35,e+g.a,y,e+g.a,y+g.b,.07,G_U,puz);tag(t.across(g.a),cost.across,e+g.a/2,y-.8);tag(t.up(g.b),cost.up,e+g.a+1.6,y+g.b/2);return{s0:e-3,s1:e+g.a+3.5,y0:y-1.5,y1:y+g.b+2.5}},
  go([k],ok,bad){if(puz.rope)puz.remove(puz.rope);const a=V(0,e,y+.1),b=V(0,e+g.a,y+g.b+.1),pts=[],E=k<g.c?a.clone().lerp(b,k/g.c):b,sag=k>g.c?Math.sqrt(.375*g.c*(k-g.c)):0;for(let i=0;i<=24;i++){const p=a.clone().lerp(E,i/24);p.y-=sag*4*(i/24)*(1-i/24);pts.push(p)}const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.08,6),r=puz.rope=new THREE.Mesh(geo,G_Y);puz.add(r);geo.setDrawRange(0,0);run(calm?.3:1.2,q=>geo.setDrawRange(0,Math.floor(q*48)*36),()=>{geo.setDrawRange(0,Infinity);if(k===g.c){puz.remove(r);ok(true)}else bad(k>g.c)})},
  trip(end){const from=me.s,x0=me.x,car=new THREE.Group;mesh(cyl(.75,.62,.14,24),wood,0,0,0,car);for(let i=0;i<8;i++){const a=i*.785;mesh(cyl(.03,.03,.85,6),wood2,Math.sin(a)*.68,.45,Math.cos(a)*.68,car)}const h=mesh(new THREE.TorusGeometry(.68,.035,8,30),wood2,0,.88,0,car);h.rotation.x=Math.PI/2;world.add(car);car.position.copy(V(0,e,y+.2));run(.7,q=>{me.s=mix(from,e,q);me.x=x0*(1-q);me.mv=.4;me.h=0},()=>run(calm?1.2:4,q=>{q=ease(q);me.mv=0;me.s=e+q*g.a;me.y=y+q*g.b+.3;me.h=0;car.position.copy(V(0,me.s,me.y-.08))},()=>{me.s=e+g.a+1.7;me.y=y+g.b;world.remove(car);end()}))}}),
 (g,e,y)=>{const sp=2.6,st=[],yy=i=>y+g.H[i]-g.H[0];return{gap:g.n*sp,rise:-g.H[0],lim:[[0,g.H[0]]],start:[0],
  always(p){for(let i=1;i<g.n;i++){const G_=new THREE.Group;p.add(G_);const top=mesh(cyl(.95,.8,.4,28),mats.stone,0,-.2,0,G_);mesh(cyl(.62,.9,22,20),mats.stone,0,-11.3,0,G_);const l=label(i===g.miss?'?':String(g.H[i]),i===g.miss?cost.up:cost.across,'#fff',.042);l.position.set(1.2,.65,0);G_.add(l);G_.position.copy(V(0,e+i*sp,i===g.miss?SEA-1:yy(i)));st[i]={g:G_,l}}},
  tick(){const v=Math.abs(me.s-e-6)<17;for(const o of st)if(o)o.l.visible=v&&!o.n&&!o.end},
  done(p){st[g.miss].g.position.y=yy(g.miss);st[g.miss].end=1;},
  open(){paper(e,g.n*sp,y-g.H[0],g.H[0]+1,puz);tag(String(g.H[0]),cost.across,e-.6,y+.7);tag('0',cost.across,e+g.n*sp+.6,y-g.H[0]+.7);return{s0:e-3,s1:e+g.n*sp+3,y0:y-g.H[0]-1,y1:y+3}},
  preview([k]){st[g.miss].g.position.y=y-g.H[0]+k;const o=st[g.miss];if(o.n)o.g.remove(o.n);o.n=label(String(k),cost.up,'#fff',.05);o.n.position.set(1.2,.75,0);o.g.add(o.n)},
  go([k],ok,bad){const hit=k===g.H[g.miss],from=me.s,x0=me.x;let i=0;const hop=()=>{const a=i?{s:e+i*sp,y:yy(i)}:{s:e-.3,y};i++;const wrong=i===g.miss&&!hit,b=i===g.n?{s:e+g.n*sp+1.6,y:y-g.H[0]}:{s:e+i*sp,y:yy(i)},H=.9;me.h=0;beep([420+i*40],.06);
    run(.62,q=>{me.s=mix(a.s,b.s,q);me.y=mix(a.y,b.y,q)+Math.sin(q*3.1416)*H;me.mv=.25},()=>{me.mv=0;if(wrong){const v=me.s,y1=me.y;run(1.1,(q)=>{me.y=y1-q*q*16;me.s=v+(k>g.H[i]?-.6*q:.5*q)},()=>{splash(v);me.s=from;me.x=x0;me.y=y;bad(k>g.H[g.miss])})}else if(i<g.n)run(.12,()=>{},hop);else{me.s=b.s;me.y=b.y;ok()}})};
   run(.5,q=>{me.s=mix(from,e-.3,q);me.x=x0*(1-q);me.mv=.4;me.h=0},hop)}}},
 (g,e,y)=>{const cr=new THREE.Group;return{gap:g.d+3,rise:0,lim:[[15,75]],by:15,start:[15],
  always(p){mesh(cyl(.36,.46,.5),mats.stone,-1.55,y+.2,e-.35,p);const o=mesh(new THREE.SphereGeometry(.2,20,14),G_Y,-1.55,y+.62,e-.35,p);
   for(const x of[-3.1,0]){const m=mesh(box(.42,g.h+4+2,.42),mats.stone,x===0?1.55:-3.4,y+g.h/2-2,e+g.d,p)}const c=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;c.push(V(-.925-Math.cos(a)*2.475,e+g.d,y+g.h+.9+Math.sin(a)*1.5))}const ar=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),30,.22,8),mats.stone);ar.castShadow=true;p.add(ar);
   cr.position.copy(V(-1.55,e+g.d,y+g.h));const k=new THREE.Mesh(new THREE.OctahedronGeometry(.55),new THREE.MeshStandardMaterial({color:'#9fdcee',roughness:.08,metalness:.1,flatShading:true,emissive:'#39b6e0',emissiveIntensity:.12}));k.scale.y=1.45;k.castShadow=true;cr.add(k);cr.k=k;p.add(cr);bar(-1.55,e+g.d,y+g.h+.75,e+g.d,y+g.h+2.3,.02,G_K,p)},
  done(p){cr.k.material.emissiveIntensity=1.6;bridge(e,y,g.d+3,0,p)},tick(T){cr.k.rotation.y=T*.7},
  open(){paper(e,g.d,y,g.h,puz);bar(-1.55,e,y,e+g.d,y,.07,G_A,puz);bar(-1.55,e+g.d,y,e+g.d,y+g.h,.05,G_U,puz);tag(t.across(g.d),cost.across,e+g.d/2,y-.8);tag(t.up(g.h),cost.up,e+g.d+1.5,y+g.h/2);return{s0:e-3,s1:e+g.d+4.5,y0:y-1.6,y1:y+g.h+3.2}},
  preview([k]){if(puz.arc)puz.remove(puz.arc);const p=puz.arc=new THREE.Group,c=[];for(let i=0;i<=12;i++){const a=k*RAD*i/12;c.push(V(-1.5,e+Math.cos(a)*2,y+Math.sin(a)*2))}p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),20,.05,6),G_Y));bar(-1.5,e,y,e+Math.cos(k*RAD)*3,y+Math.sin(k*RAD)*3,.04,G_Y,p);const l=label(k+'°','#ffc629','#3a1420',.044);l.position.copy(V(-1.4,e+Math.cos(k*RAD/2)*3.4,y+Math.sin(k*RAD/2)*3.4));p.add(l);puz.add(p)},
  go([k],ok,bad){const hit=k===g.A,L=hit?Math.hypot(g.d,g.h):26,b=new THREE.Mesh(cyl(.07,.07,1,10),new THREE.MeshBasicMaterial({color:'#ffe27a',transparent:true,opacity:.9}));puz.add(b);const a=V(-1.55,e,y),d=V(0,Math.cos(k*RAD),Math.sin(k*RAD)).normalize();b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);beep([700,900,1100],.06);run(calm?.3:.9,q=>{const l=L*q+.01;b.scale.y=l;b.position.copy(a).addScaledVector(d,l/2)},()=>{if(hit){run(.8,q=>{cr.k.material.emissiveIntensity=mix(.12,1.6,q)},()=>ok(true))}else{run(1.4,q=>{b.material.opacity=.9*(1-q)},()=>b.parent&&b.parent.remove(b));bad(k>g.A)}})}}},
 (g,e,y)=>{const t0=e-1,D=g.D;return{gap:D-1+1.3+6,rise:0,back:3.2,lim:[[4,D/2+3]],start:[4],
  always(p){mesh(cyl(1.05,1.15,.28,36),mats.red,0,y+.08,t0,p);mesh(cyl(.88,.88,.04,36),mats.cream,0,y+.24,t0,p);Nature.isle(p,0,t0+D,y,1.7,5,0,40);isles.push({s:t0+D,y,r:1.45})},
  done(p){bridge(t0+D+1.3,y,Math.round((e+D-1+1.3+6-(t0+D+1.3))*1)/1,0,p);strip(t0+D+.8,t0+D+1.6,y,y)},
  open(){paper(t0,D,y,7,puz);bar(1.35,t0,y,t0+D,y,.07,G_A,puz);tag(t.across(D),cost.across,t0+D/2,y-.8);const r=puz.ring=new THREE.Group,o=mesh(new THREE.TorusGeometry(1.2,.09,12,40),G_U,0,1,0,r);o.rotation.y=.35;bar(0,0,-PEAK,0,-.2,.035,G_U,r);puz.add(r);return{s0:t0-2,s1:t0+D+2.5,y0:y-1.5,y1:y+PEAK+3.8}},
  preview([k]){puz.ring.position.copy(V(0,t0+k,y+PEAK));if(puz.tl)puz.remove(puz.tl);puz.tl=tag(t.top(k),cost.up,t0+k,y+PEAK+3)},
  go([k],ok,bad){if(puz.dots)puz.remove(puz.dots);const Q=puz.dots=new THREE.Group;puz.add(Q);const hit=2*k===D,flat=q=>4*PEAK*q*(1-q);let E=1;if(!hit)while(flat(E)>SEA-y)E+=.005;let last=-1;me.h=0;const from=me.s,x0=me.x;run(.4,q=>{me.s=mix(from,t0,q);me.x=x0*(1-q);me.y=y+Math.sin(q*3.14)*.9},()=>{beep([330,520],.1);run(calm?1:1.9*Math.sqrt(k/7+.3)*E,q=>{const d=q*E*2*k;me.s=t0+d;me.y=y+flat(q*E)+.25;me.air=1;while(last<d*2-1){last++;const z=last/2/(2*k);if(z<=E)mesh(new THREE.SphereGeometry(last%2?.07:.12,10,8),G_Y,0,y+flat(z)+.25,t0+last/2,Q)}},()=>{me.air=0;if(hit){me.y=y;me.s=t0+D;ok(true)}else{splash(me.s);me.s=from;me.x=x0;me.y=y;bad(2*k>D)}})})}}},
 (g,e,y)=>{const r=g.r,W=new THREE.Group,cabs=[],hub=e+r+.9,u=r*Math.sin(g.A*RAD);return{gap:hub-e+r*Math.cos(g.A*RAD)+1.1,rise:u,lim:[[0,90]],by:15,start:[0],
  always(p){W.position.copy(V(0,hub,y));p.add(W);for(const x of[-1.15,1.15]){const o=mesh(new THREE.TorusGeometry(r,.1,10,90),mats.red,0,0,0,W);o.rotation.y=Math.PI/2;o.position.x=x;const o2=mesh(new THREE.TorusGeometry(r*.55,.05,8,70),mats.cream,0,0,0,W);o2.rotation.y=Math.PI/2;o2.position.x=x;for(let i=0;i<12;i++){const a=i*Math.PI/6;rod(W,new THREE.Vector3(x,0,0),new THREE.Vector3(x,Math.sin(a)*r,Math.cos(a)*r),.035,i%3?mats.cream:mats.brass)}for(const s of[-1,1])rod(p,V(x*1.45,hub,y),V(x*1.7,hub+s*r*.42,SEA-1),.16,mats.dark)}const ax=mesh(cyl(.22,.22,3.6),mats.brass,0,y,hub,p);ax.rotation.z=Math.PI/2;
   const C=[mats.gold,mats.blue,mats.red];for(let i=0;i<12;i++){const c=new THREE.Group;p.add(c);cabs.push(c);mesh(cyl(.78,.66,.12,24),wood,0,-.06,0,c);const w=mesh(new THREE.CylinderGeometry(.78,.7,.55,24,1,true),C[i%3],0,.22,0,c);w.material=C[i%3];const rf=mesh(new THREE.ConeGeometry(.95,.4,24),C[i%3],0,2.35,0,c);for(const q of[0,1,2,3])mesh(cyl(.022,.022,2.2,6),mats.brass,Math.sin(q*1.57+.78)*.74,1.1,Math.cos(q*1.57+.78)*.74,c)}},
  rot:0,tick(){W.rotation.x=this.rot;cabs.forEach((c,i)=>{const a=Math.PI-this.rot+i*Math.PI/6;c.position.copy(V(0,hub+Math.cos(a)*r,y+Math.sin(a)*r))})},
  open(){const x=1.9;paper(hub,Math.ceil(r),y,Math.ceil(r),puz);bar(x,hub,y,hub+r*Math.cos(g.A*RAD),y,.07,G_A,puz);bar(x,hub+r*Math.cos(g.A*RAD),y,hub+r*Math.cos(g.A*RAD),y+u,.08,G_U,puz);tag(t.up(g.u),cost.up,hub+r*Math.cos(g.A*RAD)+2.8,y+u/2);return{s0:e-2.5,s1:hub+r+3.5,y0:y-1.5,y1:y+r+3.2}},
  preview([k]){if(puz.arc)puz.remove(puz.arc);const p=puz.arc=new THREE.Group,a=k*RAD,x=1.95;bar(x,hub,y,hub+Math.cos(a)*r,y+Math.sin(a)*r,.09,G_Y,p);if(k){const c=[];for(let i=0;i<=12;i++)c.push(V(x,hub+Math.cos(a*i/12)*2,y+Math.sin(a*i/12)*2));p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),20,.05,6),G_Y))}const l=label(k+'° · '+t.steps(r),'#ffc629','#3a1420',.044);l.position.copy(V(x,hub+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55+.9));p.add(l);puz.add(p)},
  go([k],ok,bad){const from=me.s,x0=me.x,hit=k===g.A,A=Math.PI-k*RAD,ride=q=>{this.rot=q*A;const a=Math.PI-this.rot;me.s=hub+Math.cos(a)*r;me.y=y+Math.sin(a)*r};me.h=0;run(.9,q=>{me.s=mix(from,hub-r,q);me.x=x0*(1-q);me.mv=.4},()=>{me.mv=0;beep([392,494,587],.1);run(calm?1:3.6,q=>ride(ease(q)),()=>{if(hit){const s0=me.s,y0=me.y;run(.7,q=>{me.s=mix(s0,s0+2.3,q);me.y=mix(y0,y+u,q);me.mv=.4},()=>{me.mv=0;ok()})}else run(.9,()=>{},()=>run(calm?.6:2,q=>ride(1-ease(q)),()=>{run(.6,q=>{me.s=mix(hub-r,from,q)},()=>{me.x=x0;me.y=y;bad(k>g.A)})}))})})}}},
 (g,e,y)=>{const[X,Y]=g.T,[wx,wy]=g.w,B=new THREE.Group;return{gap:X,rise:Y,two:1,lim:[[0,14],[0,12]],start:[0,0],
  always(p){B.position.copy(V(0,e+.9,y));p.add(B);const n=16,b=new THREE.SphereGeometry(2.1,32,24),a=b.attributes.position,col=[];const cc=[new THREE.Color('#d8452e'),new THREE.Color('#f6e7c4'),new THREE.Color('#e0a02c')].map(c=>c.convertSRGBToLinear());for(let i=0;i<a.count;i++){const yy=a.getY(i);if(yy<0){const k=1-Math.pow(-yy/2.1,2)*.55;a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k);a.setY(i,yy*1.28)}const s=Math.floor((Math.atan2(a.getX(i),a.getZ(i))/6.2832+1)*n+.5)%4;const c=cc[s===0?0:s===2?2:1];col.push(c.r,c.g,c.b)}b.setAttribute('color',new THREE.Float32BufferAttribute(col,3));b.computeVertexNormals();const bl=new THREE.Mesh(b,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}));bl.position.y=5.9;bl.castShadow=true;B.add(bl);mesh(box(1.5,.1,1.5),wood,0,.05,0,B);for(const[x,z,w,d]of[[0,.72,1.5,.07],[0,-.72,1.5,.07],[.72,0,.07,1.5],[-.72,0,.07,1.5]])mesh(box(w,.8,d),wood2,x,.45,z,B);for(const x of[-.7,.7])for(const z of[-.7,.7])rod(B,new THREE.Vector3(x,.8,z),new THREE.Vector3(x*.8,3.4,z*.8),.018,rope);this.B=B},
  done(){B.position.copy(V(3.4,e+X+3,y+Y))},tick(T){if(mode!=='busy')B.children[0].position.y=5.9+Math.sin(T*1.1)*.05},
  arrow(p,s0,y0,s1,y1,m,txt,c,dy=.7){const x=1.6;if(Math.hypot(s1-s0,y1-y0)<.1)return;bar(x,s0,y0,s1,y1,.08,m,p);const h=mesh(new THREE.ConeGeometry(.24,.6,16),m,x,y1,s1,p);h.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),V(0,s1-s0,y1-y0).normalize());if(txt){const l=label(txt,c,'#fff',.042);l.position.copy(V(x,(s0+s1)/2,(y0+y1)/2+dy));p.add(l)}},
  open(){paper(e,X,y-1,Y+2,puz);this.arrow(puz,e,y,e+X,y+Y,G_Y,`(${X}, ${Y})`,'#8a5d00',-1);return{s0:e-3.5,s1:e+X+3.5,y0:y-2.2,y1:y+Math.max(Y+3,7.5)}},
  preview([a,b]){if(puz.v)puz.remove(puz.v);const p=puz.v=new THREE.Group;puz.add(p);this.arrow(p,e,y,e+a,y+b,G_A,`(${a}, ${b})`,cost.across,1);this.arrow(p,e+a,y+b,e+a+wx,y+b+wy,G_U,`(${wx}, ${String(wy).replace('-','−')})`,cost.up,1)},
  go([a,b],ok,bad){const from=me.s,x0=me.x,ex=a+wx,ey=b+wy,hit=ex===X&&ey===Y;me.h=0;run(.8,q=>{me.s=mix(from,e+.9,q);me.x=x0*(1-q);me.y=y+Math.sin(q*3.14)*.9;me.mv=.3},()=>{me.mv=0;beep([262,330,392],.12);const f=q=>{me.s=e+.9+ex*q;me.y=y+ey*q+.1+Math.sin(q*3.14)*.25;B.position.copy(V(0,me.s,me.y-.1))};run(calm?1:4,q=>f(ease(q)),()=>{if(hit){const s0=me.s;run(.8,q=>{me.s=mix(s0,s0+1.6,q);me.y=y+Y+Math.sin(q*3.14)*.9;me.mv=.3},()=>{me.mv=0;me.y=y+Y;run(1.6,q=>{B.position.copy(V(3.4*ease(q),e+X+.9+2.1*ease(q),y+Y+Math.sin(q*3.14)*1.2))});ok()})}else run(1,()=>{},()=>run(calm?.6:1.8,q=>f(1-ease(q)),()=>{me.s=from;me.x=x0;me.y=y;bad(false)}))})})}}},
 (g,e,y)=>{const f=x=>x*x/g.K,E=Math.min(8,g.K),ty=f(g.x)+g.m*g.l;return{gap:g.x+g.l,rise:ty,lim:[[1,E]],start:[1],
  always(p){const pos=[],idx=[],n=48;for(let i=0;i<=n;i++){const x=E*i/n,Y=y+f(x);for(const[a,b]of[[-.8,0],[.8,0],[.8,-.2],[-.8,-.2]])pos.push(a,Y+b,-(e+x))}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}const q=new THREE.BufferGeometry;q.setIndex(idx);q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const h=q.toNonIndexed();h.computeVertexNormals();const o=new THREE.Mesh(h,S('#d9a441',{scale:.9,amt:.35,bump:.5,rough:.35,side:THREE.DoubleSide}));o.castShadow=o.receiveShadow=true;p.add(o);for(let x=1;x<=E;x++){for(const a of[-.7,.7])rod(p,V(a,e+x,y+f(x)-.1),V(a*1.1,e+x,SEA-1),.06,wood2)}for(const a of[-.84,.84]){const c=[];for(let i=0;i<=20;i++)c.push(V(a,e+E*i/20,y+f(E*i/20)+.05));const r=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),40,.06,8),mats.red);r.castShadow=true;p.add(r)}},done(){},
  open(){paper(e,E,y,Math.ceil(f(E)),puz);for(let i=1;i<=E;i++){const l=label(String(i),'#fffaf0','#3a1420',.03);l.position.copy(V(1.2,e+i,y-.5));puz.add(l)}const p=tag(g.m===1?'1':'½','#8a5d00',e+g.x+g.l+1.4,y+ty+1.1);return{s0:e-3,s1:e+g.x+g.l+3.5,y0:y-1.6,y1:y+ty+3}},
  preview([k]){if(puz.v)puz.remove(puz.v);const p=puz.v=new THREE.Group,m=2*k/g.K;puz.add(p);bar(1.1,e+k-2/Math.hypot(1,m),y+f(k)-2*m/Math.hypot(1,m),e+k+2/Math.hypot(1,m),y+f(k)+2*m/Math.hypot(1,m),.06,G_Y,p);mesh(new THREE.SphereGeometry(.2,16,12),G_U,1.1,y+f(k),e+k,p);tag('x = '+k,cost.up,e+k,y+f(k)+1.5,p)},
  go([k],ok,bad){const from=me.s,x0=me.x,m=2*k/g.K,hit=k===g.x;me.h=0;run(.5,q=>{me.s=mix(from,e,q);me.x=x0*(1-q);me.mv=.6},()=>{beep([392,523,659,784],.08);run(calm?.6:1.1,q=>{const x=k*q*q;me.s=e+x;me.y=y+f(x);me.mv=1},()=>{me.mv=0;me.air=1;const L=hit?g.l+1.2:g.x+g.l-k+1;run(calm?.8:1.7,q=>{const x=L*q;me.s=e+k+x;me.y=y+f(k)+(hit?m*Math.min(x,g.l):m*x);if(hit&&x>g.l)me.y+=Math.sin((x-g.l)/1.2*3.14)*.12},()=>{me.air=0;if(hit){me.y=y+ty;ok()}else{const v=me.s,y1=me.y;run(1.2,q=>{me.y=mix(y1,SEA,q*q);me.s=v+q},()=>{splash(me.s);me.s=from;me.x=x0;me.y=y;bad(m>g.m)})}})})})}}}
];

const TREE=[['palm','palm','red'],['green','red','light'],['light','green','red'],['red','light','green'],['green','palm','light'],['palm','green','red'],['light','red','green'],['green','light','red'],['palm','red','green']];
function disposeAll(o){o.traverse(k=>{if(k.geometry&&!k.isInstancedMesh)k.geometry.dispose()})}
function build(done){
 if(world){for(const k in people)if(people[k].root.parent)people[k].root.parent.remove(people[k].root);scene.remove(world);disposeAll(world)}
 world=new THREE.Group;scene.add(world);isles=[];strips=[];blocks=[];spots=[];zones=[];puz=null;view=null;NL=wld?3:8;LV=[];SW.isl.forEach(v=>v.set(0,9999,1));if(!WX)WX=WD.H({V,mesh,box,cyl,bar,paper,tag:(a,b,c,d,p,x)=>tag(a,b,c,d,p||puz,x),run,beep,label,cost,me,strip,blocks:{push:b=>blocks.push(b),some:f=>blocks.some(f)},bridge,G_A,G_U,G_Y,calm,puz:()=>puz,world:()=>world,t:()=>t});WX.spin.length=0;G=wld?WX.SETS[wld][ver%3]:SETS[ver%SETS.length];
 let s=0,y=0;const C=[];
 for(let i=0;i<=NL;i++){const last=i===NL,r=last&&!wld?13:R0,c=s+(i?r:0),I={s:c,y,r,i};C.push(I);const z=new THREE.Group;world.add(z);zones.push({g:z,s:c,i});
  if(!wld)Nature.isle(z,0,c,y,r,3+i*4,i===0?1:0);isles.push({s:c,y,r:r-.4});if(wld!==1&&wld!==2)SW.isl[i].set(0,-c,r*.92);if(wld)WX.dress[wld](z,I,i);
  const near=(x,q)=>spots.some(k=>k.i===i&&Math.hypot(k.x-x,k.s-c-q)<k.b);
  if(!wld)PLACES[i].forEach(([who,obj],j)=>{const sd=j?-1:1,ox=sd*(last?7.6:5.6),os=last?(j?0:-6.6):(j?-1.6:.6);
   if(obj!=='sundial'){const g=new THREE.Group;g.position.copy(V(ox,c+os,y));g.rotation.y=-sd*.95;z.add(g);const f=O[obj](g);const b={solids:1.95,sunflower:2.1,taxi:2.15,sierpinski:2.1,pascal:2.1,squares:2,apple:.7,complete:1.85}[obj]||1.7;blocks.push({x:ox,s:c+os,r:b});spots.push({k:'obj',id:obj,x:ox,s:c+os,y,r:Math.abs(ox)+.6,b:b+.35,h:3,f,i,g,z})}
   if(who){const px=sd*(last?4.6:2.75),ps=last?-7.6:os-2.6;spots.push({k:'who',id:who,x:px,s:c+ps,y,r:Math.abs(px)+.6,b:.9,h:2.15,i,face:-sd*1.9});blocks.push({x:px,s:c+ps,r:.32})}});
  if(last&&!wld)sundial(z,I);if(wld&&last){star=starMesh();star.position.copy(V(0,c,y+2.4));world.add(star)}
  if(i===0){if(!wld){pavilion(z,-3.6,c+7,y);spots.push({k:'gate',id:'gate',x:-5.2,s:c+4.8,y,r:4.6,b:2.4,h:5.2,i,f:()=>{}})}const hx=1.45,hs=c-(wld?6.4:5.1);spots.push({k:'host',id:'anupam',x:hx,s:hs,y,r:2.1,b:.9,h:2.15,i,face:0});blocks.push({x:hx,s:hs,r:.32})}
  if(!wld){
  // trees, rocks and grass
  const R=Nature.rng(50+i*7),T=[],rk=[],kinds=TREE[i];let n=0;for(let a=0;a<60&&n<(last?7:5);a++){const q=R()*6.283,d=r*(.74+R()*.15),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<3.4||near(x,k)||T.some(o=>Math.hypot(o.x-x,o.s-c-k)<3.4)||(i===0&&Math.hypot(x+3.6,k-7)<3.6))continue;const zz=.8+R()*.45;T.push({k:kinds[n%3],x,y:y-.05,s:c+k,z:zz,a:R()*6});blocks.push({x,s:c+k,r:.42});n++}
  Nature.plant(z,T);for(let a=0;a<7;a++){const q=R()*6.283,d=r*(.82+R()*.12),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)>2.6&&!near(x,k)){const v=.2+R()*.45;rk.push({x,y:y+v*.1,s:c+k,z:v});if(v>.35)blocks.push({x,s:c+k,r:v})}}if(rk.length)Nature.rocks(z,rk);Life.flowers(z,0,c,y,r,innerWidth<700?22:42,(x,q)=>!near(x,q)&&!(last&&Math.abs(x)<7&&q>-5&&q<9)&&!(i===0&&Math.hypot(x+5.2,q-4.8)<2.6),i);
  const gr=Nature.grass(z,0,c,y,r,Math.round((last?1500:1150)*(i?1:.45)*(innerWidth<700?.6:1)),(x,q)=>!near(x,q)&&!(last&&Math.abs(x)<7&&q>-5&&q<9)&&!(i===0&&Math.hypot(x,q+4)<3),i);zones[zones.length-1].grass=gr;}
  if(!last){const e=c+r,l=(wld?WX.mk[wld]:mk)[i](G[i],e,y),p=new THREE.Group;world.add(p);zones.push({g:p,s:e+l.gap/2,i,lv:1});l.p=p;l.e=e;l.y=y;l.i=i;l.sta={s:e-(l.back||2.1),y};LV.push(l);if(l.always)l.always(p);if(l.tick)l.tick(0);if(i<done&&l.done)l.done(p);s=e+l.gap;y=y+l.rise}else L8=I}
 IS=C;
 const far=new THREE.Group;world.add(far);if(wld)WX.far[wld](far,s);else{// tall islands far away
 const R=Nature.rng(42),tr=[];for(let i=0;i<18;i++){const sd=i%2?1:-1,x=sd*(48+R()*120),q=-30+i*20+R()*16,h=10+R()*34,rr=6+R()*11;Nature.isle(far,x,q,h,rr,i*3+2,0,48);for(let k=0;k<4;k++){const a=R()*6.28,d=rr*.6*R();tr.push({k:R()<.6?'green':'light',x:x+Math.sin(a)*d,y:h-.1,s:q+Math.cos(a)*d,z:1.3+R()*.8,a:a})}if(i<5)SW.isl[9+i].set(x,-q,rr);if(i%3===0)Life.waterfall(far,x,q,h,rr,3+rr*.22,-sd*(1.25-.2*(i%2)))}far.traverse(o=>o.castShadow=false);Nature.plant(far,tr);far.children.forEach(o=>o.castShadow=false)}
 // yellow light
 beam=new THREE.Group;const bm=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,22,32,1,true),new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(1.,.76,.18,.42*pow(1.-h,1.8));}'}));bm.position.y=11;const dc=new THREE.Mesh(new THREE.RingGeometry(.62,.95,40),new THREE.MeshBasicMaterial({color:'#ffcf3a',transparent:true,opacity:.95}));dc.rotation.x=-Math.PI/2;dc.position.y=.07;beam.add(bm,dc);world.add(beam);
 stage=done;setStage();hold=0}
let L8=null,IS=[],hold=0;
function pavilion(z,x,s,y){const g=new THREE.Group;g.position.copy(V(x-1.6,s-2.2,y));const m=mats.marble;z.add(g);put(g,cyl(2.1,2.3,.35,8),m,0,.17);for(let i=0;i<8;i++){const a=(i+.5)*.7854,cx=Math.cos(a)*1.7,cz=Math.sin(a)*1.7,p=[[.17,0],[.17,.1],[.11,.16],[.10,1.9],[.13,2.],[.2,2.15],[.2,2.25]].map(q=>new THREE.Vector2(...q));put(g,new THREE.LatheGeometry(p,16),m,cx,.35,cz)}put(g,cyl(2.35,2.05,.18,8),m,0,2.66);const dome=[[0,1.75],[.12,1.55],[.5,1.38],[1.05,1.02],[1.42,.52],[1.45,.18],[1.3,0]].reverse().map(q=>new THREE.Vector2(...q));put(g,new THREE.LatheGeometry(new THREE.SplineCurve(dome).getPoints(30),40),m,0,2.75);put(g,new THREE.SphereGeometry(.09,14,10),mats.brass,0,4.55);put(g,new THREE.ConeGeometry(.05,.45,10),mats.brass,0,4.8);blocks.push({x:x-1.6,s:s-2.2,r:2.4})}
function sundial(z,I){const y=I.y,r=I.s-3.6,l=10,h=5.1,st=S('#d98a62',{scale:.6,amt:.5,bump:1.1});I.ramp=r;I.rl=l;I.rh=h;const sh=new THREE.Shape;sh.moveTo(0,0);sh.lineTo(l,0);sh.lineTo(l,h);sh.closePath();for(const x of[-1.7,1.2]){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),st);m.rotation.y=Math.PI/2;m.position.copy(V(x,r,y+.35));m.castShadow=m.receiveShadow=true;z.add(m)}
 const n=26;for(let i=0;i<n;i++)mesh(box(2.4,h*(i+1)/n,l/n),mats.marble,0,y+h*(i+1)/n/2,r+(i+.5)*l/n,z);mesh(box(3.4,h+.3,1.7),st,0,y+(h+.3)/2-.15,r+l+.8,z);
 for(const o of[0,1.1]){const m=new THREE.Mesh(new THREE.TorusGeometry(5.4,.4,8,60,Math.PI*.86),o?mats.marble:st);m.position.copy(V(0,r+5+o,y+5.6));m.rotation.z=Math.PI*1.07;m.castShadow=m.receiveShadow=true;z.add(m)}
 strip(r,r+l+1.2,y,y+h,.95,l);for(const x of[-1.7,1.7])for(let i=0;i<8;i++)blocks.push({x,s:r+.6+i*1.45,r:.35,low:y+1.2});for(const x of[-3.1,3.1])blocks.push({x,s:r+5.5,r:.8});
 spots.push({k:'obj',id:'sundial',x:-3.4,s:r-.6,y,r:4.4,b:1,h:4.2,i:8,f:()=>{},z,g:(()=>{const g=new THREE.Group;g.position.copy(V(-4.6,r-1.2,y));g.rotation.y=.5;z.add(g);return g})()});
 star=starMesh();star.position.copy(V(0,r+l+.8,y+h+1.9));world.add(star)}
function starMesh(){const star=new THREE.Group,q=new THREE.Shape;for(let i=0;i<10;i++){const a=i*Math.PI/5,k=i%2?.34:.8;q[i?'lineTo':'moveTo'](Math.sin(a)*k,Math.cos(a)*k)}const m=new THREE.Mesh(new THREE.ExtrudeGeometry(q,{depth:.2,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}),new THREE.MeshStandardMaterial({color:'#ffb514',emissive:'#ff8a00',emissiveIntensity:.35,metalness:.5,roughness:.25}));m.position.z=-.1;star.add(m);return star}
const goalPos=()=>stage<NL?LV[stage].sta:wld?{s:L8.s,y:L8.y}:{s:L8.ramp+L8.rl-.3,y:L8.y+L8.rh};
function setStage(){if(stage<NL)beam.position.copy(V(0,LV[stage].sta.s,LV[stage].sta.y));beam.visible=stage<NL;star.visible=stage<=NL;save();words()}
const save=()=>{if(mode!=='intro'){store.set('stage'+(wld||''),stage);if(!wld)store.set('ver',ver)}store.set('found',[...found].join())};

/* ---------- Where can you stand? ---------- */
function ground(x,s){let y=null;const up=v=>{if(y===null||v>y)y=v};for(const i of isles)if(Math.hypot(x,s-i.s)<=i.r)up(i.y);for(const b of strips)if(Math.abs(x)<=b.w&&s>=b.s0-.7&&s<=b.s1+.7)up(mix(b.y0,b.y1,clamp((s-b.s0)/(b.ramp||b.s1-b.s0),0,1)));return y}
function can(x,s){const y=ground(x,s);if(y===null||Math.abs(y-me.y)>.55)return null;for(const b of blocks)if(!(b.low&&me.y>b.low)){const d=Math.hypot(x-b.x,s-b.s);if(d<b.r+.28&&d<Math.hypot(me.x-b.x,me.s-b.s))return null}return y}
function move(dx,ds){for(const[a,b]of[[dx,ds],[dx*.7-ds*.7,ds*.7+dx*.7],[dx*.7+ds*.7,ds*.7-dx*.7],[0,ds],[dx,0]]){const y=can(me.x+a,me.s+b);if(y!==null&&Math.hypot(a,b)>.001){me.x+=a;me.s+=b;me.y=y;return true}}return false}

/* ---------- Puzzles ---------- */
function openPuzzle(){const l=LV[stage];mode='puzzle';me.walk=null;me.mv=0;tries=0;dial=[...l.start];stopStick();hideInfo();puz=new THREE.Group;world.add(puz);view=l.open();beam.children[0].visible=false;$('panel').hidden=false;$('dials').hidden=false;$('x').hidden=false;$('msg').hidden=true;$('act').dataset.k='try';words();showDial();ui()}
function closePuzzle(){if(puz){world.remove(puz);puz=null}view=null;beam.children[0].visible=true;$('panel').hidden=true;mode='free';shut=true;ui()}
function showDial(){const l=LV[stage];[0,1].forEach(i=>{const d=$('d'+i);d.hidden=i>=l.lim.length;if(d.hidden)return;$('n'+i).textContent=l.fmt?l.fmt(dial[i]):dial[i]+(l.by===15||l.deg?'°':'');$('l'+i).disabled=dial[i]<=l.lim[i][0];$('m'+i).disabled=dial[i]>=l.lim[i][1]});if(puz&&l.preview)l.preview(dial)}
function nudge(i,d){const l=LV[stage];if(mode!=='puzzle'||$('dials').hidden||!l.lim[i])return;const n=clamp(dial[i]+d*(l.by||1),...l.lim[i]);if(n!==dial[i]){dial[i]=n;showDial();beep([420+n*(l.by>1?3:18)],.05)}}
function say(h,ok){const m=$('msg');m.innerHTML=h;m.className=ok?'ok':'';m.hidden=false}
function lock(b){$('act').disabled=b;for(const i of['l0','m0','l1','m1'])$(i).disabled=b;$('x').hidden=b;if(!b)showDial()}
function attempt(){const l=LV[stage],g=G[stage],k=[...dial];mode='busy';lock(true);$('msg').hidden=true;
 l.go(k,b=>{if(b&&l.done||l.done&&(!wld&&stage===2||wld===1&&stage===1))l.done(l.p);$('dials').hidden=true;$('x').hidden=true;$('act').disabled=false;$('act').dataset.k='next';$('act').textContent=PT(stage).next;say(PT(stage).ok(g),true);mode='done';Sound.play('right')},
 high=>{tries++;const q=PT(stage);say((q.bad?q.bad(g,k):q[high?'hi':'lo'](g,k[0]))+(tries>1||l.eager||l.two?q.hint(g):''));mode='puzzle';lock(false);Sound.play('wrong')})}
function proceed(){const l=LV[stage],v=view;closePuzzle();stage++;shut=false;if(l.trip){mode='busy';view=v;ui();l.trip(()=>{view=null;mode='free';ui()})}setStage();ui()}
function splash(s){Sound.play('splash');const g=new THREE.Group,d=[],m=new THREE.MeshStandardMaterial({color:'#eafaff',transparent:true,opacity:.85,roughness:.1});world.add(g);for(let i=0;i<34;i++){const a=i*2.4,q=mesh(new THREE.SphereGeometry(.05+.09*((i*7)%5)/5,8,6),m,0,SEA+.2,s,g);d.push([q,Math.cos(a)*(.6+i%4*.6),4+i%5*1.3,Math.sin(a)*(.6+i%4*.6)])}const r=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.copy(V(0,s,SEA+.06));g.add(r);
 run(1.3,(q,dt)=>{d.forEach(o=>{o[2]-=dt*13;o[0].position.x+=o[1]*dt;o[0].position.y+=o[2]*dt;o[0].position.z+=o[3]*dt});r.scale.setScalar(1+q*5);r.material.opacity=1-q},()=>world.remove(g))}

/* ---------- People and wonders that talk to you ---------- */
let voiceOn=store.get('voice')!=='0',speaking=false,talkT=0,clip=null;/* clip: the voice that is playing now */
function spotText(p){return p.k==='who'?t.who[p.id]:p.k==='host'?[t.host.n,t.host.d,wld?t.w[wld].host:t.host.again]:p.k==='gate'?t.gate:[t.obj[p.id][0],t.look,t.obj[p.id][1]]}
let seen=0;function showInfo(p){info=p;seen=clock;const[a,b,c]=spotText(p),key=p.k+':'+p.id;$('in').textContent=a;$('is').textContent=b;$('is').hidden=!b;caption('ip',c);$('info').hidden=false;$('info').className=p.k;talkT=c.length/CPS()+.4;
 const q=$('try');q.hidden=p.k==='host';q.textContent=p.k==='who'?t.askMe+(cards[p.id]?' '+'★'.repeat(cards[p.id]):''):p.k==='gate'?t.pick:t.touch+(found.has('lab:'+p.id)?' ✓':'');
 if((p.k==='who'||p.k==='obj')&&!found.has(key)){found.add(key);save();Sound.play(p.k==='who'?'meet':'look');mapCount()}hearBtn();if(voiceOn&&p.k==='who')speak(c,p.id)}
function hideInfo(){if(!info)return;info=null;$('info').hidden=true;hush()}
/* ----- Lips that follow the words. The text is cut into sentences; the voice tells us which one it is saying and how far it is. ----- */
let lip=null;const CPS=()=>lang==='hi'?12.5:14.5,OPEN={a:1,e:.6,i:.42,o:.85,u:.5,y:.35,m:0,b:0,p:0,f:.1,v:.1,w:.3,' ':.12,',':0,'.':0,'!':0,'?':0,'।':0,'ा':1,'आ':1,'अ':.6,'ि':.4,'ी':.42,'इ':.4,'ई':.42,'ु':.4,'ू':.45,'उ':.4,'े':.6,'ै':.75,'ए':.6,'ो':.8,'ौ':.85,'ओ':.8,'म':0,'ब':0,'प':0,'भ':0,'फ':.1,'्':.12};
function caption(el,c){const s=c.match(/(?:[^.!?।]|[.!?।](?=[^\s.!?।”"]))+[.!?।]*[”"]?\s*/g)||[c],o=[];for(const x of s)o.push(x.trim());$(el).replaceChildren(...o.map((x,i)=>{const e=document.createElement('span');e.textContent=x+(i<o.length-1?' ':'');return e}));lip={el,s:o,i:0,ms:0,go:true};mark()}
function mark(){if(!lip)return;[...$(lip.el).children].forEach((e,k)=>e.classList.toggle('on',k===lip.i&&talkT>0))}
function lips(dt){if(!lip||talkT<=0){if(lip&&!lip.off){lip.off=1;mark()}return 0}if(!lip.go)return 0;const f=(c,x)=>OPEN[(c[x]||'.').toLowerCase()]??.28;
 if(clip&&lip.at){const s=clip.time(),A=lip.at;let i=0;while(i<A.length-1&&s>=A[i+1][0]-.05)i++;if(i!==lip.i){lip.i=i;mark()}const c=lip.s[i]||'',u=(s-A[i][0])/(A[i][1]-A[i][0]);if(u<0||u>1)return 0;const k=u*c.length,a=Math.floor(k);return Math.min(1,clip.level(s)*(.35+.8*mix(f(c,a),f(c,a+1),k-a)))}
 lip.ms+=dt*1000;const c=lip.s[lip.i]||'',k=lip.ms/1000*CPS()*.98;if(k>c.length+4&&lip.i<lip.s.length-1){lip.i++;lip.ms=0;mark()}if(k>=c.length)return 0;const a=Math.floor(k);return mix(f(c,a),f(c,a+1),k-a)}
function hush(){sayN++;if(clip)clip.stop();clip=null;speaking=false;if(lip){lip.go=true;lip.at=null}Sound.set(snd>0,snd>1)}
function hearBtn(){for(const i of['hear','hh']){$(i).hidden=i==='hear'&&!(info&&(info.k==='who'||info.k==='host'));$(i).textContent=speaking?t.stop:t.listen}}
let sayN=0;const HOSTSAYS=()=>[...t.host.lines,t.host.again,...t.w.filter(w=>w&&w.host).map(w=>w.host)],clipName=(who,c)=>lang+'-'+who+(who==='anupam'?'-'+HOSTSAYS().indexOf(c):'');
/* Plays the voice of one person. If the sound cannot play, the words and the lips go on without it. */
function speak(c,who){if(clip)clip.stop();clip=null;const n=++sayN,k=clipName(who,c),live=()=>n===sayN;speaking=true;talkT=99;Sound.set(snd>0,false);hearBtn();lip.i=0;lip.ms=0;lip.go=false;lip.off=0;lip.at=VOICES[k]||null;mark();
 Sound.say('voice/'+k+'.mp3',live).then(x=>{if(!live()){if(x)x.stop();return}clip=x;lip.go=true;return x.done.then(()=>1)}).catch(()=>0).then(ok=>{if(!live()||ok===undefined)return;clip=null;speaking=false;talkT=ok?.25:lip?lip.s.join(' ').length/CPS():0;if(lip){lip.go=!ok;lip.at=null}Sound.set(snd>0,snd>1);hearBtn();if(mode==='host')hostT=ok?.5:3})}
$('hear').onclick=()=>{if(speaking){hush();talkT=1;hearBtn()}else if(info){speak(spotText(info)[2],info.k==='host'?'anupam':info.id)}};
function voBtn(){$('vo').hidden=false;$('vo').textContent=t.vo[voiceOn?1:0];$('vo').setAttribute('aria-pressed',voiceOn)}$('vo').onclick=()=>{voiceOn=!voiceOn;store.set('voice',voiceOn?1:0);voBtn()};
$('ix').onclick=()=>{infoOff=info;hideInfo()};
$('try').onclick=()=>{const p=info;if(!p)return;Sound.play('click');if(p.k==='who')openQuiz(p);else if(p.k==='gate')openMap();else openLab(p)};
voBtn();Sound.early('voice/'+clipName('anupam',t.host.lines[0])+'.mp3');

/* ---------- A camera that looks at one thing ---------- */
let chat=null,still=0;/* stand still next to a mathematician: the camera comes closer */
const see=(p,a,d,up)=>{focus={p:p.clone(),a,d,up}};
const rest=m=>{hideInfo();stopStick();me.walk=null;me.mv=0;mode=m};
/* ---------- Anupam says welcome ---------- */
let hostT=0;const HELLO=()=>wld?[t.w[wld].host]:t.host.lines;
function openHost(){const p=spots.find(p=>p.k==='host');rest('host');host={i:-1,p};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.75,1.29);cam.pos=null;$('host').hidden=false;$('hn').textContent=t.host.n;$('hd').textContent=t.host.d;hostNext();ui();if(people.anupam)people.anupam.wave=2.4}
function hostNext(){if(!host)return;const L=HELLO();if(host.i>=L.length-1)return;host.i++;const c=L[host.i];caption('hp',c);$('hg').textContent=t.host.go;talkT=c.length/CPS()+.3;hostT=c.length/CPS()+1.1;if(voiceOn&&!host.quiet){hostT=0;speak(c,'anupam')}hearBtn();if(L[host.i+1])Sound.early('voice/'+clipName('anupam',L[host.i+1])+'.mp3')}
function shutHost(){if(!host)return;host=null;focus=null;$('host').hidden=true;hush();mode='free';infoOff=spots.find(p=>p.k==='host');cam.yaw=0;ui();if(!wld&&stage===0)$('tip').hidden=false;Sound.play('click');if(people.anupam)people.anupam.wave=2.4}
$('hg').onclick=shutHost;$('hh').onclick=()=>{if(speaking){host.quiet=true;hush();hostT=2;hearBtn()}else{host.quiet=false;hostT=0;speak(HELLO()[host.i],'anupam')}};
/* ---------- Challenges ---------- */
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function openQuiz(p){rest('quiz');const n=cards[p.id]||0;quiz={p,i:n>=3?0:n,right:false};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.9,1.15);talkT=6;$('quiz').hidden=false;drawQuiz();ui()}
function drawQuiz(){const p=quiz.p,q=QUIZ[lang][p.id][quiz.i];quiz.right=false;$('qc').textContent=t.who[p.id][0]+' · '+t.qn(quiz.i+1);$('qs').textContent=stars(cards[p.id]||0);$('qq').textContent=q.q;$('qm').hidden=$('qx').hidden=true;$('qo').replaceChildren(...q.o.map((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>answer(i,b);return b}))}
function answer(i,b){if(quiz.right)return;const p=quiz.p,q=QUIZ[lang][p.id][quiz.i],m=$('qm');m.hidden=false;if(i!==q.a){b.disabled=true;b.className='no';m.className='';m.textContent=t.hint+' '+q.h;Sound.play('wrong');talkT=2.5;return}
 quiz.right=true;b.className='yes';for(const k of $('qo').children)if(k!==b)k.disabled=true;const n0=cards[p.id]||0,n=Math.max(n0,quiz.i+1),won=n===3&&n0<3;cards[p.id]=n;store.set('cards',JSON.stringify(cards));m.className='ok';m.textContent=t.yesR+' '+q.w+(won?' '+t.wonCard(t.who[p.id][0]):'');$('qs').textContent=stars(n);Sound.play(won?'card':'right');if(won)confetti(V(p.x,p.s,p.y+2.2));if(people[p.id])people[p.id].wave=2;$('qx').hidden=false;$('qx').textContent=quiz.i<2?t.nextQ:t.done;mapCount()}
$('qx').onclick=()=>{Sound.play('click');if(quiz.i<2){quiz.i++;talkT=5;drawQuiz()}else shutQuiz()};
function shutQuiz(){quiz=null;focus=null;$('quiz').hidden=true;infoOff=null;mode='free';ui()}$('qz').onclick=shutQuiz;
function confetti(o){const m=[G_Y,G_U,G_A,G_G],L=[],g=new THREE.Group,q=new THREE.PlaneGeometry(.09,.06);world.add(g);for(const k of m)k.side=THREE.DoubleSide;for(let i=0;i<80;i++){const k=new THREE.Mesh(q,m[i%4]);k.position.copy(o);g.add(k);L.push([k,(Math.random()-.5)*3.4,2+Math.random()*3,(Math.random()-.5)*3.4])}run(2.6,(z,dt)=>L.forEach(k=>{k[2]-=dt*4.6;k[1]*=.985;k[3]*=.985;k[0].position.x+=k[1]*dt;k[0].position.y+=k[2]*dt;k[0].position.z+=k[3]*dt;k[0].rotation.x+=dt*7;k[0].rotation.y+=dt*5}),()=>world.remove(g))}
/* ---------- Touch and change ---------- */
function openLab(p){const D=Labs[p.id];if(!D||!p.g)return;rest('lab');const g=new THREE.Group;g.position.copy(p.g.position);g.rotation.copy(p.g.rotation);p.z.add(g);p.g.visible=false;lab={p,g,D,v:D.sl.map(s=>s[3]),ok:false};lab.api=D.make(g);lab.api.set(lab.v);see(g.position,g.rotation.y,6.2,1.8);$('lab').hidden=false;drawLab();ui()}
function drawLab(){const D=lab.D,L=LABW[lang][lab.p.id];$('ln').textContent=t.obj[lab.p.id][0];$('lg').textContent=L.g;$('lx').replaceChildren(...D.sl.map((s,i)=>{const w=document.createElement('label'),a=document.createElement('span'),b=document.createElement('b'),r=document.createElement('input');a.textContent=L.s[i];r.type='range';r.min=s[0];r.max=s[1];r.step=s[2];r.value=lab.v[i];const f=()=>{b.textContent=(L.fm?L.fm(lab.v[i]):lab.v[i])+(L.u||'')};f();r.oninput=()=>{lab.v[i]=+r.value;f();lab.api.set(lab.v);Sound.play('slide',(lab.v[i]-s[0])/(s[1]-s[0]));readLab()};w.append(a,b,r);return w}));readLab()}
function readLab(){const L=LABW[lang][lab.p.id],k='lab:'+lab.p.id;$('lr').innerHTML=L.r(lab.v);if(lab.D.goal(lab.v)&&!lab.ok){lab.ok=true;if(!found.has(k)){found.add(k);save()}Sound.play('right');confetti(lab.g.position.clone().add(new THREE.Vector3(0,3,0)))}const m=$('lk');m.hidden=!lab.ok;m.innerHTML='<b>'+t.foundIt+'</b> '+L.ok;$('lt').textContent=(found.has(k)?'✓ ':'')+t.try_}
function shutLab(){if(!lab)return;lab.p.z.remove(lab.g);disposeAll(lab.g);lab.p.g.visible=true;lab=null;focus=null;$('lab').hidden=true;mode='free';ui()}$('lz').onclick=shutLab;
function look(dt){let best=null,bd=1;if(mode==='free')for(const p of spots){if(Math.abs(p.y-me.y)>2)continue;const d=Math.hypot(p.x-me.x,p.s-me.s)/p.r;const w=d*(p.k==='who'?.9:1)*(found.has(p.k+':'+p.id)||p.k==='host'||p.k==='gate'?1:.6);if(d<1&&w<bd){bd=w;best=p}}
 if(infoOff&&(!best||best!==infoOff)){const d=Math.hypot(infoOff.x-me.x,infoOff.s-me.s);if(d>infoOff.r+.5)infoOff=null}
 if(best&&best!==infoOff){if(best!==info&&!(info&&(Math.hypot(info.x-me.x,info.s-me.s)<info.r*(info.k==='who'?.8:.62)||clock-seen<.35&&Math.hypot(info.x-me.x,info.s-me.s)<info.r+.5))){hush();showInfo(best)}}else if(info&&Math.hypot(info.x-me.x,info.s-me.s)>info.r+.5)hideInfo();
 if(talkT>0)talkT-=dt}
function crowd(dt){const LP=lips(dt);{const c=info&&info.k==='who'&&mode==='free'&&me.mv<.05&&!me.walk&&!drag&&!(stick.x||stick.y)&&!keys.u&&!keys.d;still=c?still+dt:0;const on=still>.7;if(on&&!chat)chat={p:V(info.x,info.s,info.y),a:Math.atan2(me.x-info.x,info.s-me.s)+.12,d:2.9,up:1.2,id:info.id};else if(!on)chat=null;$('info').classList.toggle('chat',!!chat)}let made=false;for(const p of spots){const d=Math.hypot(p.x-me.x,p.s-me.s);if(p.f&&d<60)p.f(clock);if(p.k!=='who'&&p.k!=='host')continue;let h=people[p.id];if(!h){if(d>70||made||mode==='busy'&&!TEST)continue;h=people[p.id]=Human(p.id);made=true}if(h.root.parent!==zones.find(z=>z.i===p.i&&!z.lv).g){zones.find(z=>z.i===p.i&&!z.lv).g.add(h.root);h.root.position.copy(V(p.x,p.s,p.y));h.root.rotation.y=Math.PI+p.face}
  h.root.visible=d<62&&mode!=='intro'&&mode!=='lab'&&!(mode==='quiz'&&p!==quiz.p);if(p.k==='host')helmet(h,wld===2);if(d>34)continue;const near=d<7&&mode!=='intro',dx=me.x-p.x,ds=me.s-p.s,to=near?Math.atan2(dx,-ds):Math.PI+p.face,f=turn(h.root.rotation.y,to);h.root.rotation.y+=f*Math.min(1,dt*2.6);h.look.y=mix(h.look.y,near?clamp(turn(h.root.rotation.y,to),-.6,.6):0,Math.min(1,dt*4));h.look.x=mix(h.look.x,near?-.03:0,.1);h.talking=(info===p||mode==='host'&&p.k==='host'||mode==='quiz'&&quiz.p===p)&&talkT>0;if(near&&!h.met){h.met=1;h.wave=2.4}h.lip=h.talking&&mode!=='quiz'?mix(h.lip||0,LP,Math.min(1,dt*24)):null;pose(h,0,dt)}}

/* Floating names with how many steps away */
const L=Array.from({length:7},()=>{const d=document.createElement('div');d.className='lb';const a=document.createElement('b'),b=document.createElement('span');d.append(a,b);$('labels').append(d);return{d,a,b,k:''}}),pv=new THREE.Vector3;
function names(){let n=0;const put=(txt,sub,x,s,y,cls)=>{if(n>=L.length)return;pv.copy(V(x,s,y));pv.project(eye);if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1)return;const o=L[n++],px=((pv.x*.5+.5)*W)|0,py=((.5-pv.y*.5)*H)|0;if(py<58)return n--;const k=txt+'|'+sub+cls;if(o.k!==k){o.k=k;o.a.textContent=txt;o.b.textContent=sub;o.d.className='lb '+cls}o.d.style.transform=`translate(${px}px,${py}px) translate(-50%,-100%)`;o.d.hidden=false};
 if(mode==='free'){
  const q=[];for(const p of spots){if(p===info)continue;const d=Math.hypot(p.x-me.x,p.s-me.s);if(d<26&&Math.abs(p.y-me.y)<4)q.push([d,p])}q.sort((a,b)=>a[0]-b[0]);const used=[];for(const[d,p]of q.slice(0,4)){put(spotText(p)[0],t.steps(Math.max(1,Math.round(d))),p.x,p.s,p.y+p.h+(p.k==='obj'?.35:0),p.k)}
  if(stage<NL){const g=goalPos(),d=Math.hypot(me.x,g.s-me.s);if(d>4)put(t.lvl(stage+1),t.steps(Math.round(d)),0,g.s,g.y+2.7,'goal')}}
 for(;n<L.length;n++)L[n].d.hidden=true}

/* ---------- The end ---------- */
function firework(){const n=190,k=[2,3,4,5][Math.random()*4|0],v=[],p=new Float32Array(n*3),R=3.5+Math.random()*3,o=V((Math.random()-.5)*34,L8.s-(wld?34:52)+Math.random()*16,L8.y+7+Math.random()*9);for(let i=0;i<n;i++){const a=i/n*6.2832,r=Math.cos(k*a)*R;v.push([Math.cos(a)*r,Math.sin(a)*r])}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color:['#ffd35a','#ff7a5a','#8ff0e6','#ffffff'][Math.random()*4|0],size:.3,transparent:true,depthWrite:false,fog:false,toneMapped:false}),d=new THREE.Points(g,m);d.frustumCulled=false;d.position.copy(o);world.add(d);Sound.play('pop');run(2.4,q=>{const e=1-(1-q)**3;for(let i=0;i<n;i++){p[i*3]=v[i][0]*e;p[i*3+1]=v[i][1]*e-q*q*1.6}g.attributes.position.needsUpdate=true;m.opacity=1-q*q},()=>{world.remove(d);g.dispose()})}
function win(){stage=NL+1;hideInfo();setStage();me.walk=null;if(!wld){nightTo=1;me.h=Math.PI;me.x=0;me.s=L8.ramp+L8.rl+.5;me.y=L8.y+L8.rh;cam.yaw=Math.PI}mode='win';avatar.wave=2.4;Sound.play('win');$('win').hidden=false;words();ui();for(let i=0;i<(calm?3:18);i++)run(.8+i*.75,()=>{},()=>stage===NL+1&&firework())}

/* ---------- Sound ---------- */
const beep=(f,d)=>Sound.beep(f,d);
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{Sound.wake();Sound.place(wld)},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();hearBtn()}Sound.set(snd>0&&!document.hidden,snd>1)});Sound.set(snd>0,snd>1);

/* ---------- Screen text ---------- */
function mapCount(){const a=[...found].filter(k=>k.startsWith('who')).length,b=[...found].filter(k=>k.startsWith('obj')).length;$('mp').textContent=t.map;$('cb').textContent=t.cards+' '+Object.values(cards).filter(n=>n>2).length+'/11';return[a,b]}
let goalT='';function goalText(){const g=stage<=NL?goalPos():null,d=g?Math.round(Math.hypot(me.x,g.s-me.s)):0,s=stage<NL?t.goal(stage+1,NL,d):stage===NL?t.star(d):t.free;if(s!==goalT){goalT=s;$('goalt').textContent=s}}
function words(){t=WORDS[lang];document.documentElement.lang=lang;$('lang').textContent=t.other;$('t0').textContent=t.h1;$('t1').textContent=t.intro;$('nick').placeholder=t.nick;$('go').textContent=!wld&&stage>0&&stage<9?t.cont(Math.min(8,stage+1)):t.go;$('g0').textContent=t.boy;$('g1').textContent=t.girl;$('snd').textContent=t.snds[snd];$('snd').setAttribute('aria-label',t.sndl[snd]);voBtn();$('tip').textContent=t.tip;mapCount();goalT='';hearBtn();
 const p=PT(stage);if(p&&G){$('pc').textContent=t.lvl(stage+1)+' · '+p.c;$('pt').textContent=p.t;$('pq').innerHTML=p.q(G[stage]);p.u.forEach((u,i)=>$('u'+i).textContent=u);$('act').textContent=$('act').dataset.k==='next'?p.next:p.b}
 $('wt').textContent=wld?t.w[wld].win:t.win;$('wd').textContent=t.did;$('wl').innerHTML=T().learn.map(x=>`<li>${x}</li>`).join('');$('wj').textContent=wld?t.w[wld].end:t.jai;$('stay').textContent=t.stay;$('again').textContent=t.again}
function ui(){const f=mode==='free';$('stick').hidden=!f;$('goal').hidden=!f;$('mp').hidden=!f;$('cb').hidden=!f;$('snd').hidden=mode==='intro';if(!f)$('tip').hidden=true;$('labels').hidden=!f}
let tt=0;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5000)}
function openMap(){rest('map');const[a,b]=mapCount();$('mt').textContent=t.worldsT;$('mw').replaceChildren(...[0,1,2,3].map(i=>{const q=document.createElement('button'),h=document.createElement('b'),s=document.createElement('span'),n=+(i===wld?stage:store.get('stage'+(i||'')))||0,N=i?3:8;h.textContent=i?t.w[i].n:t.h1;s.textContent=(i?t.w[i].sub:t.mainSub)+' · '+Math.min(N,n)+'/'+N;q.className='w'+i;q.setAttribute('aria-pressed',i===wld);q.append(h,s);q.onclick=()=>i===wld?shutMap():goWorld(i);return q}));
 for(const k of['ms','mn','ml','sky','mo'])$(k).hidden=!!wld;$('ms').textContent=t.mapT;$('mn').textContent=t.mapN(a,b,[...found].filter(k=>k.startsWith('lab')).length);$('mo').textContent=t.note;$('sky').textContent=nightTo?t.toDay:t.toDusk;
 if(!wld)$('ml').replaceChildren(...IS.map((I,i)=>{const q=document.createElement('button'),h=document.createElement('b'),s=document.createElement('span'),d=document.createElement('i');const here=Math.abs(me.s-I.s)<I.r+1;h.textContent=PLACES[i].map(([w,o])=>w?t.who[w][0]:t.obj[o][0]).join(' · ');s.textContent=i<8?t.lvl(i+1)+' · '+t.p[i].t:'★';d.textContent=here?t.hereNow:t.away(Math.round(Math.hypot(me.x,I.s-me.s)));q.append(h,s,d);q.onclick=()=>travel(i);return q}));$('mapc').hidden=false;$('mapc').scrollTop=0;ui()}
function shutMap(){$('mapc').hidden=true;mode='free';ui()}
$('sky').onclick=()=>{nightTo=nightTo?0:1;Sound.play('click');shutMap()};
/* go to another world */
function goWorld(i,then){for(const k of['mapc','win','album','info'])$(k).hidden=true;info=null;$('fade').textContent=i?t.w[i].n:t.h1;$('fade').hidden=false;mode='busy';ui();const go=()=>{tasks.clear();view=null;wld=i;nightTo=0;build(clamp(+(store.get('stage'+(i||''))||0)|0,0,i?3:8));place(i?0:Math.min(8,stage));helmet(avatar,i===2);for(const k in people)people[k].met=0;mode='free';shut=false;Sound.place(i);words();$('fade').hidden=true;if(i)openHost();else ui();if(then)then()};if(TEST)go();else setTimeout(go,60)}
const helmets=new WeakMap;function helmet(h,on){let g=helmets.get(h);if(!g){if(!on)return;g=new THREE.Group;const a=new THREE.Mesh(new THREE.SphereGeometry(.2,28,20),Objects.glass('#bfe4ff',.2));a.renderOrder=5;const b=new THREE.Mesh(new THREE.TorusGeometry(.135,.022,10,32),mats.marble);b.rotation.x=Math.PI/2;b.position.y=-.155;g.add(a,b);g.position.set(0,.075,.02);h.b.head.add(g);helmets.set(h,g)}g.visible=on}
/* ---------- Cards ---------- */
const WHO=['euclid','brahmagupta','pythagoras','gauss','khwarizmi','archimedes','aryabhata','noether','euler','newton','ramanujan'];
function openAlbum(){rest('album');$('ct').textContent=t.albumT;$('cn').textContent=t.albumN;$('cg').replaceChildren(...WHO.map((w,i)=>{const d=document.createElement('button'),p=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),n=cards[w]||0;d.className=n>2?'won':n?'some':'';p.style.backgroundPosition=(i*10)+'% 0';b.textContent=t.who[w][0];s.textContent=stars(n);s.setAttribute('aria-label',n+' / 3');d.append(p,b,s);d.onclick=()=>{const f=()=>{travel(PLACES.findIndex(q=>q.some(a=>a[0]===w)));const p=spots.find(q=>q.id===w&&q.k==='who');me.x=p.x*.45;me.s=p.s-1;const y=ground(me.x,me.s);if(y!==null)me.y=y};$('album').hidden=true;if(wld)goWorld(0,f);else f()};return d}));$('album').hidden=false;$('album').scrollTop=0;ui()}
function shutAlbum(){$('album').hidden=true;mode='free';ui()}$('cb').onclick=()=>{Sound.play('click');openAlbum()};$('cx').onclick=shutAlbum;
function travel(i){$('mapc').hidden=true;if(i>stage){for(let k=stage;k<i;k++)if(LV[k].done)LV[k].done(LV[k].p);stage=i;setStage()}place(i);mode='free';shut=false;ui()}
function place(i){const I=IS[i];me.x=0;me.s=I.s-(i?I.r-(i===3&&!wld?5.6:1.6):7.9);me.y=I.y;me.h=0;me.walk=null;cam.yaw=0;cam.pos=null;idle=0}

/* ---------- Controls ---------- */
const keys={},stick={x:0,y:0,id:null};
function stopStick(){stick.x=stick.y=0;stick.id=null;$('knob').style.transform='';for(const k in keys)keys[k]=0}
const sm=e=>{const b=$('stick').getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=-y;$('knob').style.transform=`translate(${x*r*.62}px,${y*r*.62}px)`};
$('stick').addEventListener('pointerdown',e=>{stick.id=e.pointerId;try{$('stick').setPointerCapture(e.pointerId)}catch(_){}me.walk=null;sm(e);e.preventDefault()});
$('stick').addEventListener('pointermove',e=>{if(e.pointerId===stick.id)sm(e)});for(const n of['pointerup','pointercancel'])$('stick').addEventListener(n,stopStick);
let drag=null;const cv=$('view');
cv.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||mode!=='free')return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.m>8){cam.yaw+=dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,-.12,1.1);hold=3}});
cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('pointerup',e=>{if(drag&&drag.m<=8&&mode==='free'){const r=new THREE.Raycaster,q=new THREE.Vector3;eye.updateMatrixWorld();r.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},eye);if(r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-me.y),q)&&q.distanceTo(avatar.root.position)<45)me.walk={x:q.x,s:-q.z,t:0}}drag=null});
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(e.target.id==='nick'){if(e.key==='Enter')$('go').click();return}if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){const f={map:shutMap,lab:shutLab,quiz:shutQuiz,host:shutHost,album:shutAlbum}[mode];if(f){e.preventDefault();return f()}}if(e.target.type==='range')return;const k=KM[e.code];if(!k)return;if(mode==='puzzle'){e.preventDefault();const two=LV[stage].two;if(two)nudge(k==='u'||k==='d'?1:0,k==='u'||k==='r'?1:-1);else nudge(0,k==='u'||k==='r'?1:-1);return}if(mode==='free'){e.preventDefault();keys[k]=1;me.walk=null}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});addEventListener('blur',stopStick);
for(const i of[0,1]){$('l'+i).onclick=()=>nudge(i,-1);$('m'+i).onclick=()=>nudge(i,1)}
$('x').onclick=closePuzzle;$('act').onclick=()=>$('act').dataset.k==='next'?proceed():attempt();$('mp').onclick=()=>{Sound.play('click');openMap()};$('mx').onclick=shutMap;
$('lang').onclick=()=>{lang=lang==='en'?'hi':'en';store.set('lang',lang);words();if(mode==='puzzle'){closePuzzle();openPuzzle()}else if(mode==='done')say(PT(stage).ok(G[stage]),true);else if(mode==='host'){$('hn').textContent=t.host.n;$('hd').textContent=t.host.d;host.i--;hostNext()}else if(mode==='quiz')drawQuiz();else if(mode==='lab')drawLab();else if(mode==='album')openAlbum();if(info){const p=info;hush();showInfo(p)}if(mode==='map')openMap()};
$('snd').onclick=()=>{snd=(snd+2)%3;store.set('snd',snd);Sound.set(snd>0,snd>1);Sound.play('click');words()};
$('stay').onclick=()=>{$('win').hidden=true;mode='free';ui()};
$('again').onclick=()=>{$('win').hidden=true;ver=(ver+1)%15;nightTo=0;build(0);place(0);mode='free';shut=false;save();ui()};
function wear(){const r=avatar?avatar.root.rotation.y:Math.PI;if(avatar){scene.remove(avatar.root);disposeAll(avatar.root)}avatar=Human(me.g?'girl':'boy');avatar.color(COL[me.c]);avatar.root.rotation.y=r;scene.add(avatar.root)}
$('cols').innerHTML=COL.map((c,i)=>`<button style="background:${c}" aria-label="Colour ${i+1}" data-i="${i}"></button>`).join('');
const press=()=>{[...$('cols').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===me.c));[0,1].forEach(i=>$('g'+i).setAttribute('aria-pressed',i===me.g))};
$('cols').onclick=e=>{const i=e.target.dataset.i;if(i===undefined)return;me.c=+i;store.set('c',i);press();avatar.color(COL[me.c])};
for(const i of[0,1])$('g'+i).onclick=()=>{if(me.g===i)return;me.g=i;store.set('g',i);press();wear()};
$('go').onclick=()=>{me.name=$('nick').value.trim().slice(0,14);store.set('n',me.name);$('start').hidden=true;cam.yaw=0;Sound.wake();Sound.place(wld);if(stage)place(0);openHost();const s0=stage;save()};

/* ---------- Every frame ---------- */
let W=0,H=0,clock=0,walked=0,idle=0,Q=0,slow=0,fr=0;
const DPR=()=>[Math.min(devicePixelRatio||1,innerWidth<700?1.6:1.75),1,1,.75][Q];
function size(){if(W===innerWidth&&H===innerHeight)return;W=innerWidth;H=innerHeight;ren.setPixelRatio(DPR());ren.setSize(W,H,false);eye.aspect=W/H;eye.updateProjectionMatrix();ui()}
function worse(){if(Q>=3)return;Q++;ren.setPixelRatio(DPR());ren.setSize(W,H,false);if(Q>=2){for(const z of zones)if(z.grass)z.grass.count=Math.min(z.grass.count,260);sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
const right_=new THREE.Vector3;
function tick(dt){
 clock+=dt;Nature.wind.value=clock;if(hostT>0&&mode==='host'){hostT-=dt;if(hostT<=0)hostNext()}for(const k of[...tasks]){k.t+=dt;const q=Math.min(1,k.t/k.len);k.fn(q,dt);if(q>=1){tasks.delete(k);if(k.end)k.end()}}
 if(hold>0)hold-=dt;
 if(mode==='free'){let ix=(keys.r||0)-(keys.l||0)+stick.x,iy=(keys.u||0)-(keys.d||0)+stick.y,vx,vs,a=Math.min(1,Math.hypot(ix,iy));
  if(a>.12){const h=cam.yaw+Math.atan2(ix,iy);vx=Math.sin(h)*a;vs=Math.cos(h)*a;const f=turn(cam.yaw,h);cam.yaw+=f*Math.min(1,dt*1.5*Math.abs(Math.sin(f)));if(iy>.6&&Math.abs(ix)<.3&&hold<=0&&Math.abs(cam.yaw)<.7)cam.yaw-=cam.yaw*dt*1.6;idle=0}
  else if(me.walk){const dx=me.walk.x-me.x,ds=me.walk.s-me.s,l=Math.hypot(dx,ds);me.walk.t+=dt;if(l<.25||me.walk.t>12)me.walk=null;else{a=l<1.2?.5:.8;vx=dx/l*a;vs=ds/l*a;const f=turn(cam.yaw,Math.atan2(vx,vs));if(Math.abs(f)<2)cam.yaw+=f*dt*.8;idle=0}}
  if(vx!==undefined){const ok=move(vx*SP*dt,vs*SP*dt);me.h+=turn(me.h,Math.atan2(vx,vs))*Math.min(1,dt*9);me.mv=ok?a:a*.3;if(!ok)me.walk=null;walked+=dt;if(walked>3)$('tip').hidden=true}else{me.mv=0;idle+=dt}
  look(dt);
  if(info&&idle>.45&&hold<=0){const to=Math.atan2(info.x-me.x,info.s-me.s),f=turn(cam.yaw,to-(info.k==='who'||info.k==='host'?.34:.2));cam.yaw+=f*Math.min(1,dt*2);cam.pitch=mix(cam.pitch,.08,Math.min(1,dt*1.5));if(info.k==='who')me.h+=turn(me.h,to)*Math.min(1,dt*4)}else if(idle<.1&&hold<=0)cam.pitch=mix(cam.pitch,.2,Math.min(1,dt*1.2));
  if(stage<NL){const q=LV[stage].sta,d=Math.hypot(me.x,me.s-q.s);if(d>2.6)shut=false;else if(d<1.25&&!shut&&Math.abs(me.y-q.y)<1)openPuzzle()}else if(wld&&stage===NL&&Math.hypot(me.x,me.s-L8.s)<1.5)win();else if(!wld&&stage===8&&me.s>L8.ramp+L8.rl-.6&&me.y>L8.y+L8.rh-.6)win();goalText()}
 else if(mode!=='busy')me.mv=0;
 const A=avatar.root;A.position.copy(V(me.x,me.s,me.y));A.rotation.y=Math.PI-me.h;avatar.look.y=mix(avatar.look.y,info&&me.mv<.1?clamp(turn(Math.PI-me.h,Math.atan2(info.x-me.x,-(info.s-me.s))),-.7,.7):0,Math.min(1,dt*4));pose(avatar,me.mv,dt);if(me.air){const b=avatar.b;b.armL.rotation.z=.9-avatar.A0+.5;b.armR.rotation.z=-(.9-avatar.A0+.5);b.thighL.rotation.x=-.7;b.shinL.rotation.x=1.1;b.thighR.rotation.x=.15;b.shinR.rotation.x=.7}
 {const n=Math.floor(avatar.ph/Math.PI);if(n!==me.st){me.st=n;if(mode==='free'&&me.mv>.2){const w=strips.some(b=>Math.abs(me.x)<=b.w&&me.s>=b.s0-.2&&me.s<=b.s1+.2),m=wld===1||wld===2;Sound.play('step',m?3:w?2:Math.abs(me.x)<1.2||me.s<10&&!wld?0:1)}}}
 crowd(dt);avatar.root.visible=!focus&&!chat;soft.position.copy(eye.position);soft.intensity+=((chat?.35:focus&&focus.d<4?(mode==='host'?1.25:.3):0)-soft.intensity)*Math.min(1,dt*5);if(lab&&lab.api.tick)lab.api.tick(clock,dt);for(const f of WX.spin)f(clock);Sound.tick();
 const sea_=wld!==1&&wld!==2;if(sea_){boat(clock,A.position);dolph(clock,A.position)}if(!wld){bfly(clock,A.position,(x,q)=>ground(x,q)!==null,dt);petal(clock,A.position)}boat.g.visible=fly.g.visible=SK.dome.visible=SW.o.visible=sea_;if(!sea_)dolph.g.visible=false;else dolph.g.visible=true;bfly.g.visible=petal.g.visible=!wld;WD.domes.forEach((d,i)=>{if(d){d.visible=i===wld;d.position.copy(eye.position)}});
for(const l of LV)if(l.tick&&Math.abs(l.e-me.s)<90)l.tick(clock);
 star.rotation.y=clock*1.1;beam.children[0].scale.x=beam.children[0].scale.z=1+Math.sin(clock*3)*.05;fly(clock,A.position);
 const cs=view?(view.s0+view.s1)/2:me.s;for(const z of zones)z.g.visible=mode==='win'||Math.abs(z.s-cs)<(z.lv?95:88)*(W<700?.8:1);
 const nT=wld===3?.82:wld?0:nightTo;night+=(nT-night)*(wld===3?1:Math.min(1,dt*.9));Life.fallM.uniforms.k.value=night;SK.U.k.value=night;const en=SK.env[night>.5?1:0];if(scene.environment!==en)scene.environment=en;scene.fog.color.copy(F0).lerp(F1,night);SW.m.uniforms.fogC.value.copy(scene.fog.color);sun.intensity=mix(2.5,1.15,night);sun.color.setRGB(1,mix(.87,.66,night),mix(.70,.42,night));scene.fog.density=.0034;ren.toneMappingExposure=.92;if(eye.near!==nearTo){eye.near=nearTo;eye.updateProjectionMatrix()}nearTo=.08;const EV=WD.ENV[wld];if(EV&&EV.sun){const v=WD.env(wld);if(scene.environment!==v)scene.environment=v;sun.color.set(EV.sun).convertSRGBToLinear();sun.intensity=EV.k;scene.fog.color.set(EV.fog).convertSRGBToLinear();scene.fog.density=EV.d;ren.toneMappingExposure=EV.ex}
 // camera
 let pos,at,off=0;const card=[...document.querySelectorAll('.card')].find(c=>!c.hidden),ch=card?card.offsetHeight+12:0,side=(H<=520||W>=900)&&card&&card.id==='panel',fr_=H<=520?.52:1-450/W;cam.ox=0;
 if(view){const fh=Math.max(160,H-(side?20:ch)-64),fw=W*(side?fr_:1),vt=Math.tan(25*RAD),w=view.s1-view.s0,h=view.y1-view.y0,D=Math.max(w/2/(vt*fw/H),h/2/(vt*fh/H))*1.03+1.5,c=(view.s0+view.s1)/2,cy=(view.y0+view.y1)/2;at=V(0,c,cy);pos=V(D*.985,c-D*.1,cy+D*.13);off=(side?-30:ch-64)/2;cam.ox=side?W*(1-fr_)/2:0}
 else if(focus||chat){const F=focus||chat,ih=chat?$('info').offsetHeight+66:0,wide=W>=900||H<=520,fh=Math.max(170,chat?H-ih-30:H-ch-60),fw=wide?W*(H<=520?.5:1-450/W):W,big=F.d>4,hh=big?4.2:mode==='host'?1.08:1.25,ww=big?4.6:mode==='host'?1.1:1.25,vt=Math.tan(25*RAD),D=wide?Math.max(ww/2/(vt*fw/H),hh/2/vt*1.1):Math.max(ww/2/(vt*W/H),hh/2/(vt*fh/H)),dir=new THREE.Vector3(Math.sin(F.a),0,Math.cos(F.a));at=F.p.clone().add(new THREE.Vector3(0,F.up,0));pos=F.p.clone().addScaledVector(dir,D).add(new THREE.Vector3(0,F.up+(big?D*.17:.12),0));if(!big)pos.addScaledVector(new THREE.Vector3(dir.z,0,-dir.x),Math.sin(clock*.25)*.3);off=wide?(chat&&H<560?-28:0):chat?-(ih-20)/2:(ch-54)/2;cam.ox=wide?(W-fw)/2:0;nearTo=big?Math.max(.1,D-3.6):.08}
 else if(mode==='intro'){const a=calm?.35:.35+Math.sin(clock*.1)*.22,n=W<H;at=V(0,me.s,me.y+(n?1.35:1.3));pos=V(Math.sin(a)*(n?4.6:4.4)*-1,me.s+Math.cos(a)*(n?4.6:4.4),me.y+1.75);off=n?ch*.42:0;cam.ox=n?0:W*.17}
 else{const big=mode==='win'&&!wld,face=mode==='win'&&wld,d=big?4.6:W<H?4.9:4.3,p=big?.1:face?.12:cam.pitch,yw=face?me.h+2.8:cam.yaw,f=[Math.sin(yw),Math.cos(yw)],sx=big?0:.5;at=V(me.x+f[0]*2+f[1]*sx,me.s+f[1]*2-f[0]*sx,me.y+1.5);pos=V(me.x-f[0]*d*Math.cos(p)+f[1]*sx,me.s-f[1]*d*Math.cos(p)-f[0]*sx,me.y+1.55+d*Math.sin(p));if(big){pos=V(1.2,me.s+4.2,me.y+2.5);at=V(0,me.s-6,me.y+.6);off=ch*.42}if(face)off=ch*.42;
  const g=ground(pos.x,-pos.z);if(g!==null&&pos.y<g+.35)pos.y=g+.35}
 const k=cam.pos?1-Math.exp(-dt*(mode==='free'&&(cam.ft=(cam.ft||0)+dt)>1?9:3.2)):1;if(mode!=='free'||chat)cam.ft=0;
 if(!cam.pos){cam.pos=pos;cam.at=at}else{cam.pos.lerp(pos,k);cam.at.lerp(at,k)}cam.off+=(off-cam.off)*Math.min(1,k*1.2);cam.sx=(cam.sx||0)+(cam.ox-(cam.sx||0))*k;
 eye.position.copy(cam.pos);eye.lookAt(cam.at);eye.setViewOffset(W,H,cam.sx,cam.off,W,H);eye.updateMatrixWorld();SK.dome.position.copy(eye.position);SW.o.position.x=eye.position.x;SW.o.position.z=eye.position.z;
 const c=view?V(0,cs,view.y0+2):V(me.x+Math.sin(cam.yaw)*7,me.s+Math.cos(cam.yaw)*7,me.y),ts=38/2048*2;c.x=Math.round(c.x/ts)*ts;c.z=Math.round(c.z/ts)*ts;sun.target.position.copy(c);sun.position.copy(c).addScaledVector(Nature.SUN,60);names()}
let last=0,stop=TEST;
function frame(n){if(stop)return;requestAnimationFrame(frame);const raw=(n-last)/1000||.016,dt=Math.min(.05,raw);last=n;size();if(clock>3&&!document.hidden){slow=clamp(slow+(raw>.034?1:-1.2),0,80);if(slow>=80){slow=0;worse()}}tick(dt);ren.shadowMap.needsUpdate=Q<2||fr++%3===0;ren.render(scene,eye)}

function boot(d){
 me.c=clamp(+(store.get('c')||0)|0,0,4);me.g=store.get('g')==='1'?1:0;$('nick').value=store.get('n')||'';press();const sv=d.on?d:{ver:+store.get('ver'),stage:+store.get('stage')};
 ver=clamp(sv.ver|0,0,14);const s0=clamp(sv.stage|0,0,9);build(s0>8&&!d.on?8:s0);wear();place(Math.min(8,stage));words();$('go').disabled=false;
 if(d.on){me.name=String(d.name||'');const x=+d.x||0,s=+d.s||0,y=ground(x,s);if(y!==null){me.x=x;me.s=s;me.y=y}$('start').hidden=true;mode='free';if(d.wld)goWorld(clamp(d.wld|0,1,3))}
 size();ui();if(!TEST)requestAnimationFrame(frame)}
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({on:mode!=='intro',ver,wld,stage:wld?+store.get('stage')||0:stage,x:me.x,s:me.s,name:me.name}));
const go=()=>{if(hot&&hot.ready)hot.ready(d=>boot(d||{}));else boot(hot&&hot.data||{})};
const fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('800 56px "Baloo 2"'),document.fonts.load('800 56px "Baloo 2"','क')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();fonts.catch(()=>{}).then(go);
if(TEST)window.ganit={me,cam,keys,travel,goWorld,openLab,openQuiz,openHost,shutHost,answer,WHO,get host(){return host},get lab(){return lab},get quiz(){return quiz},cards,get wld(){return wld},sky(v){nightTo=v;night=v},get mode(){return mode},get stage(){return stage},get G(){return G},get LV(){return LV},get IS(){return IS},get spots(){return spots},get info(){return info},found,go(sec){size();for(let i=0;i<sec*30;i++)tick(1/30)},draw(){size();ren.shadowMap.needsUpdate=true;ren.render(scene,eye);return ren.info.render},setVer(v){ver=v;build(0);place(0)},people};
}
}
