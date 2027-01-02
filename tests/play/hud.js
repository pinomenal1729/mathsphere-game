// After every panel the buttons Map, Passport, Settings, the joystick and the goal must be back (ANUPAM, 2 January 2027: they were gone after the learning panel closed).
const ev=(f,a)=>p.evaluate(f,a);let bad=0,n=0;const ok=(t,c,x='')=>{n++;if(!c)bad++;console.log((c?'ok   ':'BAD  ')+t,c?'':x)};
await ev(()=>{localStorage.setItem('ganit-tour','1');ganit.enter();ganit.go(.3);window.$$=i=>document.getElementById(i);window.C=i=>$$(i).click();window.vis=()=>ganit.mode+' '+['set','mp','cb','stick','goal'].filter(i=>{const r=$$(i).getBoundingClientRect();return $$(i).hidden||r.width<20||r.right<1||r.bottom<1||r.left>innerWidth-1||r.top>innerHeight-1||getComputedStyle($$(i)).visibility!=='visible'}).join()});
/* open a panel, close it: everything must be there at once, and still after a moment */
const back=async(t,open,close)=>{await ev(open);const r=await ev(c=>{const m=ganit.mode;new Function(c)();const now=vis();ganit.go(.2);return[m,now,vis()]},close);ok(t,r[0]!=='free'&&r[1]==='free '&&r[2]==='free ',JSON.stringify(r))};
await back('welcome of the host',()=>0,'ganit.shutHost()');
const X="C('lqx')",ESC="document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))";
await back('teacher, closed with the cross',()=>ganit.Quest.talk(0),X);await shot('after');
await back('teacher, closed with Escape',()=>ganit.Quest.talk(0),ESC);
await back('first lesson, guess, then to the experiment',()=>{ganit.Quest.talk(0);for(let i=0;i<9&&ganit.Quest.S.k!=='guess';i++){const b=[...document.querySelectorAll('#lqa button')];(ganit.Quest.S.k==='check'?b[0]:$$('lqn')).click()}document.querySelector('#lqb .op').click();document.querySelector('.sure button').click()},"C('lqn')");
await ev(()=>{for(let i=0;i<9;i++){for(const k of['d','c','p','e','u','a'])Save.step(i,k,1);Save.step(i,'q',4);Save.S.mastery[i]={ok:1,best:5,tries:1}}Save.S.old=8;Save.save();ganit.go(.3)});
await back('lesson read again',()=>ganit.Quest.talk(0),X);
await back('gate',()=>ganit.Quest.gate(0),X);
await back('check-up',()=>ganit.Quest.checkup(0),X);
await back('question bank',()=>ganit.Quest.gym('mix'),X);
await back('long puzzle',()=>ganit.Quest.puzzle(PUZ[0].id),X);
await back('boss battle',()=>ganit.Quest.boss(0),X);
await back('gate passed, last button',()=>{ganit.travel(0);ganit.Quest.gate(0);C('lqn');for(let j=0;j<5;j++){Ask.solve(ganit.Quest.S.q);C('lqn');C('lqn')}},"C('lqn')");
await back('map',()=>C('mp'),"C('mx')");
await back('passport',()=>C('cb'),"C('cx')");
await back('settings',()=>C('set'),"C('sx')");
await back('how-to-play film',()=>{C('set');C('howto')},'ganit.shutTour()');
await back('experiment',()=>ganit.openLab(ganit.spots.find(p=>p.k==='obj'&&p.id==='ramp')),"C('lz')");
await back('questions of a mathematician',()=>ganit.openQuiz(ganit.spots.find(p=>p.id==='euclid')),"C('qz')");
await back('exhibit',()=>ganit.openToy(ganit.toys[0]),"C('tz')");
await back('garden',()=>ganit.openSpot(ganit.spots.find(p=>p.k==='garden')),"C('gz')");
console.log(bad?'FAILED '+bad+' of '+n:'ALL OK '+n);
