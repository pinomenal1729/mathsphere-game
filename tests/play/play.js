// the whole journey with the real buttons. FROM,TO: islands; PIC=1: pictures; BAD=1: also wrong answers
const ev=(f,a)=>p.evaluate(f,a),FROM=+(process.env.FROM||0),TO=+(process.env.TO||8),PIC=process.env.PIC==='1',BAD=process.env.BAD==='1',pic=async n=>{if(PIC)await shot(n)};
await ev(async FROM=>{localStorage.clear();if(FROM){localStorage.setItem('ganit-stage',FROM)}},FROM);
if(FROM){const S={v:2,xp:0,once:{},step:{},mastery:{},badges:{},adv:{},used:{},hall:0,old:0};for(let i=0;i<FROM;i++)S.mastery[i]={ok:1,best:5,tries:1};await ev(S=>localStorage.setItem('ganit-v2',JSON.stringify(S)),S)}
await p.reload();await p.waitForFunction(()=>window.ganit&&ganit.LV.length&&!document.getElementById('go').disabled);
await ev(()=>{ganit.enter();ganit.go(1);if(ganit.mode==='host')ganit.shutHost()});
const Lq=()=>ev(()=>{const q=ganit.Quest.S;return q?{k:q.k,n:q.n,qk:q.q&&q.q.k,id:q.q&&q.q.id,l:q.q&&q.q.l,done:q.done,left:q.left,lim:q.limit,paused:q.paused,btn:(document.getElementById('lqn')||{}).textContent}:null});
const fin=async()=>{for(let k=0;k<400;k++){if(!await Lq())return}};
const walk=async()=>{for(let k=0;k<80;k++){const m=await ev(()=>{const o=ganit.obj();if(ganit.mode!=='free')return ganit.mode;ganit.me.walk={x:o.x,s:o.s,t:0};ganit.go(1);return ganit.mode});if(m!=='free')return m}return'stuck '+await st()};
for(let i=FROM;i<=TO;i++){let guard=0,seen=[];const t0=Date.now();
 while(guard++<140){const at=await ev(i=>Save.at(i),i),m=await ev(()=>ganit.mode);
  if(m==='learn'){const q=await Lq();if(!seen.includes(q.k)){seen.push(q.k);await go(1);await pic(i+q.k)}
   if(q.k==='guess'){await ev(()=>document.querySelector('#lqb .op').click());await go(.2);await ev(()=>document.querySelectorAll('.sure button')[1].click());await p.click('#lqn');continue}
   if(q.k==='check'&&q.n>=0&&q.n<3&&await ev(()=>!!document.querySelector('#lqb .op:not(:disabled)')))await ev(()=>document.querySelector('#lqb .op[data-i="0"]').click());
   if(q.k==='say'&&!q.done)await ev(()=>{let g=0;while(document.getElementById('lqn').disabled&&g++<9){const S=ganit.Quest.S,j=S.g;document.querySelectorAll('#lqb .op')[S.o4[j].indexOf(0)].click()}});
   if(q.qk&&!q.done&&(q.k==='practice'||q.k==='play'||q.k==='single'||q.k==='task')){if(PIC&&!seen.includes(q.qk)){seen.push(q.qk);await shot(i+'q'+q.qk)}
    if(BAD&&q.n===1&&!seen.includes('bad'+q.k)){seen.push('bad'+q.k);const r=await ev(()=>{const q=ganit.Quest.S.q,B=document.getElementById('lqb');if(q.k==='mcq')B.querySelectorAll('.op').forEach(b=>+b.dataset.i===1&&b.click());else if(q.k==='num'||q.k==='multi')B.querySelectorAll('.nf input').forEach(n=>{n.value='999';n.oninput()});else if(q.k==='match'){const n=q.z.pairs.length;q.val=q.z.pairs.map((_,i)=>(i+1)%n)}else if(q.k==='order')q.val=q.z.steps.map((_,i)=>i).reverse();const x0=Save.S.xp;document.getElementById('lqn').click();return[q.k,x0,Save.S.xp,document.getElementById('lqm').textContent.slice(0,70)].join(' ')});console.log(' wrong in',q.k,r);await pic(i+'bad'+q.k)}
    const r=await ev(()=>{const S=ganit.Quest.S;Ask.solve(S.q);const x=Save.S.xp;ganit.Quest.draw();const B=document.getElementById('lqb');document.getElementById('lqn').click();return[S.q.id,S.done,x,Save.S.xp]});if(r[1]!==1)console.log('NOT RIGHT',r);await go(.4);continue}
   if(q.k==='end'){await go(1);await pic(i+'end')}
   q.btn=(await Lq()||{}).btn;if(!q.btn){console.log('no button',JSON.stringify(q));break}await p.click('#lqn');await go(.4);continue}
  if(m==='lab'){const r=await ev(()=>{const id=ganit.lab.p.id,D=Labs[id];let best=null;const rec=(i,v)=>{if(best)return;if(i===D.sl.length){if(D.goal(v))best=v.slice();return}const[a,b,c]=D.sl[i];for(let x=a;x<=b+1e-9&&!best;x+=c)rec(i+1,[...v,+x.toFixed(6)])};rec(0,[]);const R=[...document.querySelectorAll('#lx input')];best.forEach((v,i)=>{R[i].value=v;R[i].dispatchEvent(new Event('input'))});ganit.go(1.5);return id+' '+best+' button '+!document.getElementById('lnx').hidden});console.log(' lab',r);await pic(i+'lab');if(await ev(()=>document.getElementById('lnx').hidden)){console.log('NO lnx');break}await p.click('#lnx');await go(1);continue}
  if(m==='puzzle'){if(i>TO)break;const a=await ev(()=>{const g=ganit.G[ganit.stage];return [[g.U*4/g.R],[g.c],[g.H&&g.H[g.miss]],[g.A/15],[g.D/2],[g.A/15],g.T&&[g.T[0]-g.w[0],g.T[1]-g.w[1]],[g.x]][ganit.stage]});
   for(let d=0;d<a.length;d++)await ev(([d,v])=>{const l=ganit.LV[ganit.stage],by=l.by||1;for(let k=0;k<30;k++){const n=document.getElementById('n'+d).textContent,c=l.fmt?null:parseInt(n)/by;if(l.fmt){if(k===0)for(let q=0;q<9;q++)document.getElementById('l'+d).click();if(k<v)document.getElementById('m'+d).click();continue}if(c===v)break;document.getElementById((c<v?'m':'l')+d).click()}},[d,a[d]]);await p.click('#act');await go(12);await p.click('#act');await go(7);
   await ev(()=>{ganit.keys.u=1;for(let k=0;k<90&&ganit.me.s<ganit.IS[Math.min(8,ganit.stage)].s-ganit.IS[Math.min(8,ganit.stage)].r+1;k++)ganit.go(.2);ganit.keys.u=0});break}
  if(m==='win'){break}
  if(m==='free'){if(i===8&&at===6&&!seen.includes('star')){seen.push('star');await ev(()=>{const I=ganit.IS[8];ganit.me.walk=null;ganit.me.x=0;ganit.me.s=I.s-5;ganit.keys.u=1;ganit.cam.yaw=0;ganit.me.h=0;for(let k=0;k<200&&ganit.mode==='free';k++)ganit.go(.2);ganit.keys.u=0});continue}
   const w=await walk();if(w.startsWith('stuck')){console.log(i,'at',at,w);await shot('stuck'+i);break}continue}
  await go(1)}
 console.log('island',i,'mastered',await ev(i=>Save.mastered(i),i),'xp',await ev(()=>Save.S.xp+' '+Save.rank().en),'|',await st(),guard,seen.join(' '),((Date.now()-t0)/1000).toFixed(0)+'s')}
await pic('z');
