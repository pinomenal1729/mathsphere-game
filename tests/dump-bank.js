/* Writes many made questions as JSON for check-bank.py: node dump-bank.js 150 > bank.json */
const R=require('./rng.js'),B=require('../quest/bank-1.js');require('../quest/bank-2.js');const N=+process.argv[2]||150,O=[];
const put=(isl,q)=>{for(let i=1;i<=N;i++){const z=q.make(R(i*7919+13)),e={isl,id:q.id,k:q.k,l:q.l,v:z.v||{},q:z.q,a:z.a,tol:z.tol,h:z.h,w:z.w,o:z.o,pairs:z.pairs,steps:z.steps,sol:z.sol,parts:z.parts&&z.parts.map(p=>({q:p.q,a:p.a,tol:p.tol})),fig:z.fig||z.wfig||''};
  if(q.k==='graph'){e.ok=z.ok(z.sol);e.start=z.ok(z.s.map(s=>s.v));e.fig=z.draw(z.sol);z.say(z.sol);let n=0,t=0;const go=(j,v)=>{if(j===z.s.length){t++;n+=z.ok(v)?1:0;return}for(let x=z.s[j].min;x<=z.s[j].max+1e-9;x+=z.s[j].step)go(j+1,[...v,x])};go(0,[]);e.hits=n;e.all=t}
  O.push(e)}};
for(const k in B)if(Array.isArray(B[k]))B[k].forEach(q=>put(k,q));for(const w in B.ADV)put('adv:'+w,{...B.ADV[w],id:w});B.HALL.steps.forEach((s,i)=>O.push({...s,isl:'hall',id:'h'+i,l:3,v:{},fig:s.fig||''}));
process.stdout.write(JSON.stringify(O));
