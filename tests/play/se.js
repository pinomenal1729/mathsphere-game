await p.evaluate(()=>{Save.S.step[0]={d:1,p:1}});
// settings, clean view, prompts
await p.evaluate(()=>{ganit.enter();ganit.shutHost();ganit.go(1)});await p.click('#set');await go(.2);await shot('set');
for(const q of['low','mid','high','auto']){await p.click('[data-q='+q+']');console.log(q,await p.evaluate(()=>[ganit.gfx,ganit.Q]+''))}
await p.click('#two');await p.click('#clean');await p.keyboard.press('Escape');await go(.3);console.log('closed',await p.evaluate(()=>ganit.mode));
await p.evaluate(()=>{const s=ganit.spots.find(s=>s.id==='euclid');ganit.travel(s.i);ganit.me.x=s.x-Math.sign(s.x)*2;ganit.me.s=s.s-1.4;ganit.go(1.5)});await shot('clean');
console.log('prompt',await p.evaluate(()=>[document.getElementById('pr').hidden,document.getElementById('pr').textContent,document.getElementById('info').hidden]+''));
await p.click('#pr');await go(2);await shot('open');console.log('open',await p.evaluate(()=>document.getElementById('info').hidden+' '+document.querySelectorAll('.o2').length));
await p.keyboard.press('Escape');await p.click('#ix');await go(.4);await shot('walk');await p.keyboard.press('v');await go(.2);console.log('v',await p.evaluate(()=>document.body.className+'|'+ganit.mode));
await p.keyboard.press('p');console.log('p',await p.evaluate(()=>ganit.mode));await p.keyboard.press('p');await p.keyboard.press('m');console.log('m',await p.evaluate(()=>ganit.mode));await p.keyboard.press('m');console.log('m',await p.evaluate(()=>ganit.mode));
