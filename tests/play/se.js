await p.evaluate(()=>{Save.S.step[0]={d:1,p:1}});
// settings, clean view, prompts
await p.evaluate(()=>{ganit.enter();ganit.shutHost();ganit.go(1)});await p.click('#set');await go(.2);await shot('set');
const wasX=await p.evaluate(()=>Save.S.xp);
const pick=async q=>{const was=await p.evaluate(()=>LITE);const re=await p.evaluate(q=>LITE===(q==='high'&&!matchMedia('(pointer:coarse)').matches),q);
 if(re){await Promise.all([p.waitForEvent('load',{timeout:30000}),p.click('[data-q='+q+']')]);await p.waitForFunction(()=>window.ganit&&ganit.mode==='intro',null,{timeout:60000});await p.evaluate(()=>{ganit.enter();ganit.shutHost();ganit.go(1)});await p.click('#set')}else await p.click('[data-q='+q+']');
 console.log(q,'reload',re,await p.evaluate(()=>[ganit.gfx,LITE,Save.S.xp]+''))};
for(const q of (process.env.QS||'low,mid,auto').split(','))await pick(q);
await p.click('#two');await p.click('#clean');await p.keyboard.press('Escape');await go(.3);console.log('closed',await p.evaluate(()=>ganit.mode));
await p.evaluate(()=>{const s=ganit.spots.find(s=>s.id==='euclid');ganit.travel(s.i);ganit.me.x=s.x-Math.sign(s.x)*2;ganit.me.s=s.s-1.4;ganit.go(1.5)});await shot('clean');
await go(.5);console.log('prompt',await p.evaluate(()=>[document.getElementById('pr').hidden,document.getElementById('pr').textContent,document.getElementById('info').hidden]+''));
await p.click('#pr');await go(2);await shot('open');console.log('open',await p.evaluate(()=>ganit.mode+' both languages '+document.querySelectorAll('.o2').length));await p.keyboard.press('Escape');await go(.4);console.log('closed',await p.evaluate(()=>ganit.mode));await p.keyboard.press('v');await go(.2);console.log('v',await p.evaluate(()=>document.body.className+'|'+ganit.mode));
await p.keyboard.press('p');console.log('p',await p.evaluate(()=>ganit.mode));await p.keyboard.press('p');await p.keyboard.press('m');console.log('m',await p.evaluate(()=>ganit.mode));await p.keyboard.press('m');console.log('m',await p.evaluate(()=>ganit.mode));
