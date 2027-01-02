/* MATHSPHERE: walking, levels, challenges, experiments and worlds, for one player. Uses people.js + human.js (people), nature.js + life.js, objects.js, labs.js, worlds.js, sound.js and the word files. */
{
const $=i=>document.getElementById(i),TEST=location.hash==='#test';
const store={get(k){try{return localStorage.getItem('ganit-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('ganit-'+k,v)}catch(e){}}};
let calm=store.get('calm')==='1'||store.get('calm')!=='0'&&matchMedia('(prefers-reduced-motion: reduce)').matches;/* less movement */
let clean=store.get('clean')==='1',both=store.get('both')==='1',opened=null;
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
const NP=11,NO=Object.keys(Labs).length,MORE={0:[['balloon',5.1,6.1],['ramp',-4.8,-6.3]],2:[['rice',5.2,5.7]],3:[['lighthouse',-5.2,5.8]],4:[['fountain',-5.2,5.9]],5:[['fib',-5.2,5.8],['wave',5.2,5.8]],6:[['boat',5.2,5.8]],7:[['tangent',5.2,5.8]],8:[['spinner',-7.6,-5.2],['dice',8.4,1.6],['coins',-8.3,4.6]]},FALL={1:[.66,2.6],3:[-.66,2.4],5:[.66,2.6],7:[-.66,2.4]};

let NL=8,focus=null,nearTo=.08,cards={},host=null,lab=null,quiz=null;try{cards=JSON.parse(store.get('cards')||'{}')||{}}catch(e){}
let roam=false,ver=0,stage=0,mode='intro',G,LV=[],dial=[0],tries=0,shut=false,view=null,night=0,nt=0,RN=0,skyK=['day','sunset','night','rain'].includes(store.get('sky'))?store.get('sky'):'day',snd=clamp(+(store.get('snd')??2)|0,0,2),info=null;
const me={x:0,s:-6,y:0,h:0,mv:0,name:'',c:0,g:0,walk:null},cam={yaw:0,pitch:.2,off:0,pos:null,at:null};
const PT=i=>t.p[i];
const found=new Set((store.get('found')||'').split(',').filter(Boolean));
const tasks=new Set,run=(len,fn,end)=>{const k={t:0,len,fn,end};tasks.add(k);return k};

const PHONE=matchMedia('(pointer:coarse)').matches,WEAK=(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<4;
let ren=null;try{ren=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}catch(e){}
if(!ren){$('lw').textContent=t.nogl}else setTimeout(main,30);

function main(){
const V=(x,s,y)=>new THREE.Vector3(x,y,-s),scene=new THREE.Scene,eye=new THREE.PerspectiveCamera(50,1,.08,1600);
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
const SK=Nature.sky(ren,scene),SW=Nature.sea(scene,SK),fly=Nature.birds(scene),bfly=Life.butterflies(scene),petal=Life.petals(scene),boat=Life.boats(scene),dolph=Life.dolphins(scene),soft=new THREE.PointLight('#ffe9d2',0,9,1.2);scene.add(soft);scene.fog=new THREE.FogExp2(0,.0034);const F0=new THREE.Color(.56,.70,.80),F1=new THREE.Color(.62,.44,.38);
const sun=new THREE.DirectionalLight('#ffedd2',2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.045;Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:130});scene.add(sun,sun.target);
/* phones: the light of the sky is one simple light from above */
const hemi=LITE?new THREE.HemisphereLight('#fff','#fff',1):null,HL={day:['#a9c4e6','#8d8a6c',.95],sunset:['#8f86b0','#8a6a58',.85],night:['#41527e','#1f2734',.75],rain:['#aab6c2','#6e7468',.92]};if(hemi)scene.add(hemi);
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
  rot:0,tick(){W.rotation.x=this.rot;cabs.forEach((c,i)=>{const a=Math.PI-this.rot+i*Math.PI/6;c.position.copy(V(0,hub+Math.cos(a)*r,y+Math.sin(a)*r));const q=c.position;c.visible=!(roam&&Math.abs(q.y-y-u*clamp((-q.z-e)/(hub-e+r*Math.cos(g.A*RAD)),0,1))<2.7&&-q.z<hub+r*Math.cos(g.A*RAD)+1.4)&&Math.hypot(q.x-eye.position.x,q.y+1.5-eye.position.y,q.z-eye.position.z)>3.4||Math.hypot(q.x-me.x,q.z+me.s)<1.3})},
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
  always(p){const pos=[],idx=[],n=48;for(let i=0;i<=n;i++){const x=E*i/n,Y=y+f(x);for(const[a,b]of[[-.8,0],[.8,0],[.8,-.2],[-.8,-.2]])pos.push(a,Y+b,-(e+x))}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}const q=new THREE.BufferGeometry;q.setIndex(idx);q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const h=q.toNonIndexed();h.computeVertexNormals();const o=new THREE.Mesh(h,S('#d9a441',{scale:.9,amt:.35,bump:.5,rough:.35,side:THREE.DoubleSide}));o.castShadow=o.receiveShadow=true;p.add(o);for(let x=1;x<=E;x++){for(const a of[-.7,.7])rod(p,V(a,e+x,y+f(x)-.1),V(a*1.1,e+x,SEA-1),.06,wood2)}for(const a of[-.84,.84]){const c=[];for(let i=0;i<=20;i++)c.push(V(a,e+E*i/20,y+f(E*i/20)+.05));const r=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),40,.06,8),mats.red);r.castShadow=true;p.add(r)}
   /* the slide ends at x = k, so nobody seems to slide on after letting go */
   this.trim=k=>{for(const o of p.children){if(!o.isMesh)continue;if(Math.abs(o.position.z)>.1){o.visible=-o.position.z<=e+k+.2;continue}const G_=o.geometry,n=G_.index?G_.index.count:G_.attributes.position.count,q=G_.index?40:48;G_.setDrawRange(0,Math.ceil(q*k/E)*n/q)}};this.cut=()=>this.trim(g.x)},done(){this.cut()},shut(){this.trim(E)},
  open(){paper(e,E,y,Math.ceil(f(E)),puz);for(let i=1;i<=E;i++){const l=label(String(i),'#fffaf0','#3a1420',.03);l.position.copy(V(1.2,e+i,y-.5));puz.add(l)}{const c=[];for(let i=0;i<=40;i++)c.push(V(.95,e+E*i/40,y+f(E*i/40)+.05));const q=new THREE.Line(new THREE.BufferGeometry().setFromPoints(c),new THREE.LineDashedMaterial({color:'#fff',dashSize:.28,gapSize:.2}));q.computeLineDistances();puz.add(q)}tag(g.m===1?'1':'½','#8a5d00',e+g.x+g.l+1.4,y+ty+1.1);return{s0:e-3,s1:e+g.x+g.l+3.5,y0:y-1.6,y1:y+ty+3}},
  preview([k]){this.trim(k);if(puz.v)puz.remove(puz.v);const p=puz.v=new THREE.Group,m=2*k/g.K;puz.add(p);bar(1.1,e+k-2/Math.hypot(1,m),y+f(k)-2*m/Math.hypot(1,m),e+k+2/Math.hypot(1,m),y+f(k)+2*m/Math.hypot(1,m),.06,G_Y,p);mesh(new THREE.SphereGeometry(.2,16,12),G_U,1.1,y+f(k),e+k,p);tag('x = '+k,cost.up,e+k,y+f(k)+1.5,p)},
  go([k],ok,bad){const from=me.s,x0=me.x,m=2*k/g.K,hit=k===g.x;me.h=0;run(.5,q=>{me.s=mix(from,e,q);me.x=x0*(1-q);me.mv=.6},()=>{beep([392,523,659,784],.08);run(calm?.8:1.3,q=>{const x=k*q*q;me.s=e+x;me.y=y+f(x);me.mv=1},()=>{me.mv=0;me.air=1;/* a short stop at the end of the slide: here the path becomes a straight line */const L=hit?g.l+1.2:g.x+g.l-k+1,q_=puz.v;bar(1.1,e+k,y+f(k),e+k+L-(hit?1.2:0),y+f(k)+m*(L-(hit?1.2:0)),.045,G_Y,q_);tag(t.letGo(k,m),'#8a5d00',e+k,y+f(k)+2.7,q_);beep([523],.12);run(calm?.5:1.15,()=>{},()=>run(calm?.8:1.9,q=>{const x=L*q;me.s=e+k+x;me.y=y+f(k)+(hit?m*Math.min(x,g.l):m*x);if(hit&&x>g.l)me.y+=Math.sin((x-g.l)/1.2*3.14)*.12},()=>{me.air=0;if(hit){me.y=y+ty;ok()}else{const v=me.s,y1=me.y;run(1.2,q=>{me.y=mix(y1,SEA,q*q);me.s=v+q},()=>{splash(me.s);me.s=from;me.x=x0;me.y=y;this.preview([k]);bad(m>g.m)})}}))})})}}}
];

const TREE=[['palm','palm','red'],['green','red','light'],['light','green','pine'],['red','light','green'],['pine','green','light'],['pine','green','red'],['light','red','pine'],['green','pine','red'],['palm','red','green']];
const skyB=More.sky(scene),flies_=More.flies(scene);
/* ---------- The islands wake up when their puzzle is solved ---------- */
const AL=Nature.AL,doves=Life.doves(scene),fete=Life.festival(scene);let show=null,fest=0;const mist={};
/* right away: every solved island is awake */
function wakeSync(){const n=stage>=NL?9:stage;AL.I.value.forEach((q,i)=>{const I=IS[i];if(I)q.set(I.s,I.r,i<n||i===9?1:0,0);else q.set(9999,1,1,0)});AL.P.value=Math.min(1,stage/NL);Sound.grow(Math.min(1,stage/NL));if(L8)fete.place(0,L8.y,-L8.s,L8.r-.55)}
/* the wave of colour over island i, then end() */
function wakeUp(i,end){const I=IS[i];mode='busy';view=null;show={I,t:0,L:calm?2.2:4.4,end,P0:AL.P.value,P1:(i+1)/NL};ui();Sound.play('wake');if(!calm)doves.start(0,I.y,-I.s);toast(t.awake(Save.count(),i<8?Q_.name(i+1):''),7);if(pi)pi.jump=2.7;avatar.wave=2.4;if(i===0)piVoice('wake',PW().wake);else if(i===NL-1)piVoice('all',PW().all)}
function wakeTick(dt){doves.tick(dt);fest+=((stage===NL+1&&SKY[skyK].fest?1:0)-fest)*Math.min(1,dt*.8);fete.tick(clock,fest);
 for(const i in mist){const v=!!AL.I.value[i]&&AL.I.value[i].z>.85;for(const m of mist[i])m.visible=v}
 if(!show)return;const s=show,q=AL.I.value[s.I.i];s.t+=dt*(s.fast?5:1);const u=Math.min(1,s.t/s.L),k=clamp((u-.10)/.62,0,1);q.w=k*(s.I.r*2+3);q.z=clamp((u-.45)/.45,0,1);AL.P.value=mix(s.P0,s.P1,u);if(u>=1){q.z=1;show=null;s.end()}}
const awakeAt=s=>{const i=IS.findIndex(I=>Math.abs(s-I.s)<I.r+3);return i<0||AL.I.value[i].z>.6};

/* ---------- Small things to touch beside the mathematicians (toys.js) ---------- */
let toys=[],toyOn=null;
/* the nearest free place beside the person: away from the path, the other things and the edge */
function freeSpot(p,I,last,d0){let best=null,bv_=1e9;for(let a=0;a<64;a++)for(const d of[1.7,2,2.4,2.8,3.3,3.9,4.6,5.4].filter(d=>d>=(d0||0))){const q=a/64*6.283,x=p.x+Math.sin(q)*d,s=p.s+Math.cos(q)*d;if(Math.hypot(x,s-I.s)>I.r-(I.i?1.7:2.6)||Math.abs(x)<2.5||last&&Math.abs(x)<6.4&&s>I.s-5)continue;if(blocks.some(b=>Math.hypot(b.x-x,b.s-s)<b.r+1.0+(b.r>.5?.15:0))||spots.some(k=>k!==p&&k.i===I.i&&Math.hypot(k.x-x,k.s-s)<Math.min(k.b,1.6)+.9))continue;const v=d+Math.abs(x)*.12+(d0?/* a notebook never stands between the visitor and the teacher */6*Math.max(0,(-Math.sign(p.x)*(x-p.x)-.7*(s-p.s))/(1.22*d)+.1):s>p.s?.5:0);if(v<bv_){bv_=v;best=[x,s]}}return best}
function toyPlace(p,z,I,last){const best=freeSpot(p,I,last);if(!best){console.warn('no place for toy',p.id);return}const[x,s]=best,g=new THREE.Group;g.position.copy(V(x,s,I.y));g.rotation.y=Math.atan2(-x*.75,2.4);z.add(g);const y={k:'toy',id:p.id,x,s,y:I.y,i:I.i,g,u:-1,r:2.6,b:1.2,h:1.5,pr:{en:Toys.W.en[p.id][0],hi:Toys.W.hi[p.id][0]}};y.f=Toys.make(p.id,g,{note:f=>Sound.beep(f,.02)});y.f(-1,0);toys.push(y);blocks.push({x,s,r:.72})}
/* an exhibit in its own panel: it stays until the player closes it */
function openToy(p){rest('toy');hush();p.u=0;toyOn=p;see(p.g.position.clone(),p.g.rotation.y,5,.95);focus.k=p.id==='aryabhata'?1.8:1.7;focus.toy=1;cam.pos=null;Sound.play('look');found.add('toy:'+p.id);save();$('toy').hidden=false;drawToy();const h=people[p.id];if(h&&!h.talking)act(h,'show',3);ui()}
function drawToy(){const e=EXHIBITS[lang],o=EXHIBITS[lang==='en'?'hi':'en'],q=e[toyOn.id],z=o[toyOn.id],el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;n.textContent=x;return n},row=(h,i)=>{const d=el('div','row','');d.append(el('b','',h),el('p','',q[i]));if(both)d.append(el('p','o2',z[i]));return d};$('tn').textContent=q[0];$('tc').textContent=e.t+' · '+t.who[toyOn.id][0];
 const th=row(e.think,3),b=el('button','',e.show);th.className='row think';b.type='button';b.onclick=()=>{Sound.play('click');b.replaceWith(el('p','ans',q[4]),...(both?[el('p','o2',z[4])]:[]))};th.append(b);$('tb').replaceChildren(row(e.see,1),row(e.why,2),th);$('tg').textContent='↻ '+e.again;$('tk').textContent=e.back;$('toy').scrollTop=0}
function shutToy(){if(!toyOn)return;toyOn.u=-1;toyOn=null;focus=null;$('toy').hidden=true;mode='free';cam.pos=null;shut=true;ui()}
$('tk').onclick=$('tz').onclick=()=>{Sound.play('click');shutToy()};$('tg').onclick=()=>{if(toyOn){toyOn.u=0;Sound.play('look')}};
function toyTick(){for(const p of toys){const d=Math.hypot(p.x-me.x,p.s-me.s);if(d<24||p.u>=0){if(p.u>=0&&(p.u+=toyDt)>Toys.LEN[p.id])p.u=-1;p.f(p.u,clock)}}
 /* a thing that stands between the camera and a person steps out of the picture */
 {const F=!toyOn&&(chat||focus&&(mode==='quiz'||mode==='host'||mode==='learn'&&lessonWho)&&focus),ex=eye.position.x,es=-eye.position.z;for(const p of toys){let v=!p.off&&(toyOn===p||Math.hypot(ex-p.x,es-p.s)>1.15);if(v&&F){const fx=F.p.x-ex,fs=-F.p.z-es,l=fx*fx+fs*fs||1,u=clamp(((p.x-ex)*fx+(p.s-es)*fs)/l,0,1);v=u>.93||Math.hypot(ex+fx*u-p.x,es+fs*u-p.s)>.95}p.g.visible=v}}}
let toyDt=0;
function disposeAll(o){o.traverse(k=>{if(k.geometry&&!k.isInstancedMesh)k.geometry.dispose()})}
function build(done){
 if(world){for(const k in people)if(people[k].root.parent)people[k].root.parent.remove(people[k].root);scene.remove(world);disposeAll(world)}
 world=new THREE.Group;scene.add(world);isles=[];strips=[];blocks=[];spots=[];bosses=[];toys=[];zones=[];puz=null;view=null;LV=[];gates=[];hallO=null;SW.isl.forEach(v=>v.set(0,9999,1));G=SETS[ver%SETS.length];
 let s=0,y=0;const C=[];
 for(let i=0;i<=NL;i++){const last=i===NL,r=last?13:R0,c=s+(i?r:0),I={s:c,y,r,i};C.push(I);const z=new THREE.Group;world.add(z);zones.push({g:z,s:c,i});
  Nature.isle(z,0,c,y,r,3+i*4,i===0?1:0);isles.push({s:c,y,r:r-.4});SW.isl[i].set(0,-c,r*.92);
  const FL=FALL[i],fx=FL?Math.sin(FL[0])*(r-1.5):0,fo=FL?-Math.cos(FL[0])*(r-1.5):0,near=(x,q)=>toys.some(k=>k.i===i&&Math.hypot(k.x-x,k.s-c-q)<1.5)||spots.some(k=>k.i===i&&Math.hypot(k.x-x,k.s-c-q)<k.b)||!!FL&&Math.hypot(fx-x,fo-q)<2,open_=(x,q)=>!spots.some(k=>k.i===i&&(Math.hypot(k.x-x,k.s-c-q)<k.b+1.3||q<k.s-c&&Math.abs(q-(k.s-c))<4.5&&Math.hypot(k.x*(1+(q-(k.s-c))*-.05)-x,0)<1.9));
  PLACES[i].forEach(([who,obj],j)=>{const sd=j?-1:1,ox=sd*(last?7.6:5.6),os=last?(j?0:-6.6):(j?-1.6:.6);
   if(obj!=='sundial'){const g=new THREE.Group;g.position.copy(V(ox,c+os,y));g.rotation.y=-sd*.95;z.add(g);const f=O[obj](g);const b={solids:1.95,sunflower:2.1,taxi:2.15,sierpinski:2.1,pascal:2.1,squares:2,apple:.7,complete:1.85}[obj]||1.7;blocks.push({x:ox,s:c+os,r:b});spots.push({k:'obj',id:obj,x:ox,s:c+os,y,r:Math.abs(ox)+.6,b:b+.35,h:3,f,i,g,z})}
   if(who){const px=sd*(last?4.6:2.75),ps=last?-7.6:os-2.6;spots.push({k:'who',id:who,x:px,s:c+ps,y,r:Math.abs(px)+.6,b:.9,h:2.15,i,face:-sd*1.9});blocks.push({x:px,s:c+ps,r:.32})}});
  for(const[id,ox,os]of MORE[i]||[]){const g=new THREE.Group;g.position.copy(V(ox,c+os,y));z.add(g);if(id==='balloon'){const b=More.balloon(['#c8324a','#f2c230','#f5efe0','#e07a1f']);g.add(b);g.rotation.y=.4;blocks.push({x:ox,s:c+os,r:1.05});spots.push({k:'ride',id,x:ox,s:c+os,y,r:3.6,b:2,h:2.6,i,g,z,f:t=>{b.rotation.z=Math.sin(t*.7)*.012;b.fire(t,.35)}})}else{g.rotation.y=ox>0?-.75:.75;const f=O[id](g);blocks.push({x:ox,s:c+os,r:2.15});spots.push({k:'obj',id,x:ox,s:c+os,y,r:id==='ramp'?4:5.4,b:2.4,h:3,f,i,g,z})}}
  if(FL){More.pool(z,fx,c+fo,y);blocks.push({x:fx,s:c+fo,r:1.3});mist[i]=Life.waterfall(z,0,c,y,r-.35,FL[1],FL[0])}
  if(last){sundial(z,I);Extra.fair(z,c,y,blocks)}gateAt(z,I,last)
  if(i===0){{const gx=5.35,gs=c-4.9;spots.push({k:'garden',id:'garden',x:gx,s:gs,y,r:3.5,b:2.5,h:3.2,i,f:()=>{},g:gardenSpot(z,gx,gs,y),z});pavilion(z,-3.6,c+7,y);spots.push({k:'pass',id:'pass',x:-5.2,s:c+4.8,y,r:4.6,b:2.4,h:5.2,i,f:()=>{}})}const hx=1.45,hs=c-5.1;spots.push({k:'host',id:'anupam',x:hx,s:hs,y,r:2.1,b:.9,h:2.15,i,face:0});blocks.push({x:hx,s:hs,r:.32})}
  for(const p of spots.filter(p=>p.i===i&&p.k==='who'&&Toys.has(p.id)))toyPlace(p,z,I,!!last);
  notePlace(z,I,last);bossPlace(z,I);
  {
  // trees, rocks and grass
  const R=Nature.rng(50+i*7),T=[],rk=[],kinds=TREE[i];/* plants do not stand between a visitor and an experiment or a person */const eyes=spots.filter(p=>p.i===i&&(p.k==='obj'&&p.g||p.k==='who')).map(p=>{const a=p.k==='obj'?p.g.rotation.y:Math.atan2(-p.x,2),u=Math.sin(a),v=-Math.cos(a);return[p.x,p.s-c,u,v]});/* and not in front of the knot of a boss battle */{const n=Boss.B.findIndex(b=>b.need===i+1);if(n>=0){const u=Math.sin(bossAt[n]),v=Math.cos(bossAt[n]);eyes.push([u*(r+1),v*(r+1),-u,-v,3.1])}}const hides=(x,k,w)=>eyes.some(([a,b,u,v,w1])=>{const q=(x-a)*u+(k-b)*v;return q>.4&&q<8&&Math.abs((x-a)*v-(k-b)*u)<Math.max(w,w1||0)});let n=0;for(let a=0;a<220&&n<(last?7:5);a++){const q=R()*6.283,d=r*(.74+R()*.15),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<4.4||near(x,k)||hides(x,k,a<160?2.9:1.6)||(a<160&&(!open_(x,k)||k<1&&Math.abs(x)<7.1))||T.some(o=>Math.hypot(o.x-x,o.s-c-k)<3.4)||(i===0&&Math.hypot(x+3.6,k-7)<3.6))continue;const zz=.72+R()*.36;T.push({k:kinds[n%3],x,y:y-.05,s:c+k,z:zz,a:R()*6});blocks.push({x,s:c+k,r:.42});n++}
  for(let a=0,m=0;a<40&&m<(i?4:3);a++){const q=R()*6.283,d=r*(.62+R()*.3),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<2.6||near(x,k)||hides(x,k,1.1)||(last&&Math.abs(x)<7&&k>-5&&k<9)||(i===0&&Math.hypot(x+5.2,k-4.8)<3.4)||T.some(o=>Math.hypot(o.x-x,o.s-c-k)<1.1))continue;T.push({k:'bush',x,y:y-.05,s:c+k,z:.5+R()*.6,a:R()*6});m++}
  /* everything small goes in one group, so that islands far away can hide it on slow devices */const dg=new THREE.Group,big_=z.children[0];zones[zones.length-1].d=dg;for(const o of[...z.children])if(o!==big_)dg.add(o);z.add(dg);
  Nature.plant(z,T,innerWidth<700);for(let a=0;a<7;a++){const q=R()*6.283,d=r*(.82+R()*.12),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)>2.6&&!near(x,k)){const v=.2+R()*.45;rk.push({x,y:y+v*.1,s:c+k,z:v});if(v>.35)blocks.push({x,s:c+k,r:v})}}if(rk.length)Nature.rocks(z,rk);Life.flowers(z,0,c,y,r,innerWidth<700?20:34,(x,q)=>!near(x,q)&&!(last&&Math.abs(x)<7&&q>-5&&q<9)&&!(i===0&&Math.hypot(x+5.2,q-4.8)<2.6),i);
  const gr=Nature.grass(z,0,c,y,r,Math.round((last?1700:1400)*(i?1:.4)*(innerWidth<700?.6:1)),(x,q)=>!near(x,q)&&!(last&&Math.abs(x)<7&&q>-5&&q<9)&&!(i===0&&Math.hypot(x,q+4)<3),i);zones[zones.length-1].grass=gr;if(gr)dg.add(gr);
  const[nk,sym]=More.NUM[i];for(let a=0;a<400;a++){const q=R()*6.283,d=r*(.62+R()*.27),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<4||near(x,k)||(last&&Math.abs(x)<7&&k>-5&&k<9)||(a<300&&!T.some(o=>o.k!=='bush'&&Math.hypot(o.x-x,o.s-c-k)<2.2))||blocks.some(b=>Math.hypot(b.x-x,b.s-c-k)<b.r+.75))continue;const g=More.coin(sym);g.position.copy(V(x,c+k,y+.62));z.add(g);spots.push({k:'num',id:nk,x,s:c+k,y,r:1.5,b:.8,h:1.2,i,g,z,f:t=>{g.rotation.y=t*1.6;g.position.y=y+.62+Math.sin(t*2+i)*.07;g.scale.setScalar(found.has('num:'+nk)?.7:1)}});break}}
  if(!last){const e=c+r,l=mk[i](G[i],e,y),p=new THREE.Group;world.add(p);zones.push({g:p,s:e+l.gap/2,i,lv:1});l.p=p;l.e=e;l.y=y;l.i=i;l.sta={s:e-(l.back||2.1),y};LV.push(l);if(l.always)l.always(p);if(l.tick)l.tick(0);if(i<done&&l.done)l.done(p);s=e+l.gap;y=y+l.rise}else L8=I}
 IS=C;
 /* the big places beside the islands (themes.js) */
 marks=IS.map((I,i)=>{const z=new THREE.Group,x=-(I.r+(i===8?15.5:14.5)),s=I.s+(i===8?0:-1.5);world.add(z);Nature.isle(z,x,s,I.y,Themes.R,70+i*5,0,64);const o=Themes.make(i,z,x,s,I.y);zones.push({g:z,s,i,lv:1,mk:1});return Object.assign(o,{x,s,y:I.y,z})});
 const far=new THREE.Group;world.add(far);{// tall islands far away
 const R=Nature.rng(42),tr=[];for(let i=0;i<18;i++){const sd=i%2?1:-1,x=sd*(48+R()*120),q=-30+i*20+R()*16,h=10+R()*34,rr=6+R()*11;Nature.isle(far,x,q,h,rr,i*3+2,0,48);for(let k=0;k<4;k++){const a=R()*6.28,d=rr*.6*R();tr.push({k:R()<.6?'green':'light',x:x+Math.sin(a)*d,y:h-.1,s:q+Math.cos(a)*d,z:1.3+R()*.8,a:a})}if(i<5)SW.isl[9+i].set(x,-q,rr);if(i%3===0)Life.waterfall(far,x,q,h,rr,3+rr*.22,-sd*(1.25-.2*(i%2)))}far.traverse(o=>o.castShadow=false);Nature.plant(far,tr,1);far.children.forEach(o=>o.castShadow=false)}
 // yellow light
 beam=new THREE.Group;const bm=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,13,32,1,true),new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,vertexShader:'varying float h,d;void main(){h=uv.y;d=-(modelViewMatrix*vec4(0.,0.,0.,1.)).z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h,d;/* fainter when it is close, so it never hides a face */void main(){gl_FragColor=vec4(1.,.76,.18,.30*pow(1.-h,1.6)*mix(.3,1.,smoothstep(5.,11.,d)));}'}));bm.position.y=6.5;const dc=new THREE.Mesh(new THREE.RingGeometry(.62,.95,40),new THREE.MeshBasicMaterial({color:'#ffcf3a',transparent:true,opacity:.95}));dc.rotation.x=-Math.PI/2;dc.position.y=.07;beam.add(bm,dc);world.add(beam);
 stage=done;tg=null;linkBlocks();sideK='';setStage();sideSync();hold=0}
let L8=null,IS=[],hold=0,marks=[];
function pavilion(z,x,s,y){const g=new THREE.Group;g.position.copy(V(x-1.6,s-2.2,y));const m=mats.marble;z.add(g);put(g,cyl(2.1,2.3,.35,8),m,0,.17);for(let i=0;i<8;i++){const a=(i+.5)*.7854,cx=Math.cos(a)*1.7,cz=Math.sin(a)*1.7,p=[[.17,0],[.17,.1],[.11,.16],[.10,1.9],[.13,2.],[.2,2.15],[.2,2.25]].map(q=>new THREE.Vector2(...q));put(g,new THREE.LatheGeometry(p,16),m,cx,.35,cz)}put(g,cyl(2.35,2.05,.18,8),m,0,2.66);const dome=[[0,1.75],[.12,1.55],[.5,1.38],[1.05,1.02],[1.42,.52],[1.45,.18],[1.3,0]].reverse().map(q=>new THREE.Vector2(...q));put(g,new THREE.LatheGeometry(new THREE.SplineCurve(dome).getPoints(30),40),m,0,2.75);put(g,new THREE.SphereGeometry(.09,14,10),mats.brass,0,4.55);put(g,new THREE.ConeGeometry(.05,.45,10),mats.brass,0,4.8);Nature.fuse(g);blocks.push({x:x-1.6,s:s-2.2,r:2.4})}
function sundial(z,I){const y=I.y,r=I.s-3.6,l=10,h=5.1,st=S('#d98a62',{scale:.6,amt:.5,bump:1.1});I.ramp=r;I.rl=l;I.rh=h;const sh=new THREE.Shape;sh.moveTo(0,0);sh.lineTo(l,0);sh.lineTo(l,h);sh.closePath();for(const x of[-1.7,1.2]){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),st);m.rotation.y=Math.PI/2;m.position.copy(V(x,r,y+.35));m.castShadow=m.receiveShadow=true;z.add(m)}
 const n=26;for(let i=0;i<n;i++)mesh(box(2.4,h*(i+1)/n,l/n),mats.marble,0,y+h*(i+1)/n/2,r+(i+.5)*l/n,z);mesh(box(3.4,h+.3,1.7),st,0,y+(h+.3)/2-.15,r+l+.8,z);
 for(const o of[0,1.1]){const m=new THREE.Mesh(new THREE.TorusGeometry(5.4,.4,8,60,Math.PI*.86),o?mats.marble:st);m.position.copy(V(0,r+5+o,y+5.6));m.rotation.z=Math.PI*1.07;m.castShadow=m.receiveShadow=true;z.add(m)}
 strip(r,r+l+1.2,y,y+h,.95,l);for(const x of[-1.7,1.7])for(let i=0;i<8;i++)blocks.push({x,s:r+.6+i*1.45,r:.35,low:y+1.2});for(const x of[-3.1,3.1])blocks.push({x,s:r+5.5,r:.8});
 spots.push({k:'obj',id:'sundial',x:-3.4,s:r-.6,y,r:4.4,b:1,h:4.2,i:8,f:()=>{},z,g:(()=>{const g=new THREE.Group;g.position.copy(V(-4.6,r-1.2,y));g.rotation.y=.5;z.add(g);return g})()});
 star=starMesh();star.position.copy(V(0,r+l+.8,y+h+1.9));world.add(star)}
function starMesh(){const star=new THREE.Group,q=new THREE.Shape;for(let i=0;i<10;i++){const a=i*Math.PI/5,k=i%2?.34:.8;q[i?'lineTo':'moveTo'](Math.sin(a)*k,Math.cos(a)*k)}const m=new THREE.Mesh(new THREE.ExtrudeGeometry(q,{depth:.2,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}),new THREE.MeshStandardMaterial({color:'#ffb514',emissive:'#ff8a00',emissiveIntensity:.35,metalness:.5,roughness:.25}));m.position.z=-.1;star.add(m);return star}

function setStage(){wakeSync();aim();star.visible=stage<=NL;save();words()}
const save=()=>{if(roam||stage<0)return;if(mode!=='intro'){store.set('stage',stage);store.set('ver',ver)}store.set('found',[...found].join())};

/* ---------- Where can you stand? ---------- */
function ground(x,s){let y=null;const up=v=>{if(y===null||v>y)y=v};for(const i of isles)if(Math.hypot(x,s-i.s)<=i.r)up(i.y);for(const b of strips)if(Math.abs(x)<=b.w&&s>=b.s0-.7&&s<=b.s1+.7)up(b.f?b.f(clamp(s-b.s0,0,b.s1-b.s0)):mix(b.y0,b.y1,clamp((s-b.s0)/(b.ramp||b.s1-b.s0),0,1)));return y}
function can(x,s){const y=ground(x,s);if(y===null||Math.abs(y-me.y)>.55)return null;for(const b of blocks)if(!(b.low&&me.y>b.low)&&!(b.p&&b.p.off)){const d=Math.hypot(x-b.x,s-b.s);if(d<b.r+.28&&d<Math.hypot(me.x-b.x,me.s-b.s))return null}return y}
function move(dx,ds){for(const[a,b]of[[dx,ds],[dx*.7-ds*.7,ds*.7+dx*.7],[dx*.7+ds*.7,ds*.7-dx*.7],[0,ds],[dx,0]]){const y=can(me.x+a,me.s+b);if(y!==null&&Math.hypot(a,b)>.001){me.x+=a;me.s+=b;me.y=y;return true}}return false}

/* ---------- Puzzles ---------- */
function openPuzzle(){const l=LV[stage];mode='puzzle';setPrompt(null);me.walk=null;me.mv=0;tries=0;dial=[...l.start];stopStick();hideInfo();puz=new THREE.Group;world.add(puz);view=l.open();beam.children[0].visible=false;$('panel').hidden=false;$('dials').hidden=false;$('x').hidden=false;$('msg').hidden=true;$('act').dataset.k='try';piStep=0;piRow();words();showDial();ui()}
function closePuzzle(){if(pi&&pi.clip)hush();if(puz){world.remove(puz);puz=null}{const l=LV[stage];if(l&&l.shut&&mode!=='done')l.shut()}view=null;beam.children[0].visible=true;$('panel').hidden=true;mode='free';shut=true;ui()}
function showDial(){const l=LV[stage];[0,1].forEach(i=>{const d=$('d'+i);d.hidden=i>=l.lim.length;if(d.hidden)return;$('n'+i).textContent=l.fmt?l.fmt(dial[i]):dial[i]+(l.by===15||l.deg?'°':'');$('l'+i).disabled=dial[i]<=l.lim[i][0];$('m'+i).disabled=dial[i]>=l.lim[i][1]});if(puz&&l.preview)l.preview(dial)}
function nudge(i,d){const l=LV[stage];if(mode!=='puzzle'||$('dials').hidden||!l.lim[i])return;const n=clamp(dial[i]+d*(l.by||1),...l.lim[i]);if(n!==dial[i]){dial[i]=n;showDial();beep([420+n*(l.by>1?3:18)],.05)}}
function say(h,ok){const m=$('msg');m.innerHTML=h;m.className=ok?'ok':'';m.hidden=false}
function lock(b){$('act').disabled=b;for(const i of['l0','m0','l1','m1'])$(i).disabled=b;$('x').hidden=b;if(!b)showDial()}
function attempt(){const l=LV[stage],g=G[stage],k=[...dial];mode='busy';lock(true);$('msg').hidden=true;
 l.go(k,b=>{if(b&&l.done||l.done&&stage===2)l.done(l.p);$('dials').hidden=true;$('x').hidden=true;$('act').disabled=false;$('act').dataset.k='next';$('act').textContent=PT(stage).next;say(PT(stage).ok(g),true);mode='done';Sound.play('right');piEnd(true)},
 high=>{tries++;const q=PT(stage);say((q.bad?q.bad(g,k):q[high?'hi':'lo'](g,k[0])));mode='puzzle';lock(false);Sound.play('wrong');piEnd(false,tries>1||l.eager||l.two)})}
function proceed(){const l=LV[stage],v=view;closePuzzle();wakeUp(stage,()=>{cam.pos=null;proceed2(l,v)})}
function proceed2(l,v){cam.yaw=me.h=0;/* look over the new bridge */mode='free';stage++;shut=false;if(l.trip){mode='busy';view=v;ui();l.trip(()=>{view=null;mode='free';ui()})}setStage();ui()}
function splash(s){Sound.play('splash');const g=new THREE.Group,d=[],m=new THREE.MeshStandardMaterial({color:'#eafaff',transparent:true,opacity:.85,roughness:.1});world.add(g);for(let i=0;i<34;i++){const a=i*2.4,q=mesh(new THREE.SphereGeometry(.05+.09*((i*7)%5)/5,8,6),m,0,SEA+.2,s,g);d.push([q,Math.cos(a)*(.6+i%4*.6),4+i%5*1.3,Math.sin(a)*(.6+i%4*.6)])}const r=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.copy(V(0,s,SEA+.06));g.add(r);
 run(1.3,(q,dt)=>{d.forEach(o=>{o[2]-=dt*13;o[0].position.x+=o[1]*dt;o[0].position.y+=o[2]*dt;o[0].position.z+=o[3]*dt});r.scale.setScalar(1+q*5);r.material.opacity=1-q},()=>world.remove(g))}

/* ---------- People and wonders that talk to you ---------- */
let voiceOn=store.get('voice')!=='0',speaking=false,talkT=0,clip=null;/* clip: the voice that is playing now */
function spotText(p){return p.k==='boss'?[Boss.W[lang].t,Boss.W[lang].T(p.n+1),Boss.W[lang].info]:p.k==='toy'?[p.pr[lang],EXHIBITS[lang].t,'']:p.k==='who'?t.who[p.id]:p.k==='host'?[t.host.n,t.host.d,t.host.again]:p.k==='pass'?t.passSpot:p.k==='gate'?gateText(p.i):p.k==='note'?noteText(p.i):p.k==='ride'?t.ride:p.k==='garden'?[gw().name,gw().sub,gw().info]:p.k==='num'?[t.num[p.id][0],t.numS,t.num[p.id][1]]:[t.obj[p.id][0],t.look,t.obj[p.id][1]]}
let seen=0;function showInfo(p,open){info=p;seen=clock;opened=p;setPrompt(null);const[a,b,c]=spotText(p),key=p.k+':'+p.id;$('in').textContent=a;$('is').textContent=b;$('is').hidden=!b;caption('ip',c);second('ip',()=>spotText(p)[2]);$('info').hidden=false;$('info').className=p.k==='num'?'who':p.k;talkT=c.length/CPS()+.4;
 const q=$('try');q.hidden=p.k==='host'||p.k==='num'||p.k==='note'||roam&&(p.k==='who'||p.k==='gate'||p.k==='pass');lesBtn(p);if(p.k==='num'&&!found.has(key)){found.add(key);save();Q_.pay(key,'number');if([...found].filter(k=>k.startsWith('num')).length>8)Save.badge('numbers');const n=[...found].filter(k=>k.startsWith('num')).length;Sound.play('card');confetti(V(p.x,p.s,p.y+1));toast(n>8?t.numAll:t.numT(n))}q.textContent=p.k==='who'?t.askMe+(cards[p.id]?' '+'★'.repeat(cards[p.id]):''):p.k==='pass'?t.passSpot[3]:p.k==='gate'?QW[lang].tryIt:p.k==='ride'?t.fly:p.k==='garden'?gw().open:t.touch+(found.has('lab:'+p.id)?' ✓':'');
 if(p.k==='who'||p.k==='obj')met(p);hearBtn();if(voiceOn&&p.k==='who')speak(c,p.id)}
function hideInfo(){if(!info)return;info=opened=null;$('info').hidden=true;hush()}
/* the first time with a person or an experiment */
function met(p){const key=p.k+':'+p.id;if(found.has(key))return;found.add(key);save();if(p.k==='who')Q_.pay(key,'meet');Sound.play(p.k==='who'?'meet':'look');mapCount()}
/* ----- Lips that follow the words. The text is cut into sentences; the voice tells us which one it is saying and how far it is. ----- */
/* the shape of the lips for a letter: [round, wide, closed], English and Hindi */
const SHAPE={};for(const[k,v]of[['oóôuwqओोऑॉउुऊूवऔौ',[1,0,0]],['eiyzszlइिईीयसऐैएे',[0,.8,0]],['jchrgशषचछज',[.35,.15,0]],['mbpमबपभ',[0,0,1]],['fvफ',[0,.2,.45]]])for(const c of k)SHAPE[c]=v;const FLAT=[0,0,0],LS=[0,0,0];
function shape(c,a,k){const p=SHAPE[(c[a]||'.').toLowerCase()]||FLAT,q=SHAPE[(c[a+1]||'.').toLowerCase()]||FLAT;for(let i=0;i<3;i++)LS[i]=mix(p[i],q[i],k)}
let lip=null;const CPS=()=>lang==='hi'?12.5:14.5,OPEN={a:1,e:.6,i:.42,o:.85,u:.5,y:.35,m:0,b:0,p:0,f:.1,v:.1,w:.3,' ':.12,',':0,'.':0,'!':0,'?':0,'।':0,'ा':1,'आ':1,'अ':.6,'ि':.4,'ी':.42,'इ':.4,'ई':.42,'ु':.4,'ू':.45,'उ':.4,'े':.6,'ै':.75,'ए':.6,'ो':.8,'ौ':.85,'ओ':.8,'म':0,'ब':0,'प':0,'भ':0,'फ':.1,'्':.12};
function caption(el,c){const s=c.match(/(?:[^.!?।]|[.!?।](?=[^\s.!?।”"]))+[.!?।]*[”"]?\s*/g)||[c],o=[];for(const x of s)o.push(x.trim());$(el).replaceChildren(...o.map((x,i)=>{const e=document.createElement('span');e.textContent=x+(i<o.length-1?' ':'');return e}));lip={el,s:o,i:0,ms:0,go:true};mark()}
/* the same words in the other language, under the first ones */
function second(el,f){if(!both)return;const a=t;t=WORDS[lang==='en'?'hi':'en'];let c='';try{c=f()}catch(e){}t=a;if(!c)return;const s=document.createElement('span');s.className='o2';s.lang=lang==='en'?'hi':'en';s.textContent=c;$(el).append(s)}
function mark(){const at=lip&&$(lip.el);if(!at)return;[...at.children].forEach((e,k)=>e.className!=='o2'&&e.classList.toggle('on',k===lip.i&&talkT>0))}
function lips(dt){LS.fill(0);if(!lip||talkT<=0){if(lip&&!lip.off){lip.off=1;mark()}return 0}if(!lip.go)return 0;const f=(c,x)=>OPEN[(c[x]||'.').toLowerCase()]??.28;
 if(clip&&lip.at){const s=clip.time(),A=lip.at;let i=0;while(i<A.length-1&&s>=A[i+1][0]-.05)i++;if(i!==lip.i){lip.i=i;mark()}const c=lip.s[i]||'',u=(s-A[i][0])/(A[i][1]-A[i][0]);if(u<0||u>1)return 0;const k=u*c.length,a=Math.floor(k);shape(c,a,k-a);return Math.min(1,clip.level(s)*(.35+.8*mix(f(c,a),f(c,a+1),k-a)))}
 lip.ms+=dt*1000;const c=lip.s[lip.i]||'',k=lip.ms/1000*CPS()*.98;if(k>c.length+4&&lip.i<lip.s.length-1){lip.i++;lip.ms=0;mark()}if(k>=c.length)return 0;const a=Math.floor(k);shape(c,a,k-a);return mix(f(c,a),f(c,a+1),k-a)}
function hush(){sayN++;if(clip)clip.stop();clip=null;speaking=false;if(lip){lip.go=true;lip.at=null}Sound.set(snd>0,snd>1)}
function hearBtn(){for(const i of['hear','hh']){$(i).hidden=i==='hear'&&!(info&&(info.k==='who'||info.k==='host'));$(i).textContent=speaking?t.stop:t.listen}}
let sayN=0;const HOSTSAYS=()=>[...t.host.lines,t.host.again],clipName=(who,c)=>lang+'-'+who+(who==='anupam'?'-'+HOSTSAYS().indexOf(c):'');
/* Plays the voice of one person. If the sound cannot play, the words and the lips go on without it. */
function speak(c,who,key){if(clip)clip.stop();clip=null;const n=++sayN,k=key?lang+'-'+who+'-'+key:clipName(who,c),live=()=>n===sayN;speaking=true;talkT=99;Sound.set(snd>0,false);hearBtn();lip.i=0;lip.ms=0;lip.go=false;lip.off=0;lip.at=VOICES[k]||null;mark();
 Voice.play(k,live,c).then(x=>{if(!x||!live())return;clip=x;if(x.free)lip.at=null;lip.go=true;return x.done.then(()=>1)}).catch(e=>{if(live()&&e&&e.message==='silent'&&!TEST)toast(t.noSound+' ('+Voice.code()+')');return 0}).then(ok=>{if(!live()||ok===undefined)return;clip=null;speaking=false;talkT=ok?.25:lip?lip.s.join(' ').length/CPS():0;if(lip){lip.go=!ok;lip.at=null}Sound.set(snd>0,snd>1);hearBtn();if(mode==='host')hostT=ok?.5:3})}
$('hear').onclick=()=>{if(speaking){hush();talkT=1;hearBtn()}else if(info){speak(spotText(info)[2],info.k==='host'?'anupam':info.id)}};
function voBtn(){$('vo').hidden=false;$('vo').textContent=t.vo[voiceOn?1:0];$('vo').setAttribute('aria-pressed',voiceOn)}$('vo').onclick=()=>{voiceOn=!voiceOn;store.set('voice',voiceOn?1:0);voBtn()};
$('ix').onclick=()=>{hideInfo()};
$('try').onclick=()=>{const p=info;if(!p)return;Sound.play('click');if(p.k==='who')openQuiz(p);else if(p.k==='pass')openPass();else if(p.k==='gate')Q_.gate(p.i);else if(p.k==='ride')openRide(p);else if(p.k==='garden')openGarden(p);else openLab(p)};
voBtn();Voice.load(clipName('anupam',t.host.lines[0])).catch(()=>{});
/* The sound test on the first screen */
$('st').onclick=()=>{const n=++sayN,k=clipName('anupam',t.host.lines[0]),m=$('sm');m.hidden=false;m.textContent='…';Sound.wake();Voice.play(k,()=>n===sayN,t.host.lines[0]).then(x=>{if(!x)return;clip=x;m.textContent=t.soundOk+' ('+Voice.code()+')'}).catch(()=>{m.textContent=t.noSound+' ('+Voice.code()+')'})};

/* ---------- A camera that looks at one thing ---------- */
let chat=null,still=0;/* stand still next to a mathematician: the camera comes closer */
const see=(p,a,d,up)=>{focus={p:p.clone(),a,d,up}};
const rest=m=>{$('toast').hidden=true;hideInfo();setPrompt(null);stopStick();me.walk=null;me.mv=0;mode=m};
/* ---------- Anupam says welcome ---------- */
let hostT=0;const HELLO=()=>t.host.lines;
function openHost(){const p=spots.find(p=>p.k==='host');rest('host');host={i:-1,p};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.75,1.356);cam.pos=null;$('host').hidden=false;$('hn').textContent=t.host.n;$('hd').textContent=t.host.d;hostNext();ui();if(people.anupam){const h=people.anupam;h.root.rotation.y=focus.a;h.met=1;h.wave=0;h.look.x=h.look.y=0;h.feel("kind",2.2)}}
function hostNext(){if(!host)return;const L=HELLO();if(host.i>=L.length-1)return;host.i++;const c=L[host.i];caption('hp',c);second('hp',()=>HELLO()[host.i]);$('hg').textContent=t.host.go;talkT=c.length/CPS()+.3;hostT=c.length/CPS()+1.1;if(voiceOn&&!host.quiet){hostT=0;speak(c,'anupam')}hearBtn();if(L[host.i+1])Voice.load(clipName('anupam',L[host.i+1])).catch(()=>{})}
function shutHost(){if(!host)return;host=null;focus=null;$('host').hidden=true;hush();mode='free';if(resume){const r=Math.min(8,resume);resume=0;travel(r)}cam.yaw=0;ui();coachDraw();if(stage===0&&!coach)$('tip').hidden=false;if(roam)toast(SETW[lang].roamOn,8);Sound.play('click');if(people.anupam)people.anupam.wave=2.4;if(coach&&stage===0&&!roam&&!Save.at(0)&&store.get('tourv')!=='1'&&(!TEST||window.TOURS))openTour(true)}
$('hg').onclick=shutHost;$('hh').onclick=()=>{if(speaking){host.quiet=true;hush();hostT=2;hearBtn()}else{host.quiet=false;hostT=0;speak(HELLO()[host.i],'anupam')}};
/* ---------- Challenges ---------- */
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function openQuiz(p){rest('quiz');const n=cards[p.id]||0;quiz={p,i:n>=3?0:n,right:false,L:[]};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.95,1.27);talkT=6;$('quiz').hidden=false;drawQuiz();ui()}
/* the question comes from the big bank and is a new one each time (quest/pool.js); both languages are kept, so the language can change in the middle */
const quizQ=()=>{const z=quiz.L[quiz.i]=quiz.L[quiz.i]||Pool.quiz(quiz.p.id,quiz.i,cards[quiz.p.id]||0),k=lang==='hi'?1:0;return{q:z.q[k],o:z.o.map(x=>x[k]),a:z.a,h:z.h[k],w:z.w[k]}};
function drawQuiz(){const p=quiz.p,q=quizQ();quiz.right=false;$('qc').textContent=t.who[p.id][0]+' · '+t.qn(quiz.i+1);$('qs').textContent=stars(cards[p.id]||0);$('qq').textContent=q.q;$('qm').hidden=$('qx').hidden=true;$('qo').replaceChildren(...q.o.map((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>answer(i,b);return b}))}
function answer(i,b){if(quiz.right)return;const p=quiz.p,q=quizQ(),m=$('qm');m.hidden=false;if(i!==q.a){b.disabled=true;b.className='no';m.className='';m.textContent=t.hint+' '+q.h;Sound.play('wrong');talkT=2.5;if(people[p.id])wrongO(people[p.id]);return}
 quiz.right=true;b.className='yes';for(const k of $('qo').children)if(k!==b)k.disabled=true;const n0=cards[p.id]||0,n=Math.max(n0,quiz.i+1),won=n===3&&n0<3;cards[p.id]=n;store.set('cards',JSON.stringify(cards));m.className='ok';m.textContent=t.yesR+' '+q.w+(won?' '+t.wonCard(t.who[p.id][0]):'');$('qs').textContent=stars(n);Sound.play(won?'card':'right');if(won){confetti(V(p.x,p.s,p.y+2.2));Q_.pay('card:'+p.id,'card');if(Object.values(cards).filter(n=>n>2).length===11)Save.badge('collector');hallCheck()}if(people[p.id])rightO(people[p.id],won);if(won)avatar.feel('joy',4);$('qx').hidden=false;$('qx').textContent=quiz.i<2?t.nextQ:t.done;mapCount()}
$('qx').onclick=()=>{Sound.play('click');if(quiz.i<2){quiz.i++;talkT=5;drawQuiz()}else shutQuiz()};
function shutQuiz(){quiz=null;focus=null;$('quiz').hidden=true;mode='free';ui()}$('qz').onclick=shutQuiz;
function confetti(o){const m=[G_Y,G_U,G_A,G_G],L=[],g=new THREE.Group,q=new THREE.PlaneGeometry(.09,.06);world.add(g);for(const k of m)k.side=THREE.DoubleSide;for(let i=0;i<80;i++){const k=new THREE.Mesh(q,m[i%4]);k.position.copy(o);g.add(k);L.push([k,(Math.random()-.5)*3.4,2+Math.random()*3,(Math.random()-.5)*3.4])}run(2.6,(z,dt)=>L.forEach(k=>{k[2]-=dt*4.6;k[1]*=.985;k[3]*=.985;k[0].position.x+=k[1]*dt;k[0].position.y+=k[2]*dt;k[0].position.z+=k[3]*dt;k[0].rotation.x+=dt*7;k[0].rotation.y+=dt*5}),()=>world.remove(g))}
/* ---------- The balloon ride ---------- */
let ride=null;function openRide(p){rest('ride');const a=IS[0],S=L8.s,Y=L8.y,b=p.g.children[0],P=[[p.x,p.s,p.y],[p.x+1,p.s+3,p.y+7],[20,p.s+18,p.y+17],[27,S*.35,24],[24,S*.7,31],[14,S+10,Y+17],[-16,S+14,Y+21],[-43,S*.66,38],[-43,S*.3,31],[-26,p.s-16,20],[-3,p.s-13,12],[p.x-.6,p.s-3,p.y+5],[p.x,p.s,p.y]].map(([x,s,y])=>V(x,s,y));p.g.remove(b);scene.add(b);ride={p,b,c:new THREE.CatmullRomCurve3(P,false,'centripetal'),t:0,n:-1,x:me.x,s:me.s,L:66};cam.pos=null;cam.yaw=0;$('ride').hidden=false;$('rl').textContent=t.land;ui();Sound.play('pop')}
function rideTick(dt){const R=ride;R.t+=dt;const q=clamp(R.t/R.L,0,1),e=q<.5?.5*Math.pow(2*q,1.35):1-.5*Math.pow(2-2*q,1.35),o=R.c.getPointAt(e),f=R.c.getPointAt(Math.min(1,e+.012));R.b.position.copy(o);R.b.rotation.set(Math.sin(clock*.6)*.012,R.r=(R.r||0)+dt*.02,Math.cos(clock*.5)*.012);R.b.fire(clock,f.y>o.y?1:.25);me.s=-o.z;me.x=o.x;R.o=o;R.f=f;const h=Math.max(0,o.y-SEA);if(Math.round(h)!==R.h){R.h=Math.round(h);$('rh').textContent=t.high(R.h,(3.57*Math.sqrt(h)).toFixed(1))}const n=Math.min(t.rideL.length-1,Math.floor(q*t.rideL.length));if(n!==R.n){R.n=n;$('rt').textContent=t.rideL[n]}if(q>=1)shutRide()}
function shutRide(){if(!ride)return;const R=ride;scene.remove(R.b);R.b.position.set(0,0,0);R.b.rotation.set(0,0,0);R.p.g.add(R.b);me.x=R.x;me.s=R.s;ride=null;$('ride').hidden=true;cam.pos=null;cam.yaw=0;mode='free';ui()}$('rl').onclick=shutRide;
/* ---------- The fox knows where a number is hidden ---------- */
let fox=null,foxF=0;function foxTick(dt){const I=IS.find(I=>Math.abs(me.s-I.s)<I.r+2);if(!I||mode==='ride'){if(fox)fox.root.visible=false;return}if(!fox){if(mode!=='free')return;/* the fox file comes only when it is needed */if(typeof FOX==='undefined'){if(!foxF){foxF=1;const c=document.createElement('script');c.src='fox.js';c.onerror=()=>{foxF=0;c.remove()};document.head.append(c)}return}fox=More.fox();scene.add(fox.root);fox.i=-1}const p=spots.find(p=>p.k==='num'&&p.i===I.i);if(!p||p.off){fox.root.visible=false;return}if(fox.i!==I.i){fox.i=I.i;fox.x=I.i?-1.9:-1.6;fox.s=I.s-(I.i?3.4:3.2);fox.h=0;fox.go=0}fox.root.visible=true;
 const done=found.has('num:'+p.id),dm=Math.hypot(me.x-fox.x,me.s-fox.s),inn=Math.hypot(p.x,p.s-I.s)||1,tx=done?fox.x:p.x*(1-1.15/inn),ts=done?fox.s:I.s+(p.s-I.s)*(1-1.15/inn),dx=tx-fox.x,ds=ts-fox.s,l=Math.hypot(dx,ds);let run_=0;
 if(!done&&l>.15&&(dm<3.6||fox.go&&dm<6.5)&&mode==='free'){if(!fox.go&&!fox.said&&piT<=0&&piMet()){fox.said=1;if(pi&&pi.root.visible&&!info)piSay('fox',PW().fox);else toast(t.foxT)}fox.go=1;run_=dm<4.4?3.7:1.5;let a=Math.atan2(dx,ds);for(const b of blocks){const bx=b.x-fox.x,bs=b.s-fox.s,d=Math.hypot(bx,bs);if(d<b.r+.55&&Math.hypot(b.x-tx,b.s-ts)>b.r+.2){const g=turn(a,Math.atan2(bx,bs));if(Math.abs(g)<1.5)a-=(g>=0?1:-1)*(1.6-Math.abs(g))}}fox.h+=turn(fox.h,a)*Math.min(1,dt*7);const v=Math.min(run_*dt,l);fox.x+=Math.sin(fox.h)*v;fox.s+=Math.cos(fox.h)*v}else{fox.go=0;if(dm<9)fox.h+=turn(fox.h,Math.atan2(me.x-fox.x,me.s-fox.s))*Math.min(1,dt*3)}
 fox.play(run_>2?'Run':run_?'Walk':'Survey');fox.tick(dt);const y=ground(fox.x,fox.s);fox.root.position.copy(V(fox.x,fox.s,y===null?I.y:y));fox.root.rotation.y=Math.PI-fox.h}
/* ---------- Pi, the guide: walks with the player, gives hints and is happy about right answers ---------- */
const PW=()=>PIW[lang];let pi=null,piT=0,piN=+(store.get('pin')||0)|0,piStep=0,piWait=1.2;const piMet=()=>store.get('pi')==='1';
function piOk(x,s){const y=ground(x,s);if(y===null||Math.abs(y-me.y)>.6)return null;for(const b of blocks)if(!(b.low&&me.y>b.low)&&!(b.p&&b.p.off)&&Math.hypot(x-b.x,s-b.s)<b.r+.42)return null;return y}
/* the best free place near the player: right, left, behind */
function piSpot(){if(intro)return intro.pi();const f=[Math.sin(cam.yaw),Math.cos(cam.yaw)],L=mode==='win'?[[-.85,-.1],[.85,0],[0,.9]]:[[1,.45],[1,-.2],[-1,.45],[-1,-.2],[.6,-1],[0,-1.2],[0,1.3]];for(const[r,a]of L){const x=me.x+f[0]*a+f[1]*r,s=me.s+f[1]*a-f[0]*r,y=piOk(x,s);if(y!==null)return{x,s,y}}return null}
function piTick(dt){if(!pi){pi=Pi.make();scene.add(pi.root);pi.h=Math.PI;pi.act=6}
 const near=mode==='free'||mode==='intro'||mode==='win'||mode==='puzzle'||mode==='done'||mode==='busy';pi.root.visible=near&&!focus&&!chat&&!!pi.in;
 if(piT>0)piT-=dt;if(!near){$('pb').hidden=true;return}
 const q=piSpot(),d=q?Math.hypot(q.x-pi.x,q.s-pi.s):0,dy=q&&pi.in?Math.abs(q.y-pi.y):0;let v=0;
 if(q&&(!pi.in||d>45)){Object.assign(pi,q,{in:true,leap:null,go:false})}
 else if(pi.leap){const l=pi.leap,e=q||l.b;l.t=Math.min(1,l.t+dt/l.d);l.b=e;const u=l.t;pi.x=mix(l.a.x,e.x,u);pi.s=mix(l.a.s,e.s,u);pi.y=mix(l.a.y,e.y,u)+l.h*4*u*(1-u);if(u>=1){pi.leap=null;pi.thumb=1.2}}
 else if(q&&(d>5||dy>1.2)&&mode!=='busy'){pi.leap={a:{x:pi.x,s:pi.s,y:pi.y},b:q,t:0,d:clamp(d/16,.7,1.5),h:clamp(d*.16,.9,3)};pi.h=Math.atan2(q.x-pi.x,q.s-pi.s)}
 else if(q&&mode!=='busy'){if(d>.45)pi.go=true;if(d<.08)pi.go=false;if(pi.go){let a=Math.atan2(q.x-pi.x,q.s-pi.s);v=Math.min(d*3.4+.5,6.2);const w=Math.min(v*dt,d);let x=pi.x+Math.sin(a)*w,s=pi.s+Math.cos(a)*w;
   /* walk around the player and around things, never through them */
   const push=(bx,bs,r)=>{const ex=x-bx,es=s-bs,l=Math.hypot(ex,es)||.01;if(l<r){const g=(ex*(q.s-bs)-es*(q.x-bx))>0?1:-1,k=(r-l)/l;x+=ex*k-es/l*-g*w*.8;s+=es*k+ex/l*-g*w*.8}};push(me.x,me.s,.62);for(const b of blocks)if(!(b.low&&me.y>b.low))push(b.x,b.s,b.r+.3);
   const y=ground(x,s);if(y!==null&&Math.abs(y-pi.y)<.8){pi.x=x;pi.s=s;pi.y=mix(pi.y,y,Math.min(1,dt*14))}else{pi.leap={a:{x:pi.x,s:pi.s,y:pi.y},b:q,t:0,d:.7,h:.9}}
   pi.h+=turn(pi.h,a)*Math.min(1,dt*9)}}
 const ex=eye.position.x-pi.x,es=-eye.position.z-pi.s,toEye=Math.atan2(ex,es);if(!pi.go&&!pi.leap&&(me.mv<.05||mode!=='free')){pi.h+=turn(pi.h,toEye+(mode==='free'?-.12:0))*Math.min(1,dt*4)}
 pi.look.y=clamp(turn(pi.h,Math.atan2(me.x-pi.x,me.s-pi.s)),-.55,.55)*(piT>0?0:.6);
 if((pi.act-=dt)<0&&!pi.go){pi.act=16+Math.random()*14;if(!calm)pi[['jump','wave','thumb'][Math.random()*3|0]]=1.65}
 pi.talk=pi.clip&&pi.clip===clip?clip.level(clip.time()):0;pi.tick(dt,Math.min(1,v/5));pi.root.scale.setScalar(mode==='free'||mode==='puzzle'?.72:1);pi.root.position.copy(V(pi.x,pi.s,pi.y));pi.root.rotation.y=Math.PI-pi.h;
 /* the first hello, and the bubble over its head */
 if(mode==='free'&&!coach&&!piMet()&&!info&&(piWait-=dt)<0){store.set('pi',1);piSay('hello',PW().hello);pi.wave=3}
 const B=$('pb');if(piT>0&&mode==='free'&&pi.root.visible&&(!info||info.k==='obj')){B.hidden=false;pv.copy(V(pi.x,pi.s,pi.y+1)).project(eye);const w=B.offsetWidth,h=B.offsetHeight,top=info?$('info').getBoundingClientRect().bottom+8:62,narrow=W<600,/* beside Pi, away from the player; on a tall phone under the goal */x=narrow?W/2:clamp((pv.x*.5+.5)*W+w/2+14,w/2+8,W-w/2-8),y=narrow?top+h+12:Math.max(top+h,(.5-pv.y*.5)*H-10);if(pv.z>1||y>H)B.hidden=true;B.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`}else B.hidden=true}
/* k: name of the sound, c: the words. Pi stays quiet while another person speaks. */
function piVoice(k,c){if(!voiceOn||speaking||mode==='host')return;const n=++sayN,live=()=>n===sayN;if(clip)clip.stop();clip=null;Sound.set(snd>0,false);const end=()=>{if(live()){clip=null;if(pi)pi.clip=null;Sound.set(snd>0,snd>1)}};Voice.play(lang+'-pi-'+k,live,c).then(x=>{if(!x||!live())return;clip=x;if(pi)pi.clip=x;return x.done.then(end)}).catch(end)}
function piSay(k,c){$('pb').textContent=c;piT=Math.max(3.5,c.length/11+1.5);piVoice(k,c)}
/* a tap on Pi: first what to do here, then something about Pi, and so on */
function piTap(){const w=PW(),L=[],i=IS.findIndex(I=>Math.abs(me.s-I.s)<I.r+1.5);if(i>=0){if(spots.some(p=>p.k==='who'&&p.i===i&&(cards[p.id]||0)<3)&&!roam)L.push('who');if(spots.some(p=>p.k==='num'&&!p.off&&p.i===i&&!found.has('num:'+p.id)))L.push('fox');if(spots.some(p=>p.k==='obj'&&!p.off&&p.i===i&&!found.has('lab:'+p.id)))L.push('lab')}if(!found.has('garden')&&i===0&&!spots.some(p=>p.k==='garden'&&p.off))L.unshift('garden');{const a=Save.at(cur());if(roam)L.unshift('roam');else L.unshift(stage>NL&&Save.count()>8?'top':a<2||a===3||a===4?'teach':a===2?'try':a===5?'asleep':stage<NL?'level':'top')}
 const n=piN++;store.set('pin',piN%1000);const k=n%2?'fact'+((n>>1)%w.fact.length):L[(n>>1)%L.length];piSay(k,n%2?w.fact[(n>>1)%w.fact.length]:w[k]);Sound.play('click');pi[n%2?'jump':'thumb']=1.6;pi.act=9}
function piHit(e){if(!pi||!pi.root.visible||mode!=='free')return false;const a=V(pi.x,pi.s,pi.y+.95).project(eye),b=V(pi.x,pi.s,pi.y).project(eye);if(a.z>1)return false;const y0=(.5-a.y*.5)*H,y1=(.5-b.y*.5)*H,x=(a.x*.5+.5)*W,h=y1-y0;return Math.abs(e.clientX-x)<Math.max(26,h*.55)&&e.clientY>y0-14&&e.clientY<y1+10}
/* Pi in the puzzles. piStep: 0 nothing yet, 1 the idea, 2 the hint with the numbers */
function piRow(face){const w=PW(),q=PT(stage);if(!q)return;$('ph').hidden=false;$('pf').className=face||(piStep?'think':'');const c=piStep===1?w.idea[0][stage]:piStep===2?q.hint(G[stage]).replace(/^\s*(Hint|इशारा):\s*/,'').trim():'';$('pw').textContent=c.charAt(0).toUpperCase()+c.slice(1);$('pw').hidden=!c;$('pm').hidden=piStep>1;$('pm').textContent=piStep?w.more:w.ask}
$('pm').onclick=()=>{if(mode!=='puzzle')return;piStep++;Sound.play('click');piRow();if(piStep===1)piVoice('idea0'+stage,PW().idea[0][stage])};
function piEnd(ok,more){if(ok)cheer();if(more)piStep=2;const w=PW(),L=ok?w.ok:w.no,i=Math.random()*L.length|0;if(ok){piRow('yes');$('pw').textContent=L[i];$('pw').hidden=false;$('pm').hidden=true;if(pi){pi.jump=2.2;pi.thumb=4}}else{piRow('no');if(pi)pi.sad=2}setTimeout(()=>{if(mode===(ok?'done':'puzzle'))piVoice((ok?'ok':'no')+i,L[i])},TEST?0:450)}
/* ---------- The equation garden ---------- */
const GW={en:{name:'Equation garden',sub:'Grow a flower from an equation',info:'Write an equation. A flower grows with that shape. Change one number, and see what happens!',open:'Grow a flower',map:'🌸 My garden',eq:'Your equation: r =',keys:'Keys for the equation',bad:'I cannot read this yet. Try: cos(4θ)',
 circle:'r is always the same, so you get a circle.',spiral:'It never closes, so it keeps turning.',grow:'r grows as θ grows, so you get a spiral.',pred:'Here you see r = cos(3θ). It has <b>3 petals</b>. Now change the 3 to a 4. How many petals will <b>r = cos(4θ)</b> have? Guess first.',petals:n=>n+' petals',predYes:'Your guess: 8. That is what happens!',predNo:n=>`Your guess: ${n}. Look, the flower has <b>8 petals</b>. A surprise!`,predWhy:'With an even number, the second half of the turn draws new petals. So 4 gives 2 × 4 = 8. With an odd number, it draws the same petals again. So 3 gives only 3.',predGo:'Now I grow my own flowers',heart:'This shape is called a cardioid. It looks like a heart!',one:'One loop only. This is a circle that goes through the middle.',
 odd:n=>`${n} is odd, so the flower has <b>${n} petals</b>.`,even:n=>`${n} is even, so the flower has 2 × ${n} = <b>${2*n} petals</b>.`,tips:n=>n===1?'This shape has one tip.':`This flower has <b>${n} tips</b>.`,
 what:'θ is the angle. r is how far you go from the middle.',task:n=>`Can you grow a flower with <b>${n} petals</b>?`,heartT:'Can you grow a <b>heart</b>? Hint: the two numbers in a + b·cos(θ) must be equal.',yes:'You did it!',all:'You solved every garden puzzle. Now grow your own!',col:n=>'Petal colour '+n,plant:'Plant it in my garden',saved:'Planted! It will stay in your garden.',full:'Your garden has 8 flowers. Take one out first.',out:'Take it out',mine:'My flowers',num:'Change this number'},
hi:{name:'समीकरण का बगीचा',sub:'समीकरण से फूल उगाओ',info:'एक समीकरण लिखो। उसी आकार का फूल उगेगा। एक संख्या बदलो और देखो क्या होता है!',open:'फूल उगाओ',map:'🌸 मेरा बगीचा',eq:'तुम्हारा समीकरण: r =',keys:'समीकरण के बटन',bad:'यह अभी समझ नहीं आया। यह लिखो: cos(4θ)',
 circle:'r हमेशा बराबर है, इसलिए गोला बना।',spiral:'यह कभी बंद नहीं होता, इसलिए घूमता रहता है।',grow:'θ बढ़ता है तो r भी बढ़ता है, इसलिए घुमावदार आकार बना।',pred:'यह r = cos(3θ) है। इसमें <b>3 पंखुड़ियाँ</b> हैं। अब 3 की जगह 4 रखो। <b>r = cos(4θ)</b> में कितनी पंखुड़ियाँ होंगी? पहले अंदाज़ा लगाओ।',petals:n=>n+' पंखुड़ियाँ',predYes:'तुम्हारा अंदाज़ा: 8। यही होता है!',predNo:n=>`तुम्हारा अंदाज़ा: ${n}। देखो, फूल में <b>8 पंखुड़ियाँ</b> हैं। है न हैरानी!`,predWhy:'सम संख्या हो तो चक्कर का दूसरा आधा नई पंखुड़ियाँ बनाता है। इसलिए 4 से 2 × 4 = 8। विषम संख्या हो तो वह वही पंखुड़ियाँ फिर बनाता है। इसलिए 3 से सिर्फ़ 3।',predGo:'अब मैं अपने फूल उगाऊँगा',heart:'इस आकार को कार्डिऑइड कहते हैं। यह दिल जैसा दिखता है!',one:'बस एक ही घेरा। यह बीच से गुज़रने वाला गोला है।',
 odd:n=>`${n} विषम है, इसलिए फूल में <b>${n} पंखुड़ियाँ</b> हैं।`,even:n=>`${n} सम है, इसलिए फूल में 2 × ${n} = <b>${2*n} पंखुड़ियाँ</b> हैं।`,tips:n=>n===1?'इस आकार का एक सिरा है।':`इस फूल के <b>${n} सिरे</b> हैं।`,
 what:'θ कोण है। r बीच से दूरी है।',task:n=>`क्या तुम <b>${n} पंखुड़ियों</b> वाला फूल उगा सकते हो?`,heartT:'क्या तुम <b>दिल</b> उगा सकते हो? इशारा: a + b·cos(θ) में दोनों संख्याएँ बराबर हों।',yes:'कर दिखाया!',all:'तुमने बगीचे की सारी पहेलियाँ हल कर लीं। अब अपना फूल उगाओ!',col:n=>'पंखुड़ी का रंग '+n,plant:'मेरे बगीचे में लगाओ',saved:'लग गया! यह तुम्हारे बगीचे में रहेगा।',full:'बगीचे में 8 फूल हैं। पहले एक निकालो।',out:'इसे निकालो',mine:'मेरे फूल',num:'यह संख्या बदलो'}};
Object.assign(WORDS.en,{awake:(n,x)=>`Bridge built! ${n} of 9 islands mastered. Next: ${x}`,letGo:(k,m)=>`Let go at x = ${k}. Now fly straight, slope ${+m.toFixed(2)}`});Object.assign(WORDS.hi,{awake:(n,x)=>`पुल बन गया! 9 में से ${n} टापुओं में महारत। अगला: ${x}`,letGo:(k,m)=>`x = ${k} पर छोड़ा। अब सीधी उड़ान, ढाल ${+m.toFixed(2)}`});
/* Seven tasks; the number of finished ones is saved. No example button gives away the task of the moment. */
const TASKS=[5,4,9,'heart',12,7,16],gw=()=>GW[lang];
let plants=[];try{const a=JSON.parse(store.get('garden')||'[]');if(Array.isArray(a))plants=a.filter(p=>p&&typeof p.e==='string'&&Garden.read(p.e)).slice(0,8).map(p=>({e:p.e,c:(p.c|0)%5}))}catch(e){}
let grown=null,bedG=null,taskN=clamp(+(store.get('gtask')||0)|0,0,TASKS.length),gE='2',gC=0,gAsk=store.get('gpred')!=='1',gSaid=0,gT=0,gOk='',gR=null;
function gardenSpot(z,x,s,y){const g=new THREE.Group;g.position.copy(V(x,s,y));g.rotation.y=-.75;z.add(g);Garden.bed(g);bedG=g;grown=null;drawBed();showFlower(true);blocks.push({x,s,r:2.05});return g}
function drawBed(){for(const o of[...bedG.children])if(o.slot){bedG.remove(o);Garden.free(o)}plants.forEach((p,i)=>{const[x,y,z,k]=Garden.SLOT[i],f=Garden.plant(Garden.read(p.e),p.c,1.5);f.grow(1);f.slot=true;f.position.set(x,y,z);f.scale.setScalar(k);f.rotation.y=(i-3.5)*-.10;bedG.add(f)})}
function showFlower(now){const E=Garden.read(gE);if(!E||!bedG)return;if(grown){bedG.remove(grown);Garden.free(grown)}grown=Garden.plant(E,gC,1.55);grown.position.set(0,.5,-.25);bedG.add(grown);gT=now?1:0;grown.grow(gT||.01)}
function gardenTick(dt){if(grown){if(gT<1){gT=Math.min(1,gT+dt/(calm?.3:1.5));grown.grow(gT)}grown.head.rotation.y=Math.sin(clock*.6)*.10;grown.head.rotation.x=-.12+Math.sin(clock*.45)*.04}}
function openGarden(p){rest('garden');found.add('garden');save();sideSync();p.g.visible=true;see(p.g.position.clone(),p.g.rotation.y,5.4,1.7);focus.k=3.2;$('gard').hidden=false;$('gi').value=Garden.nice(gE);if(taskN||plants.length)gAsk=false;if(gAsk){gE='cos(3θ)';$('gi').value=Garden.nice(gE);showFlower(true)}drawGarden(true);ui()}
function shutGarden(){focus=null;$('gard').hidden=true;$('gi').blur();mode='free';ui()}
function gardenSay(E){const w=gw(),h=Garden.shape(E),s=E.text(),n=Garden.rose(s);if(h.round)return w.circle;if(h.open)return /^\d*\.?\d*\*?θ$/.test(s.replace(/\s/g,''))?w.grow:w.spiral;if(Garden.heart(s))return w.heart;if(n===1)return w.one;if(n>1)return n%2?w.odd(n):w.even(n);return w.tips(h.petals)}
/* every: also draw the sliders again */
/* before the first task: look at one flower, then say what the next one will be. The rule comes after the guess. */
function gardenAsk(){const w=gw(),b=$('gpz'),mk=(t,x,c)=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=x;return e};$('gard').classList.toggle('ask',gAsk);b.hidden=!gAsk;if(!gAsk)return;
 if(!gSaid){b.replaceChildren(mk('p',w.pred),(()=>{const d=mk('div','','opts3');for(const n of[3,4,8,12]){const k=mk('button',w.petals(n));k.type='button';k.onclick=()=>{gSaid=n;gE='cos(4θ)';$('gi').value=Garden.nice(gE);Sound.play('look');showFlower();gT=0;drawGarden(true)};d.append(k)}return d})());return}
 const k=mk('button',w.predGo,'main');k.type='button';k.onclick=()=>{gAsk=false;store.set('gpred',1);gE='2';$('gi').value='2';Sound.play('click');gardenNew(true,true)};b.replaceChildren(mk('p',(gSaid===8?w.predYes:w.predNo(gSaid))),mk('p',w.predWhy),k)}
function drawGarden(every){gardenAsk();const w=gw(),E=Garden.read(gE);$('gn').textContent=w.name;$('gl').textContent=w.eq;$('gq').innerHTML=taskN<TASKS.length?(TASKS[taskN]==='heart'?w.heartT:w.task(TASKS[taskN])):w.all;
 $('gm').innerHTML=E?(gOk?'<b>'+gOk+'</b> ':'')+gardenSay(E):w.bad;$('gm').className=gOk?'ok':'';
 if(every){$('gs').replaceChildren(...(E?E.K.slice(0,3):[]).map((k,i)=>{const l=document.createElement('label'),b=document.createElement('b'),q=document.createElement('input'),whole=k.v%1===0;q.type='range';q.min=whole?1:0.1;q.max=whole?Math.max(12,k.v):Math.max(5,k.v);q.step=whole?1:.1;q.value=k.v;b.textContent=+k.v.toFixed(2);q.setAttribute('aria-label',w.num);l.append(b,q);q.oninput=()=>{const F=Garden.read(gE);if(!F||!F.K[i])return;F.K[i].v=+q.value;gE=F.text();b.textContent=+(+q.value).toFixed(2);$('gi').value=Garden.nice(gE);gardenNew(false)};return l}))}
 const at=plants.findIndex(p=>p.e===gE&&p.c===gC);$('gc').replaceChildren(...Garden.COL.map((c,i)=>{const b=document.createElement('button');b.style.background=c[0];b.setAttribute('aria-label',w.col(i+1));b.setAttribute('aria-pressed',i===gC);b.onclick=()=>{gC=i;Sound.play('click');showFlower(true);drawGarden()};return b}));
 $('gp').textContent=at>=0?w.out:w.plant;$('gp').disabled=!E;$('gf').hidden=!plants.length;$('gf').replaceChildren(...plants.map(p=>{const b=document.createElement('button');b.textContent=Garden.nice(p.e);b.style.borderColor=Garden.COL[p.c][0];b.setAttribute('aria-label',w.mine+': '+Garden.nice(p.e));b.onclick=()=>{gE=p.e;gC=p.c;$('gi').value=Garden.nice(gE);Sound.play('click');gardenNew(true,true)};return b}))}
/* a new equation: grow it, and see if it answers the question */
function gardenNew(every,look){gOk='';const E=Garden.read(gE);if(E){showFlower(!every);if(every)gT=0;const h=Garden.shape(E),w=TASKS[taskN],n=Garden.rose(E.text());if(!look&&taskN<TASKS.length&&(w==='heart'?Garden.heart(E.text()):!h.round&&!h.open&&h.petals===w)){taskN++;store.set('gtask',taskN);drawEx();gOk=gw().yes;Sound.play('right');confetti(bedG.position.clone().add(new THREE.Vector3(0,2.6,0)));if(pi)pi.jump=1.6}else if(every)Sound.play('look')}drawGarden(every)}
$('gi').oninput=()=>{gE=$('gi').value;clearTimeout(gR);const go=()=>gardenNew(true);if(TEST)go();else gR=setTimeout(go,350)};
$('gk').replaceChildren(...['θ','sin(','cos(','+','−','·','/','^','(',')','⌫'].map(k=>{const b=document.createElement('button');b.type='button';b.textContent=k.replace(/(n|s)\($/,'$1');b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{const i=$('gi');let a=i.selectionStart??i.value.length,z=i.selectionEnd??a;if(k==='⌫'){if(a===z&&a)a--;i.value=i.value.slice(0,a)+i.value.slice(z);i.setSelectionRange(a,a)}else{i.value=i.value.slice(0,a)+k+i.value.slice(z);i.setSelectionRange(a+k.length,a+k.length)}i.oninput()};return b}));
const drawEx=()=>$('gx').replaceChildren(...['2','cos(3θ)','2 + cos(θ)','2 + sin(8θ)','cos(5θ/3)','3 + 2cos(6θ)','θ'].filter(k=>{const s=Garden.shape(Garden.read(k));return taskN>=TASKS.length||s.round||s.open||s.petals!==TASKS[taskN]}).map(k=>{const b=document.createElement('button');b.textContent=Garden.nice(k);b.onclick=()=>{gE=k;$('gi').value=Garden.nice(k);Sound.play('click');gardenNew(true,true)};return b}));drawEx();
$('gp').onclick=()=>{const i=plants.findIndex(p=>p.e===gE&&p.c===gC);if(i>=0)plants.splice(i,1);else if(plants.length>=8)return toast(gw().full);else{plants.push({e:gE,c:gC});toast(gw().saved);Sound.play('card')}store.set('garden',JSON.stringify(plants));drawBed();drawGarden()};
$('gz').onclick=shutGarden;

function travelTo(p){p.off=false;const l=Math.hypot(p.x,p.s-IS[p.i].s);me.x=p.x*(1-3/l);me.s=IS[p.i].s+(p.s-IS[p.i].s)*(1-3/l);me.y=IS[p.i].y;me.h=cam.yaw=Math.atan2(p.x-me.x,p.s-me.s);cam.pos=null;me.walk=null;openGarden(p)}
/* ---------- Touch and change ---------- */
function openLab(p){const D=Labs[p.id];if(!D||!p.g)return;rest('lab');const g=new THREE.Group;g.position.copy(p.g.position);g.rotation.copy(p.g.rotation);p.z.add(g);p.g.visible=false;lab={p,g,D,v:D.sl.map(s=>s[3]),ok:false};lab.api=D.make(g);lab.api.set(lab.v);see(g.position,g.rotation.y,6.2,1.8);$('lab').hidden=false;drawLab();ui()}
function drawLab(){const D=lab.D,L=LABW[lang][lab.p.id];$('ln').textContent=t.obj[lab.p.id][0];$('lg').textContent=L.g;$('lf').textContent=t.obj[lab.p.id][1];$('lx').replaceChildren(...D.sl.map((s,i)=>{const w=document.createElement('label'),a=document.createElement('span'),b=document.createElement('b'),r=document.createElement('input');a.textContent=L.s[i];r.type='range';r.min=s[0];r.max=s[1];r.step=s[2];r.value=lab.v[i];const f=()=>{const F=Extra.FM[lab.p.id];b.textContent=F?F[i](lab.v[i]):(L.fm?L.fm(lab.v[i]):lab.v[i])+(L.u||'')};f();r.oninput=()=>{lab.v[i]=+r.value;f();lab.api.set(lab.v);Sound.play('slide',(lab.v[i]-s[0])/(s[1]-s[0]));readLab()};w.append(a,b,r);return w}));readLab()}
function readLab(){const L=LABW[lang][lab.p.id],k='lab:'+lab.p.id;$('lr').innerHTML=L.r(lab.v);if(lab.D.goal(lab.v)&&!lab.ok){lab.ok=true;if(!found.has(k)){found.add(k);save();Q_.pay(k,'lab')}Sound.play('right');{const q=leadLab(lab.p.id);if(q>=0)Q_.labDone(q)}confetti(lab.g.position.clone().add(new THREE.Vector3(0,3,0)))}const m=$('lk');m.hidden=!lab.ok;m.innerHTML='<b>'+t.foundIt+'</b> '+L.ok;$('lt').textContent=(found.has(k)?'✓ ':'')+t.try_;const q=leadLab(lab.p.id);$('lnx').hidden=!(lab.ok&&q>=0&&Save.at(q)===3);$('lnx').textContent=QW[lang].seeWhy}
function shutLab(){if(!lab)return;lab.p.z.remove(lab.g);disposeAll(lab.g);lab.p.g.visible=true;lab=null;focus=null;$('lab').hidden=true;mode='free';ui()}$('lz').onclick=shutLab;
/* ---------- One target at a time ----------
   The prompt, the E key and the gold ring always mean the same thing: tg. Every person and thing gets a score from its distance, the
   direction the player looks, and what the player has to do now. The lowest score wins. The target that is already there keeps a small
   advantage, so the words do not jump, and equal scores are decided by the order in the list, so the answer is always the same. */
let tg=null,tgHeld=null,ring=null;
const BODY={who:.35,host:.35,toy:.72,note:.5,gate:.4,garden:2.05,ride:1.05,pass:2.3},bodyOf=p=>BODY[p.k]||Math.max(.5,(p.b||1)-.35);
const reachOf=p=>p.k==='who'||p.k==='host'?2.4:p.k==='gate'?1.7:p.k==='obj'?2.3:1.75;
const closed=p=>!!p.off||p.k==='num'||roam&&(p.k==='gate'||p.k==='pass')||p.k==='gate'&&Save.mastered(p.i);
function tgScore(p,g){if(closed(p)||Math.abs(p.y-me.y)>1)return null;const dx=p.x-me.x,ds=p.s-me.s,gap=Math.max(0,Math.hypot(dx,ds)-bodyOf(p));if(gap>reachOf(p)+(p===tg?.25:0))return null;
 const a=turn(cam.yaw,Math.atan2(dx,ds));return gap+.9*(1-Math.cos(a))-(p===g?1:0)-(p.k==='who'||p.k==='host'?.5:0)-(p===tg?.45:0)}
function pickTarget(){if(mode!=='free'||info||me.walk&&me.walk.to)return null;const g=obj().p;let best=null,bs=1e9;for(const L of[spots,toys])for(const p of L){const s=tgScore(p,g);if(s!==null&&s<bs-1e-6){bs=s;best=p}}return best}
const promptText=p=>{const n=spotText(p)[0];return SETW[lang].pr(p,n)};
function setPrompt(p){const b=$('pr');tg=p;const w=p?promptText(p):'',k=p?p.k:'';if(b.dataset.w!==w||b.dataset.k!==k){b.dataset.w=w;b.dataset.k=k;const i=document.createElement('i'),s=document.createElement('span'),e=document.createElement('kbd');s.textContent=w;e.textContent='E';b.replaceChildren(i,s,e)}b.hidden=!p}
/* while a finger is on the prompt, its target stays: what you press is what opens */
$('pr').addEventListener('pointerdown',()=>{tgHeld=tg});for(const e of['pointerup','pointercancel','pointerleave'])$('pr').addEventListener(e,()=>setTimeout(()=>{tgHeld=null},0));
function act_(){const p=tgHeld||tg;tgHeld=null;if(!p||mode!=='free')return;Sound.play('click');openSpot(p)}
$('pr').onclick=act_;
function ringTick(){const p=mode==='free'?tg:null;if(!ring){ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,56),new THREE.MeshBasicMaterial({color:'#ffc629',transparent:true,opacity:.95,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));ring.rotation.x=-Math.PI/2;scene.add(ring)}ring.visible=!!p;if(p){const r=bodyOf(p)+.32+(calm?0:Math.sin(clock*4)*.025);ring.position.copy(V(p.x,p.s,p.y+.06));ring.scale.setScalar(r)}}
function look(dt){const n=spots.find(p=>p.k==='num'&&!p.off&&!found.has('num:'+p.id)&&Math.abs(p.y-me.y)<1&&Math.hypot(p.x-me.x,p.s-me.s)<1.5);if(n&&n!==info){hush();showInfo(n)}
 if(info){const d=Math.hypot(info.x-me.x,info.s-me.s);if(d>(info.k==='num'?2.4:Math.max(info.r,bodyOf(info)+2)+.5))hideInfo()}
 if(!tgHeld)setPrompt(pickTarget());if(talkT>0)talkT-=dt}
/* Side things wait until the idea of the island is clear: first one teacher, one experiment, one gate. They come when the lesson is done,
   and stay for everybody who has already met them. */
let sideK='';const side=p=>p.k==='toy'||p.k==='note'||p.k==='garden'||p.k==='ride'||p.k==='num'||p.k==='who'&&leadOf(p.id)<0||p.k==='obj'&&leadLab(p.id)<0&&p.id!=='sundial';
function sideSync(say){const k=[stage,roam,cur(),...IS.slice(0,9).map((_,i)=>Save.at(i)>4?1:0),found.size].join();if(k===sideK&&!say)return;sideK=k;let more=false;const here=isleAt(me.s);for(const L of[spots,toys])for(const p of L){if(!side(p))continue;const was=p.off;p.off=!(roam||Save.at(p.i)>4||Save.mastered(p.i)||found.has(p.k+':'+p.id)||p.k==='obj'&&found.has('lab:'+p.id)||p.k==='garden'&&(found.has('garden')||plants.length));if(p.g&&p.k!=='toy')p.g.visible=!p.off;if(was&&!p.off&&p.i===here&&p.k!=='num')more=true}
 if(more&&mode==='free'&&!roam)toast(N3().more,6)}
/* things that are hidden do not stand in the way */
function linkBlocks(){for(const L of[spots,toys])for(const p of L)if(side(p))for(const b of blocks)if(Math.abs(b.x-p.x)<.06&&Math.abs(b.s-p.s)<.06)b.p=p}
const FRU=new THREE.Frustum,FM=new THREE.Matrix4,FS=new THREE.Sphere,inSight=(x,y,s,r)=>{FS.center.set(x,y,-s);FS.radius=r;return FRU.intersectsSphere(FS)};
/* phones: a soft round shadow under the player, Pi and the fox */
const blobs=[];function blob(k,o,x,s,y,w){let b=blobs[k];if(!b){if(!blobs.t){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(20,16,14,.55)');g.addColorStop(1,'rgba(20,16,14,0)');q.fillStyle=g;q.fillRect(0,0,64,64);blobs.t=new THREE.CanvasTexture(c)}b=blobs[k]=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobs.t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));b.rotation.x=-Math.PI/2;scene.add(b)}b.visible=!!o&&o.visible&&y!==null;if(b.visible){b.position.set(x,y+.035,-s);b.scale.setScalar(w)}}
function castOff(o){if(o&&!o.userData.co){o.userData.co=1;o.traverse(q=>{q.castShadow=false})}}
function blobTick(){const g=(x,s,y)=>{const v=ground(x,s);return v===null?y:Math.min(v,y+.2)};castOff(avatar.root);blob(0,intro?null:avatar.root,me.x,me.s,g(me.x,me.s,me.y),1.15);if(pi){castOff(pi.root);blob(1,intro?null:pi.root,pi.x,pi.s,g(pi.x,pi.s,pi.y),1)}if(fox){castOff(fox.root);const f=fox.root.position;blob(2,fox.root,f.x,-f.z,g(f.x,-f.z,f.y),.8)}}
function crowd(dt){if(LITE)FRU.setFromProjectionMatrix(FM.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));const LP=lips(dt);{const c=info&&info.k==='who'&&opened===info&&mode==='free'&&me.mv<.05&&!me.walk&&!drag&&!(stick.x||stick.y)&&!keys.u&&!keys.d;still=c?still+dt:0;const on=still>.7;if(on&&(!chat||chat.id!==info.id))chat={p:V(info.x,info.s,info.y),a:Math.atan2(me.x-info.x,info.s-me.s)+.12,d:2.9,up:1.2,id:info.id};else if(!on)chat=null;$('info').classList.toggle('chat',!!chat)}let made=false;for(const p of spots){const d=Math.hypot(p.x-me.x,p.s-me.s);if(p.f&&d<60)p.f(clock);if(p.k!=='who'&&p.k!=='host')continue;let h=people[p.id];if(!h){if(d>70||made||mode==='busy'&&!TEST)continue;h=people[p.id]=Human(p.id);made=true}if(h.root.parent!==zones.find(z=>z.i===p.i&&!z.lv).g){zones.find(z=>z.i===p.i&&!z.lv).g.add(h.root);h.root.position.copy(V(p.x,p.s,p.y));h.root.rotation.y=Math.PI+p.face}
  h.root.visible=(mode!=='host'||p.k==='host')&&!p.off&&d<(LITE?31:62)&&(!LITE||inSight(p.x,p.y+1,p.s,1.3))&&(mode!=='intro'||!!intro&&intro.flying)&&mode!=='lab'&&!(mode==='quiz'&&p!==quiz.p)&&!(mode==='learn'&&lessonWho&&p.id!==lessonWho);if(d>34||LITE&&d>9&&!h.root.visible)continue;if(d>30)h.met=0;const near=d<7&&mode!=='intro',dx=me.x-p.x,ds=me.s-p.s,to=near?Math.atan2(dx,-ds):Math.PI+p.face,f=turn(h.root.rotation.y,to);
  /* far away: fewer hairs and fewer steps of movement */
  const de=Math.hypot(eye.position.x-p.x,-eye.position.z-p.s);hairs(h,de,HK[Q]);h.dt=(h.dt||0)+dt;if(de>26&&!TEST&&(h.fr=(h.fr||0)+1)%(de>40?5:3))continue;dt=h.dt;h.dt=0;
  /* the eyes find the player first, then the head, then the body with small steps */
  if(Math.abs(f)>.42)h.tn=1;if(Math.abs(f)<.05)h.tn=0;const sp=h.tn?clamp(f*2.4,-2,2):0;h.root.rotation.y+=Math.abs(sp*dt)>Math.abs(f)?f:sp*dt;h.tw=mix(h.tw||0,Math.abs(sp)>.3?.2:0,Math.min(1,dt*6));
  const g=turn(h.root.rotation.y,to),ly=near?clamp(g*.8,-.62,.62):0;h.look.on=near;h.look.y=mix(h.look.y,ly,Math.min(1,dt*3.5));h.look.x=mix(h.look.x,near?-.03:0,Math.min(1,dt*4));h.look.ey=near?clamp(g-h.look.y,-.42,.42):0;h.look.ex=near?.03:0;h.talking=(info===p||mode==='host'&&p.k==='host'||mode==='quiz'&&quiz.p===p||mode==='learn'&&lessonWho===p.id)&&talkT>0;h.lean=h.talking||mode==='quiz'&&quiz.p===p||mode==='learn'&&lessonWho===p.id?1:near?.35:0;if(near&&!h.met){h.met=1;const k=GREET[p.id];if(k&&h.root.visible)act(h,k,2.4);else h.wave=2.4}
  /* nobody near: look around now and then, and at the landmark */
  if(!near){if((h.lt=(h.lt??Math.random()*4)-dt)<0){h.lt=2.5+Math.random()*4.5;h.ly=Math.random()<.3?0:(Math.random()-.5)*1.15}h.look.y=mix(h.look.y,h.ly||0,Math.min(1,dt*1.6))}
  /* while speaking: now and then one clear gesture */
  if(h.talking&&!h.act&&h.wave<=0&&(h.gt=(h.gt??2.5)-dt)<0){h.gt=4+Math.random()*4;act(h,TALKS[Math.random()*TALKS.length|0],1.9+Math.random()*1.2)}
  /* what the hands do while nobody speaks */
  if(h.talking&&h.act&&IDLE.includes(h.act.k))h.act.d=0;if(!h.talking&&!h.act&&h.wave<=0&&(h.nx=(h.nx??1.5+Math.random()*4)-dt)<0){h.nx=2+Math.random()*5;const q=mode==='quiz'&&quiz.p===p||mode==='learn'&&lessonWho===p.id;act(h,q||Math.random()<.4?'chin':'belly',q?30:5+Math.random()*5)}
  if(mode==='host'&&p.k==='host'){
   h.root.rotation.y=focus.a;h.look.x=-.035;h.look.y=0;h.look.ex=-.012;h.look.ey=0;h.wave=0;h.lean=.12;
  }
  h.lip=h.talking&&mode!=='quiz'?mix(h.lip||0,LP,Math.min(1,dt*24)):null;if(h.lip!==null){const q=h.ls||(h.ls=[0,0,0]),e=Math.min(1,dt*20);for(let i=0;i<3;i++)q[i]=mix(q[i],LS[i],e)}pose(h,h.tw,dt)}}
const IDLE=['chin','belly'],TALKS=['point','size','hint','heart','size'],GREET={brahmagupta:'namaste',aryabhata:'namaste',ramanujan:'namaste',host:'namaste',anupam:'namaste',khwarizmi:'heart',euler:'heart'},HK=[1,1,.75,.45];
/* everyone who is near claps */
const rightO=(h,big)=>{h.nod=1.1;h.feel(big?'joy':'happy',big?4:3);act(h,'clap',big?4:2.3)},wrongO=h=>{h.feel('kind',4);act(h,'hint',2.6)};
function cheer(){if(avatar)avatar.feel('joy',4.5);for(const p of spots){const h=people[p.id];if(h&&(p.k==='who'||p.k==='host')&&h.root.visible&&Math.hypot(p.x-me.x,p.s-me.s)<34){h.feel('joy',4.5+Math.random());act(h,'clap',2.6+Math.random())}}}

/* Floating names with how many steps away */
const L=Array.from({length:7},()=>{const d=document.createElement('div');d.className='lb';const a=document.createElement('b'),b=document.createElement('span');d.append(a,b);$('labels').append(d);return{d,a,b,k:''}}),pv=new THREE.Vector3;
/* First the goal, then the target, then at most two quiet names near the player. A name that would cover another one is left out. */
const KIND={who:'who',host:'who',gate:'gate'};
function names(){let n=0;const used=[],put=(txt,sub,x,s,y,cls,p)=>{if(n>=L.length)return;pv.copy(V(x,s,y));pv.project(eye);if(pv.z>1||Math.abs(pv.x)>1.02||Math.abs(pv.y)>1)return;const o=L[n],k=txt+'|'+sub+cls;if(o.k!==k){o.k=k;o.a.textContent=txt;o.b.textContent=sub;o.d.className='lb '+cls;o.d.hidden=false;o.w=o.d.offsetWidth;o.h=o.d.offsetHeight}else if(!o.w||o.w<2){o.d.hidden=false;o.w=o.d.offsetWidth;o.h=o.d.offsetHeight}
  const w=o.w/2,px=clamp((pv.x*.5+.5)*W,w+6,Math.max(w+6,W-w-6))|0,py=((.5-pv.y*.5)*H)|0,main=/goal|on/.test(cls),top=py-o.h;if(top<(main?labTop:labTop+20)||py>H-60||used.some(r=>px-w<r[2]+8&&px+w>r[0]-8&&top<r[3]+6&&py>r[1]-6)){if(!main||used.length){o.d.hidden=true;return}}
  n++;used.push([px-w,top,px+w,py]);o.p=p||null;o.d.style.transform=`translate(${px}px,${Math.max(py,labTop+o.h)}px) translate(-50%,-100%)`;o.d.hidden=false};
 if(mode==='free'){const g=obj(),gp=g.p||{goal:1,x:g.x,s:g.s,y:g.y,k:'goal'},d=Math.hypot(g.x-me.x,g.s-me.s);
  if(!g.free&&d>2.6)put(g.p?spotText(g.p)[0]:g.t,t.steps(Math.round(d)),g.p?g.p.x:g.x,g.p?g.p.s:g.s,g.p?g.p.y+(g.p.h||2)+.3:g.y+2.7,'goal',gp);
  if(tg&&(tg!==g.p||d<=2.6))put(spotText(tg)[0],'',tg.x,tg.s,tg.y+tg.h+.15,'on '+(KIND[tg.k]||'thing'),tg);
  const q=[];for(const L_ of[spots,toys])for(const p of L_){if(p===info||p===g.p||p===tg||closed(p)||!roam&&p.k==='gate'&&Save.at(p.i)<5)continue;const e=Math.hypot(p.x-me.x,p.s-me.s);if(e<(p.k==='who'||p.k==='host'?13:9)&&Math.abs(p.y-me.y)<2)q.push([e,p])}q.sort((a,b)=>a[0]-b[0]);if(!info&&!coach)for(const[,p]of q.slice(0,2))put(spotText(p)[0],'',p.x,p.s,p.y+p.h+(p.k==='obj'?.35:0),'dim '+(KIND[p.k]||'thing'),p)}
 for(;n<L.length;n++)L[n].d.hidden=true}
let labTop=70;
/* ---------- The way to the goal: small gold steps on the ground, from the player to the yellow light ---------- */
const ROUTE=16;let route=null,routeT=0;
function routeTick(dt){if(!route){route=new THREE.InstancedMesh(new THREE.CircleGeometry(.13,20),new THREE.MeshBasicMaterial({color:'#ffcf3a',transparent:true,opacity:.92,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),ROUTE);route.frustumCulled=false;route.count=0;scene.add(route)}
 const o=obj();route.visible=mode==='free'&&compass&&!roam&&!o.free&&!info;if(!route.visible||(routeT-=dt)>0)return;routeT=.2;const P=wayTo(o),M=new THREE.Matrix4,q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),e=new THREE.Vector3;route.count=Math.min(ROUTE,P.length);for(let i=0;i<route.count;i++){const[x,s,y]=P[i],k=1-.45*i/ROUTE;M.compose(V(x,s,y+.05),q,e.set(k,k,k));route.setMatrixAt(i,M)}route.instanceMatrix.needsUpdate=true}
/* walks from the player to o with short steps, round the things that stand in the way; over a bridge it stays in the middle */
function wayTo(o){const out=[],here=IS.find(I=>Math.hypot(me.x,me.s-I.s)<=I.r),there=IS.find(I=>Math.hypot(o.x,o.s-I.s)<=I.r),far=here!==there,dir=Math.sign(o.s-me.s)||1;let x=me.x,s=me.s,y=me.y,sd=1,gone=0;
 const at=(a,b)=>{const g=ground(a,b);if(g===null||Math.abs(g-y)>.6)return null;for(const k of blocks)if(!(k.low&&y>k.low)&&!(k.p&&k.p.off)&&Math.hypot(a-k.x,b-k.s)<k.r+.3&&Math.hypot(a-k.x,b-k.s)<Math.hypot(x-k.x,s-k.s))return null;return g};
 for(let i=0;i<80&&out.length<ROUTE;i++){let tx=o.x,ts=o.s;if(far&&(Math.abs(o.s-s)>there?.r||!there)){tx=0;ts=s+dir*(Math.abs(x)>.4?2.2:3)}const dx=tx-x,ds=ts-s,l=Math.hypot(dx,ds);if(!far&&l<.55||far&&Math.hypot(o.x-x,o.s-s)<.55)break;const h=Math.atan2(dx,ds),st=.35,T=[0,.5*sd,-.5*sd,1*sd,-1*sd,1.5*sd,-1.5*sd,2*sd];let ok=null,a=0;for(const q of T){const nx=x+Math.sin(h+q)*st,ns=s+Math.cos(h+q)*st;ok=at(nx,ns);if(ok!==null){a=q;x=nx;s=ns;y=ok;break}}if(ok===null)break;if(a)sd=Math.sign(a);if((gone+=st)>=(out.length?.98:1.0)){gone=0;out.push([x,s,y])}}return out}

/* ---------- The end ---------- */
function firework(){const n=190,k=[2,3,4,5][Math.random()*4|0],v=[],p=new Float32Array(n*3),R=3.5+Math.random()*3,o=V((Math.random()-.5)*34,L8.s-52+Math.random()*16,L8.y+7+Math.random()*9);for(let i=0;i<n;i++){const a=i/n*6.2832,r=Math.cos(k*a)*R;v.push([Math.cos(a)*r,Math.sin(a)*r])}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.PointsMaterial({color:['#ffd35a','#ff7a5a','#8ff0e6','#ffffff'][Math.random()*4|0],size:.3,transparent:true,depthWrite:false,fog:false,toneMapped:false}),d=new THREE.Points(g,m);d.frustumCulled=false;d.position.copy(o);world.add(d);Sound.play('pop');run(2.4,q=>{const e=1-(1-q)**3;for(let i=0;i<n;i++){p[i*3]=v[i][0]*e;p[i*3+1]=v[i][1]*e-q*q*1.6}g.attributes.position.needsUpdate=true;m.opacity=1-q*q},()=>{world.remove(d);g.dispose()})}
/* ---------- Free roam: the whole world is open, without puzzles. It works on a copy, so points, cards and islands of the adventure never change. ---------- */
let kept=null,wantRoam=false;
/* steps for a steep way, planks for an easy one */
function walkway(s0,y0,R,m,p){if(Math.abs(m)<.6)return bridge(s0,y0,R,m,p);const n=Math.ceil(Math.max(R/.36,Math.abs(R*m)/.3)),d=R/n;for(let i=0;i<n;i++)mesh(box(2.2,.09,d+.1),i%3?wood:wood2,0,y0+m*d*(i+.5)-.05,s0+d*(i+.5),p);
 for(const x of[-1.12,1.12]){rod(p,V(x,s0,y0-.16),V(x,s0+R,y0+R*m-.16),.07,wood2);rod(p,V(x,s0,y0+1),V(x,s0+R,y0+R*m+1),.035,wood2);for(let i=0;i<=R;i+=2)mesh(cyl(.045,.05,1.1,8),wood2,x,y0+i*m+.45,s0+i,p)}strip(s0,s0+R,y0,y0+R*m)}
/* a way to walk over every gap. Slope, light and parabola get the bridge of their puzzle; the rides get one of their own, always along the maths line of that place */
function openWay(l,built){const q=new THREE.Group;l.p.add(q);wayFor(l,built,q);/* a few large pieces are lighter for a phone than a hundred planks */Nature.fuse(q)}
function wayFor(l,built,p){const{i,e,y}=l,g=G[i];if(!built&&l.done)l.done(p);if(i===0||i===3)return;
 /* a low parabola to the small island; its top is in the middle of the jump, like in the puzzle */
 if(i===4){const L=g.D-2,c=6.4/(L*L),f=x=>c*x*(L-x),n=Math.round(L*2);for(let k=0;k<n;k++){const x=(k+.5)*L/n,b=mesh(box(2.25,.09,L/n*.94),k%3?wood:wood2,0,y+f(x)-.05,e+x,p);b.rotation.x=Math.atan(c*(L-2*x))}
  for(const x of[-1.12,1.12])for(const h of[-.13,.98]){const C=[];for(let k=0;k<=24;k++)C.push(V(x,e+L*k/24,y+f(L*k/24)+h));const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C),40,h<0?.07:.04,8),h<0?wood2:mats.red);o.castShadow=true;p.add(o)}for(let q=0;q<=L;q+=2)for(const x of[-1.12,1.12])mesh(cyl(.045,.05,1.1,8),wood2,x,y+f(q)+.45,e+q,p);
  strips.push({s0:e,s1:e+L,y0:y,y1:y,w:1,f:x=>y+f(x)});return}
 if(i<7)return walkway(e,y,l.gap,l.rise/l.gap,p);
 /* on the curve up to the touching point, then on its tangent */
 const f=x=>x*x/g.K,R=l.gap,n=strips.length;l.cut();walkway(e+g.x,y+f(g.x),g.l,g.m,p);strips.length=n;strips.push({s0:e,s1:e+R,y0:y,y1:y+l.rise,w:1,f:x=>y+(x<g.x?f(x):f(g.x)+g.m*(x-g.x))})}
function setRoam(on){if(on===roam)return;hideInfo();hush();stopStick();me.walk=null;me.mv=0;focus=chat=null;toyOn=null;setPrompt(null);
 if(on){kept={stage,found:[...found],cards:{...cards},hall:!!hallO};save();roam=true;Save.play(true);found.clear();for(const k in cards)delete cards[k];stage=NL+1;for(const l of LV)openWay(l,l.i<kept.stage);
  if(hallO)hallO.light(9);else raiseHall(false);for(const q of gates)if(q){q.n=5;q.gems(5);q.open(1,true)}$('tip').hidden=true;setStage()}
 else{const k=kept,at=IS.findIndex(I=>Math.hypot(me.x,me.s-I.s)<I.r-.3);kept=null;found.clear();for(const x of k.found)found.add(x);for(const x in cards)delete cards[x];Object.assign(cards,k.cards);Save.play(false);roam=false;build(k.stage);hallCheck();
  const last=Math.max(Math.min(8,k.stage),reach());if(at<0||at>last)place(Math.min(8,k.stage));shut=true}
 document.body.classList.toggle('roam',on);cam.pos=null;aim();words();ui()}
/* the change happens behind a short curtain, so that nothing jumps or stops on a phone */
let turning=false;async function switchRoam(on){if(turning||mode!=='free'&&mode!=='pause')return;turning=true;$('setc').hidden=true;mode='busy';ui();const w=SETW[lang],f=$('fade'),wait=ms=>new Promise(r=>setTimeout(r,ms));f.textContent=on?w.roamGo:w.roamBack;f.className='curtain';f.hidden=false;Sound.play('whoosh');await wait(TEST?0:320);
 try{setRoam(on);if(LITE)await warm();mode='free';ui();tick(.02)}finally{mode='free';ui();f.className='';await wait(TEST?0:350);f.hidden=true;turning=false}toast(on?w.roamOn:w.roamOff,7)}
$('roam').onclick=()=>switchRoam(!roam);$('roam2').onclick=()=>switchRoam(!roam);
function win(){stage=NL+1;hideInfo();setStage();me.walk=null;{me.h=Math.PI;me.x=0;me.s=L8.ramp+L8.rl+.5;me.y=L8.y+L8.rh;cam.yaw=Math.PI}mode='win';avatar.wave=2.4;if(pi){pi.jump=7;pi.wave=7}Sound.play('win');$('win').hidden=false;words();ui();for(let i=0;i<(calm?3:18);i++)run(.8+i*.75,()=>{},()=>stage===NL+1&&firework())}

/* ---------- Sound ---------- */
const beep=(f,d)=>Sound.beep(f,d);
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{Sound.wake();Sound.place()},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();hearBtn()}Sound.set(snd>0&&!document.hidden,snd>1)});Sound.set(snd>0,snd>1);

/* ---------- Screen text ---------- */
function mapCount(){$('mp').querySelector('span').textContent=t.map;$('cb').querySelector('span').textContent=t.cards;$('mp').setAttribute('aria-label',t.map);$('cb').setAttribute('aria-label',t.cards);Q_.hud()}
let goalT='';const roamText=()=>{let b=0,d=1e9;IS.forEach((I,i)=>{const q=Math.abs(I.s-me.s);if(q<d){d=q;b=i}});return SETW[lang].roamN+' · '+(b<9?(b+1)+'. '+Q_.name(b):MAPW[lang].hall)};function goalText(){const o=obj(),d=Math.round(Math.hypot(me.x-o.x,o.s-me.s)),s=roam?roamText():o.free?t.free:o.t;if(s!==goalT){goalT=s;$('goalt').textContent=s;requestAnimationFrame(()=>{labTop=Math.max(60,$('goal').getBoundingClientRect().bottom+6)})}const e=roam||o.free?'':t.steps(d);if($('goald').textContent!==e)$('goald').textContent=e
 if(compass&&!o.free){const a=turn(cam.yaw,Math.atan2(o.x-me.x,o.s-me.s)),k=Math.round(a*14);if(k!==arrK){arrK=k;$('goal').firstElementChild.style.transform='rotate('+(a*57.3)+'deg)'}}}
let arrK=null;
function words(){t=WORDS[lang];document.documentElement.lang=lang;$('lang').textContent=t.other;$('t0').textContent=t.h1;$('t1').textContent=t.intro;$('go').textContent=stage>8?t.done:stage>0?t.cont(stage+1):t.play;$('g0').setAttribute('aria-label',t.boy);$('g1').setAttribute('aria-label',t.girl);$('chg').textContent=t.chg;$('mine').textContent=t.mine;$('bk').setAttribute('aria-label',t.back);$('nick').setAttribute('aria-label',t.enter);$('nick').placeholder=t.enter;$('tag').textContent=t.tag;$('tag').hidden=stage>0&&stage<9;trkK='';onI=-1;coachDraw();names2();$('rg').textContent=SETW[lang].roamB;if(intro)intro.text();voBtn();setWords();$('st').textContent='🔊 '+t.test;$('tip').textContent=t.tip;mapCount();goalT='';hearBtn();
 const p=PT(stage);if(p&&G){$('pc').textContent=t.lvl(stage+1)+' · '+p.c;$('pt').textContent=p.t;$('pq').innerHTML=p.q(G[stage]);p.u.forEach((u,i)=>$('u'+i).textContent=u);$('act').textContent=$('act').dataset.k==='next'?p.next:p.b}
 $('wt').textContent=t.win;$('wd').textContent=t.did;$('wl').innerHTML=LESSONS.map(l=>LT(l.name)).map(x=>`<li>${x}</li>`).join('');$('wj').textContent=t.jai;$('stay').textContent=t.stay;$('again').textContent=t.again}
/* the mode decides which buttons are on the screen. tick() watches it, so a panel that closes can never leave the buttons hidden. */
let uiM='';function ui(){uiM=mode;const f=mode==='free';$('set').hidden=!f;$('set').textContent='⚙';$('dirb').hidden=!f||!clean;$('stick').hidden=!f;$('goal').hidden=!f;$('mp').hidden=!f;$('cb').hidden=!f||roam;$('roam').hidden=!f||!!show||!roam;$('goal').classList.toggle('roam',roam);$('lang').hidden=!intro;$('goal').classList.toggle('noarr',!compass||roam);if(!f)$('tip').hidden=true;$('labels').hidden=!f}
let tt=0;function toast(s,L=5,c=''){$('toast').className=c;$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,L*1000)}
/* ---------- Settings: a pause, sound, graphics, clean view ---------- */
const SETW={en:{roamN:'Free roam',roamB:'🧭 Free roam',roamP:'🧩 Puzzles',roamGo:'Building every bridge…',roamBack:'Back to your adventure…',roamOn:'Free roam: every bridge is built. Walk, touch and explore. Your points and islands stay as they are.',roamOff:'Puzzles are back. Your points and islands are just as you left them.',t:'Paused',set:'Settings and pause',g:'Graphics',q:['Auto','Low','Medium','High'],sky:'Sky',kinds:['Day','Sunset','Night','Rain'],ck:'Clock in challenges',cks:['On','No ticking','Off'],rfx:'Falling rain',cmp:'Arrow to the goal',rst:'Start again from zero',sure:'Sure? All points and cards go. Tap again.',v:'Volume',vo:['🔇 Voices off','🔊 Voices on'],clean:'Clean view',two:'Both languages',less:'Less movement',home:'Start page',rep:'▶ Film',beg:'Begin',skp:'Skip intro',n:(a,q)=>a==='auto'?'Auto lowers the picture quality when your device gets slow. Now: '+['high','medium','low','lowest'][q]+'.':a==='low'?'Low is best for older phones.':a==='mid'?'Medium is good for most phones.':'High is best for a strong laptop.',k:'Keys: arrows walk, E opens, M map, J passport, V clean view, P pause.',cl:'Clean view is on. Tap ⚙ to turn it off.',near:n=>n+' steps',
  pr:(p,n)=>p.k==='boss'?Boss.W.en.pr:p.k==='who'?'Talk to '+n:p.k==='host'?'Talk to '+n:p.k==='ride'?'Look at the balloon':p.k==='garden'?'Look at the garden':p.k==='gate'?'Look at the gate':p.k==='pass'?'Open the passport house':p.k==='note'?'Read the notebook':p.k==='toy'?p.pr.en:'Explore: '+n,film:['Far out at sea, there is a world made of maths.','Nine islands. Great minds. One bridge at a time.']},
 hi:{roamN:'खुली सैर',roamB:'🧭 खुली सैर',roamP:'🧩 पहेलियाँ',roamGo:'सारे पुल बन रहे हैं…',roamBack:'तुम्हारे सफ़र पर वापस…',roamOn:'खुली सैर: सारे पुल बने हुए हैं। चलो, छुओ और देखो। तुम्हारे अंक और टापू जैसे थे वैसे ही रहेंगे।',roamOff:'पहेलियाँ वापस आ गईं। तुम्हारे अंक और टापू वैसे ही हैं जैसे छोड़े थे।',t:'रुका हुआ है',set:'सेटिंग और विराम',g:'चित्र',q:['ऑटो','कम','मध्यम','ज़्यादा'],sky:'आसमान',kinds:['दिन','सूर्यास्त','रात','बारिश'],ck:'चुनौती में घड़ी',cks:['चालू','बिना टिक-टिक','बंद'],rfx:'गिरती बूँदें',cmp:'लक्ष्य का तीर',rst:'शुरू से खेलो',sure:'पक्का? सारे अंक और कार्ड चले जाएँगे। फिर से दबाओ।',v:'आवाज़',vo:['🔇 बोली बंद है','🔊 बोली चालू है'],clean:'साफ़ दृश्य',two:'दोनों भाषाएँ',less:'कम हलचल',home:'शुरू का पन्ना',rep:'▶ फ़िल्म',beg:'शुरू करो',skp:'फ़िल्म छोड़ो',n:(a,q)=>a==='auto'?'फ़ोन धीमा हो तो ऑटो चित्र हल्का कर देता है। अभी: '+['ज़्यादा','मध्यम','कम','सबसे कम'][q]+'।':a==='low'?'पुराने फ़ोन के लिए कम अच्छा है।':a==='mid'?'ज़्यादातर फ़ोन के लिए मध्यम अच्छा है।':'तेज़ लैपटॉप के लिए ज़्यादा अच्छा है।',k:'बटन: तीर से चलो, E से खोलो, M नक्शा, J पासपोर्ट, V साफ़ दृश्य, P विराम।',cl:'साफ़ दृश्य चालू है। बंद करने के लिए ⚙ दबाओ।',near:n=>n+' कदम',
  pr:(p,n)=>p.k==='boss'?Boss.W.hi.pr:p.k==='who'||p.k==='host'?n+' से बात करो':p.k==='toy'?p.pr.hi:n+' देखो',film:['दूर समुद्र में, गणित से बनी एक दुनिया है।','नौ टापू। महान गणितज्ञ। एक-एक पुल पार करो।']}};
function setWords(){const w=SETW[lang];$('s_t').textContent=w.t;$('set').setAttribute('aria-label',w.set);$('s_g').textContent=w.g;$('s_v').textContent=w.v;[...$('gfx').children].forEach((b,i)=>{b.textContent=w.q[i];b.setAttribute('aria-pressed',b.dataset.q===gfx)});$('volr').value=Math.round(Sound.vol*100);$('snd').textContent=t.sndl[snd];$('vo2').textContent=w.vo[voiceOn?1:0];for(const[k,v]of[['clean',clean],['two',both],['less',calm]]){$(k).textContent=(v?'✓ ':'')+w[k];$(k).setAttribute('aria-pressed',v)}$('home').textContent=w.home;$('howto').textContent='▶ '+TOUR.W[lang].set;for(const k of['roam','roam2'])$(k).textContent=roam?w.roamP:w.roamB;$('lang2').textContent=t.other;$('s_y').textContent=w.sky;[...$('skyb').children].forEach((b,i)=>{b.lastElementChild.textContent=w.kinds[i];b.setAttribute('aria-pressed',b.dataset.k===skyK)});$('s_c').textContent=w.ck;[...$('clk').children].forEach((b,i)=>{b.textContent=w.cks[i];b.setAttribute('aria-pressed',b.dataset.k===clockM)});for(const[k,v]of[['big',big],['hc',hc]]){$(k).textContent=(v?'✓ ':'')+NEWW[lang][k];$(k).setAttribute('aria-pressed',v)}for(const[k,v]of[['rfx',rainFx],['cmp',compass]]){$(k).textContent=(v?'✓ ':'')+w[k];$(k).setAttribute('aria-pressed',v)}$('rfx').hidden=skyK!=='rain';$('rst').textContent=sureT?w.sure:w.rst;$('rst').classList.toggle('sure',!!sureT);$('s_n').textContent=w.n(gfx,Q);$('s_k').textContent=w.k;$('s_k').hidden=!matchMedia('(pointer:fine)').matches;$('rep').textContent=w.rep;$('skp').textContent=w.skp}
/* the film "How to play": once for a new player, after the welcome; always in Settings */
function openTour(first){rest('tour');hush();Sound.set(false,false);TOUR.open({get:store.get,set:store.set,volume:()=>Sound.vol,sound:()=>snd>0&&voiceOn},{lang,first});store.set('tourv',1);ui()}
function shutTour(){TOUR.shut();mode='free';hush();ui();coachDraw();if(stage===0&&!coach&&!walked)$('tip').hidden=false}
TOUR.wire(()=>{Sound.play('click');shutTour()});$('howto').onclick=()=>{Sound.play('click');$('setc').hidden=true;openTour(false)};
function openSet(){Sound.play('click');rest('pause');setWords();$('setc').hidden=false;ui()}
function shutSet(){$('setc').hidden=true;mode='free';ui()}
function setClean(v){setPrompt(null);clean=v;store.set('clean',v?1:0);document.body.classList.toggle('clean',v);hideInfo();setWords();ui();if(v)toast(SETW[lang].cl)}
/* an arrow to the next place, in the clean view */
let dirK='';function dirTick(){if(!clean||mode!=='free')return;const g=obj();$('dirb').style.visibility=g.free?'hidden':'';if(g.free)return;const a=turn(cam.yaw,Math.atan2(g.x-me.x,g.s-me.s)),k=Math.round(a*12)+'|'+Math.round(Math.hypot(g.x-me.x,g.s-me.s));if(k===dirK)return;dirK=k;$('dirb').innerHTML='<i>➤</i>'+SETW[lang].near(k.split('|')[1]);$('dirb').firstChild.style.transform='rotate('+(a*57.3-90)+'deg)'}
/* Graphics. auto: gets lighter when the device is slow. */
let gfx=['auto','low','mid','high'].includes(store.get('gfx'))?store.get('gfx'):'auto';
Sound.volume(clamp(+(store.get('vol')??1),0,1)||0);
/* ---------- Cards ---------- */
const WHO=['euclid','brahmagupta','pythagoras','gauss','khwarizmi','archimedes','aryabhata','noether','euler','newton','ramanujan'];
/* Go to an island. A closed island stays closed: nothing here can open one. */
function travel(i){if(i>reach()){Sound.play('wrong');toast(t.locked(Math.min(i,8)));return false}hideInfo();if(SHUT[mode])SHUT[mode]();if(mode==='puzzle')closePuzzle();place(i);mode='free';shut=false;focus=null;ui();return true}
function place(i){const I=IS[i];me.x=0;me.s=I.s-(i?I.r-(i===3?5.6:1.6):7.9);me.y=I.y;me.h=0;me.walk=null;cam.yaw=0;cam.pos=null;idle=0}

/* ---------- Controls ---------- */
const keys={},stick={x:0,y:0,id:null,cx:0,cy:0,r:1};
/* The round joystick. The player walks where the finger pushes, as seen on the screen: a little push is a slow walk, a full push is a fast one.
   A resting finger does nothing (REST). Nearly straight ahead counts as straight ahead. The finger may leave the ring. */
const REST=.16,SLOW=.26;
function stopStick(e){if(e&&e.pointerId!==undefined&&e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;$('stick').classList.remove('on');$('knob').style.transform='';$('way').style.opacity=0;if(!e||e.pointerId===undefined)for(const k in keys)keys[k]=0}
const sm=e=>{const dx=e.clientX-stick.cx,dy=stick.cy-e.clientY,l=Math.hypot(dx,dy)/stick.r,n=Math.min(1,l);let w=Math.atan2(dx,dy);const a=l<REST?0:SLOW+(1-SLOW)*Math.pow((n-REST)/(1-REST),1.3),k=Math.abs(w)/.2;if(k<1)w*=k*k;
 stick.x=Math.sin(w)*a;stick.y=Math.cos(w)*a;$('knob').style.transform=l?`translate(${dx/l*n}px,${-dy/l*n}px)`:'';$('way').style.setProperty('--a',Math.atan2(dx,dy)*57.3+'deg');$('way').style.opacity=a&&.25+.75*a};
$('stick').addEventListener('pointerdown',e=>{e.preventDefault();if(stick.id!==null)return;stick.id=e.pointerId;try{$('stick').setPointerCapture(e.pointerId)}catch(_){}me.walk=null;const b=$('stick').getBoundingClientRect(),r=b.width/2,x=b.left+r,y=b.top+r;stick.r=r*.72;
 /* near the middle: the push is counted from where the finger came down, so the player never jumps off */
 const mid=Math.hypot(e.clientX-x,e.clientY-y)<r*.5;stick.cx=mid?e.clientX:x;stick.cy=mid?e.clientY:y;$('stick').classList.add('on');sm(e)});$('stick').addEventListener('contextmenu',e=>e.preventDefault());
$('stick').addEventListener('pointermove',e=>{if(e.pointerId===stick.id)sm(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])$('stick').addEventListener(n,stopStick);
let drag=null;const cv=$('view');
/* a tap on a name, a person or a thing: walk there, then open it */
function spotHit(e){for(const o of L){if(o.d.hidden||!o.p)continue;const b=o.d.getBoundingClientRect();if(e.clientX>b.left-8&&e.clientX<b.right+8&&e.clientY>b.top-8&&e.clientY<b.bottom+8)return o.p}
 /* people first, because their boxes are narrow: a tap inside one means that person. Then the nearest thing. */
 const X=q=>(q.x*.5+.5)*W,Y=q=>(.5-q.y*.5)*H;let best=null,bd=1e9;for(const L_ of[spots,toys])for(const p of L_){const d=Math.hypot(p.x-me.x,p.s-me.s);if(d>30||Math.abs(p.y-me.y)>4||p.k!=='num'&&closed(p)||p.off)continue;const man=p.k==='who'||p.k==='host',a=V(p.x,p.s,p.y+(man?1.85:p.k==='num'?1:Math.min(p.h,2.4))).project(eye),b=V(p.x,p.s,p.y).project(eye);if(a.z>1||b.z>1)continue;const y0=Y(a),y1=Y(b),h=y1-y0,w=Math.max(20,h*(man?.24:p.k==='gate'?.62:.42)),v=d-(man?100:0);if(Math.abs(e.clientX-X(b))<w&&e.clientY>y0-12&&e.clientY<y1+8&&v<bd){bd=v;best=p}}return best}
function goSpot(p){Sound.play('look');const g=p.goal?p:null,l=Math.hypot(p.x-me.x,p.s-me.s)||1;hideInfo();if(g){shut=false;me.walk={x:p.x,s:p.s,t:0};hold=0;return}
 const far=p.k==='who'||p.k==='host'?1.35:p.k==='num'?0:p.k==='toy'?1.45:Math.min(p.r*.7,(p.b||1)+.5);if(l<far+.9)return openSpot(p);const k=1-far/l;me.walk={x:me.x+(p.x-me.x)*k,s:me.s+(p.s-me.s)*k,t:0,to:p,far:far+.9};hold=0;coachDid('tap')}
/* opens exactly this thing. The prompt, the E key and a tap all come here. */
function openSpot(p){me.walk=null;me.mv=0;coachDid('talk');cam.yaw+=turn(cam.yaw,Math.atan2(p.x-me.x,p.s-me.s))*.5;me.h=Math.atan2(p.x-me.x,p.s-me.s);if(p.k==='num')return;const o=obj();if(o.p===p&&!roam&&o.go){shut=true;if(p.k==='who')met(p);return o.go()}
 if(p.k==='toy')return openToy(p);if(p.k==='obj'){met(p);return openLab(p)}if(p.k==='garden')return openGarden(p);if(p.k==='boss')return Q_.boss(p.n);if(p.k==='pass')return openPass();if(p.k==='gate')return Save.at(p.i)>4&&!roam?Q_.gate(p.i):showInfo(p,true);if(p.k==='host')return openHost();showInfo(p,true)}
cv.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||mode!=='free'&&mode!=='ride')return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.m>60)coachDid('look');if(drag.m>8){cam.yaw+=dx*.006;cam.pitch=clamp(cam.pitch+dy*.004,-.12,1.1);hold=3}});
cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('pointerup',e=>{if(show)show.fast=true;let ty;if(drag&&drag.m<=8&&piHit(e))piTap();else if(drag&&drag.m<=8&&mode==='free'&&(ty=spotHit(e)))goSpot(ty);else if(drag&&drag.m<=8&&mode==='free'){const r=new THREE.Raycaster,q=new THREE.Vector3;eye.updateMatrixWorld();r.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},eye);if(r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-me.y),q)&&q.distanceTo(avatar.root.position)<45)me.walk={x:q.x,s:-q.z,t:0}}drag=null});
/* how each open panel is closed: by Escape, by the Back button of a phone, and by leaving for another island */
const SHUT={map:()=>shutMap(),learn:()=>Q_.shut(),pass:()=>shutPass(),pause:()=>shutSet(),lab:()=>shutLab(),quiz:()=>shutQuiz(),host:()=>shutHost(),ride:()=>shutRide(),garden:()=>shutGarden(),toy:()=>shutToy(),tour:()=>shutTour()};
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(e.target.id==='nick'){if(e.key==='Enter')$('ok').click();return}if(intro){/* start typing at once, even when the name box was left */if(intro.phase==='name'&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key!==' '||e.target.tagName!=='BUTTON')){const i=$('nick');i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length);return}if(intro.phase==='film'&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();intro.skip()}return}if(e.target.id==='gi'){if(e.key==='Enter')$('gi').blur();else if(e.key==='Escape')shutGarden();return}if(e.ctrlKey||e.metaKey||e.altKey)return;if(mode==='learn'&&Q_.key(e))return;if(e.key==='Escape'){if(mode==='free'&&info){e.preventDefault();return hideInfo()}if(mode==='puzzle'){e.preventDefault();return closePuzzle()}const f=SHUT[mode];if(f){e.preventDefault();return f()}}if(e.target.type==='range')return;if(!e.repeat&&(mode==='free'||mode==='pause'||mode==='map')){const c=e.code;if(c==='KeyV'){setClean(!clean);return}if(c==='KeyP'){mode==='pause'?shutSet():mode==='free'&&openSet();return}if(c==='KeyJ'&&mode==='free'&&!roam){openPass();return}if(c==='KeyM'&&mode!=='pause'){mode==='map'?shutMap():openMap();return}if(c==='KeyE'&&mode==='free'){if(info){if(!$('les').hidden&&!Save.mastered(info.i))$('les').click();else if(!$('try').hidden)$('try').click();else hideInfo()}else act_();return}}if(e.code==='KeyH'&&!e.repeat){if(mode==='free'&&pi&&pi.root.visible)piTap();else if(mode==='puzzle'&&!$('pm').hidden)$('pm').click();return}if(mode==='learn')return;const k=KM[e.code];if(!k)return;if(mode==='puzzle'){e.preventDefault();const two=LV[stage].two;if(two)nudge(k==='u'||k==='d'?1:0,k==='u'||k==='r'?1:-1);else nudge(0,k==='u'||k==='r'?1:-1);return}if(mode==='free'){e.preventDefault();keys[k]=1;me.walk=null}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});addEventListener('blur',stopStick);
for(const i of[0,1]){$('l'+i).onclick=()=>nudge(i,-1);$('m'+i).onclick=()=>nudge(i,1)}
$('x').onclick=closePuzzle;$('act').onclick=()=>$('act').dataset.k==='next'?proceed():attempt();$('mp').onclick=()=>{Sound.play('click');openMap()};$('mx').onclick=shutMap;
$('set').onclick=openSet;$('sx').onclick=shutSet;$('clean').onclick=()=>{Sound.play('click');setClean(!clean)};$('two').onclick=()=>{both=!both;store.set('both',both?1:0);Sound.play('click');setWords()};$('less').onclick=()=>{calm=!calm;store.set('calm',calm?1:0);Sound.play('click');setWords()};
$('vo2').onclick=()=>{$('vo').onclick();setWords();Sound.play('click')};$('volr').oninput=()=>{const v=$('volr').value/100;Sound.volume(v);store.set('vol',v)};$('volr').onchange=()=>Sound.play('look');$('gfx').onclick=e=>{const q=e.target.dataset.q;if(!q)return;gfx=q;store.set('gfx',q);/* the light picture for phones is chosen when the page opens */store.set('light',0);if(LITE!==(PHONE||q!=='high'&&(q!=='auto'||SLOWGL))){save();Save.save();$('gfx').inert=true;Sound.play('click');setWords();setTimeout(()=>location.reload(),250);return}if(LITE){SPAN=span();step=SPAN[1];top_=SPAN[0];up_=false}setQ(startQ());slow=0;Sound.play('click');setWords()};
$('home').onclick=()=>{save();location.reload()};
$('lang').onclick=()=>setLang();
function setLang(){lang=lang==='en'?'hi':'en';piT=0;store.set('lang',lang);words();if(mode==='puzzle'){closePuzzle();openPuzzle()}else if(mode==='done'){say(PT(stage).ok(G[stage]),true);$('ph').hidden=true}else if(mode==='host'){$('hn').textContent=t.host.n;$('hd').textContent=t.host.d;host.i--;hostNext()}else if(mode==='quiz')drawQuiz();else if(mode==='lab')drawLab();else if(mode==='toy')drawToy();else if(mode==='garden'){gOk='';drawGarden(true)}else if(mode==='pass')openPass();else if(mode==='learn')Q_.draw();else if(mode==='pause')setWords();if(info){const p=info;hush();showInfo(p,true)}setPrompt(tg);if(mode==='map')openMap()}
$('snd').onclick=()=>{snd=(snd+2)%3;store.set('snd',snd);Sound.set(snd>0,snd>1);Sound.play('click');words()};
$('stay').onclick=()=>{$('win').hidden=true;mode='free';ui();hallCheck()};
$('again').onclick=()=>{$('win').hidden=true;ver=(ver+1)%15;Save.S.old=8;Save.save();build(0);place(0);mode='free';shut=false;save();ui()};
function wear(){const r=avatar?avatar.root.rotation.y:Math.PI;if(avatar){scene.remove(avatar.root);disposeAll(avatar.root)}avatar=Human(me.g?'girl':'boy');avatar.color(COL[me.c]);avatar.root.rotation.y=r;scene.add(avatar.root)}
$('cols').innerHTML=COL.map((c,i)=>`<button style="background:${c}" aria-label="Colour ${i+1}" data-i="${i}"></button>`).join('');
const press=()=>{[...$('cols').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===me.c));[0,1].forEach(i=>$('g'+i).setAttribute('aria-pressed',i===me.g))};
$('cols').onclick=e=>{const i=e.target.dataset.i;if(i!==undefined&&intro)intro.paint(+i)};
for(const i of[0,1])$('g'+i).onclick=()=>{if(intro)intro.pick(i)};
/* ---------- The opening (intro.js) ---------- */
let intro=null,resume=0;
function openIntro(){const lines=()=>{const w=PW();return{pick:w.pick,nick:w.nick,gone:w.gone,film:SETW[lang].film}};
 intro=Intro.make({V,scene,eye,me,COL,store,calm,$,AL,isl:SW.isl,human:Human,pose,press,W:()=>W||innerWidth,H:()=>H||innerHeight,words:lines,say:(k,c)=>piVoice(k,c),sound:(n,v)=>Sound.play(n,v),dispose:disposeAll,at:()=>cam.at||V(0,Intro.S0,2),goal:()=>{const p=spots.find(p=>p.k==='host');return V(p.x,p.s,p.y+1.3)},chosen(h){avatar=h;stand()},filmEnd(whole){Sound.endSunrise();store.set('film',1);if(!whole)cam.pos=null;if(pi)pi.wave=3;const q=PW().film;setTimeout(()=>{if(intro&&intro.phase==='title'){piVoice('film',q);$('iq').textContent=q;$('ib').className='low';$('ib').hidden=false;setTimeout(()=>{if(intro&&intro.phase==='title')$('ib').hidden=true},5200)}},TEST?0:500)}});
 avatar=intro.H[me.g];stand();cam.pos=null;intro.end=enter;
 /* a new player first sees the world in full colour */
 if(!stage){AL.I.value.forEach((v,i)=>{if(i<9)v.z=1});AL.P.value=1}
 intro.write($('nick').value);intro.show('title');names2();for(const k of['film','pick','nick','gone'])Voice.load(lang+'-pi-'+k).catch(()=>{})}
const stand=()=>{me.x=me.g?Intro.PX:-Intro.PX;me.s=Intro.S0;me.y=Intro.Y0+Intro.PH-.02;me.h=Math.PI+(me.g?.22:-.22);me.mv=0};
function names2(){const n=$('nick').value.trim();$('ok').textContent=n?t.ok:t.skip;$('chg').hidden=!(stage>0||store.get('n'))}
function enter(){if(!intro)return;const free_=wantRoam;wantRoam=false;avatar=intro.close();intro=null;$('start').hidden=true;wakeSync();cam.yaw=0;place(0);pi&&(pi.in=false);resume=free_?0:stage;if(free_){mode='free';setRoam(true)}openHost();ui();save()}
const depart=()=>{me.name=$('nick').value.trim().slice(0,14);store.set('n',me.name);$('nick').blur();intro.start(!stage)};
$('rg').onclick=()=>{if(!intro)return;$('go').onclick();wantRoam=true};
$('go').onclick=()=>{wantRoam=false;Sound.wake();Sound.place();if(!intro)return;if(stage>0)return depart();Sound.play('meet');intro.show('pick');piVoice('pick',PW().pick);if(pi)pi.wave=2;$('g'+me.g).focus({preventScroll:true})};
$('chg').onclick=()=>{wantRoam=false;Sound.wake();Sound.place();intro.show('pick');piVoice('pick',PW().pick)};
$('mine').onclick=()=>{intro.pick(me.g);intro.show('name');piVoice('nick',PW().nick);const n=$('nick');n.focus({preventScroll:true});n.setSelectionRange(n.value.length,n.value.length)};
$('skp').onclick=()=>intro&&intro.skip();$('rep').onclick=()=>{if(!intro)return;Sound.wake();hush();intro.play()};
$('nick').oninput=()=>{intro&&intro.write($('nick').value.replace(/^\s+/,''));names2()};
$('ok').onclick=()=>{if(intro&&!intro.flying)depart()};
$('bk').onclick=()=>{$('nick').blur();Sound.play('click');intro.show(intro.phase==='name'?'pick':'title')};
$('view').addEventListener('pointerdown',e=>{if(!intro)return;if(intro.phase==='film')return;if(intro.flying)intro.skip();else if(intro.phase==='title')intro.spinLetter(e.clientX,e.clientY,eye)});
/* a tap anywhere on the picture opens the keyboard again */
$('view').addEventListener('click',()=>{if(intro&&intro.phase==='name')$('nick').focus({preventScroll:true})});
/* keep the button above the phone's keyboard */
{const vv=window.visualViewport,f=()=>{const k=Math.max(0,innerHeight-vv.height-vv.offsetTop);document.documentElement.style.setProperty('--kb',k+'px');document.body.classList.toggle('kb',k>120);document.body.classList.toggle('tight',k>120&&vv.height<400)};if(vv){vv.addEventListener('resize',f);vv.addEventListener('scroll',f)}}

/* ---------- The learning path (quest/): where to go now, the gates, the notes of the teachers ---------- */
let gates=[],hallO=null,lessonWho=null,oC=null,compass=store.get('compass')!=='0',clockM=['on','quiet','off'].includes(store.get('clock'))?store.get('clock'):'off';
const RI=RULES.islands,LT=s=>s[lang==='hi'?1:0],plain=h=>h.replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g,'$1/$2').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const spotOf=(k,id)=>spots.find(p=>p.k===k&&p.id===id),leadLab=id=>RI.findIndex(r=>r.lab===id),leadOf=id=>RI.findIndex(r=>r.who===id);
/* the last island a player may visit: only bridges and an old save open islands, never a tap */
const reach=()=>hallO?9:Math.max(Math.min(8,stage),Math.min(8,Save.S.old|0));
/* the island the player is working on; -1: everything is mastered */
function cur(){if(stage<8||stage===8&&!Save.mastered(8))return stage;if(stage===8)return 8;return RI.findIndex((_,i)=>!Save.mastered(i))}
/* what to do now: {t: words, x, s, y: the place, go(): what happens there} */
function obj(){if(oC)return oC;if(roam)return oC={free:1,x:me.x,s:me.s,y:me.y};const w=QW[lang].obj,i=cur(),at=(p,m)=>{const l=Math.abs(p.x)||1,x=p.x*(1-Math.min(l,m)/l);return{x,s:p.s,y:p.y,p}},H=IS[9];
 if(hallO&&(Save.S.hall|0)<9)return oC={x:0,s:H.s-2.6,y:H.y+.4,t:w.hall,go:openHall,hall:1};
 if(i<0||stage<8&&Save.count()>8){const c=RI.find(r=>(cards[r.who]||0)<3);if(c){const p=spotOf('who',c.who);return oC={...at(p,.95),t:w.card(t.who[c.who][0]),go(){openQuiz(p)}}}
  if(i<0)return oC={free:1,x:me.x,s:me.s,y:me.y}}
 const a=Save.at(i),far=stage>8,lab=spotOf('obj',RI[i].lab),who=spotOf('who',RI[i].who),n=t.who[RI[i].who][0],T_=s=>far?w.master(Q_.name(i)):s;
 if(a===6)return oC=i<NL?{x:0,...LV[i].sta,t:t.p[i].t,go:openPuzzle}:{x:0,s:L8.ramp+L8.rl-.3,y:L8.y+L8.rh,t:t.starG,star:1};
 if(a===2)return oC={...at(lab,lab.b+.35),t:T_(w.lab(t.obj[lab.id][0])),go(){openLab(lab)}};
 if(a===5)return oC={x:0,s:gates[i].s-1.1,y:gates[i].y,p:gates[i].p,t:T_(w.gate),go(){Q_.gate(i)}};
 return oC={...at(who,.95),t:T_(a>2?w.learn(n):w.talk(n)),go(){Q_.talk(i)}}}
const goalPos=()=>obj();
let napT=0,hinted='',slept=0;
function aim(){oC=null;if(!beam||!LV.length)return;const o=obj();beam.visible=!o.free&&!o.star;beam.position.copy(V(o.x,o.s,o.y))}
/* walking into the yellow light starts the next step */
function trigger(dt){oC=null;const o=obj();aim();if(o.free)return;const d=Math.hypot(me.x-o.x,me.s-o.s);
 if(o.star){if(me.s>L8.ramp+L8.rl-.6&&me.y>L8.y+L8.rh-.6)win();return}
 if(d>2.2)shut=false;if(d<1.1&&!shut&&Math.abs(me.y-o.y)<1){shut=true;o.go();return}
 /* the bridge place, but the gate still sleeps */
 if(slept>0)slept-=dt;else if(stage<NL&&Save.at(stage)<6&&Math.hypot(me.x,me.s-LV[stage].sta.s)<1.25){slept=14;toast(QW[lang].gateWait);piVoice('asleep',PW().asleep)}
 /* Pi helps only when nothing happens for a while, and only one time for each step */
 const k=stage+':'+Save.at(cur());napT=me.mv>.05||info?0:napT+dt;if(napT>16&&hinted!==k&&piMet()&&!clip){hinted=k;napT=0;const a=Save.at(cur()),h=a===2?'try':a===5?'asleep':a===6?'level':'teach';piSay(h,PW()[h])}}
function lesBtn(p){const i=p.k==='who'?leadOf(p.id):-1,b=$('les'),w=QW[lang];b.hidden=i<0||i>reach();if(b.hidden)return;const a=Save.at(i);b.textContent=a===0?w.start:a===4?w.practise:w.lesson;b.onclick=()=>{Sound.play('click');Q_.talk(i)}}
const gateText=i=>{const w=QW[lang],n=gates[i]?gates[i].n:0;return[w.gateN+' · '+Q_.name(i),Save.mastered(i)?w.gateOpen:w.gateD(n),Save.at(i)<5?w.gateWait:LT(LESSONS[i].aim)]};
const noteText=i=>[t.notes(t.who[RI[i].who][0]),Q_.name(i),(LESSONS[i].learn[1].f?plain(LT(LESSONS[i].learn[1].f))+' ':'')+plain(LT(LESSONS[i].learn[0].p))];
function gateAt(z,I,last){const s=I.s+(last?-6.4:I.r-5.2),g=new THREE.Group;g.position.copy(V(0,s,I.y));z.add(g);const G_=Extra.gate(g),ok=Save.mastered(I.i);G_.s=s;G_.y=I.y;G_.n=ok?5:0;G_.gems(G_.n);G_.open(ok?1:0,true);G_.p={k:'gate',id:'gate'+I.i,x:0,s,y:I.y,r:2.2,b:1.75,h:4.3,i:I.i};gates[I.i]=G_;spots.push(G_.p);for(const x of[-1.45,1.45])blocks.push({x,s,r:.36})}
/* the teacher's notebook: a drawing on a stand near the teacher */
function notePlace(z,I,last){const p=spotOf('who',RI[I.i].who),q=freeSpot(p,I,last,2.1);if(!q)return;const[x,s]=q,g=new THREE.Group;g.position.copy(V(x,s,I.y));g.rotation.y=Math.atan2(-x*.8,2.2);z.add(g);Extra.easel(g,LESSONS[I.i].learn[0].fig());spots.push({k:'note',id:'note'+I.i,g,x,s,y:I.y,r:2,b:.9,h:2.1,i:I.i});blocks.push({x,s,r:.5})}
/* the three boss battles: the knot floats over the sea beside islands 3, 6 and 9; a stone with three lamps calls it. bossAt: direction from the middle of the island */
let bosses=[];const bossAt=[2,1.9,-2.6];
function bossPlace(z,I){const n=Boss.B.findIndex(b=>b.need===I.i+1);if(n<0)return;const a=bossAt[n],u=Math.sin(a),v=Math.cos(a),x=u*(I.r-2),s=I.s+v*(I.r-2),h=new THREE.Group,kn=Knot.make(Boss.B[n].x,LITE);h.position.copy(V(x,s,I.y));h.rotation.y=Math.atan2(-u,v);Knot.stone(h);z.add(h);kn.g.position.copy(V(u*(I.r+3.7),I.s+v*(I.r+3.7),I.y+3));kn.g.rotation.y=Math.atan2(-u,v);kn.sea=SEA-I.y-3;z.add(kn.g);if(Save.S.boss[n]&&Save.S.boss[n].w)kn.set(0);
 const p={k:'boss',id:'boss'+n,n,x,s,y:I.y,r:2.2,b:1,h:1.5,i:I.i,g:h,off:true};spots.push(p);blocks.push({x,s,r:.72,p});bosses[n]={kn,p,a:Math.atan2(-u,v)};h.visible=kn.g.visible=false}
/* a battle shows itself when its islands are mastered, never in free roam */
function bossSync(){let came=null;bosses.forEach((o,n)=>{const on=!roam&&Boss.open(n);if(o.p.off===on){o.p.off=!on;o.p.g.visible=o.kn.g.visible=on}if(on&&!found.has('boss:'+n)&&!tg&&!info&&!coach&&arr<=0){found.add('boss:'+n);came=o.p}});if(came){save();toast(Boss.W[lang].came(came.i+1),8)}}
const KV=new THREE.Vector3;function bossTick(dt){bosses.forEach(o=>{if(!o.kn.g.visible||Math.abs(o.p.s-me.s)>60)return;o.kn.tick(calm?0:clock,dt,focus?KV.copy(eye.position):KV.copy(V(me.x,me.s,me.y+1.3)))})}
const Q_=Quest({$,lang:()=>lang,both:()=>both,toast,sound:(n,v)=>Sound.play(n,v),ui,hush,words(){goalT='';mapCount()},who:id=>t.who[id],
 rest(m){rest(m)},free(){focus=null;lessonWho=null;mode='free';shut=true;napT=0;aim();ui()},
 look(v){lessonWho=v.who||null;if(v.who){const p=spotOf('who',v.who);met(p);if(chat)cam.pos=cam.pos;see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.95,1.27)}else if(v.mark!==undefined){markLook(v.mark)}else if(v.boss!==undefined){const o=bosses[v.boss],q=o.kn.g.position;if(Math.abs(me.s-o.p.s)>40)place(o.p.i);found.add('boss:'+v.boss);bossSync();o.kn.g.visible=true;see(q.clone(),o.a,8,-.05);focus.k=5.7;focus.near=4.2;cam.pos=null}else if(v==='hall'){const H=IS[9];see(V(0,H.s,H.y),0,6,2.5);focus.k=7.4}else{const g=gates[v.gate];see(V(0,g.s,g.y),0,5,2.05);focus.k=4.5}},
 speak(c,who,key,el,sec,force){caption(el,c);second(el,sec);talkT=c.length/CPS()+.4;if(voiceOn||force)speak(c,who,key)},
 goal(){oC=null;const o=obj();if(o.free)return;cam.yaw=me.h=Math.atan2(o.x-me.x,o.s-me.s);shut=Math.hypot(o.x-me.x,o.s-me.s)<1.1;if(shut){shut=false}else if(Math.hypot(o.x-me.x,o.s-me.s)<22)me.walk={x:o.x,s:o.s,t:0}},
 clock(v){if(v){clockM=v;store.set('clock',v)}return clockM},pi(k){piVoice(k,PW()[k])},
 cheer(i){const h=i>=0&&people[RI[i].who];if(h)rightO(h);if(pi)pi.jump=1.4;talkT=0},think(i){const h=i>=0&&people[RI[i].who];if(h)wrongO(h);if(pi)pi.sad=1.4},
 /* the knot of a boss battle */
 boss(n,c){const o=bosses[n],k=o&&o.kn;if(!k)return;if(c==='start')k.set(Boss.B[n].x);else if(c==='hit'){k.hit();Sound.play('card')}else if(c==='pull'){k.pull();Sound.play('whoosh')}else if(c==='win'){k.set(0);confetti(k.g.position.clone());cheer()}else if(c==='end')k.set(Save.S.boss[n]&&Save.S.boss[n].w?0:Boss.B[n].x)},goTo(i){travel(i)},
 reach:()=>reach(),bank(){openPass('puz')},
 gems(i,n){const g=gates[i];if(!g)return;g.n=Save.mastered(i)?5:n;g.gems(g.n)},
 opened(i,first){const g=gates[i];g.n=5;g.gems(5);g.open(1);confetti(V(0,g.s,g.y+3));Sound.play('whoosh');if(first)cheer();if(first&&i===8&&!hallReady())toast(t.starNow,6);hallCheck()}});
/* the tenth island comes out of the sea when all nine are mastered and their nine teachers gave their cards */
/* only these two things count: 9 islands and 9 cards. Bridges and the star do not, so an old save opens too. */
const hallReady=()=>Save.count()>8&&RI.every(r=>(cards[r.who]||0)>2);
function hallCheck(){if(hallO||roam||!hallReady())return;raiseHall(!Save.S.hallUp);Save.S.hallUp=1;Save.save();oC=null;mapCount()}
function raiseHall(show_){const y=L8.y,R_=12,e=L8.s+L8.r-.1,s=e+R_+8.8,r=9,z=new THREE.Group;world.add(z);const I=IS[9]={s,y,r,i:9};Nature.isle(z,0,s,y,r,57,0);isles.push({s,y,r:r-.4});SW.isl[14].set(0,-s,r*.92);AL.I.value[9].set(s,r,1,0);hallO=Extra.hall(z,s,y,blocks);hallO.light(Save.S.hall|0);bridge(e,y,R_,0,z);
 const L=[];for(let i=0;i<6;i++)for(const sd of[-1,1])if(i<5)L.push({k:'light',x:sd*(6.7+(i%2)*.6),y:y-.05,s:s-4.8+i*2.4,z:.62,a:i});Nature.plant(z,L,innerWidth<700);Life.flowers(z,0,s,y,r,30,(x,q)=>Math.hypot(x,q)>6&&Math.abs(x)>1.6,4);zones.push({g:z,s,i:9});
 if(show_){z.position.y=-26;const seeIt=mode==='free'||mode==='learn';run(calm?1:6,q=>{z.position.y=-26*(1-ease(q))},()=>{z.position.y=0});Sound.play('wake');toast(t.hallUp,9);if(seeIt)piVoice('hall',PW().hall)}}
function openHall(){Q_.hallPlay(()=>{Q_.pay('hall','hall');Save.badge('hall');Q_.news();Sound.play('win');confetti(V(0,IS[9].s,IS[9].y+4));openPass('cert')},n=>{hallO.light(n);Sound.play(n>8?'wake':'card')})}
/* ---------- Day, sunset, night, rain: the player chooses; the game never changes it ---------- */
const SKY={day:{k:0,nt:0,rn:0},sunset:{k:1,nt:0,rn:0,fest:1},night:{k:0,nt:1,rn:0,fest:1},rain:{k:0,nt:0,rn:1}};
let rainFx=store.get('rainfx')!=='0';const rainO=Weather.rain(scene),FN=new THREE.Color(.030,.046,.092),FR=new THREE.Color(.47,.53,.57);
function setSky(k){skyK=k;store.set('sky',k);Sound.play('look');setWords()}
const HC=new THREE.Color;function weather(dt){const Y=intro?SKY.day:SKY[skyK],m=Math.min(1,dt*.9);night+=(Y.k-night)*m;nt+=(Y.nt-nt)*m;RN+=(Y.rn-RN)*m;const U=SK.U;{const F=Life.fallM.uniforms;F.k.value=night;F.nt.value=nt;F.rn.value=RN}Sound.weather(RN,nt);U.k.value=night;U.nt.value=nt;U.rn.value=RN;AL.W.value=RN;
 const en=SK.envOf(Y===SKY.day||Y.k?(night>.5?'sunset':'day'):Y.nt?(nt>.5?'night':night>.5?'sunset':'day'):RN>.5?'rain':'day');if(scene.environment!==en)scene.environment=en;if(hemi){const w=[1-Math.max(night,nt,RN),night,nt,RN],n=w.reduce((a,b)=>a+Math.max(0,b),0)||1;hemi.color.setRGB(0,0,0);hemi.groundColor.setRGB(0,0,0);hemi.intensity=0;Object.values(HL).forEach((h,i)=>{const q=Math.max(0,w[i])/n;if(q>.001){hemi.color.add(HC.set(h[0]).convertSRGBToLinear().multiplyScalar(q));hemi.groundColor.add(HC.set(h[1]).convertSRGBToLinear().multiplyScalar(q));hemi.intensity+=h[2]*q}})}
 scene.fog.color.copy(F0).lerp(F1,night).lerp(FN,nt).lerp(FR,RN);SW.m.uniforms.fogC.value.copy(scene.fog.color);
 sun.intensity=mix(mix(mix(2.5,1.15,night),.62,nt),.75,RN);sun.color.setRGB(1,mix(.87,.66,night),mix(.70,.42,night));if(nt>.01)sun.color.lerp(CN,nt);if(RN>.01)sun.color.lerp(CR,RN);
 scene.fog.density=.0034+.003*RN+.0006*nt;ren.toneMappingExposure=mix(.92,1.2,nt)-.34*fest*(1-nt);rainO.tick(clock,eye.position,rainFx&&!calm?RN:0,Q);
 if(eye.near!==nearTo){eye.near=nearTo;eye.updateProjectionMatrix()}nearTo=.08;
 const dw=intro?intro.dawn:0;U.dw.value=dw;if(dw>0){scene.fog.color.lerp(DF,dw);SW.m.uniforms.fogC.value.copy(scene.fog.color);sun.color.lerp(DS,dw);sun.intensity*=1-.25*dw;scene.fog.density=.0034+.0022*dw}return dw}
const CN=new THREE.Color(.55,.70,1),CR=new THREE.Color(.82,.90,1);
/* ---------- Map and passport ---------- */
const MAP=IslandMap({$,lang:()=>lang,t:()=>t,sound:n=>Sound.play(n),store,isles:()=>IS,reach,cur,stage:()=>stage,roam:()=>roam,me,found,cards,stars,color:()=>COL[me.c],close:shutMap,spots:()=>spots,hall:()=>hallO,hallCheck,checkup(i){$('mapc').hidden=true;travel(i);Q_.checkup(i)},puzzle(id){$('mapc').hidden=true;mode='free';Q_.puzzle(id)},quiz(w){const p=spotOf('who',w);$('mapc').hidden=true;travel(p.i);openQuiz(p)},travel(i){$('mapc').hidden=true;if(!travel(i)){$('mapc').hidden=false;mode='map';ui()}},play(i){$('mapc').hidden=true;travel(i);Q_.gate(i)},lesson(i){$('mapc').hidden=true;travel(i);Q_.talk(i)},garden(){shutMap();travelTo(spots.find(p=>p.k==='garden'))}});
const PASS=Passport({$,lang:()=>lang,t:()=>t,sound:n=>Sound.play(n),store,cards,found,me,COL,stage:()=>stage,reach,stars,WHO,hall:()=>hallO,total:NO,
 meet(w){const i=PLACES.findIndex(q=>q.some(a=>a[0]===w));$('album').hidden=true;if(!travel(i)){$('album').hidden=false;mode='pass';ui();return}const p=spotOf('who',w);me.x=p.x*.45;me.s=p.s-1;const y=ground(me.x,me.s);if(y!==null)me.y=y},
 objects(w){const a=PLACES.flat().find(q=>q[0]===w)[1],i=leadOf(w);return i<0||RI[i].lab===a?[a]:[a,RI[i].lab]},next:()=>{oC=null;const o=obj();return o.free?t.free:o.t},goNext(){shutPass();goNext()},daily(){$('album').hidden=true;mode='free';if(!Q_.daily()){$('album').hidden=false;mode='pass'}},fix(){$('album').hidden=true;mode='free';if(!Q_.fix()){$('album').hidden=false;mode='pass'}},one(k){$('album').hidden=true;mode='free';Q_.one(k)},reload(){mode='intro';stage=-1;location.reload()},puzzle(id){$('album').hidden=true;mode='free';Q_.puzzle(id)},gym(k){$('album').hidden=true;mode='free';Q_.gym(k)},boss(n){$('album').hidden=true;mode='free';travel(Boss.B[n].need-1);Q_.boss(n)},adv(w){$('album').hidden=true;Q_.advanced(w,()=>openPass('book',w))},island:w=>PLACES.findIndex(q=>q.some(a=>a[0]===w))});
function openMap(){hallCheck();rest('map');$('mapc').hidden=false;MAP.open();ui()}
/* ---------- What comes next: the step line, the title of an island, the first steps ---------- */
const N3=()=>NEWW[lang];function markLook(i){const m=marks[i];see(V(m.x,m.s,m.y),m.a,14,4.3);focus.k=(i===8||i===3?15.5:14.5)*clamp(1.35*VH/VW,1,1.7);focus.near=11;cam.pos=null}
function arrEnd(){arr=0;if(mode!=='look')return;mode='free';focus=null;cam.pos=null;document.body.classList.remove('film');ui()}for(const e of['pointerdown','keydown'])addEventListener(e,x=>{if(mode==='look'&&arr<2.5&&!x.repeat)arrEnd()},{capture:true});let trkK='',onI=-1,isT=0,arr=0,seenM=[],big=store.get('big')==='1',hc=store.get('hc')==='1';
const looks=()=>{document.body.classList.toggle('big',big);document.body.classList.toggle('hc',hc)};looks();
const isleAt=s=>IS.reduce((b,I,i)=>Math.abs(I.s-s)<Math.abs(IS[b].s-s)?i:b,0);
function goNext(){const o=obj();if(o.free)return;if(Math.abs(o.s-me.s)>24)travel(Math.min(isleAt(o.s),reach()));if(mode!=='free')return;const q=obj();shut=false;goSpot(q.p||{goal:1,x:q.x,s:q.s,y:q.y,k:'goal'})}
$('goal').onclick=()=>{if(!roam)goNext()};$('goal').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();goNext()}};
function nextTick(dt){const on=mode==='free'&&!roam&&!clean&&!intro;$('coach').hidden=!coach||!on||!!info;if(arr>0&&((arr-=dt)<=0||mode!=='look')){document.body.classList.remove('film');arrEnd()}if(isT>0&&((isT-=dt)<=0||mode!=='free'&&mode!=='look')){isT=0;$('isle').hidden=true}if(mode!=='free')return;
 const at_=IS.findIndex(I=>Math.hypot(me.x,me.s-I.s)<I.r-.6);if(at_>=0&&at_!==onI&&!info){onI=at_;const e=$('isle');e.replaceChildren(...[at_<9?N3().isle(at_+1):'',at_<9?Q_.name(at_):MAPW[lang].hall,at_<9?MAPW[lang].aim+': '+LT(LESSONS[at_].aim):''].map((x,i)=>{const d=document.createElement(i===1?'b':'span');d.textContent=x;return d}));e.hidden=clean;e.style.animation='none';void e.offsetWidth;e.style.animation='';isT=4;/* the first time here: a short look at the place that gives the island its theme. Any key or tap ends it. */if(at_<9&&!seenM.includes(at_)&&!clean&&!roam&&!ride&&(!TEST||window.LOOK)){seenM.push(at_);me.walk=null;me.mv=0;mode='look';arr=2.9;document.body.classList.add('film');ui();markLook(at_)}}
 if(on){const i=cur(),a=i<0?-1:Math.min(6,Save.at(i)),n=Memo.ready()?Memo.due().length+Memo.fixNow().length:-1,H_=!!obj().hall,k=[lang,i,a,H_,n>0&&!Memo.doneToday()].join();if(k!==trkK){trkK=k;const T=$('trk');T.hidden=i<0||H_;if(!T.hidden){$('goals').textContent=(i<9?(i+1)+'. '+Q_.name(i)+' · ':'')+(a===6?(i<8?N3().bridge:N3().star):N3().step(a+1,QW[lang].steps[a]));[...T.children].forEach((e,j)=>{e.className=j<a||a===6?'ok':j===a?'now':''})}else $('goals').textContent=H_?MAPW[lang].hall:'';$('cb').classList.toggle('due',n>0&&!Memo.doneToday());$('cb').title=n>0?N3().day(Math.min(n,5)):''}}else if(roam&&trkK!=='roam'){trkK='roam';$('trk').hidden=true;$('goals').textContent=''}
 if(coach){if(Save.at(0)>0||stage>0)return coachEnd(true);if(me.mv>.05&&!me.walk){coach.w+=dt;if(coach.w>.7)coachDid('walk')}}}
/* first steps: three small things to try, ticked off when the player has done them */
let coach=store.get('tour')!=='1'?{w:0,d:{}}:null;const CO=['walk','look','tap'];
function coachDraw(){if(!coach)return;const w=N3(),n=Math.max(0,CO.findIndex(k=>!coach.d[k])),c=w.coach[n],mk=(q,x)=>{const e=document.createElement(q);e.textContent=x;return e};$('coacht').textContent=w.coachN(n+1,CO.length);$('coachx').textContent=w.coachSkip;$('coachl').replaceChildren(mk('b',c[0]),mk('span',c[1]))}
function coachDid(k){if(k==='talk')k='tap';if(!coach||coach.d[k]||mode!=='free'||CO.findIndex(q=>!coach.d[q])!==CO.indexOf(k)&&k!=='tap')return;coach.d[k]=1;Sound.play('right');coachDraw();if(k==='tap')return coachEnd(true);if(CO.every(k=>coach.d[k]))setTimeout(()=>coachEnd(),TEST?0:700)}
function coachEnd(quiet){if(!coach)return;coach=null;store.set('tour',1);$('coach').hidden=true;if(!quiet)toast(N3().coachEnd,7)}
$('coachx').onclick=()=>{Sound.play('click');coachEnd()};
$('big').onclick=()=>{big=!big;store.set('big',big?1:0);looks();Sound.play('click');setWords()};$('hc').onclick=()=>{hc=!hc;store.set('hc',hc?1:0);looks();Sound.play('click');setWords()};
function shutMap(){$('mapc').hidden=true;mode='free';ui()}
function openPass(tab,who){rest('pass');$('album').hidden=false;PASS.open(tab,who);ui()}
function shutPass(){$('album').hidden=true;mode='free';ui()}
$('cb').onclick=()=>{Sound.play('click');openPass()};$('cx').onclick=shutPass;$('lnx').onclick=()=>{const i=leadLab(lab.p.id);Sound.play('click');shutLab();Q_.afterLab(i)};
/* ---------- The settings added with the new weather and the clock ---------- */
$('skyb').onclick=e=>{const k=e.target.closest('button');if(k)setSky(k.dataset.k)};$('clk').onclick=e=>{const k=e.target.dataset.k;if(k){clockM=k;store.set('clock',k);Sound.play('click');setWords()}};
$('rfx').onclick=()=>{rainFx=!rainFx;store.set('rainfx',rainFx?1:0);Sound.play('click');setWords()};$('cmp').onclick=()=>{compass=!compass;arrK=null;store.set('compass',compass?1:0);Sound.play('click');setWords()};
$('lang2').onclick=()=>{Sound.play('click');setLang()};
let sureT=0;$('rst').onclick=()=>{Sound.play('click');if(!sureT){sureT=1;setWords();setTimeout(()=>{sureT=0;if(!$('setc').hidden)setWords()},6000);return}Save.reset();mode='intro';location.reload()};

/* ---------- Every frame ---------- */
let W=0,H=0,clock=0,walked=0,idle=0,Q=0,slow=0,fr=0;
/* phones: steps from the best picture to the fastest. [pixels, shadows, Q for the number of small things] */
/* [sharpness, shadow, Q] of the light picture, best first. A phone never goes under 1.2: below that the picture looks blurred, and it hardly gets faster. */
const STEP=[[2.2,1,2],[1.9,1,2],[1.6,1,2],[1.4,1,2],[1.4,0,3],[1.2,0,3],[1,0,3]],span=()=>({auto:[1,WEAK?3:2,5],low:[4,5,6],mid:[1,1,4],high:[0,0,3]}[gfx]||[1,2,5]);
let SPAN=span(),step=LITE?gfx==='auto'?/* what worked last time, but always one try better */clamp((store.get('sharp')|0)-1,SPAN[1],SPAN[2]):SPAN[1]:0,tn=0,ts=0,rest_=0,good=0,top_=SPAN[0],up_=false,half=false;
/* large screens get fewer pixels for each point, so that the whole picture never becomes too big */
const AREA=()=>Math.min(1,Math.sqrt((PHONE?.6e6:1e6)/(innerWidth*innerHeight)));
const DPR=()=>LITE?Math.min(devicePixelRatio||1,Math.max(1,STEP[step][0]*AREA())):Math.max(Math.min(1,devicePixelRatio||1),Math.min(devicePixelRatio||1,[innerWidth<700?1.6:1.75,1.3,1.1,1][Q])*scaleK);
/* questions, experiments and bridge puzzles stand in a panel beside the picture (below it on a tall phone). The picture gets the rest of the screen, so the panel can never cover it. */
const DOCK=['panel','lab','quiz','learn','toy'];let VW=0,VH=0,docked=false,sizeK='';
function dockOf(){for(const i of DOCK)if(!$(i).hidden)return i;return''}
function size(){const w=innerWidth,h=innerHeight,on=!!dockOf(),k=w+'|'+h+'|'+on;if(k===sizeK&&W)return;sizeK=k;const again=W!==w||H!==h;W=w;H=h;docked=on;const side=WIDE(),pw=Math.round(clamp(w*(h<=520?.5:.38),h<=520?300:400,560)),ph=Math.round(h*.57);VW=on&&side?w-pw:w;VH=on&&!side?h-ph:h;
 const D=document.documentElement.style,B=document.body.classList;D.setProperty('--pw',pw+'px');D.setProperty('--ph',ph+'px');B.toggle('side',side);B.toggle('docked',on);const c=ren.domElement.style;c.width=VW+'px';c.height=VH+'px';
 if(on&&!again)cam.ft=0;ren.setPixelRatio(DPR());ren.setSize(VW,VH,false);eye.aspect=VW/VH;eye.updateProjectionMatrix();if(again)ui()}
/* how good the picture is at the start: a phone starts low, before its first 3D picture, and may get better later */
const startQ=()=>LITE?STEP[step][2]:gfx==='low'?3:gfx==='mid'?1:gfx==='high'?0:PHONE?(WEAK?3:2):WEAK?1:0;
/* first fewer pixels, then fewer things; never the lessons */
let scaleK=1,fast=0,fell=false;
/* a wide screen shows the card beside the picture; a tall one shows it below */
const WIDE=()=>W>=900||H<=520||W>H*1.2,CARDW=()=>Math.min(450,W*.5);
/* light picture: look at the real time of 45 pictures. A phone that cannot hold 60 a second gets a steady 30, which looks calmer than
   40 to 55 and keeps the phone cool. Only when 30 is too much, the picture gets one step lighter. */
function toStep(n){step=clamp(n,0,6);if(gfx==='auto')store.set('sharp',step);setQ(STEP[step][2]);rest_=.8}
function pace(raw){if(raw>.3||document.hidden){ts=tn=0;return}if(rest_>0){rest_-=raw;return}ts+=raw;if(++tn<45)return;const a=ts/tn;ts=tn=0;
 if(up_&&a>.0195){up_=false;top_=step+1;good=0;return toStep(step+1)}up_=false;
 if(!half){if(a>.0195){if(++slow>1||a>.045){half=true;slow=good=0;rest_=.5}return}slow=0;if(a<.0178&&++good>12&&step>top_){good=0;up_=true;toStep(step-1)}return}
 if(a>.0385){if((++slow>1||a>.055)&&step<SPAN[2]){slow=0;toStep(step+1)}}else slow=0}
function worse(){if(gfx!=='auto'){if(scaleK>.75){scaleK-=.12;setQ(Q)}return}fell=true;if(scaleK>.8){scaleK-=.15;setQ(Q)}else if(Q<3){scaleK=1;setQ(Q+1);/* this computer is too slow for the full picture: the next time it opens with the light one */if(Q>1)store.set('light',1)}}
function better(){if(gfx!=='auto'||fell||Q<=(PHONE?1:0))return;setQ(Q-1)}
/* 0 best picture .. 3 fastest */
function setQ(q){Q=q;ren.setPixelRatio(DPR());if(W)ren.setSize(VW,VH,false);const lo=q>=2;ren.shadowMap.type=lo?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;for(const z of zones)if(z.grass){z.grass.n0=z.grass.n0||z.grass.count;z.grass.count=lo?Math.min(z.grass.n0,q>2?160:260):z.grass.n0}const m=[2048,1536,1024,768][q];if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
const right_=new THREE.Vector3,bv=new THREE.Vector3,DF=new THREE.Color(.80,.56,.50),DS=new THREE.Color(1,.62,.36),DD=new THREE.Vector3(-.62,.42,-.66).normalize();
let earT=0;const FALLS=()=>IS.map((I,i)=>FALL[i]?{x:Math.sin(FALL[i][0])*(I.r-1.5),s:I.s-Math.cos(FALL[i][0])*(I.r-1.5),y:I.y}:null).filter(Boolean);
/* how near are the sea, a waterfall, the trees and the wind; everything is quieter while somebody speaks */
function ears(){const x=eye.position.x,s=-eye.position.z,y=eye.position.y,sd=(ax,as)=>{const l=Math.hypot(ax-x,as-s)||1,rx=(ax-x)/l,rs=(as-s)/l,c=Math.cos(cam.yaw),n=Math.sin(cam.yaw);return clamp(rx*c-rs*n,-1,1)};let edge=1,sp=0,near=0,fp=0,I=null;
 for(const i of IS){const d=Math.hypot(me.x,me.s-i.s);if(d<i.r+1)I=i}if(I){const d=Math.hypot(me.x,me.s-I.s)||1;edge=clamp(1-(I.r-d)/8,0,1);sp=sd(me.x+me.x/d*6,me.s+(me.s-I.s)/d*6)*.6*edge}
 const h=clamp((y-1)/26,0,1);if(!intro&&!ride)for(const f of FALLS()){const v=clamp(1-Math.hypot(f.x-x,f.s-s,(f.y-y)*.6)/17,0,1);if(v*v>near){near=v*v;fp=sd(f.x,f.s)*.8}}
 const talk=(clip||speaking)&&voiceOn?1:0;Sound.world({shore:edge*(1-.72*h),fall:near*.8,fallPan:fp,seaPan:sp,high:ride?1:h,birds:I&&awakeAt(I.s)?1:.35},talk);
 /* voices get softer when you walk away */
 if(clip&&clip.vol&&info&&info.k==='who'&&mode==='free')clip.vol(clamp(1.15-Math.hypot(info.x-me.x,info.s-me.s)*.13,.25,1))}
let spin=0;
function tick(dt){
 if(uiM!==mode)ui();clock+=dt;Nature.wind.value=clock;if(hostT>0&&mode==='host'){hostT-=dt;if(hostT<=0)hostNext()}for(const k of[...tasks]){k.t+=dt;const q=Math.min(1,k.t/k.len);k.fn(q,dt);if(q>=1){tasks.delete(k);if(k.end)k.end()}}
 if(hold>0)hold-=dt;
 if(mode==='free'){const ix=(keys.r||0)-(keys.l||0),iy=(keys.u||0)-(keys.d||0),js=Math.hypot(stick.x,stick.y);let vx,vs,a=Math.abs(iy);
  /* left and right keys turn the view and the player, gently at first, so that a short tap makes a small turn */
  spin+=(ix-spin)*Math.min(1,dt*(ix?6:14));if(Math.abs(spin)<.01)spin=0;if(ix||spin){cam.yaw+=spin*(iy?1.25:1.75)*dt;if(!iy&&!me.walk)me.h+=turn(me.h,cam.yaw)*Math.min(1,dt*10);if(ix){me.walk=null;hold=3;idle=0}}
  /* the joystick: the way is counted from the camera. The camera itself comes round only very slowly (it once came fast, and people walked in circles), and not at all after the player has turned it by hand. */
  if(js>.12){a=js;me.walk=null;const w=Math.atan2(stick.x,stick.y),h=cam.yaw+w;vx=Math.sin(h)*a;vs=Math.cos(h)*a;if(hold<=0&&!calm){if(Math.abs(w)<2.1)cam.yaw+=w*a*.3*dt;if(Math.abs(w)<.06&&Math.abs(cam.yaw)<.3)cam.yaw-=cam.yaw*dt*1.2}idle=0}
  else if(a>.12){const h=cam.yaw+(iy<0?Math.PI:0);vx=Math.sin(h)*a;vs=Math.cos(h)*a;/* on the way across, small slants are made straight */if(iy>0&&!ix&&!spin&&hold<=0&&Math.abs(cam.yaw)<.3)cam.yaw-=cam.yaw*dt*1.2;idle=0}
  else if(me.walk){const dx=me.walk.x-me.x,ds=me.walk.s-me.s,l=Math.hypot(dx,ds);me.walk.t+=dt;if(me.walk.to&&Math.hypot(me.walk.to.x-me.x,me.walk.to.s-me.s)<me.walk.far+.12)openSpot(me.walk.to);else if(l<.25||me.walk.t>30)me.walk=null;else{a=l<1.2?.5:.8;{/* walk around things that stand in the way */const w=me.walk,h=Math.atan2(dx,ds),free=q=>[.35,.8].every(e=>e>l||can(me.x+Math.sin(h+q)*e,me.s+Math.cos(h+q)*e)!==null),sd=w.sd||1,q=[0,.45*sd,-.45*sd,.9*sd,-.9*sd,1.4*sd,-1.4*sd,1.9*sd].find(free)||0;if(q){w.sd=Math.sign(q)}vx=Math.sin(h+q)*a;vs=Math.cos(h+q)*a}const f=turn(cam.yaw,Math.atan2(vx,vs));if(Math.abs(f)<2)cam.yaw+=f*dt*.8;idle=0}}
  if(vx!==undefined&&mode==='free'){const ok=move(vx*SP*dt,vs*SP*dt);me.h+=turn(me.h,Math.atan2(vx,vs))*Math.min(1,dt*9);me.mv=ok?a:a*.3;if(!ok){const w=me.walk;me.walk=null;if(w&&w.to&&Math.hypot(w.to.x-me.x,w.to.s-me.s)<w.far+1.6)openSpot(w.to)}walked+=dt;if(walked>3)$('tip').hidden=true}else{me.mv=0;idle+=dt}
  look(dt);sideSync();bossSync();
  if(info&&idle>.45&&hold<=0){const to=Math.atan2(info.x-me.x,info.s-me.s),f=turn(cam.yaw,to-(info.k==='who'||info.k==='host'?.34:.2));/* never swing round to something behind the player */if(Math.abs(f)<1.3){cam.yaw+=f*Math.min(1,dt*2);cam.pitch=mix(cam.pitch,.08,Math.min(1,dt*1.5))};if(info.k==='who')me.h+=turn(me.h,to)*Math.min(1,dt*4)}else if(idle<.1&&hold<=0)cam.pitch=mix(cam.pitch,.2,Math.min(1,dt*1.2));
  if(mode==='free')trigger(dt);goalText()}
 else if(mode!=='busy')me.mv=0;if(ride)rideTick(dt);nextTick(dt);foxTick(dt);piTick(dt);wakeTick(dt);gardenTick(dt);bossTick(dt);toyDt=dt;toyTick();
 const A=avatar.root;A.position.copy(V(me.x,me.s,me.y));A.rotation.y=Math.PI-me.h;hairs(avatar,Math.hypot(eye.position.x-me.x,-eye.position.z-me.s),HK[Q]);if(!intro)avatar.look.y=mix(avatar.look.y,info&&me.mv<.1?clamp(turn(Math.PI-me.h,Math.atan2(info.x-me.x,-(info.s-me.s))),-.7,.7):0,Math.min(1,dt*4));if(!intro)pose(avatar,me.mv,dt);if(me.air){const b=avatar.b;b.armL.rotation.z=.9-avatar.A0+.5;b.armR.rotation.z=-(.9-avatar.A0+.5);b.thighL.rotation.x=-.7;b.shinL.rotation.x=1.1;b.thighR.rotation.x=.15;b.shinR.rotation.x=.7}
 {const n=Math.floor(avatar.ph/Math.PI);if(n!==me.st){me.st=n;if(mode==='free'&&me.mv>.2){const w=strips.some(b=>Math.abs(me.x)<=b.w&&me.s>=b.s0-.2&&me.s<=b.s1+.2);Sound.play('step',w?2:Math.abs(me.x)<1.2?0:IS.some(I=>{const d=Math.hypot(me.x,me.s-I.s);return d<I.r&&d>I.r-(I.i?1.5:4)})?4:1)}}}
 crowd(dt);avatar.root.visible=!focus&&!chat&&!ride;soft.position.copy(eye.position);if(chat&&!focus){soft.position.x+=.55*Math.cos(chat.a);soft.position.z-=.55*Math.sin(chat.a);soft.position.y+=.52}if(nt>.05&&!focus&&!chat)soft.position.lerp(A.position,.6);soft.intensity+=((chat?.76:focus&&focus.d<4?(mode==='host'?1.25:.85):0)+nt*1.1-soft.intensity)*Math.min(1,dt*5);if(lab&&lab.api.tick)lab.api.tick(clock,dt);Sound.tick();if((earT=(earT||0)-dt)<0){earT=.12;ears()}if(focus||chat)beam.visible=false;dirTick();for(const g of gates)if(g&&Math.abs(g.s-me.s)<60)g.tick(clock,dt);if(hallO)hallO.tick(clock,dt);Q_.tick(dt);
 boat(clock,A.position);dolph(clock,A.position);bfly(clock,A.position,(x,q)=>ground(x,q)!==null,dt);petal(clock,A.position);dolph.g.visible=true;{const a=awakeAt(me.s)&&!RN;bfly.g.visible=a&&nt<.5;petal.g.visible=!!show||fest>.3;fly.g.visible=(stage>0||!!show)&&nt<.5}
for(const l of LV)if(l.tick&&Math.abs(l.e-me.s)<90)l.tick(clock);
 star.rotation.y=clock*1.1;beam.children[0].scale.x=beam.children[0].scale.z=1+Math.sin(clock*3)*.05;fly(clock,intro&&intro.phase==='film'?bv.set(eye.position.x,Math.max(-10,eye.position.y-13),eye.position.z-34):A.position);skyB(clock,A.position);skyB.show(!RN&&Q<3);flies_(clock,A.position,Math.max(night,nt)*(1-RN));
 for(const m of marks)if(m.z.visible&&Math.abs(m.s-me.s)<72&&(!calm||focus))m.tick(clock);const cs=view?(view.s0+view.s1)/2:me.s;for(const z of zones)z.g.visible=mode==='win'||!!ride||Math.abs(z.s-cs)<(z.lv?95:88)*(LITE?z.mk?.6:z.lv?.5:.74:W<700?.8:1)+(intro?intro.phase==='film'?75:45:0);
 for(const z of zones){const d=Math.abs(z.s-cs);if(z.d)z.d.visible=Q<1||mode==='win'||d<(LITE?29:Q<2?62:34);/* far islands do not draw into the shadow picture around the player */const near_=d<34||!!intro;if(z.near!==near_){z.near=near_;if(!z.sh){z.sh=[];z.g.traverse(o=>{if(o.isMesh&&o.castShadow)z.sh.push(o)})}for(const o of z.sh)o.castShadow=near_}}
 weather(dt);if(LITE)blobTick();
 // camera
 if(intro)intro.tick(dt,eye);let pos,at,off=0;const card=[...document.querySelectorAll('.card')].find(c=>!c.hidden),ch_=card?card.offsetHeight+12:0,side=false,fr_=1;cam.ox=0;const ch=docked?0:ch_;
 if(view){const fh=Math.max(140,VH-ch-(docked?18:64)),fw=VW,vt=Math.tan(25*RAD),w=view.s1-view.s0,h=view.y1-view.y0,D=Math.max(w/2/(vt*fw/VH),h/2/(vt*fh/VH))*1.03+1.5,c=(view.s0+view.s1)/2,cy=(view.y0+view.y1)/2;at=V(0,c,cy);pos=V(D*.985,c-D*.1,cy+D*.13);off=docked?0:(ch-64)/2}
 else if(ride){const o=ride.o,f=ride.f,d=f.clone().sub(o);d.y*=.4;if(d.lengthSq()<1e-6)d.set(0,0,-1);d.normalize();ride.d=ride.d?ride.d.lerp(d,Math.min(1,dt*.7)):d.clone();const k=V(0,-o.z+(ride.d.z<0?26:-26),5),e=k.sub(o).normalize(),m=ride.d.clone().multiplyScalar(.55).addScaledVector(e,.75).normalize();m.y=clamp(m.y,-.4,.1);const c=Math.cos(cam.yaw),n=Math.sin(cam.yaw);m.set(m.x*c-m.z*n,m.y,m.x*n+m.z*c);pos=o.clone().add(new THREE.Vector3(0,1.8,0)).addScaledVector(new THREE.Vector3(m.x,0,m.z).normalize(),.3);at=pos.clone().addScaledVector(m,10);off=0;cam.pos=null}
 else if(show){const I=show.I,u=clamp(show.t/show.L,0,1),n=W<H,a=mix(1.15,.55,u*u*(3-2*u)),R=(I.r+9)*(n?1.45:1)*(1-.12*u);at=V(0,I.s+1,I.y+.6);pos=V(Math.sin(a)*R,I.s-Math.cos(a)*R,I.y+(n?11:7.5)-1.5*u)}
 else if(focus||chat){const F=focus||chat,ih=chat?$('info').offsetHeight+66:0,wide=WIDE()&&!F.toy&&!docked,fh=Math.max(docked?120:170,chat?H-ih-30:VH-ch-(docked?16:60)),fw=wide?W*(H<=520?.5:1-CARDW()/W):VW,big=F.d>4,portrait=chat&&!focus?people[chat.id]:mode==='learn'&&lessonWho&&!big?people[lessonWho]:null,hh=portrait ? .78:big?F.k||4.2:mode==='host' ? .99 : 1.25,ww=portrait ? .83:big?F.k||4.6:mode==='host' ? 1.06 : 1.25,vt=Math.tan(25*RAD),D=wide?Math.max(ww/2/(vt*fw/H),hh/2/vt*1.1):Math.max(ww/2/(vt*VW/VH),hh/2/(vt*fh/VH)),height=portrait?portrait.eyeHeight-.17:F.up,dir=new THREE.Vector3(Math.sin(F.a),0,Math.cos(F.a));at=F.p.clone().add(new THREE.Vector3(0,height,0));pos=F.p.clone().addScaledVector(dir,D).add(new THREE.Vector3(0,height+(big?D*.17:.12),0));if(!big&&mode!=='host')pos.addScaledVector(new THREE.Vector3(dir.z,0,-dir.x),Math.sin(clock*.25)*(portrait ? .055:.3));off=wide?(chat&&H<560?-28:0):chat?-(ih-20)/2:docked?0:(ch-54)/2;cam.ox=wide?(W-fw)/2:0;nearTo=big?Math.max(.1,D-(F.near||3.6)):.08}
 else if(intro){const c=intro.cam();pos=c.pos;at=c.at;off=c.off;if(c.cut)cam.pos=null}
 else{const big=mode==='win',face=false,d=big?4.6:W<H?4.9:4.3,p=big?.1:face?.12:cam.pitch,yw=face?me.h+2.8:cam.yaw,f=[Math.sin(yw),Math.cos(yw)],sx=big?0:.5;at=V(me.x+f[0]*2+f[1]*sx,me.s+f[1]*2-f[0]*sx,me.y+1.5);pos=V(me.x-f[0]*d*Math.cos(p)+f[1]*sx,me.s-f[1]*d*Math.cos(p)-f[0]*sx,me.y+1.55+d*Math.sin(p));if(big){pos=V(1.2,me.s+4.2,me.y+2.5);at=V(0,me.s-6,me.y+.6);off=ch*.42}if(face)off=ch*.42;
  const g=ground(pos.x,-pos.z);if(g!==null&&pos.y<g+.35)pos.y=g+.35}
 const k=cam.pos?1-Math.exp(-dt*(mode==='free'&&(cam.ft=(cam.ft||0)+dt)>1?9:3.2)):1;if(mode!=='free'||chat)cam.ft=0;
 if(!cam.pos){cam.pos=pos;cam.at=at}else{cam.pos.lerp(pos,k);cam.at.lerp(at,k)}cam.off+=(off-cam.off)*Math.min(1,k*1.2);cam.sx=(cam.sx||0)+(cam.ox-(cam.sx||0))*k;
 eye.position.copy(cam.pos);eye.lookAt(cam.at);eye.setViewOffset(VW,VH,cam.sx,cam.off,VW,VH);eye.updateMatrixWorld();{const C=Nature.CLEAR,F=focus||chat;C.e.value.copy(eye.position);if(F&&!view)C.f.value.set(F.p.x,F.p.y+1.2,F.p.z);else C.f.value.set(me.x,me.y+1.1,-me.s);C.on.value=mode==='win'||ride||intro||show?0:1}SK.dome.position.copy(eye.position);SW.o.position.x=eye.position.x;SW.o.position.z=eye.position.z;
 const c=view?V(0,cs,view.y0+2):V(me.x+Math.sin(cam.yaw)*7,me.s+Math.cos(cam.yaw)*7,me.y),ts=LITE?4:38/2048*2;c.x=Math.round(c.x/ts)*ts;c.z=Math.round(c.z/ts)*ts;ringTick();routeTick(dt);sun.target.position.copy(c);sun.position.copy(c).addScaledVector((intro?intro.dawn:0)>0?bv.copy(Nature.SUN).lerp(DD,intro.dawn).normalize():Nature.SUN,60);names()}
/* the Back button of the Android app: closes what is open. false: nothing was open */
window.mathBack=()=>{if(mode==='free'&&info){hideInfo();return true}if(mode==='free'||mode==='win'||mode==='intro'&&intro.phase!=='film')return false;if(mode==='puzzle'||mode==='done')$('x').click();else document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true};
// Keep the rig live at normal resolution. Capture only the island behind
// the speaker at low resolution, then diffuse it for a shallow focus effect.
const renderGreeting=(()=>{
 let active=null,stamp='',backdrop=null,rig=null;
 const channel=28;
 function setup(){
  const canvas=document.createElement('canvas');
  backdrop=new THREE.CanvasTexture(canvas);
  backdrop.encoding=THREE.sRGBEncoding;
  backdrop.generateMipmaps=false;backdrop.minFilter=THREE.LinearFilter;
  rig=new THREE.Group();
  const sky=new THREE.HemisphereLight(0xfff7ef,0xb3c3d9,.61);
  const key=new THREE.DirectionalLight(0xffedd8,1.03);
  const rim=new THREE.DirectionalLight(0xc3e4ff,.67);
  rig.add(sky,key,rim);
  rig.traverse(o=>o.layers.set(channel));scene.add(rig);
 }
 return function(){
  const h=people.anupam;
  if(mode!=='host'||!h||!focus){
   if(active){active.traverse(o=>o.layers.disable(channel));active=null;stamp=''}
   ren.render(scene,eye);return;
  }
  if(!rig)setup();
  if(active!==h.root){active=h.root;active.traverse(o=>o.layers.enable(channel));stamp=''}
  const mark=[VW,VH,cam.off|0,cam.sx|0,Math.round(clock*2)].join('/');
  const saved=scene.background,mask=eye.layers.mask,exposure=ren.toneMappingExposure;
  try{
   if(stamp!==mark){
    active.visible=false;
    ren.render(scene,eye);
    active.visible=true;
    const c=backdrop.image,w=Math.max(64,Math.round(256*VW/Math.max(VW,VH))),ht=Math.max(64,Math.round(256*VH/Math.max(VW,VH)));
    if(c.width!==w||c.height!==ht){c.width=w;c.height=ht}
    const ctx=c.getContext('2d');
    ctx.filter='blur(2.5px)';
    ctx.drawImage(ren.domElement,-10,-10,w+20,ht+20);
    ctx.filter='none';ctx.fillStyle='rgba(11,28,42,.28)';ctx.fillRect(0,0,w,ht);
    backdrop.needsUpdate=true;stamp=mark;
   }
   const a=focus.a;
   rig.children[1].position.set(Math.sin(a-.69),.65,Math.cos(a-.69));
   rig.children[2].position.set(Math.sin(a+2.4),.48,Math.cos(a+2.4));
   scene.background=backdrop;eye.layers.set(channel);
   ren.toneMappingExposure=.94;
   ren.render(scene,eye);
  }finally{
   active.visible=true;eye.layers.mask=mask;scene.background=saved;ren.toneMappingExposure=exposure;
  }
 }
})();

let last=0,stop=TEST;
function frame(n){if(stop)return;requestAnimationFrame(frame);/* screens with 90 or 120 pictures a second: 60 is enough, and the phone stays cool */if(LITE&&n-last<(half?28:10))return;const raw=(n-last)/1000||.016,dt=Math.min(.05,raw);last=n;size();if(LITE){if(clock>2)pace(raw)}else if(clock>3&&!document.hidden){slow=clamp(slow+(raw>.034?1:-1.2),0,80);fast=raw<.02?fast+1:0;if(slow>=80){slow=0;worse()}else if(fast>720){fast=0;better()}}tick(dt);if(LITE)calmShadow();else ren.shadowMap.needsUpdate=Q<1||fr++%(Q<2?2:Q<3?3:5)===0;renderGreeting()}
/* phones: the shadow picture is drawn again only when the player has walked some metres, or while things move in an experiment */
let shK='';function calmShadow(){const on=STEP[step][1]&&nt<.97;sun.shadow.radius=on?1:-1;if(!on)return;const c=sun.target.position,k=[c.x,c.y,c.z].map(v=>v.toFixed(1)).join()+'|'+stage+mode+zones.filter(z=>z.near).length;if(k!==shK||mode!=='free'&&mode!=='learn'&&fr++%8===0||fr++%150===0){shK=k;ren.shadowMap.needsUpdate=true}}

/* phones: everything is sent to the graphics chip while the loading page is open, one island at a time, so that nothing stops later when a new island appears */
/* wait for the pictures of faces and clothes, but never long */
const faces=L=>Promise.race([Promise.all(L.map(h=>h&&h.ready)),new Promise(y=>setTimeout(y,7000))]);
async function warm(say){const w8=()=>new Promise(r=>TEST?r():requestAnimationFrame(()=>setTimeout(r,0)));for(const w of[...WHO,'anupam'])if(!people[w]){people[w]=Human(w);await w8()}
 if(!TEST)await faces([...WHO,'anupam'].map(w=>people[w]));
 const L=zones.map(z=>[z,z.g.visible,z.d&&z.d.visible]),hid=[],cul=[],w=ren.domElement.width,h=ren.domElement.height;for(const p of spots){const q=people[p.id];if(!q||p.k!=='who'&&p.k!=='host'||q.root.parent)continue;const z=zones.find(z=>z.i===p.i&&!z.lv).g;z.add(q.root);q.root.position.copy(V(p.x,p.s,p.y));q.root.rotation.y=Math.PI+p.face}
 for(const z of zones)z.g.visible=false;ren.setPixelRatio(1);ren.setSize(32,32,false);
 for(let i=0;i<L.length;i++){const z=L[i][0];z.g.visible=true;if(z.d)z.d.visible=true;z.g.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;cul.push(o)}});const V_=[];z.g.traverse(o=>{if(!o.visible&&!o.isLight){o.visible=true;V_.push(o)}});ren.shadowMap.needsUpdate=true;ren.render(scene,eye);z.g.visible=false;for(const o of V_)o.visible=false;for(const o of cul)o.frustumCulled=true;cul.length=0;if(say)say((i+1)/L.length);await w8()}
 for(const[z,a,b]of L){z.g.visible=a;if(z.d)z.d.visible=b}W=0;size()}

function boot(d){
 me.c=clamp(+(store.get('c')||0)|0,0,4);me.g=store.get('g')==='1'?1:0;$('nick').value=store.get('n')||'';press();const sv=d.on?d:{ver:+store.get('ver'),stage:+store.get('stage')};
 Save.load();ver=clamp(sv.ver|0,0,14);const s0=clamp(sv.stage|0,0,9);Q=startQ();build(s0);setQ(Q);if(d.on)wear();place(Math.min(8,stage));hallCheck();if(!d.on)openIntro();words();$('go').disabled=false;document.body.classList.toggle('clean',clean);
 if(d.on){me.name=String(d.name||'');const x=+d.x||0,s=+d.s||0,y=ground(x,s);if(y!==null){me.x=x;me.s=s;me.y=y}$('start').hidden=true;mode='free'}
 size();ui();const l=$('load');if(TEST)l.remove();else{window.STARTED=1;const done_=()=>{requestAnimationFrame(frame);const off=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{l.classList.add('off');setTimeout(()=>l.remove(),700)}));if(intro&&!store.get('film')&&!calm&&stage===0){const b=$('beg');$('lw').textContent='';$('ld').textContent='';l.querySelector('.lp').style.visibility='hidden';b.textContent=SETW[lang].beg;b.hidden=false;b.focus();b.onclick=()=>{Sound.wake();Sound.place();b.disabled=true;intro.play();off()}}else off()};if(LITE)warm(k=>LOAD(.7+.3*k)).catch(()=>{}).then(done_);else faces([avatar,...(intro&&intro.H||[])]).then(done_)}}
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({on:mode!=='intro',ver,stage,x:me.x,s:me.s,name:me.name}));
const go=()=>{if(hot&&hot.ready)hot.ready(d=>boot(d||{}));else boot(hot&&hot.data||{})};
const fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('800 56px "Baloo 2"'),document.fonts.load('800 56px "Baloo 2"','क')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();fonts.catch(()=>{}).then(()=>Nature.ready).then(go);
if(TEST)window.ganit={openTour,shutTour,openSpot,openToy,shutToy,goSpot,spotHit,sideSync,travelTo,get tg(){return tg},get toyOn(){return toyOn},can,blocks:()=>blocks,switchRoam,get roam(){return roam},get sundial(){return[L8.ramp,L8.ramp+L8.rl]},ground,warm,pace(a,n){for(let i=0;i<n;i++)pace(a);return step},get step(){return step},toStep,get half(){return half},resetPace(){step=SPAN[1];top_=SPAN[0];half=up_=false;slow=good=ts=tn=rest_=0},ren,scene,sun,get toys(){return toys},openSet,shutSet,setClean,setQ,ears,showInfo,get gfx(){return gfx},get Q(){return Q},get opened(){return opened},get intro(){return intro},enter,get isles(){return IS},get fox(){return fox},get pi(){return pi},get fest(){return fest},get plants(){return plants},get show(){return show},AL,piTap,eyeOf(){return eye},me,cam,keys,travel,openLab,openQuiz,openHost,shutHost,answer,WHO,get host(){return host},get lab(){return lab},get quiz(){return quiz},cards,sky(k){skyK=k;night=SKY[k].k;nt=SKY[k].nt;RN=SKY[k].rn},get Quest(){return Q_},get gates(){return gates},get hallO(){return hallO},obj,cur,reach,raiseHall,setSky,openPass,openMap,get focus(){return focus},Save,win:()=>win(),openPuzzle,proceed,goalPos,setLang,get mode(){return mode},get stage(){return stage},get G(){return G},get LV(){return LV},get IS(){return IS},get spots(){return spots},get info(){return info},found,go(sec){size();for(let i=0;i<sec*30;i++)tick(1/30)},draw(){size();ren.shadowMap.needsUpdate=true;ren.render(scene,eye);return ren.info.render},setVer(v){ver=v;build(0);place(0)},people};
}
}
