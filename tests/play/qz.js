await p.evaluate(()=>{Save.S.step[0]={d:1,p:1}});
await p.evaluate(()=>{ganit.enter();ganit.shutHost()});
await p.evaluate(()=>{document.getElementById('go').click();ganit.go(.5);ganit.shutHost()});let i=0;
for(const w of await p.evaluate(()=>ganit.WHO)){const r=await p.evaluate(w=>{const s=ganit.spots.find(s=>s.id===w&&s.k==='who');ganit.travel(s.i);ganit.me.x=s.x-Math.sign(s.x)*1.7;ganit.me.s=s.s-.4;ganit.go(1);const a=document.getElementById('try').textContent,inn=document.getElementById('in').textContent;document.getElementById('try').click();ganit.go(1);return inn+'|'+a+'|'+ganit.mode},w);
 if(false)await shot('Q'+w);
 for(let q=0;q<3;q++){const g=await p.evaluate(([w,q])=>{const Q=QUIZ[localStorage.getItem('ganit-lang')==='hi'?'hi':'en'][w][q],b=[...document.querySelectorAll('#qo button')];b[(Q.a+1)%b.length].click();ganit.go(.2);const bad=document.getElementById('qm').textContent.length>5&&document.getElementById('qx').hidden;b[Q.a].click();ganit.go(.5);return bad&&!document.getElementById('qx').hidden},[w,q]);if(!g)console.log('BADQ',w,q);if(false&&q===2)await shot('R'+w);await p.click('#qx')}
 console.log(r,await p.evaluate(()=>ganit.mode+JSON.stringify(ganit.cards)));i++}
