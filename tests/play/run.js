// node run.js WIDTH HEIGHT NAME PLAN.js [hi]   needs: npm i playwright, and python3 -m http.server 8123 in the game folder. MOB=1 acts as a phone.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [W,H,tag,plan]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]],lang=process.argv[6]||'en';
const p=await(await b.newContext(process.env.MOB?{viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:3}:{viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(20000);
p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>/rror/.test(m.type()+m.text())&&!/ERR_FAILED/.test(m.text())&&console.log('C',m.text().slice(0,500)));
await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:'/tmp/w/package/build/three.min.js',contentType:'text/javascript'});return u.startsWith(process.env.BASE||'http://127.0.0.1:8123')?r.continue():r.abort()});
if(process.env.TTS)await p.addInitScript(()=>{window.said=[];window.stops=0;let res,sf,lf,pf;window.TT={line:i=>lf&&lf({line:i,id:String(i)}),pos:(ms,line)=>pf&&pf({ms,line}),state:s=>sf&&sf({state:s}),end:()=>res&&res()};window.claude={use:async n=>n==='tts'?{speak:(t,o)=>{said.push(t.map(x=>x.text).join('|').slice(0,60)+' '+t[0].voice+' '+t.length+' lines '+JSON.stringify(o));return new Promise(r=>res=r)},onState:f=>{sf=f},onLine:f=>{lf=f},onPosition:f=>{pf=f},stop:async()=>{stops++;res&&res()}}:null}});
await p.addInitScript(l=>localStorage.setItem('ganit-lang',l),lang);await p.addInitScript(v=>{if(v)window.TW=JSON.parse(v)},process.env.TW||'');const T0=Date.now();
await p.goto((process.env.BASE||'http://127.0.0.1:8123')+'/index.html#test');await p.waitForFunction(()=>window.ganit&&ganit.LV.length&&!document.getElementById('go').disabled);console.log(tag,'boot',Date.now()-T0);
if(process.env.OPEN)await p.evaluate(()=>{Save.S.old=8;Save.save()});
const go=s=>p.evaluate(s=>ganit.go(s),s),shot=async n=>{const i=await p.evaluate(()=>{const i=ganit.draw();return[i.calls,i.triangles]});await p.screenshot({path:`/tmp/${tag}-${n}.jpg`,type:'jpeg',quality:80});console.log(tag,n,'calls',i.join(' tris '))},st=()=>p.evaluate(()=>[ganit.mode,ganit.stage,ganit.me.x.toFixed(1),ganit.me.s.toFixed(1),ganit.me.y.toFixed(1),document.getElementById('msg').textContent.slice(0,90)].join(' | '));
await new Function('p','go','shot','st','return (async()=>{'+require('fs').readFileSync(plan,'utf8')+'})()')(p,go,shot,st);
await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)});
