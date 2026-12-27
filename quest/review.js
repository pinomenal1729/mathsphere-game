/* What the player remembers. Every kind of question is a skill, named island.question (for example slope.rise).
   Points, speed and stars never change this. A skill is "remembered" only after a right answer without help, 7 or more days after the first one.
   Also here: the choice of old questions, and the backup code. Nothing leaves the device. */
const Memo=(()=>{
 const R=typeof RULES!=='undefined'?RULES:require('./rules.js'),Sv=typeof Save!=='undefined'?Save:require('./save.js'),DAY=864e5,WAIT=[1,7,21,60];let shift=0;
 const today=()=>{const d=new Date(Date.now()+shift*DAY);return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/DAY)},S=()=>Sv.S;
 /* k: r right without help, w wrong, f day of the first right one, g day of the last right one, v how many reviews were right in a row, u day when it comes back */
 function note(key,ok){const s=S(),t=today(),k=s.skill[key]=s.skill[key]||{r:0,w:0,f:0,g:0,v:0,u:0};let out='';
  if(ok){k.r++;k.g=t;if(!k.f)k.f=t;if(!k.u)k.u=t+WAIT[0];else if(t>=k.u){k.v=Math.min(3,k.v+1);k.u=t+WAIT[k.v]}
   /* a mistake leaves the list after two right answers on two different days */
   const x=s.fix[key];if(x){if(!x.includes(t))x.push(t);if(x.length>1){delete s.fix[key];out='fixed'}}}
  else{k.w++;k.v=Math.max(0,k.v-1);k.u=t+WAIT[0];s.fix[key]=[]}
  Sv.save();return out}
 const seen=()=>Object.keys(S().skill),isl=key=>R.islands.findIndex(x=>x.id===key.split('.')[0]);
 /* 0 not met, 1 learning, 2 can do, 3 remembered */
 function level(key){const k=S().skill[key];return!k?0:S().fix[key]||k.r<2?1:k.g-k.f>=7?3:2}
 const fixes=()=>Object.keys(S().fix),fixNow=()=>fixes().filter(k=>!S().fix[k].includes(today()));
 const due=()=>seen().filter(k=>S().skill[k].u<=today()).sort((a,b)=>S().skill[a].u-S().skill[b].u);
 const mix=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
 /* n old skills: what is due, what went wrong, what is weak, then anything else already met. before: only from islands before this one */
 function choose(n,before=99){const ok=k=>isl(k)>=0&&isl(k)<before,L=[];for(const g of[mix(fixNow()).slice(0,2),due(),mix(fixNow()),mix(seen().filter(k=>level(k)===1)),mix(seen())])for(const k of g)if(ok(k)&&!L.includes(k)&&L.length<n)L.push(k);return mix(L)}
 /* the island as a whole: remembered when 3 of its skills are */
 function island(i){const L=seen().filter(k=>isl(k)===i),n=L.filter(k=>level(k)===3).length;return n>2?3:Sv.mastered(i)?2:L.length||Object.keys(S().step[i]||{}).length?1:0}
 const ready=()=>seen().length>2,doneToday=()=>S().daily.d===today();
 function daily(score,n){S().daily={d:today(),score,n,all:(S().daily.all|0)+1};Sv.save()}
 /* ---------- backup: everything the player has done, as one line of text. The name of the player stays out. ---------- */
 const KEYS=['stage','ver','cards','found','v2','garden','gtask','pi','tour'],PRE='MATHSPHERE3.';
 const sum=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h.toString(36)};
 const b64=s=>btoa(unescape(encodeURIComponent(s))),un64=s=>decodeURIComponent(escape(atob(s)));
 function pack(){const o={};for(const k of KEYS){const v=localStorage.getItem('ganit-'+k);if(v!==null)o[k]=v}const c=b64(JSON.stringify(o));return PRE+sum(c)+'.'+c}
 /* a code can come from anywhere, so only plain numbers and simple names are taken from it */
 const clean=v=>typeof v==='number'?isFinite(v)&&Math.abs(v)<1e9:typeof v==='boolean'?true:typeof v==='string'?/^[\w.:]{0,40}$/.test(v):Array.isArray(v)?v.length<400&&v.every(clean):v&&typeof v==='object'?Object.keys(v).length<900&&Object.keys(v).every(k=>/^[\w.:]{1,40}$/.test(k)&&k!=='__proto__'&&clean(v[k])):false;
 function read(code){try{const m=String(code).replace(/\s/g,'').match(/^MATHSPHERE3\.([a-z0-9]+)\.([A-Za-z0-9+/=]+)$/);if(!m||m[2].length>2e5||sum(m[2])!==m[1])return null;const o=JSON.parse(un64(m[2])),out={};
   for(const k of['stage','ver','gtask','pi','tour'])if(/^\d{1,2}$/.test(o[k]||''))out[k]=o[k];if(/^[\w:,]*$/.test(o.found||''))out.found=o.found||'';
   const c=JSON.parse(o.cards||'{}');if(!clean(c)||Object.values(c).some(n=>!Number.isInteger(n)||n<0||n>3))return null;out.cards=JSON.stringify(c);
   const v=JSON.parse(o.v2||'null');if(!v||v.v!==2||!clean(v))return null;out.v2=JSON.stringify(v);
   const g=JSON.parse(o.garden||'[]');if(Array.isArray(g))out.garden=JSON.stringify(g.slice(0,8).filter(p=>p&&typeof p.e==='string'&&/^[\w\sθπ().+*/^−·-]{1,48}$/.test(p.e)).map(p=>({e:p.e,c:(p.c|0)%5})));return out}catch(e){return null}}
 function unpack(code){const o=read(code);if(!o)return false;for(const k of KEYS)localStorage.removeItem('ganit-'+k);for(const k in o)localStorage.setItem('ganit-'+k,o[k]);return true}
 return{note,level,island,seen,isl,due,fixes,fixNow,choose,ready,daily,doneToday,today,pack,unpack,read,WAIT,set shift(n){shift=n},get shift(){return shift}}})();
if(typeof module!=='undefined')module.exports=Memo;
