await p.evaluate(()=>{ganit.enter();ganit.shutHost()});
const ids=(await p.evaluate(()=>Object.keys(Labs))).filter((_,i)=>i%3===+process.env.K);
await p.evaluate(()=>{document.getElementById('go').click();ganit.go(.5);ganit.shutHost()});
for(const id of ids){const r=await p.evaluate(id=>{const s=ganit.spots.find(s=>s.id===id);ganit.travel(s.i);ganit.me.x=s.x-Math.sign(s.x)*(s.r-.6);ganit.me.s=s.s;ganit.go(1);const inf=document.getElementById('in').textContent,tr=document.getElementById('try').textContent;ganit.openLab(s);ganit.go(1.5);
 const D=Labs[id],R=[...document.querySelectorAll('#lx input')],o0=!document.getElementById('lk').hidden;let best=null;const rec=(i,v)=>{if(best)return;if(i===D.sl.length){if(D.goal(v))best=v.slice();return}const[a,b,c]=D.sl[i];for(let x=a;x<=b+1e-9&&!best;x+=c)rec(i+1,[...v,+x.toFixed(6)])};rec(0,[]);
 for(let i=0;i<R.length;i++)for(const x of[D.sl[i][0],D.sl[i][1],best?best[i]:D.sl[i][3]]){R[i].value=x;R[i].dispatchEvent(new Event('input'));ganit.go(.1)}ganit.go(1.2);
 return [id,'info:'+inf,tr,'goal',JSON.stringify(best),'startOK',o0,'ok',!document.getElementById('lk').hidden,document.getElementById('lr').textContent].join(' | ')},id);console.log(r);await shot('L'+id);
 await p.evaluate(()=>document.getElementById('lz').click());await go(.3);const m=await p.evaluate(()=>ganit.mode);if(m!=='free')console.log('MODE',m)}
