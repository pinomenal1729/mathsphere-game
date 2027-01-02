/* Checks the questions of the boss battles (quest/boss-bank.js). Run: node tests/check-boss.js
   Names of topics must not appear in a question, every answer is worked out a second way from the numbers in the question, and both languages say the same. */
const fs=require('fs'),vm=require('vm'),path=require('path'),rng=require('./rng.js'),Q=path.join(__dirname,'../quest/');
const c=vm.createContext({module:{}});vm.runInContext(['pool-1','pool-2','pool-3','boss-bank'].map(f=>fs.readFileSync(Q+f+'.js','utf8')).join('\n')+'\nmodule.exports=BOSS',c);const B=c.module.exports;
const R=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i),sum=L=>L.reduce((a,b)=>a+b,0),first=(f,a=0,s=1)=>{for(let x=a;x<1e6;x+=s)if(f(x))return x},rad=Math.PI/180,area=(f,a,b,n=2e4)=>sum(R(0,n-1).map(i=>f(a+(b-a)*(i+.5)/n)))*(b-a)/n,list=(a,d,n)=>{let s=0,x=a;for(let i=0;i<n;i++){s+=x;x+=d}return s};
/* N: the numbers as they stand in the English question */
const T={tank:N=>{const m=(N[3]-N[1])/(N[2]-N[0]);return N[1]+m*(N[4]-N[0])},ramp:N=>N[2]*N[1],battery:N=>{let x=N[1],h=0;while(x>0){x-=(N[0]-N[1])/N[2];h++}return h},heat:N=>N[4]*9/5+32,screen:N=>first(h=>h*h+N[1]**2===N[0]**2),
cinema:N=>list(N[0],N[1]-N[0],N[3]),saving:N=>list(N[0],N[1],N[2]),logs:N=>sum(R(N[2],N[0])),swim:N=>{let d=1,x=N[0];while(x<N[6]){x+=N[2]-N[0];d++}return d},bells:N=>sum(R(1,N[3])),prizes:N=>list(N[1],N[2],N[0]),
kite:N=>N[0]*Math.sin(N[1]*rad),boat:N=>N[0]/Math.tan(N[1]*rad),ladder:N=>N[1]/Math.cos(N[0]*rad),plane:N=>N[1]/Math.sin(N[0]*rad),tree:N=>N[1]*Math.tan(N[0]*rad),
garden:N=>first(x=>x*(x+N[0])===N[1]),rope:N=>Math.max(...R(0,N[0]/2).map(x=>x*(N[0]/2-x))),jet:N=>{const g=x=>-(x-N[0])*(x-N[1]);return R(0,40).sort((a,b)=>g(b)-g(a))[0]},hands:N=>first(n=>{let h=0;for(let i=0;i<n;i++)h+=i;return h===N[0]},2),
ferris:N=>{const m=(N[0]+N[1])/2,r=(N[1]-N[0])/2;return m-r*Math.cos(90*rad)},tide:N=>{const h=x=>Math.cos(2*Math.PI*x/N[1]);return R(0,N[1]).sort((a,b)=>h(a)-h(b))[0]},swing:N=>{let t=0,n=0;while(t+N[0]<=60){t+=N[0];n++}return n},day:N=>N[1]+(N[0]-N[1])/2,
swimmer:N=>Math.hypot(N[0],N[1]),tug:N=>N[0]-(N[1]+N[2]),
moment:(N,q)=>{const k=+(q.q[0].match(/gone (\d*)t²/)[1]||1),t=q.v.t,g=x=>k*x*x;return(g(t+1e-5)-g(t-1e-5))/2e-5},patch:N=>{const A=t=>(N[1]+N[0]*t)**2;return(A(1e-5)-A(-1e-5))/2e-5},tap:N=>area(t=>N[0]*t,0,N[1]),brake:N=>area(t=>N[0]*(1-t/N[2]),0,N[2]),
sixes:N=>N[0]/6,balls:N=>N[2]*N[0]/(N[0]+N[1]),seeds:N=>N[1]/(N[0]/100),coins:N=>N[0]*.25,late:N=>N[4]/N[1]/N[3],fish:N=>N[0]/(N[2]/N[1])};
const X={wheel:(N,q)=>{const t=(N[1]%N[0])/N[0];return t===0?'At the lowest place':t===.5?'At the highest place':'?'},drone:N=>{let x=N[0],y=N[1];for(let i=0;i<N[4];i++){x+=N[2];y+=N[3]}return`(${x}, ${y})`}};
const LEAK=[/slope|pythagor|progression|trigono|parabola|\bwaves?\b|\bsine?\b|vector|calculus|derivative|probab|\bchance/i,/ढाल|पाइथागोरस|श्रेढ़ी|त्रिकोणमिति|परवलय|तरंग|सदिश|कैलकुलस|अवकलज|प्रायिकता|संभावना/],bad={},say=(k,m)=>{(bad[k]=bad[k]||new Set).add(m)};let n=0;
for(let i=0;i<9;i++)if(B.filter(b=>b.m===i).length<6)say('island '+i,'fewer than 6 questions');if(new Set(B.map(b=>b.id)).size!==B.length)say('names','double');
for(const b of B){for(const l of[0,1])if(LEAK[l].test(b.clue[l]))say(b.id,'clue names the topic: '+b.clue[l]);if(b.ok.includes(b.m))say(b.id,'ok');
 for(let k=1;k<=200;k++){const q=b.make(rng(k*7919+5)),D=s=>(s.match(/\d+(\.\d+)?/g)||[]).map(Number),e=Array.isArray(q.a)?q.a[0]:q.a;n++;for(const l of[0,1])if(LEAK[l].test(q.q[l]))say(b.id,'question names the topic: '+q.q[l]);if(b.ref)continue;
  const all=JSON.stringify([q.q,q.a,q.o||[],q.h,q.w]);if(/undefined|NaN|null|Infinity|\$\{|\d\.\d{4}|\[object/.test(all))say(b.id,'text '+all.slice(0,200));if(/\ba (8|11|18|8\d)\b/.test(q.q[0]))say(b.id,'a/an '+q.q[0]);if(!/[ऀ-ॿ]/.test(q.q[1])||!/[ऀ-ॿ]/.test(q.h[1]))say(b.id,'Hindi');
  for(const p of[q.q,q.w])if(D(p[0]).sort().join()!==D(p[1]).sort().join()&&!['bells','swim'].includes(b.id))say(b.id,'numbers differ: '+p[0]+' / '+p[1]);
  if(typeof q.a==='number'){if(!Number.isInteger(q.a*2)||q.a<=0)say(b.id,'awkward '+q.a);if(D(q.h[0]).includes(q.a)&&!D(q.q[0]).includes(q.a))say(b.id,'hint tells it: '+q.h[0]+' '+q.a);const x=T[b.id]&&T[b.id](D(q.q[0]),q);if(!(Math.abs(x-q.a)<1e-3))say(b.id,`second way ${x}, bank ${q.a}: ${q.q[0]}`)}
  else{const x=X[b.id]&&X[b.id](D(q.q[0]),q);if(x!==e)say(b.id,`second way ${x}, bank ${e}`);const S=[q.a,...q.o].map(z=>Array.isArray(z)?z[0]:z);if(new Set(S).size!==4)say(b.id,'same answer twice '+S)}}}
if(process.argv[2])for(const b of B){const q=b.make(rng(77));console.log(b.m,b.id,'|',q.q[0],'| =',q.a,'|',q.w[0])}
console.log(B.length+' battle questions ('+B.filter(b=>b.ref).length+' from the big bank), '+n+' made');const E=Object.entries(bad);for(const[k,s]of E)console.log('BAD',k,[...s].slice(0,2).join('\n   '));console.log(E.length?E.length+' PROBLEMS':'ALL OK');process.exit(E.length?1:0);
