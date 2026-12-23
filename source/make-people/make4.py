# game.js for version 4: runs make3.py, then adds the realistic trees and the new things to explore (part-more.js)
import subprocess
print(subprocess.run(['python3','make3.py'],capture_output=True,text=True).stdout)
s=open('game.js').read()
def r(a,b,c=1):
    global s
    if s.count(a)!=c:print('MISS4',s.count(a),a[:90]);return
    s=s.replace(a,b)
r("Nature.plant(far,tr);","Nature.plant(far,tr,1);")
r("fonts.catch(()=>{}).then(go);","fonts.catch(()=>{}).then(()=>Nature.ready).then(go);")
r("const TREE=[['palm','palm','red'],['green','red','light'],['light','green','red'],['red','light','green'],['green','palm','light'],['palm','green','red'],['light','red','green'],['green','light','red'],['palm','red','green']];","const TREE=[['palm','palm','red'],['green','red','light'],['light','green','pine'],['red','light','green'],['pine','green','light'],['pine','green','red'],['light','red','pine'],['green','pine','red'],['palm','red','green']];")
r("Nature.plant(z,T);for(let a=0;a<7;a++)","for(let a=0,m=0;a<40&&m<(i?7:4);a++){const q=R()*6.283,d=r*(.62+R()*.3),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<2.6||near(x,k)||(last&&Math.abs(x)<7&&k>-5&&k<9)||(i===0&&Math.hypot(x+5.2,k-4.8)<3.4)||T.some(o=>Math.hypot(o.x-x,o.s-c-k)<1.1))continue;T.push({k:'bush',x,y:y-.05,s:c+k,z:.5+R()*.6,a:R()*6});m++}\n  Nature.plant(z,T);for(let a=0;a<7;a++)")
r("Math.round((last?1500:1150)*(i?1:.45)*(innerWidth<700?.6:1))","Math.round((last?2200:1900)*(i?1:.4)*(innerWidth<700?.6:1))")

# --- three more wonders, pools, hidden numbers, balloon
r("NO=18;","NO=21,MORE={0:['balloon',5.1,6.1],1:['fountain',-5.2,5.9],2:['rice',5.2,5.7],5:['fib',-5.2,5.8]},FALL={1:[.66,2.6],3:[-.66,2.4],5:[.66,2.6],7:[-.66,2.4]};")
r("const near=(x,q)=>spots.some(k=>k.i===i&&Math.hypot(k.x-x,k.s-c-q)<k.b);","const FL=!wld&&FALL[i],fx=FL?Math.sin(FL[0])*(r-1.5):0,fo=FL?-Math.cos(FL[0])*(r-1.5):0,near=(x,q)=>spots.some(k=>k.i===i&&Math.hypot(k.x-x,k.s-c-q)<k.b)||!!FL&&Math.hypot(fx-x,fo-q)<2,open_=(x,q)=>!spots.some(k=>k.i===i&&(Math.hypot(k.x-x,k.s-c-q)<k.b+1.3||q<k.s-c&&Math.abs(q-(k.s-c))<4.5&&Math.hypot(k.x*(1+(q-(k.s-c))*-.05)-x,0)<1.9));")
r("  if(last&&!wld)sundial(z,I);","""  if(!wld&&MORE[i]){const[id,ox,os]=MORE[i],g=new THREE.Group;g.position.copy(V(ox,c+os,y));z.add(g);if(id==='balloon'){const b=More.balloon(['#c8324a','#f2c230','#f5efe0','#e07a1f']);g.add(b);g.rotation.y=.4;blocks.push({x:ox,s:c+os,r:1.05});spots.push({k:'ride',id,x:ox,s:c+os,y,r:3.6,b:2,h:2.6,i,g,z,f:t=>{b.rotation.z=Math.sin(t*.7)*.012;b.fire(t,.35)}})}else{g.rotation.y=ox>0?-.75:.75;const f=O[id](g);blocks.push({x:ox,s:c+os,r:2.15});spots.push({k:'obj',id,x:ox,s:c+os,y,r:5.4,b:2.4,h:3,f,i,g,z})}}
  if(FL){More.pool(z,fx,c+fo,y);blocks.push({x:fx,s:c+fo,r:1.3});Life.waterfall(z,0,c,y,r-.35,FL[1],FL[0])}
  if(last&&!wld)sundial(z,I);""")
r("if(Math.abs(x)<3.4||near(x,k)||T.some","if(Math.abs(x)<4.4||near(x,k)||(a<160&&(!open_(x,k)||k<1&&Math.abs(x)<7.1))||T.some")
r("for(let a=0;a<60&&n<(last?7:5);a++)","for(let a=0;a<220&&n<(last?7:5);a++)")
r("const zz=.8+R()*.45;","const zz=.72+R()*.36;")
r("Nature.plant(z,T);for(let a=0;a<7;a++)","Nature.plant(z,T,innerWidth<700);for(let a=0;a<7;a++)")
r("zones[zones.length-1].grass=gr;}","""zones[zones.length-1].grass=gr;
  const[nk,sym]=More.NUM[i];for(let a=0;a<400;a++){const q=R()*6.283,d=r*(.62+R()*.27),x=Math.sin(q)*d,k=Math.cos(q)*d;if(Math.abs(x)<4||near(x,k)||(last&&Math.abs(x)<7&&k>-5&&k<9)||(a<300&&!T.some(o=>o.k!=='bush'&&Math.hypot(o.x-x,o.s-c-k)<2.2))||blocks.some(b=>Math.hypot(b.x-x,b.s-c-k)<b.r+.75))continue;const g=More.coin(sym);g.position.copy(V(x,c+k,y+.62));z.add(g);spots.push({k:'num',id:nk,x,s:c+k,y,r:1.5,b:.8,h:1.2,i,g,z,f:t=>{g.rotation.y=t*1.6;g.position.y=y+.62+Math.sin(t*2+i)*.07;g.scale.setScalar(found.has('num:'+nk)?.7:1)}});break}}""")
r("p.k==='gate'?t.gate:[t.obj","p.k==='gate'?t.gate:p.k==='ride'?t.ride:p.k==='num'?[t.num[p.id][0],t.numS,t.num[p.id][1]]:[t.obj")
r("p.k==='gate'?t.pick:t.touch","p.k==='gate'?t.pick:p.k==='ride'?t.fly:t.touch")
r("q.hidden=p.k==='host';","q.hidden=p.k==='host'||p.k==='num';if(p.k==='num'&&!found.has(key)){found.add(key);save();const n=[...found].filter(k=>k.startsWith('num')).length;Sound.play('card');confetti(V(p.x,p.s,p.y+1));toast(n>8?t.numAll:t.numT(n))}")
r("else if(p.k==='gate')openMap();else openLab(p)","else if(p.k==='gate')openMap();else if(p.k==='ride')openRide(p);else openLab(p)")
r("p.k==='host'||p.k==='gate'?1:.6)","p.k==='host'||p.k==='gate'||p.k==='ride'?1:.6)")
r("for(const p of spots){if(p===info)continue;const d=Math.hypot(p.x-me.x,p.s-me.s);if(d<26","for(const p of spots){if(p===info||p.k==='num')continue;const d=Math.hypot(p.x-me.x,p.s-me.s);if(d<26")
r("t.mapN(a,b,[...found].filter(k=>k.startsWith('lab')).length)","t.mapN(a,b,[...found].filter(k=>k.startsWith('lab')).length)+t.numN([...found].filter(k=>k.startsWith('num')).length)")
r("$('mo').textContent=t.note;","$('mo').textContent=t.note+t.credit;")
r("PLACES[i].map(([w,o])=>w?t.who[w][0]:t.obj[o][0]).join(' · ')","PLACES[i].map(([w,o])=>w?t.who[w][0]:t.obj[o][0]).concat(MORE[i]?[i?t.obj[MORE[i][0]][0]:t.ride[0]]:[]).join(' · ')")
r("z.g.visible=mode==='win'||","z.g.visible=mode==='win'||!!ride||")
r("window.ganit={","window.ganit={can:(x,s)=>can(x,s),get isles(){return IS},get fox(){return fox},")
r("function look(dt){","function look(dt){if(mode==='free'){const n=spots.find(p=>p.k==='num'&&!found.has('num:'+p.id)&&Math.abs(p.y-me.y)<1&&Math.hypot(p.x-me.x,p.s-me.s)<1.5);if(n&&n!==info){hush();showInfo(n)}else if(info&&info.k==='num'&&infoOff!==info&&Math.hypot(info.x-me.x,info.s-me.s)<2.4){if(talkT>0)talkT-=dt;return}}")
r("$('info').className=p.k;","$('info').className=p.k==='num'?'who':p.k;")
r("y+Math.sin(a)*r))})},","y+Math.sin(a)*r));const q=c.position;c.visible=Math.hypot(q.x-eye.position.x,q.y+1.5-eye.position.y,q.z-eye.position.z)>3.4||Math.hypot(q.x-me.x,q.z+me.s)<1.3})},")
# --- the ride
r("/* ---------- Touch and change ---------- */","""/* ---------- The balloon ride ---------- */
let ride=null;function openRide(p){rest('ride');const a=IS[0],S=L8.s,Y=L8.y,b=p.g.children[0],P=[[p.x,p.s,p.y],[p.x+1,p.s+3,p.y+7],[20,p.s+18,p.y+17],[27,S*.35,24],[24,S*.7,31],[14,S+10,Y+17],[-13,S+8,Y+19],[-26,S*.66,37],[-25,S*.3,30],[-17,p.s-12,19],[-3,p.s-13,12],[p.x-.6,p.s-3,p.y+5],[p.x,p.s,p.y]].map(([x,s,y])=>V(x,s,y));p.g.remove(b);scene.add(b);ride={p,b,c:new THREE.CatmullRomCurve3(P,false,'centripetal'),t:0,n:-1,x:me.x,s:me.s,L:66};cam.pos=null;cam.yaw=0;$('ride').hidden=false;$('rl').textContent=t.land;ui();Sound.play('pop')}
function rideTick(dt){const R=ride;R.t+=dt;const q=clamp(R.t/R.L,0,1),e=q<.5?.5*Math.pow(2*q,1.35):1-.5*Math.pow(2-2*q,1.35),o=R.c.getPointAt(e),f=R.c.getPointAt(Math.min(1,e+.012));R.b.position.copy(o);R.b.rotation.set(Math.sin(clock*.6)*.012,R.r=(R.r||0)+dt*.02,Math.cos(clock*.5)*.012);R.b.fire(clock,f.y>o.y?1:.25);me.s=-o.z;me.x=o.x;R.o=o;R.f=f;const h=Math.max(0,o.y-SEA);if(Math.round(h)!==R.h){R.h=Math.round(h);$('rh').textContent=t.high(R.h,(3.57*Math.sqrt(h)).toFixed(1))}const n=Math.min(t.rideL.length-1,Math.floor(q*t.rideL.length));if(n!==R.n){R.n=n;$('rt').textContent=t.rideL[n]}if(q>=1)shutRide()}
function shutRide(){if(!ride)return;const R=ride;scene.remove(R.b);R.b.position.set(0,0,0);R.b.rotation.set(0,0,0);R.p.g.add(R.b);me.x=R.x;me.s=R.s;ride=null;$('ride').hidden=true;cam.pos=null;cam.yaw=0;mode='free';infoOff=R.p;ui()}$('rl').onclick=shutRide;
/* ---------- The fox knows where a number is hidden ---------- */
let fox=null;function foxTick(dt){const I=wld?null:IS.find(I=>Math.abs(me.s-I.s)<I.r+2);if(!I||mode==='ride'){if(fox)fox.root.visible=false;return}if(!fox){if(mode!=='free')return;fox=More.fox();scene.add(fox.root);fox.i=-1}const p=spots.find(p=>p.k==='num'&&p.i===I.i);if(!p)return;if(fox.i!==I.i){fox.i=I.i;fox.x=I.i?-1.9:-1.6;fox.s=I.s-(I.i?3.4:3.2);fox.h=0;fox.go=0}fox.root.visible=true;
 const done=found.has('num:'+p.id),dm=Math.hypot(me.x-fox.x,me.s-fox.s),inn=Math.hypot(p.x,p.s-I.s)||1,tx=done?fox.x:p.x*(1-1.15/inn),ts=done?fox.s:I.s+(p.s-I.s)*(1-1.15/inn),dx=tx-fox.x,ds=ts-fox.s,l=Math.hypot(dx,ds);let run_=0;
 if(!done&&l>.15&&(dm<3.6||fox.go&&dm<6.5)&&mode==='free'){if(!fox.go&&!fox.said){fox.said=1;toast(t.foxT)}fox.go=1;run_=dm<4.4?3.7:1.5;let a=Math.atan2(dx,ds);for(const b of blocks){const bx=b.x-fox.x,bs=b.s-fox.s,d=Math.hypot(bx,bs);if(d<b.r+.55&&Math.hypot(b.x-tx,b.s-ts)>b.r+.2){const g=turn(a,Math.atan2(bx,bs));if(Math.abs(g)<1.5)a-=(g>=0?1:-1)*(1.6-Math.abs(g))}}fox.h+=turn(fox.h,a)*Math.min(1,dt*7);const v=Math.min(run_*dt,l);fox.x+=Math.sin(fox.h)*v;fox.s+=Math.cos(fox.h)*v}else{fox.go=0;if(dm<9)fox.h+=turn(fox.h,Math.atan2(me.x-fox.x,me.s-fox.s))*Math.min(1,dt*3)}
 fox.play(run_>2?'Run':run_?'Walk':'Survey');fox.tick(dt);const y=ground(fox.x,fox.s);fox.root.position.copy(V(fox.x,fox.s,y===null?I.y:y));fox.root.rotation.y=Math.PI-fox.h}
/* ---------- Touch and change ---------- */""")
r(" else if(mode!=='busy')me.mv=0;"," else if(mode!=='busy')me.mv=0;if(ride)rideTick(dt);foxTick(dt);")
r("avatar.root.visible=!focus&&!chat;","avatar.root.visible=!focus&&!chat&&!ride;")
r(" else if(focus||chat){const F="," else if(ride){const o=ride.o,f=ride.f,d=f.clone().sub(o);d.y*=.4;if(d.lengthSq()<1e-6)d.set(0,0,-1);d.normalize();ride.d=ride.d?ride.d.lerp(d,Math.min(1,dt*.7)):d.clone();const k=V(0,-o.z+(ride.d.z<0?26:-26),5),e=k.sub(o).normalize(),m=ride.d.clone().multiplyScalar(.55).addScaledVector(e,.75).normalize();m.y=clamp(m.y,-.4,.1);const c=Math.cos(cam.yaw),n=Math.sin(cam.yaw);m.set(m.x*c-m.z*n,m.y,m.x*n+m.z*c);pos=o.clone().add(new THREE.Vector3(0,1.8,0)).addScaledVector(new THREE.Vector3(m.x,0,m.z).normalize(),.3);at=pos.clone().addScaledVector(m,10);off=0;cam.pos=null}\n else if(focus||chat){const F=")
r("if(!drag||drag.id!==e.pointerId||mode!=='free')return;","if(!drag||drag.id!==e.pointerId||mode!=='free'&&mode!=='ride')return;")
r("album:shutAlbum}[mode]","album:shutAlbum,ride:shutRide}[mode]")
r("function disposeAll(o){","const skyB=More.sky(scene),flies_=More.flies(scene);\nfunction disposeAll(o){")
r("fly(clock,A.position);","fly(clock,A.position);skyB(clock,A.position);skyB.show(!wld);flies_(clock,A.position,wld?0:night);")
r("fly.g=","fly.g=",0)
open('game.js','w').write(s)
