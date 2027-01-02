/* Which question comes next. The game remembers how often each kind of question was shown (only in this browser, key ganit-seen) and always takes one that was shown the fewest times.
   So nothing comes back before everything else of that sort has had its turn, and then it comes back with new numbers. */
const Pool=(()=>{
  const KEY='ganit-seen',LS=()=>{try{return localStorage}catch(e){return null}};let n={};try{n=JSON.parse(LS().getItem(KEY))||{}}catch(e){n={}}
  const last=[],seen=id=>n[id]|0;
  const mark=id=>{n[id]=seen(id)+1;last.push(id);if(last.length>12)last.shift();try{LS().setItem(KEY,JSON.stringify(n))}catch(e){}};
  const R={i:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),p:L=>L[Math.floor(Math.random()*L.length)],s:L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=R.i(0,i);[L[i],L[j]]=[L[j],L[i]]}return L}};
  /* L: things that can come, key: their names in the memory, not: names that must not come now. A thing with .first comes before the other new ones. */
  function take(L,key,not=[]){let a=L.filter(x=>!not.includes(key(x)));if(!a.length)a=L;const m=Math.min(...a.map(x=>seen(key(x))));a=a.filter(x=>seen(key(x))===m);const f=a.filter(x=>x.first);if(f.length)a=f;const b=a.filter(x=>!last.includes(key(x)));const t=R.p(b.length?b:a);mark(key(t));return t}
  /* ---------- the bank as questions of the learning panel ---------- */
  const LV={easy:1,trick:2,logic:2,puzzle:3,olymp:3},SEC={1:45,2:90,3:150},two=x=>Array.isArray(x)?x:[x,x];
  const made=p=>{const z=p.make(R),num=typeof z.a==='number',q={v:z.v,q:z.q,h:[z.h],w:z.w};if(num)q.a=z.a;else q.o=[z.a,...z.o].map(two);return{id:p.id,k:num?'num':'mcq',l:LV[p.c],t:SEC[LV[p.c]],c:p.c,...q}};
  const island=i=>POOL.filter(p=>p.t[0]===String(i)),find=id=>POOL.find(p=>p.id===id);
  /* ---------- the three questions of a mathematician: easy, tricky or logical, puzzle or olympiad ---------- */
  const TOPIC={euclid:['0','n','g'],brahmagupta:['n','a'],pythagoras:['1','g','n'],gauss:['2','n'],khwarizmi:['3','a'],archimedes:['4','g'],aryabhata:['5','n'],noether:['s','l'],euler:['6','c','l'],newton:['7','a'],ramanujan:['8','n']},STEP=[['easy'],['trick','logic'],['puzzle','olymp']];
  const num=x=>typeof x==='number'?[PT_.f(x),PT_.f(x)]:two(x);
  /* old: the three questions the mathematician always had. They come first for a new player; who has the card already knows them. */
  function quiz(who,i,cards){const old='w:'+who+i,T=TOPIC[who];if(cards>i&&!seen(old))n[old]=1;
    /* first the topic of the person; when all of that was seen, the other questions of the same sort that do not need a later island */
    const S_=POOL.filter(p=>STEP[i].includes(p.c)),isl=Math.max(...T.filter(x=>/\d/.test(x)).map(Number),0);let L=[{id:old,first:1},...S_.filter(p=>p.t.some(x=>T.includes(x)))];
    if(L.every(p=>seen(p.id)))L=L.concat(S_.filter(p=>!L.includes(p)&&(!/\d/.test(p.t[0])||+p.t[0]<=isl)));const t=take(L,p=>p.id);let z;
    if(t.make)z=t.make(R);else{const[e,h]=['en','hi'].map(l=>QUIZ[l][who][i]),O=e.o.map((x,k)=>[x,h.o[k]]);z={q:[e.q,h.q],a:O[e.a],o:O.filter((_,k)=>k!==e.a),h:[e.h,h.h],w:[e.w,h.w]}}
    const a=num(z.a),o=R.s([a,...z.o.map(num)]);return{id:t.id,c:t.c,q:z.q,o,a:o.indexOf(a),h:z.h,w:z.w}}
  /* ---------- the question bank in the passport ---------- */
  const KINDS=['easy','trick','puzzle','logic','olymp'],open=(kind,reach)=>POOL.filter(p=>(kind==='mix'||p.c===kind)&&(!/\d/.test(p.t[0])||+p.t[0]<=reach));
  /* question j (0 to 4) of a run; u: the names already used in this run */
  const one=(kind,reach,j,u)=>made(take(open(kind==='mix'?KINDS[j]:kind,reach),p=>p.id,u)),five=(kind,reach)=>{const L=[];for(let j=0;j<5;j++)L.push(one(kind,reach,j,L.map(q=>q.id)));return L};
  const count=(kind,reach)=>{const L=open(kind,reach);return[L.filter(p=>seen(p.id)).length,L.length]};
  return{take,made,island,find,quiz,one,five,count,KINDS,LV,seen,has:id=>!!find(id)}
})();
