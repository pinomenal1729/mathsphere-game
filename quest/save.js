/* What the player has done: MathXP, mastery, badges. Kept in the browser only, under one key with a version number.
   The older keys (stage, cards, found, n, c, g ...) stay as they were, so an old save still works. */
const Save=(()=>{
  const KEY='ganit-v2',R=typeof RULES!=='undefined'?RULES:require('./rules.js');
  const LS=()=>{try{return typeof localStorage!=='undefined'?localStorage:null}catch(e){return null}};
  const get=k=>{try{return LS().getItem(k)}catch(e){return null}},put=(k,v)=>{try{LS().setItem(k,v)}catch(e){}};
  const parse=(s,d)=>{try{const o=JSON.parse(s);return o&&typeof o==='object'?o:d}catch(e){return d}};
  const fresh=()=>({v:2,xp:0,once:{},step:{},mastery:{},badges:{},adv:{},used:{},skill:{},fix:{},rem:{},daily:{},chk:{},puz:{},boss:{},hall:0,old:0});
  let S=fresh();
  /* Free roam plays on a copy where everything is open. The real one waits, and nothing is written or paid until it is back. */
  let real=null;
  function play(on){if(on&&!real){real=S;S=fresh();S.old=8;S.hall=9;S.hallUp=1;R.islands.forEach((_,i)=>{S.mastery[i]={ok:1,best:0,tries:0}})}else if(!on&&real){S=real;real=null}}
  const save=()=>real?undefined:put(KEY,JSON.stringify(S));
  /* Everything that gives points has a name (its points are kept beside it), and a name pays only one time, so a reload or an easy question played again gives nothing. */
  function earn(name,n){if(real||S.once[name])return 0;n=Math.round(n);S.once[name]=n||1e-9;S.xp=Math.max(0,S.xp+n);save();return n}
  function lose(name,n){if(S.once[name])return 0;const a=S.xp;S.xp=Math.max(0,S.xp+Math.round(n));S.once[name]=S.xp-a||1e-9;save();return S.xp-a}
  function load(){
    const raw=parse(get(KEY),null);S=fresh();
    if(raw&&raw.v===2){for(const k in S)if(typeof raw[k]===typeof S[k]&&raw[k]!==null)S[k]=raw[k];S.xp=Math.max(0,Math.round(+S.xp)||0)}
    else{ /* version 1 had no points: give them for the things already done, and keep the islands open */
      const cards=parse(get('ganit-cards'),{}),found=(get('ganit-found')||'').split(',').filter(Boolean),st=Math.max(0,Math.min(9,+get('ganit-stage')||0));
      for(const w in cards)if(cards[w]>2)S.once['card:'+w]=R.xp.card,S.xp+=R.xp.card;
      for(const f of found){const[k]=f.split(':');const n={who:R.xp.meet,lab:R.xp.lab,num:R.xp.number}[k];if(n&&!S.once[f]){S.once[f]=n;S.xp+=n}}
      S.old=Math.min(8,st);save()}
    return S}
  const speedBonus=(left,limit)=>limit>0?Math.round(R.xp.speed*Math.max(0,Math.min(1,left/limit))):0;
  /* points for one challenge answer. q: {id,l,why}, left and limit in seconds (limit 0: clock off) */
  function answer(isl,q,ok,first,left,limit){
    const key='c:'+isl+':'+q.id;
    if(!ok)return first?{n:lose('w:'+isl+':'+q.id,R.xp.wrong),parts:[['wrong',R.xp.wrong]]}:{n:0,parts:[]};
    if(!first)return{n:earn(key+':r',S.once[key]?0:R.xp.retry),parts:[['retry',R.xp.retry]]};
    if(S.once[key])return{n:0,parts:[],again:1};
    const parts=[['right',R.xp.right]],sp=speedBonus(left,limit);if(sp)parts.push(['speed',sp]);if(q.l===3)parts.push(['hard',R.xp.hard]);if(q.why)parts.push(['why',R.xp.why]);
    return{n:earn(key,parts.reduce((a,p)=>a+p[1],0)),parts}}
  function rank(xp=S.xp){let i=0;R.ranks.forEach((r,k)=>{if(xp>=r[0])i=k});const a=R.ranks[i][0],b=R.ranks[i+1]?R.ranks[i+1][0]:null;return{i,en:R.ranks[i][1],hi:R.ranks[i][2],from:a,to:b,part:b?(xp-a)/(b-a):1}}
  const mastered=i=>!!(S.mastery[i]&&S.mastery[i].ok);
  /* an attempt at the challenge is finished: right = correct on the first try */
  function attempt(i,right,total,o={}){const m=S.mastery[i]=S.mastery[i]||{ok:0,best:0,tries:0};m.tries++;m.best=Math.max(m.best,right);const pass=right>=R.challenge.pass,first=pass&&!m.ok;let xp=0;if(pass){m.ok=1;xp=earn('island:'+i,R.xp.island);if(right===total)badge('nohint');if(o.untimed)badge('calm');if(m.tries>1&&first)badge('again');if(mastered(3)&&mastered(5))badge('trigwave');if(mastered(0)&&mastered(7))badge('slopecalc')}save();return{pass,first,xp}}
  const news=[];
  function badge(id){if(real||S.badges[id])return false;S.badges[id]=1;news.push(id);save();return true}
  const step=(i,k,v)=>{const s=S.step[i]=S.step[i]||{};if(v!==undefined){s[k]=v;save()}return s[k]||0};
  function reset(){const L=LS();if(!L)return;for(const k of Object.keys(L))if(k.startsWith('ganit-')&&!['ganit-lang','ganit-gfx','ganit-vol','ganit-voice','ganit-snd','ganit-calm','ganit-both','ganit-big','ganit-hc'].includes(k))L.removeItem(k);S=fresh()}
  /* the next step on an island: 0 discover 1 predict 2 experiment 3 understand 4 practice 5 challenge 6 done */
  function at(i){if(mastered(i))return 6;const s=S.step[i]||{};return!s.d?0:!s.p?1:!s.e?2:!s.u?3:(s.q||0)<R.practice.need||!s.a?4:5}
  return{load,play,save,earn,lose,answer,rank,attempt,badge,news,step,at,mastered,reset,speedBonus,get S(){return S},count:()=>R.islands.filter((_,i)=>mastered(i)).length}
})();
if(typeof module!=='undefined')module.exports=Save;
