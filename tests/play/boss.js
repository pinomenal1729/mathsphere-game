// The three boss battles: when they open, choosing and solving, clues, lamps, a topic that comes back, winning, losing, saving, both languages, all ways to start.
const ev=(f,a)=>p.evaluate(f,a);let bad=0,n=0;const ok=(t,c,x='')=>{n++;if(!c)bad++;console.log((c?'ok   ':'BAD  ')+t,c?'':x)};
const boot=()=>ev(()=>{ganit.enter();ganit.go(.3);if(ganit.mode==='host')ganit.shutHost();window.C=i=>document.getElementById(i).click();window.T=i=>document.getElementById(i).textContent;window.S_=()=>ganit.Quest.S;window.B_=n=>ganit.spots.find(p=>p.id==='boss'+n);
 window.master=k=>{for(let i=0;i<k;i++){for(const x of['d','c','p','e','u','a'])Save.step(i,x,1);Save.step(i,'q',4);Save.S.mastery[i]={ok:1,best:5,tries:1}}Save.S.old=Math.max(Save.S.old,k);Save.save()};
 window.card=i=>document.querySelector(`.crd .op[data-i="${i}"]`).click();window.badT=()=>/undefined|NaN|null|\[object/.test(T('learn'));
 /* one question: right or wrong */
 window.one=(good,wrongCard)=>{const s=S_(),r=s.R,w=r.cards.filter(i=>i!==r.m&&!r.ok.includes(i)),o={m:r.m,key:r.key,cards:r.cards,ok:r.ok,q:T('lqb')};if(wrongCard&&w.length){card(w[0]);C('lqn')}if(!s.got&&!s.told){card(r.m);C('lqn')}o.got=!!(s.got||s.told);C('lqn');o.solve=s.st;if(good){Ask.solve(s.q);C('lqn')}else for(let j=0;j<2;j++){if(s.q.k==='mcq'){const b=[...document.querySelectorAll('#lqb .opts .op')].find(b=>b.dataset.i!=='0'&&!b.disabled);b.click()}else{const i=document.querySelector('#lqb input');i.value='98765';i.oninput()}C('lqn')}o.done=s.done;o.bad=badT();o.left=s.left;o.lamps=s.lamps;C('lqn');return o}});
await ev(()=>{localStorage.setItem('ganit-tour','1')});await boot();
/* closed at first */
ok('closed for a new player',await ev(()=>{ganit.go(.3);ganit.Quest.boss(0);return!S_()&&[0,1,2].every(i=>B_(i).off&&!B_(i).g.visible)}));
await ev(()=>{ganit.openPass('puz')});ok('passport: three locked buttons',await ev(()=>{const b=[...document.querySelectorAll('.bos button')];return b.length===3&&b.every(x=>x.disabled&&/🔒/.test(x.textContent))}));await ev(()=>C('cx'));
ok('two islands are not enough',await ev(()=>{master(2);ganit.go(.3);return B_(0).off}));
/* the third gate opens the first one */
await ev(()=>{master(3);delete Save.S.mastery[2];Save.save();ganit.travel(2);ganit.Quest.gate(2);C('lqn');for(let j=0;j<5;j++){Ask.solve(S_().q);C('lqn');C('lqn')}ganit.go(.5)});ok('gate 3: a button to the battle on the last page',await ev(()=>S_().k==='end'&&!!document.querySelector('.bss button')&&!badT()));await shot('gate');
ok('the button starts battle 1',await ev(()=>{document.querySelector('.bss button').click();ganit.go(1);return S_().k==='boss'&&S_().n===0&&S_().st==='intro'&&!badT()}));await shot('intro');
ok('closing gives the world back',await ev(()=>{C('lqx');ganit.go(.5);return ganit.mode==='free'&&!B_(0).off&&B_(1).off&&B_(2).off}));
/* the stone: prompt and key */
ok('at the stone the button names it and opens it',await ev(()=>{const g=ganit,p=B_(0),I=g.isles[2],a=Math.atan2(p.x,p.s-I.s);g.travel(2);g.me.x=p.x-1.5*Math.sin(a);g.me.s=p.s-1.5*Math.cos(a);g.me.h=g.cam.yaw=a;g.go(1.2);const t=g.tg&&g.tg.id;if(t!=='boss0')return false;g.openSpot(g.tg);return S_().k==='boss'}));await ev(()=>{ganit.Quest.shut();ganit.go(.3)});await shot('stone');
/* battle 1, everything right */
const r1=await ev(()=>{const x0=Save.S.xp;ganit.Quest.boss(0);C('lqn');const L=[];while(S_().st==='pick')L.push(one(true));return{L,st:S_().st,won:Save.S.boss[0],xp:Save.S.xp-x0,bad:badT(),t:T('lqb')}});
ok('battle 1: five crossings, won',r1.L.length===5&&r1.st==='win'&&r1.won.w===1&&r1.won.m===5&&!r1.bad&&r1.L.every((o,i)=>o.left===4-i&&o.lamps===3&&!o.bad),JSON.stringify(r1));
ok('only the three known topics, each at least once, never twice in a row',r1.L.every(o=>o.m<3&&o.cards.every(i=>i<3)&&o.cards.includes(o.m))&&new Set(r1.L.map(o=>o.m)).size===3&&r1.L.every((o,i)=>!i||o.m!==r1.L[i-1].m));
ok('points for winning (150) and for solving alone (10 each)',r1.xp===200,r1.xp);await ev(()=>ganit.go(2));await shot('win');
const r1b=await ev(()=>{const x0=Save.S.xp;const b=[...document.querySelectorAll('#lqa button')];b[b.length-2].click();const k=S_().st;C('lqn');const L=[];while(S_().st==='pick')L.push(one(true));ganit.Quest.shut();return{k,xp:Save.S.xp-x0,L,t:Save.S.boss[0].t}});ok('again: new questions, the prize only once',r1b.k==='intro'&&r1b.xp<=50&&r1b.t===2&&!r1b.L.some(o=>r1.L.some(a=>a.key===o.key)),JSON.stringify([r1b.xp,r1b.L.map(o=>o.key),r1.L.map(o=>o.key)]));
/* all nine */
await ev(()=>{master(9);ganit.go(.3)});
/* wrong cards, a clue, then the language changes */
const w=await ev(()=>{ganit.Quest.boss(2);C('lqn');const s=S_(),r=s.R,O={};C('lqn');O.none=T('lqm').length>5&&s.st==='pick';C('lqh');O.clue=T('lqm').includes(r.b.clue[document.documentElement.lang==='hi'?1:0]);const W=r.cards.filter(i=>i!==r.m);O.n=r.cards.length;O.noOk=!r.cards.some(i=>r.ok.includes(i));card(W[0]);C('lqn');O.first=s.out.length===1&&!s.told&&T('lqm').length>20;
 const t=T('lqb');(ganit.setLang||(()=>C('lang2')))();O.lang=S_()===s&&T('lqb')!==t&&!badT()&&document.querySelectorAll('.crd .op.gone').length===1;(ganit.setLang||(()=>C('lang2')))();O.back=T('lqb')===t;
 card(W[1]);C('lqn');O.told=s.told===1&&/./.test(T('lqm'));O.yes=+document.querySelector('.crd .op.yes').dataset.i===r.m;C('lqn');O.solve=s.st==='solve'&&!badT();C('lqh');O.hint=T('lqm').length>10;Ask.solve(s.q);C('lqn');O.left=s.left===8&&s.lamps===3;O.own=s.log[0].own===0&&s.log[0].ok===0&&s.log[0].took===W[0];C('lqn');return O});
ok('no card, a clue, two wrong cards, the method is shown, hint, solved',Object.values(w).every(Boolean)&&w.n===4,JSON.stringify(w));
/* leave in the middle: nothing is lost, the knot is whole again */
ok('leaving in the middle',await ev(()=>{const t=JSON.stringify(Save.S.boss);ganit.Quest.shut();ganit.go(.3);return ganit.mode==='free'&&t===JSON.stringify(Save.S.boss)}));
/* lamps: two lost, the topics come back, still won */
const l2=await ev(()=>{ganit.Quest.boss(1);C('lqn');const L=[];while(S_().st==='pick')L.push(one(L.length>1));return{L,st:S_().st,b:Save.S.boss[1],bad:badT()}});
ok('battle 2: two lamps out, both topics come back, nine questions, won',l2.L.length===9&&l2.st==='win'&&l2.L[1].lamps===1&&l2.L[8].lamps===1&&l2.L[0].done===2&&!l2.bad&&[0,1].every(i=>l2.L.slice(i+1).some(o=>o.m===l2.L[i].m&&o.key!==l2.L[i].key))&&l2.L.every(o=>o.m<6&&o.cards.length===4&&o.cards.every(i=>i<6)),JSON.stringify(l2.L.map(o=>[o.m,o.lamps,o.left,o.key])));
/* three lamps out */
const l3=await ev(()=>{const x0=Save.S.xp;ganit.travel(8);ganit.Quest.boss(2);C('lqn');const L=[];while(S_().st==='pick')L.push(one(false,true));const r={n:L.length,st:S_().st,b:Save.S.boss[2],xp:Save.S.xp-x0,bad:badT(),li:document.querySelectorAll('#lqb li').length};return r});ok('three lamps out: kind page, no points lost, not won',l3.n===3&&l3.st==='lose'&&!l3.b.w&&l3.b.t===1&&l3.xp===0&&!l3.bad&&l3.li>0,JSON.stringify(l3));await ev(()=>ganit.go(.5));await shot('lose');
ok('"Read again" opens the lesson of the mixed-up topic',await ev(()=>{const m=S_().log.find(g=>g.took!==undefined).m;document.querySelector('#lqa button').click();ganit.go(.5);const o=S_().k==='learn'&&S_().i===m&&S_().read===1;ganit.Quest.shut();return o}));
/* third battle won: badge; many battles: questions, plans and texts hold */
ok('the badge for all three',await ev(()=>{const a=!!Save.S.badges.tangle;ganit.Quest.boss(2);C('lqn');while(S_().st==='pick')one(true);ganit.Quest.shut();return!a&&!!Save.S.badges.tangle&&Save.S.boss[2].m===9}));
const many=await ev(()=>{const O={bad:[],seen:new Set,same:0};for(let k=0;k<36;k++){const n=k%3;ganit.Quest.boss(n);C('lqn');const K=[];while(S_().st==='pick'){const o=one(Math.random()>.12,Math.random()<.3);if(o.bad)O.bad.push(o.key);if(K.includes(o.key))O.same++;K.push(o.key);O.seen.add(o.key);if(new Set(o.cards).size!==o.cards.length||o.m>=Boss.B[n].need)O.bad.push('cards '+o.key)}if(badT())O.bad.push('end');ganit.Quest.shut()}return{bad:O.bad,same:O.same,n:O.seen.size}});ok('36 battles: '+many.n+' of 54 stories seen, none twice in one battle',!many.bad.length&&!many.same&&many.n===54,JSON.stringify(many));
/* free roam hides them, and back */
ok('hidden in free roam',await ev(async()=>{const g=ganit;await g.switchRoam(true);g.go(.5);const a=g.roam&&[0,1,2].every(i=>B_(i).off&&!B_(i).g.visible);await g.switchRoam(false);if(g.mode==='host')g.shutHost();g.go(.5);return a&&!g.roam&&!B_(2).off}));
/* passport */
ok('passport starts battle 2 on its island',await ev(()=>{const g=ganit;if(g.mode==='host')g.shutHost();g.openPass('puz');const b=document.querySelectorAll('.bos button');if(!/✓/.test(b[1].textContent)||/undefined/.test(T('pbody')))return false;b[1].click();g.go(.5);return S_().k==='boss'&&S_().n===1&&Math.abs(g.me.s-g.isles[5].s)<12}));await shot('start2');
/* keyboard */
if(!process.env.MOB){await ev(()=>{C('lqn')});await p.keyboard.press('2');await p.keyboard.press('Enter');ok('keys 1 to 4 and Enter choose',await ev(()=>S_().got||S_().told||S_().out.length===1));await p.keyboard.press('Escape');ok('Escape closes',await ev(()=>ganit.mode==='free'))}else await ev(()=>ganit.Quest.shut());
/* reload, and a save from 3.3 without battles */
const sv=await ev(()=>JSON.stringify(Save.S.boss));await p.reload();await p.waitForFunction(()=>window.ganit&&ganit.LV.length&&!document.getElementById('go').disabled);ok('kept after a reload',await ev(s=>JSON.stringify(Save.S.boss)===s,sv));
await ev(()=>{const s=JSON.parse(localStorage.getItem('ganit-v2'));delete s.boss;localStorage.setItem('ganit-v2',JSON.stringify(s))});await p.reload();await p.waitForFunction(()=>window.ganit&&ganit.LV.length&&!document.getElementById('go').disabled);await boot();ok('an older save: points and islands stay, battles are open',await ev(()=>{ganit.go(.3);return Save.S.xp>200&&Save.count()===9&&JSON.stringify(Save.S.boss)==='{}'&&!B_(2).off}));
console.log(bad?'FAILED '+bad+' of '+n:'ALL OK '+n);
