await p.evaluate(()=>{ganit.enter();ganit.shutHost();ganit.travel(0);ganit.Quest.talk(0);ganit.go(1)});
await p.evaluate(()=>{document.querySelector('#lqn').previousSibling.click();ganit.go(.5)});
const h=await p.evaluate(()=>!!document.getElementById('lqp'));await p.evaluate(()=>{document.getElementById('lqn').click()});await go(30);
console.log('story there',h,'gone',await p.evaluate(()=>!document.getElementById('lqp')),'no crash');
