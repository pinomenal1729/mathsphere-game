/* The learning loop of an island: discover, predict, experiment, understand, practise, challenge, reward.
   Words of the lessons: lessons.js. Questions: bank-1.js, bank-2.js. Points and times: rules.js. What is saved: save.js.
   Quest(G) gets a small set of tools from game.js and never touches the 3D world by itself. */
const QW={
en:{steps:['Discover','Predict','Experiment','Understand','Practise','Challenge','Reward'],
 next:'Next',back:'Back',close:'Close',listen:'Listen again',start:'Tell me more',guessT:'What do you think?',guessN:'There is no wrong guess. You will test it yourself.',guessOk:'Good. Remember your guess. Now test it!',toLab:'Go to the experiment',
 seeWhy:'What did we find?',youSaid:'You guessed:',was:'That is what happens!',wasNot:'The experiment shows something else:',rule:'Rule',practise:'Start to practise',
 prT:'Practice',prN:'No clock, no lost points. Ask for hints.',check:'Check',hint:'Hint',hint2:'Stronger hint',show:'Show me how',right:'Right!',notYet:'Not yet.',how:'How it works:',ready:'The gate is ready for you.',toGate:'Go to the gate',
 chT:'Wake the gate',chN:(n,p)=>`${n} questions. ${p} right answers wake the gate. A wrong answer is only a chance to learn.`,go:'I am ready',
 clockOn:'Clock on',clockOff:'Clock off',clockN:'With the clock on, a fast answer gives up to 50 extra points. Without the clock you learn and unlock the same things.',
 q:(a,b)=>`Question ${a} of ${b}`,time:s=>`${s} seconds left`,pause:'Pause',paused:'Paused. The clock waits for you.',cont:'Go on',retry:'Think again. Now there is no clock.',timeUp:'Time is up. No points are lost. Here is a clue, now try without the clock.',almost:'Look at the solution, then go on.',
 pass:'The gate is awake!',fail:'Not enough gems yet',score:(a,b)=>`${a} of ${b} right on the first try`,look:'Look at these again:',learned:'You can now do this:',practiseThese:'Practise these',again:'Try again with new questions',open:'Go through the gate',done:'Done',
 xp:'MathXP',parts:{right:'right',speed:'fast',hard:'hard question',why:'explained why',wrong:'first try was wrong',retry:'right after a hint',island:'island mastered',predict:'guess',experiment:'experiment',understand:'understood',practice:'practice',meet:'new friend',lab:'experiment',number:'hidden number',card:'card won',advanced:'advanced challenge',hall:'the great lamp',discover:'mystery found'},
 noMore:'You already have the points for this kind of question.',badge:'New badge:',rankUp:'New rank:',pairs:'Tap one on the left, then its partner on the right.',order:'Tap the steps in the right order. Tap again to take one out.',slide:'Move the sliders.',num:'Your answer',part:n=>'Part '+n,minus:'Plus or minus',missing:'Answer this first.',bad:'Write a number, like 12, 0.5 or 3/4.',
 obj:{talk:n=>`Talk to ${n}`,lab:n=>`Experiment: ${n}`,learn:n=>`Learn with ${n}`,gate:'Wake the gate',hall:'Go to the Hall of Mathematics',card:n=>`Win the card of ${n}`,master:(n)=>`New: master “${n}” (see the map)`},
 gateN:'The gate',gateD:n=>`${n} of 5 gems shine`,gateOpen:'This gate is open.',gateWait:'The gate sleeps. First learn its secret from the teacher under the yellow light.',tryIt:'Answer its questions',replay:'Try it again for fun',lesson:'Open the lesson',
 adv:'Advanced challenge',advN:'One hard question. No clock. Hints are allowed.',advDone:'Solved! This page of your passport is complete.',hallOpen:'Light the lamp',hallDone:'The great lamp shines',cert:'See my certificate',of:'of'},
hi:{steps:['खोजो','अंदाज़ा','प्रयोग','समझो','अभ्यास','चुनौती','इनाम'],
 next:'आगे',back:'पीछे',close:'बंद करो',listen:'फिर से सुनो',start:'और बताओ',guessT:'तुम्हें क्या लगता है?',guessN:'कोई भी अंदाज़ा गलत नहीं है। तुम खुद इसे जाँचोगे।',guessOk:'बढ़िया। अपना अंदाज़ा याद रखो। अब इसे जाँचो!',toLab:'प्रयोग पर चलो',
 seeWhy:'हमें क्या मिला?',youSaid:'तुम्हारा अंदाज़ा:',was:'यही होता है!',wasNot:'प्रयोग कुछ और दिखाता है:',rule:'नियम',practise:'अभ्यास शुरू करो',
 prT:'अभ्यास',prN:'न घड़ी, न अंक कटेंगे। मदद माँग सकते हो।',check:'जाँचो',hint:'इशारा',hint2:'बड़ा इशारा',show:'हल दिखाओ',right:'सही!',notYet:'अभी नहीं।',how:'ऐसे होता है:',ready:'द्वार तुम्हारे लिए तैयार है।',toGate:'द्वार पर चलो',
 chT:'द्वार को जगाओ',chN:(n,p)=>`${n} सवाल। ${p} सही जवाब द्वार को जगा देंगे। गलत जवाब बस सीखने का मौका है।`,go:'मैं तैयार हूँ',
 clockOn:'घड़ी चालू',clockOff:'घड़ी बंद',clockN:'घड़ी चालू हो तो तेज़ जवाब पर 50 तक ज़्यादा अंक मिलते हैं। घड़ी के बिना भी सीखना और खुलना बराबर है।',
 q:(a,b)=>`सवाल ${a} / ${b}`,time:s=>`${s} सेकंड बाकी`,pause:'रोको',paused:'रुका हुआ है। घड़ी तुम्हारा इंतज़ार कर रही है।',cont:'जारी रखो',retry:'फिर सोचो। अब घड़ी नहीं है।',timeUp:'समय पूरा हुआ। कोई अंक नहीं कटा। यह इशारा देखो, अब बिना घड़ी के करो।',almost:'हल देखो, फिर आगे बढ़ो।',
 pass:'द्वार जाग गया!',fail:'अभी रत्न कम हैं',score:(a,b)=>`${b} में से ${a} पहली बार में सही`,look:'इन्हें फिर से देखो:',learned:'अब तुम यह कर सकते हो:',practiseThese:'इनका अभ्यास करो',again:'नए सवालों से फिर कोशिश करो',open:'द्वार के पार चलो',done:'हो गया',
 xp:'MathXP',parts:{right:'सही',speed:'तेज़',hard:'कठिन सवाल',why:'कारण बताया',wrong:'पहली बार गलत',retry:'इशारे के बाद सही',island:'टापू पर महारत',predict:'अंदाज़ा',experiment:'प्रयोग',understand:'समझा',practice:'अभ्यास',meet:'नया दोस्त',lab:'प्रयोग',number:'छिपी संख्या',card:'कार्ड जीता',advanced:'कठिन चुनौती',hall:'महादीप',discover:'रहस्य मिला'},
 noMore:'इस तरह के सवाल के अंक तुम्हें पहले ही मिल चुके हैं।',badge:'नया बैज:',rankUp:'नया पद:',pairs:'बाईं ओर एक चुनो, फिर दाईं ओर उसका जोड़ा।',order:'चरणों को सही क्रम में छुओ। हटाने के लिए फिर से छुओ।',slide:'पट्टियाँ खिसकाओ।',num:'तुम्हारा जवाब',part:n=>'भाग '+n,minus:'धन या ऋण',missing:'पहले इसका जवाब दो।',bad:'एक संख्या लिखो, जैसे 12, 0.5 या 3/4।',
 obj:{talk:n=>`${n} से बात करो`,lab:n=>`प्रयोग: ${n}`,learn:n=>`${n} के साथ सीखो`,gate:'द्वार को जगाओ',hall:'गणित भवन चलो',card:n=>`${n} का कार्ड जीतो`,master:n=>`नया: “${n}” में महारत पाओ (नक्शा देखो)`},
 gateN:'द्वार',gateD:n=>`5 में से ${n} रत्न चमक रहे हैं`,gateOpen:'यह द्वार खुला है।',gateWait:'द्वार सो रहा है। पहले पीली रोशनी के पास खड़े गुरु से इसका राज़ सीखो।',tryIt:'इसके सवालों के जवाब दो',replay:'मज़े के लिए फिर करो',lesson:'पाठ खोलो',
 adv:'कठिन चुनौती',advN:'एक कठिन सवाल। घड़ी नहीं। इशारे ले सकते हो।',advDone:'हल हो गया! तुम्हारे पासपोर्ट का यह पन्ना पूरा है।',hallOpen:'दीप जलाओ',hallDone:'महादीप चमक रहा है',cert:'मेरा प्रमाणपत्र देखो',of:'/'}};

/* ---------- one question on the screen ---------- */
const Ask=(()=>{
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e},tx=(s,k)=>Array.isArray(s)?s[k]:s;
 const RND={i:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),p:L=>L[Math.floor(Math.random()*L.length)],s:L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}};
 /* read a number: 12, −3, 0.5, 3/4, 1,000 and Hindi digits */
 const read=s=>{s=String(s).replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d)).replace(/[−–]/g,'-').replace(/,(?=\d{2,3}(\D|$))/g,'').replace(/\s|°|%$/g,'');const m=s.match(/^(-?\d*\.?\d+|-?\d+\.)(?:\/(-?\d*\.?\d+))?$/);if(!m)return NaN;const v=m[2]!==undefined?+m[1]/+m[2]:+m[1];return isFinite(v)?v:NaN};
 /* make a new question from a recipe */
 function make(t){const z=t.make?t.make(RND):t,q={id:t.id,l:t.l,k:t.k||'num',why:t.why,t:t.t,z,sel:null,val:[]};
  if(q.k==='mcq')q.ord=RND.s(z.o.map((_,i)=>i));
  if(q.k==='match'){q.ord=RND.s(z.pairs.map((_,i)=>i));q.val=z.pairs.map(()=>null)}
  if(q.k==='order'){do q.ord=RND.s(z.steps.map((_,i)=>i));while(q.ord.every((v,i)=>v===i));q.val=[]}
  if(q.k==='graph')q.val=z.s.map(s=>s.v);
  return q}
 const LET=['A','B','C','D','E','F'];
 /* draw the question in box; lang 0 or 1. changed() is called after every tap */
 function draw(q,box,lang,both,changed){const z=q.z,W=QW[lang?'hi':'en'];box.replaceChildren();const h=el('h2','qt',tx(z.q,lang));box.append(h);if(both)box.append(el('p','o2',tx(z.q,1-lang)));
  if(z.fig&&q.k!=='graph')box.append(el('div','fg',typeof z.fig==='function'?z.fig():z.fig));
  if(q.k==='mcq'){const u=el('div','opts');q.ord.forEach((i,n)=>{const b=el('button','op',`<i>${LET[n]}</i><span>${tx(z.o[i],lang)}</span>`);b.type='button';b.setAttribute('aria-pressed',q.sel===i);b.dataset.i=i;b.onclick=()=>{q.sel=i;for(const k of u.children)k.setAttribute('aria-pressed',+k.dataset.i===i);changed(true)};u.append(b)});box.append(u)}
  else if(q.k==='num')box.append(field(q,0,z.unit,lang,changed));
  else if(q.k==='multi')z.parts.forEach((p,i)=>{const d=el('div','prt');d.append(el('p','',`<b>${i+1}.</b> ${tx(p.q,lang)}`),field(q,i,p.unit,lang,changed));box.append(d)});
  else if(q.k==='match'){box.append(el('p','how',W.pairs));const u=el('div','mt');let cur=null;const re=()=>{const used=q.val;[...l.children].forEach((b,i)=>{b.setAttribute('aria-pressed',cur===i);b.dataset.n=used[i]===null?'':i+1});[...r.children].forEach((b,n)=>{const i=used.indexOf(q.ord[n]);b.dataset.n=i<0?'':i+1;b.classList.toggle('on',i>=0)})},l=el('div'),r=el('div');z.pairs.forEach((p,i)=>{const b=el('button','op',`<span>${tx(p[0],lang)}</span>`);b.type='button';b.onclick=()=>{cur=cur===i?null:i;re();changed()};l.append(b)});q.ord.forEach(j=>{const b=el('button','op',`<span>${tx(z.pairs[j][1],lang)}</span>`);b.type='button';b.onclick=()=>{const k=q.val.indexOf(j);if(cur===null){if(k>=0){q.val[k]=null;re()}return}if(k>=0)q.val[k]=null;q.val[cur]=j;cur=q.val.indexOf(null);if(cur<0)cur=null;re();changed()};r.append(b)});u.append(l,r);box.append(u);cur=q.val.indexOf(null);if(cur<0)cur=null;re()}
  else if(q.k==='order'){box.append(el('p','how',W.order));const u=el('div','opts ord'),re=()=>[...u.children].forEach((b,n)=>{const p=q.val.indexOf(q.ord[n]);b.dataset.n=p<0?'':p+1;b.classList.toggle('on',p>=0)});q.ord.forEach(j=>{const b=el('button','op',`<i></i><span>${tx(z.steps[j],lang)}</span>`);b.type='button';b.onclick=()=>{const p=q.val.indexOf(j);if(p>=0)q.val.splice(p,1);else q.val.push(j);re();changed()};u.append(b)});box.append(u);re()}
  else if(q.k==='graph'){const f=el('div','fg'),s=el('p','gsay'),up=()=>{f.innerHTML=z.draw(q.val);s.innerHTML=tx(z.say(q.val),lang)};box.append(el('p','how',W.slide),f,s);z.s.forEach((k,i)=>{const w=el('label','sl'),b=el('b'),r=el('input'),sv=()=>b.textContent=String(+q.val[i].toFixed(3)).replace('-','−')+(k.u||'');r.type='range';r.min=k.min;r.max=k.max;r.step=k.step;r.value=q.val[i];r.oninput=()=>{q.val[i]=+r.value;sv();up();changed()};sv();w.append(el('span','',tx(k.n||k.name||'',lang)),b,r);box.append(w)});up()}
 }
 function field(q,i,unit,lang,changed){const W=QW[lang?'hi':'en'],d=el('div','nf'),n=el('input'),m=el('button','pm_','±');n.type='text';n.inputMode='decimal';n.autocomplete='off';n.maxLength=14;n.setAttribute('aria-label',W.num);n.value=q.val[i]||'';n.placeholder=W.num;n.oninput=()=>{q.val[i]=n.value;d.classList.remove('bad');changed()};m.type='button';m.setAttribute('aria-label',W.minus);m.onclick=()=>{const v=n.value.trim();n.value=/^[-−]/.test(v)?v.slice(1):'−'+v;n.oninput();n.focus()};const s=el('button','pm_','/');s.type='button';s.setAttribute('aria-label','/');s.onclick=()=>{if(!n.value.includes('/')){n.value+='/';n.oninput()}n.focus()};d.append(m,n,s);if(unit)d.append(el('span','un',tx(unit,lang)));return d}
 /* true, false, or null when something is still missing */
 function check(q,box){const z=q.z,ok=(v,a,t)=>Math.abs(v-a)<=(t||.001)+1e-9;
  if(q.k==='mcq')return q.sel===null?null:q.sel===0;
  if(q.k==='num'||q.k==='multi'){const P=q.k==='num'?[z]:z.parts,V=P.map((p,i)=>read(q.val[i]||'')),F=box?[...box.querySelectorAll('.nf')]:[];if(V.some(isNaN)){V.forEach((v,i)=>F[i]&&F[i].classList.toggle('bad',isNaN(v)));const f=F[V.findIndex(isNaN)];if(f)f.querySelector('input').focus();return null}const R=P.map((p,i)=>ok(V[i],p.a,p.tol));if(q.k==='multi')R.forEach((r,i)=>F[i]&&(F[i].classList.toggle('no',!r),F[i].classList.toggle('yes',r)));return R.every(Boolean)}
  if(q.k==='match')return q.val.includes(null)?null:q.val.every((v,i)=>v===i);
  if(q.k==='order')return q.val.length<z.steps.length?null:q.val.every((v,i)=>v===i);
  if(q.k==='graph')return!!z.ok(q.val)}
 /* put in the right answer (used by the tests and by "Show me how") */
 function solve(q){const z=q.z;if(q.k==='mcq')q.sel=0;else if(q.k==='num')q.val=[String(z.a)];else if(q.k==='multi')q.val=z.parts.map(p=>String(p.a));else if(q.k==='match')q.val=z.pairs.map((_,i)=>i);else if(q.k==='order')q.val=z.steps.map((_,i)=>i);else q.val=[...z.sol]}
 const freeze=box=>{for(const b of box.querySelectorAll('button,input'))b.disabled=true};
 return{make,draw,check,solve,read,freeze,RND}})();

const Quest=G=>{
 const $=G.$,L=()=>G.lang()==='hi'?1:0,W=()=>QW[G.lang()],T=s=>Array.isArray(s)?s[L()]:s,IS=RULES.islands,N=IS.length;
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e};
 const body=$('lqb'),acts=$('lqa'),msg=$('lqm'),timer=$('lqt');
 let S=null;/* what is open now: {k: discover|guess|learn|practice|ready|play|end|adv|hall, i, ...} */
 const btn=(t,f,main,id)=>{const b=el('button',main?'main':'');b.type='button';b.textContent=t;b.onclick=()=>{G.sound('click');f()};if(id)b.id=id;return b};
 const say=(h,c='')=>{msg.innerHTML=h;msg.className=c;msg.hidden=!h;if(h&&c!=='keep')requestAnimationFrame(()=>msg.scrollIntoView&&msg.scrollIntoView({block:'nearest'}))};
 const name=i=>T(LESSONS[i].name);

 /* ---------- points on the screen ---------- */
 let gt=0,rk=null;
 function gain(parts,n){if(rk===null)rk=Save.rank(Save.S.xp-n).i;const w=W(),r=Save.rank(),box=$('gain');G.words();if(n){box.replaceChildren(el('b','',(n>0?'+':'−')+Math.abs(n)+' '+w.xp),el('span','',parts.map(p=>`${w.parts[p[0]]||p[0]} ${p[1]>0?'+':'−'}${Math.abs(p[1])}`).join(' · ')));box.className=n>0?'up':'down';box.hidden=false;box.style.animation='none';void box.offsetWidth;box.style.animation='';clearTimeout(gt);gt=setTimeout(()=>box.hidden=true,3600);$('xp').classList.remove('hit');void $('xp').offsetWidth;$('xp').classList.add('hit')}
  hud();if(r.i>rk&&n>0){rk=r.i;setTimeout(()=>{G.sound('card');G.toast(w.rankUp+' '+(L()?r.hi:r.en),5)},1400)}else rk=r.i;news()}
 function news(){while(Save.news.length){const id=Save.news.shift(),b=RULES.badges.find(b=>b[0]===id);if(b)setTimeout(()=>{G.sound('card');G.toast('🏅 '+W().badge+' '+(L()?b[2]:b[1]),5)},2200)}}
 /* give points one time for something with a name */
 function pay(key,kind){const n=Save.earn(key,RULES.xp[kind]);if(n)gain([[kind,n]],n);return n}
 function hud(){const r=Save.rank(),x=$('xp');x.innerHTML=`<b>${Save.S.xp.toLocaleString('en-IN')}</b><span>${W().xp}</span><em>${L()?r.hi:r.en}</em><i style="--p:${r.part}"></i>`;x.setAttribute('aria-label',`${Save.S.xp} ${W().xp}, ${L()?r.hi:r.en}`)}

 /* ---------- open and close the card ---------- */
 function open(s,view){if(S&&S.k==='play')stop();S=s;G.rest('learn');if(view)G.look(view);$('learn').hidden=false;draw();G.ui()}
 function shut(){if(!S)return;const s=S;stop();S=null;$('learn').hidden=true;G.free();G.hush();G.words();if(s.then)s.then()}
 function head(k,i,sub){const at=Math.min(6,Save.at(i));$('lqs').replaceChildren(...W().steps.map((x,n)=>{const e=el('li',n===k?'now':n<at||n<k?'ok':'',`<span>${x}</span>`);if(n===k)e.setAttribute('aria-current','step');return e}));$('lqs').hidden=false;$('lqc').textContent=name(i)+' · '+W().steps[k]+(sub?' · '+sub:'')}
 function draw(){if(!S)return;$('lqx').setAttribute('aria-label',W().close);say('');acts.replaceChildren();if(S.k!=='play')timer.hidden=true;body.className='';DRAW[S.k]();$('learn').scrollTop=0}
 const DRAW={
  discover(){const{i}=S,l=LESSONS[i];head(0,i);body.replaceChildren(el('h2','',G.who(IS[i].who)[0]),el('p','aim',T(l.aim)),el('p','cap'));body.lastChild.id='lqp';G.speak(T(l.story),IS[i].who,'d','lqp',()=>l.story[1-L()]);
   acts.append(btn(W().listen,()=>G.speak(T(l.story),IS[i].who,'d','lqp',()=>l.story[1-L()],true)),btn(W().next,()=>{if(!Save.step(i,'d')){Save.step(i,'d',1);pay('q:'+i+':d','meet')}G.hush();S.k='guess';draw()},1,'lqn'))},
  guess(){const{i}=S,g=LESSONS[i].guess,w=W();head(1,i);S.ord=S.ord||Ask.RND.s([0,1,2]);const had=Save.step(i,'p');body.replaceChildren(el('h2','',T(g.q)),el('p','how',w.guessN));const u=el('div','opts');S.ord.forEach((n,j)=>{const b=el('button','op',`<i>${'ABC'[j]}</i><span>${T(g.o[n])}</span>`);b.type='button';b.dataset.i=n;b.setAttribute('aria-pressed',had===n+1);b.onclick=()=>{G.sound('click');const first=!Save.step(i,'p');Save.step(i,'p',n+1);if(first)pay('q:'+i+':p','predict');for(const k of u.children)k.setAttribute('aria-pressed',+k.dataset.i===n);done()};u.append(b)});body.append(u);const done=()=>{say(w.guessOk,'ok');acts.replaceChildren(btn(w.toLab,()=>{shut();G.goal()},1,'lqn'))};if(had)done()},
  learn(){const{i}=S,l=LESSONS[i],p=l.learn[S.n],w=W();head(3,i,(S.n+1)+' '+w.of+' '+l.learn.length);body.replaceChildren();
   if(!S.n){const g=Save.step(i,'p');if(g){const d=el('div','found '+(g===1?'ok':''));d.innerHTML=`<b>${w.youSaid}</b> ${T(l.guess.o[g-1])}<br><b>${g===1?w.was:w.wasNot}</b> ${T(l.guess.why)}`;body.append(d)}}
   body.append(el('h2','',T(p.h)));if(p.fig)body.append(el('div','fg',p.fig()));if(p.f)body.append(el('p','rule',T(p.f)));body.append(el('p','',T(p.p)));if(G.both())body.append(el('p','o2',p.p[1-L()]));
   if(S.n)acts.append(btn(w.back,()=>{S.n--;draw()}));const last=S.n===l.learn.length-1;acts.append(btn(last?(S.read?w.done:w.practise):w.next,()=>{if(!last){S.n++;draw();return}if(S.read)return shut();if(!Save.step(i,'u')){Save.step(i,'u',1);pay('q:'+i+':u','understand')}practice(i)},1,'lqn'))},
  practice(){const{i,q}=S,w=W();head(4,i,S.drill?'':Math.min(S.good+1,RULES.practice.questions)+' '+w.of+' '+Math.max(RULES.practice.questions,S.n+1));say('');body.className='ask';Ask.draw(q,body,L(),G.both(),()=>{if(!S.done)say(S.hinted?hintText(q,S.hinted):'',S.hinted?'keep':'')});if(S.hinted)say(hintText(q,S.hinted),'keep');if(S.done){finish(q,S.done===1);return}buttons()},
  ready(){const{i}=S,w=W(),c=G.clock();head(5,i);body.replaceChildren(el('h2','',w.chT),el('p','',w.chN(RULES.challenge.questions,RULES.challenge.pass)));const seg=el('div','seg two_');for(const[v,t]of[['on',w.clockOn],['off',w.clockOff]]){const b=el('button','',t);b.type='button';b.setAttribute('aria-pressed',(c==='off')===(v==='off'));b.onclick=()=>{G.sound('click');G.clock(v);draw()};seg.append(b)}body.append(seg,el('p','how',w.clockN));acts.append(btn(w.lesson,()=>{S.k='learn';S.n=0;S.read=1;S.look=1;draw()}),btn(w.go,()=>play(i),1,'lqn'))},
  play(){const{i,q}=S,w=W();head(5,i,w.q(S.n+1,S.L.length));clock();if(S.paused){body.replaceChildren(el('h2','',w.pause),el('p','',w.paused));acts.append(btn(w.clockOff,()=>{S.limit=0;S.off=1;G.clock('off');S.paused=false;draw()}),btn(w.cont,()=>{S.paused=false;draw()},1,'lqn'));return}
   body.className='ask';Ask.draw(q,body,L(),G.both(),()=>{if(!S.done&&!S.tried)say('')});if(S.done)return finish(q,S.done===1);if(S.tried)say(S.note+' '+hintText(q,1),'keep');acts.append(btn(w.check,submit,1,'lqn'))},
  end(){const{i,r}=S,w=W(),l=LESSONS[i],bad=S.L.filter(q=>!q.first);head(r.pass?6:5,i);timer.hidden=true;const gems=el('div','gems');S.L.forEach(q=>gems.append(el('i',q.first?'on':'')));body.replaceChildren(el('h2','',r.pass?w.pass:w.fail),gems,el('p','score',w.score(S.right,S.L.length)));
   if(r.pass)body.append(el('p','',`<b>${w.learned}</b> ${T(l.end)}`));if(bad.length){body.append(el('p','',`<b>${w.look}</b>`));const u=el('ul','learn');bad.forEach(q=>u.append(el('li','',T(l.skill[q.id]))));body.append(u)}
   if(bad.length)acts.append(btn(w.practiseThese,()=>drill(i,bad.map(q=>q.id)),!r.pass));acts.append(btn(r.pass?(r.first?w.open:w.done):w.again,()=>{if(r.pass)shut();else play(i)},r.pass,'lqn'))},
  single(){const w=W(),q=S.q;$('lqs').hidden=true;$('lqc').textContent=S.title();body.className='ask';Ask.draw(q,body,L(),G.both(),()=>{if(!S.done)say(S.hinted?hintText(q,S.hinted):'',S.hinted?'keep':'')});if(S.pre){const p=S.pre();if(p)body.prepend(p)}if(S.hinted)say(hintText(q,S.hinted),'keep');if(S.done)finish(q,S.done===1);else buttons()},
  text(){$('lqs').hidden=true;$('lqc').textContent=S.title();body.replaceChildren(...S.nodes());acts.append(...S.btns())}
 };
 const hintText=(q,n)=>`<b>${n>1?W().hint2:W().hint}:</b> ${T(q.z.h[n-1])}`;
 function buttons(){const w=W(),q=S.q;acts.replaceChildren();if((S.hinted||0)<2)acts.append(btn(S.hinted?w.hint2:w.hint,()=>{S.hinted=(S.hinted||0)+1;say(hintText(q,S.hinted),'keep');buttons()},0,'lqh'));else acts.append(btn(w.show,()=>{S.done=2;Ask.solve(q);draw()},0,'lqh'));acts.append(btn(w.check,submit,1,'lqn'))}
 /* the answer is known: explain it and go on */
 function finish(q,ok){const w=W(),z=q.z;Ask.freeze(body);if(z.wfig&&!z.fig){const d=el('div','fg',typeof z.wfig==='function'?z.wfig():z.wfig);body.append(d)}say(`<b>${ok?w.right:w.how}</b> ${T(z.w)}${G.both()?`<span class="o2">${z.w[1-L()]}</span>`:''}`,ok?'ok':'keep');acts.replaceChildren(btn(S.k==='single'&&S.last?W().done:w.next,go,1,'lqn'));$('lqn').focus({preventScroll:true})}
 const go=()=>S.next();

 /* ---------- check an answer ---------- */
 function submit(){if(!S||S.done||S.paused)return;const q=S.q,r=Ask.check(q,body),w=W();if(r===null){say(q.k==='num'||q.k==='multi'?w.bad:w.missing);return}
  if(S.k==='play')return judge(r);
  if(r){S.done=1;G.sound('right');G.cheer(S.i);if(S.good!==undefined&&!S.drill){S.good++;Save.step(S.i,'q',Math.min(9,S.good));pay('q:'+S.i+':q'+S.good,'practice')}if(q.why)Save.badge('why');if(S.won)S.won();news();draw()}
  else{G.sound('wrong');G.think(S.i);S.miss=(S.miss||0)+1;if((S.hinted||0)<2)S.hinted=(S.hinted||0)+1;say(`${w.notYet} ${hintText(q,S.hinted)}`,'keep');buttons()}}

 /* ---------- practice ---------- */
 function pick(i,l,not){const B=BANK[IS[i].id].filter(t=>t.l===l),a=B.filter(t=>!not.includes(t.id));return Ask.RND.p(a.length?a:B)}
 function practice(i){const g=Save.step(i,'q')||0;S={k:'practice',i,n:0,good:g,used:[],then:S&&S.then};nextPr();G.ui()}
 function nextPr(){const P=RULES.practice.plan,l=P[Math.min(S.good,P.length-1)],t=S.drill?BANK[IS[S.i].id].find(t=>t.id===S.drill[S.n]):pick(S.i,l,S.used);S.used.push(t.id);S.q=Ask.make(t);S.done=0;S.hinted=0;S.next=()=>{S.n++;if(S.drill?S.n>=S.drill.length:S.good>=P.length||S.n>=P.length&&S.good>=RULES.practice.need)return prEnd();nextPr();draw()}}
 function prEnd(){const i=S.i,w=W();if(S.drill){S={k:'ready',i,then:S.then};draw();return}S={k:'text',i,then:S.then,title:()=>name(i)+' · '+W().steps[4],nodes:()=>[el('h2','',W().ready),el('p','',W().chN(RULES.challenge.questions,RULES.challenge.pass))],btns:()=>[btn(W().toGate,()=>{shut();G.goal()},1,'lqn')]};draw()}
 function drill(i,ids){S={k:'practice',i,n:0,used:[],drill:ids};G.pi('again');nextPr();draw()}

 /* ---------- the timed challenge ---------- */
 function play(i){const last=Save.S.used[i]||[],u=[],Lq=RULES.challenge.plan.map(l=>{const t=pick(i,l,[...last,...u]);const f=u.includes(t.id)?pick(i,l,u):t;u.push(f.id);return Ask.make(f)});Save.S.used[i]=u;Save.save();S={k:'play',i,L:Lq,n:0,right:0,off:G.clock()==='off',then:S&&S.then};setQ();G.gems(i,0);G.ui()}
 function setQ(){const q=S.q=S.L[S.n];S.limit=S.off?0:q.t||RULES.time[q.l];S.left=S.limit;S.wait=.7;S.done=0;S.tried=0;S.note='';S.paused=false;S.next=()=>{S.n++;if(S.n<S.L.length)setQ();else ended()};draw();const f=body.querySelector('.qt');if(f){f.tabIndex=-1;f.focus({preventScroll:true})}}
 function judge(ok,late){const q=S.q,w=W(),first=!S.tried;if(ok){const r=Save.answer(IS[S.i].id,q,true,first,S.left,S.limit);if(first){S.right++;q.first=1;G.gems(S.i,S.right)}S.done=1;G.sound('right');G.cheer(S.i);gain(r.parts,r.n);if(q.why)Save.badge('why');news();draw();if(r.again)msg.append(el('span','o2',w.noMore));return}
  if(first){S.tried=1;S.limit=0;clock();if(late){S.note=w.timeUp;G.sound('look')}else{const r=Save.answer(IS[S.i].id,q,false,true,0,0);gain(r.parts,r.n);S.note=w.notYet+' '+w.retry;G.sound('wrong')}G.think(S.i);draw();return}
  G.sound('wrong');S.done=2;Ask.solve(q);draw()}
 function ended(){const r=Save.attempt(S.i,S.right,S.L.length,{untimed:S.off});S.k='end';S.r=r;if(r.pass){G.sound('win');G.opened(S.i,r.first);if(r.xp)gain([['island',r.xp]],r.xp)}else{G.sound('look');G.gems(S.i,S.right);G.pi('again')}news();draw()}
 let beat=-1;
 function clock(){const on=S&&S.k==='play'&&S.limit>0&&!S.done;timer.hidden=!on;if(!on)return;const k=S.left/S.limit;$('lqb_').style.transform=`scaleX(${Math.max(0,k)})`;timer.className=k<.25?'low':'';const s=Math.ceil(S.left);$('lqtt').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('lqtp').innerHTML=`<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${S.paused?'M5 3L17 10 5 17Z':'M5 3H8.6V17H5ZM11.4 3H15V17H11.4Z'}"/></svg>`;$('lqtp').setAttribute('aria-label',S.paused?W().cont:W().pause)}
 const pause=()=>{if(S&&S.k==='play'&&!S.done&&!S.paused){S.paused=true;draw()}};
 function stop(){timer.hidden=true}
 /* called every frame; it does not run while the page is hidden, so the clock waits too */
 function tick(dt){if(!S||S.k!=='play'||S.done||S.paused||!S.limit)return;if(S.wait>0){S.wait-=dt;return}S.left-=dt;const s=Math.ceil(S.left);if(s!==beat){beat=s;clock();if(s<=5&&s>0&&G.clock()==='on')G.sound('tock');if(s===10)$('lqtl').textContent=W().time(10)}else $('lqb_').style.transform=`scaleX(${Math.max(0,S.left/S.limit)})`;if(S.left<=0){S.left=0;judge(false,true)}}

 /* ---------- one hard question for the passport, and the story in the Hall ---------- */
 function advanced(who,then){const t=BANK.ADV[who];open({k:'single',i:IS.findIndex(x=>x.who===who),q:Ask.make({...t,id:who}),last:1,done:0,then,title:()=>G.who(who)[0]+' · '+W().adv,next:()=>shut(),won(){if(!Save.S.adv[who]){Save.S.adv[who]=1;Save.save();pay('adv:'+who,'advanced');if(Object.keys(Save.S.adv).length>=3)Save.badge('deep')}}})}
 function hallPlay(then,lit){const H=BANK.HALL,n0=Math.min(H.steps.length-1,Save.S.hall|0),set=n=>{const s=H.steps[n];Object.assign(S,{k:'single',q:Ask.make({...s,id:'h'+n,l:3,k:s.k||'num'}),n,done:0,hinted:0,last:n===H.steps.length-1,title:()=>T(H.title)+' · '+(n+1)+' '+W().of+' '+H.steps.length,won(){Save.S.hall=n+1;Save.save();lit(n+1)},next(){if(S.done===2){S.done=0;S.hinted=1;S.q=Ask.make({...s,id:'h'+n,l:3,k:s.k||'num'});draw();return}if(n+1<H.steps.length){set(n+1);draw()}else{shut();then()}}})};
  open({k:'text',i:-1,title:()=>T(H.title),nodes:()=>[el('h2','',T(H.title)),el('p','',T(H.intro))],btns:()=>[btn(W().hallOpen,()=>{set(n0);draw()},1,'lqn')]},'hall')}

 /* ---------- what to do on this island now ---------- */
 function talk(i){const a=Save.at(i),v={who:IS[i].who};if(a<=1)open({k:a?'guess':'discover',i},v);else if(a===2)open({k:'guess',i},v);else if(a===3)open({k:'learn',i,n:0},v);else if(a===4){open({k:'text',i,title:()=>'',nodes:()=>[],btns:()=>[]},v);practice(i);draw()}else open({k:'learn',i,n:0,read:1},v)}
 function afterLab(i){open({k:'learn',i,n:0},{who:IS[i].who})}
 function gate(i){open({k:'ready',i},{gate:i})}
 function labDone(i){if(Save.at(i)===2){Save.step(i,'e',1);pay('q:'+i+':e','experiment');Save.badge('firststep');news()}}
 const key=e=>{if(!S)return false;const typing=e.target.tagName==='INPUT'&&e.target.type==='text';if(e.key==='Escape'){e.preventDefault();if(S.k==='play'&&!S.done&&!S.paused&&S.limit)pause();else shut();return true}if(e.key==='Enter'&&(typing||!['BUTTON','A'].includes(e.target.tagName))){e.preventDefault();const b=$('lqn');if(b)b.click();return true}if(typing)return true;if(/^[1-6]$/.test(e.key)){const b=body.querySelectorAll('.opts .op')[+e.key-1];if(b&&!b.disabled)b.click();return true}return true};
 $('lqx').onclick=()=>{if(S&&S.k==='play'&&!S.done&&!S.paused)return pause(),acts.prepend(btn(W().close,shut));shut()};$('lqtp').onclick=()=>{if(!S)return;if(S.paused){S.paused=false;draw()}else pause()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return{talk,gate,afterLab,labDone,advanced,hallPlay,shut,draw,hud,tick,key,pay,gain,news,pause,get S(){return S},submit,play,name}};
