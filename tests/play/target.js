// The words of the prompt and the thing that opens are always the same, also while the player and the view move. Every panel closes with
// its button, with Escape, and when the player leaves for another island.
const ev=(f,a)=>p.evaluate(f,a);let bad=0,n=0;const ok=(t,c,x='')=>{n++;if(!c){bad++;console.log('BAD  '+t,x)}};
await ev(()=>{localStorage.setItem('ganit-tour','1');Save.S.old=8;for(let i=0;i<9;i++){for(const k of['d','c','p','e','u','a'])Save.step(i,k,1);Save.step(i,'q',4);Save.S.mastery[i]={ok:1,best:5,tries:1}}Save.save();ganit.enter();ganit.go(.3);if(ganit.mode==='host')ganit.shutHost();window.shutAll=()=>{for(let k=0;k<4&&ganit.mode!=='free';k++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));if(ganit.info)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true}));document.getElementById('win').hidden=true};
 /* what is open now, as one word */
 window.what=()=>{const g=ganit,v=i=>!document.getElementById(i).hidden;return v('toy')?'toy:'+g.toyOn.id:v('lab')?'obj:'+g.lab.p.id:v('quiz')?'who:'+g.quiz.p.id:v('gard')?'garden:garden':v('album')?'pass:pass':v('host')?'host:anupam':v('learn')?'gate-or-teacher:'+g.Quest.S.k:v('info')?g.info.k+':'+g.info.id:'nothing'}});
const isles=process.env.ISLES?process.env.ISLES.split(',').map(Number):[4,6,7,0,1,5,8];
for(const i of isles){const r=await ev(i=>{const g=ganit,out=[],I=g.isles[i],T=g.toys.concat(g.spots).filter(q=>q.i===i&&!q.off&&q.k!=='num');let checks=0,same=0,flips=0;
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(i+7);
  for(const q of T.filter(q=>q.k==='toy'||q.k==='who'))for(let a=0;a<10;a++){const an=a/10*6.283,d=.95+rnd()*1.5,x=q.x+Math.sin(an)*d,s=q.s+Math.cos(an)*d;if(g.ground(x,s)===null||g.blocks().some(b=>!(b.p&&b.p.off)&&Math.hypot(b.x-x,b.s-s)<b.r+.25))continue;
   shutAll();g.me.walk=null;g.me.x=x;g.me.s=s;g.me.y=g.ground(x,s);g.cam.yaw=Math.atan2(q.x-x,q.s-s)+(rnd()-.5)*1.6;g.cam.pos=null;
   /* move and turn while looking at the words */
   let last=null;for(let k=0;k<12;k++){g.cam.yaw+=.05*(a%2?1:-1);if(k%3===0)g.keys.u=1;else g.keys.u=0;g.go(.034);if(g.mode!=='free')break;const w=document.getElementById('pr').hidden?null:document.getElementById('pr').dataset.w;if(last!==null&&w!==last)flips++;last=w}g.keys.u=0;
   const b=document.getElementById('pr');if(g.mode!=='free'||b.hidden){shutAll();continue}checks++;const t=g.tg,words=b.dataset.w,want=t.k+':'+t.id;
   /* press, move on for a moment, let go: the pressed one must open */
   if(a%3===0){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));g.me.x-=.35;g.go(.1);if(b.dataset.w!==words)out.push('words changed under the finger '+words)}
   if(a%3===1)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'e',code:'KeyE',bubbles:true}));else b.click();
   const got=what(),goal=got.startsWith('gate-or-teacher');if(got===want||goal&&(t.k==='who'||t.k==='gate'))same++;else out.push(words+' opened '+got+' wanted '+want);shutAll()}
  /* the same place and direction always gives the same answer */
  const q=T.find(q=>q.k==='toy');let ans=new Set;if(q)for(let k=0;k<4;k++){shutAll();g.travel(i);g.go(.1);shutAll();g.me.x=q.x*.75;g.me.s=q.s-1.3;g.cam.yaw=.4;g.go(.1);ans.add(g.tg?g.tg.k+g.tg.id:'-')}
  return{checks,same,flips,out,ans:[...ans]}},i);ok('island '+(i+1)+' prompt = target',r.checks&&r.checks===r.same&&!r.out.length,r.out.slice(0,4).join(' | '));ok('island '+(i+1)+' same answer each time',r.ans.length<2,r.ans.join());console.log('island',i+1,'presses',r.checks,'right',r.same,'changes of words while moving',r.flips)}
if(!process.env.ISLES||process.env.ISLES.includes('4')){
 /* a tap on a teacher's body opens the teacher, also when an exhibit is close */
 for(const w of['archimedes','euler','newton']){const r=await ev(w=>{const g=ganit,q=g.spots.find(q=>q.k==='who'&&q.id===w);shutAll();g.travel(q.i);g.go(.2);shutAll();g.me.x=q.x*.4;g.me.s=q.s-2.2;g.cam.yaw=g.me.h=Math.atan2(q.x-g.me.x,q.s-g.me.s);g.cam.pos=null;g.go(.3);const v=new THREE.Vector3(q.x,q.y+1.1,-q.s).project(g.eyeOf()),h=g.spotHit({clientX:(v.x*.5+.5)*innerWidth,clientY:(.5-v.y*.5)*innerHeight});return h&&h.k+':'+h.id},w);ok('a tap on '+w,r==='who:'+w,r)}
 /* closing */
 const open=k=>ev(k=>{const g=ganit;shutAll();g.travel(4);g.go(.2);shutAll();const T={toy:()=>g.openToy(g.toys.find(q=>q.id==='archimedes')),lab:()=>g.openLab(g.spots.find(q=>q.k==='obj'&&q.i===4)),quiz:()=>g.openQuiz(g.spots.find(q=>q.id==='archimedes'&&q.k==='who')),learn:()=>g.Quest.talk(4),garden:()=>g.travelTo(g.spots.find(q=>q.k==='garden')),info:()=>{const q=g.spots.find(q=>q.id==='archimedes'&&q.k==='who');g.me.x=q.x*.6;g.me.s=q.s-1.2;g.showInfo(g.spots.find(q=>q.id==='archimedes'&&q.k==='who'),true)},pass:()=>g.openPass(),map:()=>g.openMap(),pause:()=>g.openSet(),host:()=>g.openHost(g.spots.find(q=>q.k==='host'))};T[k]();g.go(.3)},k);
 const X={toy:'tz',lab:'lz',quiz:'qz',learn:'lqx',garden:'gz',info:'ix',pass:'cx',map:'mx',pause:'sx',host:'hg'},id={garden:'gard',pass:'album',map:'mapc',pause:'setc'};
 const free=(k,s)=>ev(([k,s])=>{ganit.go(.2);return document.getElementById(s).hidden&&ganit.mode==='free'},[k,s]);
 for(const k in X){const box=id[k]||k;await open(k);ok(k+' is open',!await ev(s=>document.getElementById(s).hidden,box));const see=await ev(x=>{const r=document.getElementById(x).getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>=40&&r.height>=40&&r.top>=0&&r.right<=innerWidth+1&&!!e&&(e.id===x||!!e.closest('#'+x))},X[k]);ok(k+' close button can be seen and pressed',see);await ev(x=>document.getElementById(x).click(),X[k]);ok(k+' closes with its button',await free(k,box));
  await open(k);await p.keyboard.press('Escape');ok(k+' closes with Escape',await free(k,box));
  if(k!=='host'){await open(k);await ev(()=>ganit.travel(6));ok(k+' closes when the player goes to another island',await free(k,box))}else await ev(()=>shutAll())}
 /* the exhibit stays until it is closed, and can be played again */
 await open('toy');const st_=await ev(()=>{ganit.go(40);const a=!document.getElementById('toy').hidden;document.getElementById('tg').click();ganit.go(.5);const b=ganit.toyOn.u>0,back=document.getElementById('tk').textContent;document.getElementById('tk').click();return[a,b,back,ganit.mode]});ok('exhibit still open after 40 s, plays again, Back closes',st_[0]&&st_[1]&&st_[3]==='free',st_.join());
 for(const l of['en','hi'])for(const w of await ev(()=>ganit.toys.map(t=>t.id))){const r=await ev(([l,w])=>{const x=EXHIBITS[l][w];return x&&x.length===5&&x.every(s=>s.length>3)},[l,w]);ok('text '+l+' '+w,r)}}
console.log(bad?'FAILED '+bad+' of '+n:'ALL OK '+n);
