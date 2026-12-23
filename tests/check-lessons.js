const L=require('../quest/lessons.js'),R=require('../quest/rules.js'),B=require('../quest/bank-1.js');require('../quest/bank-2.js');let bad=0;const say=(...a)=>{bad++;console.log(...a)};
const nums=s=>(s.replace(/<[^>]*>/g,' ').match(/\d+(?:[.,]\d+)*/g)||[]).sort().join(' ');
L.forEach((l,i)=>{const id=R.islands[i].id;for(const q of B[id])if(!l.skill[q.id])say(id,'no skill name for',q.id);for(const k in l.skill)if(!B[id].some(q=>q.id===k))say(id,'skill without question',k);
 const T=[l.name,l.cls,l.aim,l.story,l.guess.q,...l.guess.o,l.guess.why,l.end,...Object.values(l.skill)];for(const p of l.learn){T.push(p.h,p.p);if(p.f)T.push(p.f);if(p.fig){const s=p.fig();if(/NaN|undefined/.test(s))say(id,'picture',p.h[0])}}
 for(const t of T){if(!Array.isArray(t)||t.length!==2||!t[0]||!t[1])say(id,'needs two languages',t);else if(nums(t[0])!==nums(t[1]))say(id,'numbers',t[0].slice(0,70),'|',nums(t[0]),'|',nums(t[1]))}});
console.log(L.length,'lessons,',bad,'problems');
