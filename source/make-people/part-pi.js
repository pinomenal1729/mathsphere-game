/* ---------- Pi, the guide: walks with the player, gives hints and is happy about right answers ---------- */
const PW=()=>PIW[lang];let pi=null,piT=0,piN=+(store.get('pin')||0)|0,piStep=0,piWait=1.2;const piMet=()=>store.get('pi')==='1';
function piOk(x,s){const y=ground(x,s);if(y===null||Math.abs(y-me.y)>.6)return null;for(const b of blocks)if(!(b.low&&me.y>b.low)&&Math.hypot(x-b.x,s-b.s)<b.r+.42)return null;return y}
/* the best free place near the player: right, left, behind */
function piSpot(){const f=[Math.sin(cam.yaw),Math.cos(cam.yaw)],L=mode==='intro'?[[W<H?.72:.95,.1]]:mode==='win'&&!wld?[[-.85,-.1],[.85,0],[0,.9]]:[[1,.45],[1,-.2],[-1,.45],[-1,-.2],[.6,-1],[0,-1.2],[0,1.3]];for(const[r,a]of L){const x=me.x+f[0]*a+f[1]*r,s=me.s+f[1]*a-f[0]*r,y=piOk(x,s);if(y!==null)return{x,s,y}}return null}
function piTick(dt){if(!pi){pi=Pi.make();scene.add(pi.root);pi.h=Math.PI;pi.act=6}
 const near=mode==='free'||mode==='intro'||mode==='win'||mode==='puzzle'||mode==='done'||mode==='busy';pi.root.visible=near&&!focus&&!chat&&!!pi.in;
 if(piT>0)piT-=dt;if(!near){$('pb').hidden=true;return}
 const q=piSpot(),d=q?Math.hypot(q.x-pi.x,q.s-pi.s):0,dy=q&&pi.in?Math.abs(q.y-pi.y):0;let v=0;
 if(q&&(!pi.in||d>45||pi.w!==wld)){Object.assign(pi,q,{in:true,w:wld,leap:null,go:false})}
 else if(pi.leap){const l=pi.leap,e=q||l.b;l.t=Math.min(1,l.t+dt/l.d);l.b=e;const u=l.t;pi.x=mix(l.a.x,e.x,u);pi.s=mix(l.a.s,e.s,u);pi.y=mix(l.a.y,e.y,u)+l.h*4*u*(1-u);if(u>=1){pi.leap=null;pi.thumb=1.2}}
 else if(q&&(d>5||dy>1.2)&&mode!=='busy'){pi.leap={a:{x:pi.x,s:pi.s,y:pi.y},b:q,t:0,d:clamp(d/16,.7,1.5),h:clamp(d*.16,.9,3)};pi.h=Math.atan2(q.x-pi.x,q.s-pi.s)}
 else if(q&&mode!=='busy'){if(d>.45)pi.go=true;if(d<.08)pi.go=false;if(pi.go){let a=Math.atan2(q.x-pi.x,q.s-pi.s);v=Math.min(d*3.4+.5,6.2);const w=Math.min(v*dt,d);let x=pi.x+Math.sin(a)*w,s=pi.s+Math.cos(a)*w;
   /* walk around the player and around things, never through them */
   const push=(bx,bs,r)=>{const ex=x-bx,es=s-bs,l=Math.hypot(ex,es)||.01;if(l<r){const g=(ex*(q.s-bs)-es*(q.x-bx))>0?1:-1,k=(r-l)/l;x+=ex*k-es/l*-g*w*.8;s+=es*k+ex/l*-g*w*.8}};push(me.x,me.s,.62);for(const b of blocks)if(!(b.low&&me.y>b.low))push(b.x,b.s,b.r+.3);
   const y=ground(x,s);if(y!==null&&Math.abs(y-pi.y)<.8){pi.x=x;pi.s=s;pi.y=mix(pi.y,y,Math.min(1,dt*14))}else{pi.leap={a:{x:pi.x,s:pi.s,y:pi.y},b:q,t:0,d:.7,h:.9}}
   pi.h+=turn(pi.h,a)*Math.min(1,dt*9)}}
 const ex=eye.position.x-pi.x,es=-eye.position.z-pi.s,toEye=Math.atan2(ex,es);if(!pi.go&&!pi.leap&&(me.mv<.05||mode!=='free')){pi.h+=turn(pi.h,toEye+(mode==='free'?-.12:0))*Math.min(1,dt*4)}
 pi.look.y=clamp(turn(pi.h,Math.atan2(me.x-pi.x,me.s-pi.s)),-.55,.55)*(piT>0?0:.6);
 if((pi.act-=dt)<0&&!pi.go){pi.act=7+Math.random()*7;if(!calm)pi[['jump','wave','thumb'][Math.random()*3|0]]=1.65}
 pi.talk=pi.clip&&pi.clip===clip?clip.level(clip.time()):0;pi.tick(dt,Math.min(1,v/5));pi.root.position.copy(V(pi.x,pi.s,pi.y));pi.root.rotation.y=Math.PI-pi.h;
 /* the first hello, and the bubble over its head */
 if(mode==='free'&&!piMet()&&!info&&(piWait-=dt)<0){store.set('pi',1);piSay('hello',PW().hello);pi.wave=3}
 const B=$('pb');if(piT>0&&mode==='free'&&pi.root.visible&&(!info||info.k==='obj')){B.hidden=false;pv.copy(V(pi.x,pi.s,pi.y+1.28)).project(eye);const w=B.offsetWidth,h=B.offsetHeight,top=info?$('info').getBoundingClientRect().bottom+8:62,x=clamp((pv.x*.5+.5)*W,w/2+8,W-w/2-8),y=Math.max(top+h,(.5-pv.y*.5)*H-10);if(pv.z>1||y>H)B.hidden=true;B.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`}else B.hidden=true}
/* k: name of the sound, c: the words. Pi stays quiet while another person speaks. */
function piVoice(k,c){if(!voiceOn||speaking||mode==='host')return;const n=++sayN,live=()=>n===sayN;if(clip)clip.stop();clip=null;Sound.set(snd>0,false);const end=()=>{if(live()){clip=null;if(pi)pi.clip=null;Sound.set(snd>0,snd>1)}};Voice.play(lang+'-pi-'+k,live,c).then(x=>{if(!x||!live())return;clip=x;if(pi)pi.clip=x;return x.done.then(end)}).catch(end)}
function piSay(k,c){$('pb').textContent=c;piT=Math.max(3.5,c.length/11+1.5);piVoice(k,c)}
/* a tap on Pi: first what to do here, then something about Pi, and so on */
function piTap(){const w=PW(),L=[],i=IS.findIndex(I=>Math.abs(me.s-I.s)<I.r+1.5);if(!wld&&i>=0){if(spots.some(p=>p.k==='who'&&p.i===i&&(cards[p.id]||0)<3))L.push('who');if(spots.some(p=>p.k==='num'&&p.i===i&&!found.has('num:'+p.id)))L.push('fox');if(spots.some(p=>p.k==='obj'&&p.i===i&&!found.has('lab:'+p.id)))L.push('lab')}L.push(stage<NL?'level':'top');
 const n=piN++;store.set('pin',piN%1000);const k=n%2?'fact'+((n>>1)%w.fact.length):L[(n>>1)%L.length];piSay(k,n%2?w.fact[(n>>1)%w.fact.length]:w[k]);Sound.play('click');pi[n%2?'jump':'thumb']=1.6;pi.act=9}
function piHit(e){if(!pi||!pi.root.visible||mode!=='free')return false;const a=V(pi.x,pi.s,pi.y+1.25).project(eye),b=V(pi.x,pi.s,pi.y).project(eye);if(a.z>1)return false;const y0=(.5-a.y*.5)*H,y1=(.5-b.y*.5)*H,x=(a.x*.5+.5)*W,h=y1-y0;return Math.abs(e.clientX-x)<Math.max(26,h*.55)&&e.clientY>y0-14&&e.clientY<y1+10}
/* Pi in the puzzles. piStep: 0 nothing yet, 1 the idea, 2 the hint with the numbers */
function piRow(face){const w=PW(),q=PT(stage);if(!q)return;$('ph').hidden=false;$('pf').className=face||(piStep?'think':'');const c=piStep===1?w.idea[wld][stage]:piStep===2?q.hint(G[stage]).replace(/^\s*(Hint|इशारा):\s*/,'').trim():'';$('pw').textContent=c.charAt(0).toUpperCase()+c.slice(1);$('pw').hidden=!c;$('pm').hidden=piStep>1;$('pm').textContent=piStep?w.more:w.ask}
$('pm').onclick=()=>{if(mode!=='puzzle')return;piStep++;Sound.play('click');piRow();if(piStep===1)piVoice('idea'+wld+stage,PW().idea[wld][stage])};
function piEnd(ok,more){if(more)piStep=2;const w=PW(),L=ok?w.ok:w.no,i=Math.random()*L.length|0;if(ok){piRow('yes');$('pw').textContent=L[i];$('pw').hidden=false;$('pm').hidden=true;if(pi){pi.jump=2.2;pi.thumb=4}}else{piRow('no');if(pi)pi.sad=2}setTimeout(()=>{if(mode===(ok?'done':'puzzle'))piVoice((ok?'ok':'no')+i,L[i])},TEST?0:450)}
