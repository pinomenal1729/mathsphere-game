/* Boss battles: a battle mixes the topics of the islands that are mastered, and the player must choose the method before solving.
   Words, the three battles, and which question and which cards come. The pages are in quest.js (boss), the knot in knot.js, the questions in boss-bank.js. */
const Boss=(()=>{
 /* battle n: the islands before it must be mastered; it stands on the last of them; one question for each crossing */
 const B=[{need:3,x:5},{need:6,x:7},{need:9,x:9}],LAMPS=3,ICON=['📐','🔺','🪜','🔭','⛲','🌊','🧭','📈','🎲'];
 const WHEN=[
  ['something changes by the same amount at every step','कोई चीज़ हर कदम पर एक ही मात्रा से बदलती है'],
  ['there is a right angle and you know lengths','समकोण हो और लंबाइयाँ पता हों'],
  ['a list grows by equal steps and you need a place in it or its sum','सूची बराबर कदमों से बढ़ती है और उसमें जगह या कुल जोड़ चाहिए'],
  ['an angle in degrees and a length are given','डिग्री में कोण और एक लंबाई दी हो'],
  ['the unknown number is multiplied by itself, or a thing flies in an arch','अनजान संख्या खुद से गुणा होती है, या चीज़ मेहराब में उड़ती है'],
  ['something turns or swings and comes back again and again','कोई चीज़ घूमती या झूलती है और बार-बार लौटती है'],
  ['the direction counts as much as the size','दिशा उतनी ही ज़रूरी है जितना माप'],
  ['you want the speed at one moment, a largest value, or the area under a graph','एक पल की चाल, सबसे बड़ा मान या ग्राफ़ के नीचे का क्षेत्रफल चाहिए'],
  ['a single result is open, but many tries together can be foreseen','एक नतीजा पक्का नहीं, पर बहुत सारी कोशिशों का अंदाज़ा लग सकता है']];
 /* topics that are easy to mix up: they come first as the other cards */
 const NEAR=[[2,7,3],[3,6],[0,4],[1,0,5],[7,2],[3,8],[1,0],[4,0],[2,5]];
 const W={en:{t:'The Tangle',T:n=>`Boss battle ${n}`,sub:n=>n?`${n} crossings`:'free',info:'A living knot made of mixed questions. Nobody tells you the topic. Choose the right method, then solve, and a crossing opens.',go:'Start the battle',pr:'Face the Tangle',
   in1:n=>`This is the Tangle, a living knot with <b>${n} crossings</b>. Each crossing holds one question from the islands you know.`,in2:'But nobody tells you the topic. <b>First choose the method. Then solve.</b>',in3:'You have three lamps. A lamp goes out only when you cannot solve a question in two tries. No clock, and you lose no points.',
   c:(a,b)=>`Crossing ${a} of ${b}`,s1:'1. Choose the method',s2:'2. Solve it',ask:'Which method fits?',pick:'Choose this method',first:'Choose a card first.',clue:'Show me a clue',yes:'Yes, that fits!',also:x=>`That works too! Most people would take <b>${x}</b> here.`,no:x=>`<b>${x}</b> helps when `,look:'Look at the story again:',was:x=>`Here <b>${x}</b> fits.`,solve:'Now solve it',lost:'One lamp goes out. A new question of this kind comes later.',back:'The crossing stays closed for now.',
   win:'The Tangle is free!',winP:n=>`All ${n} crossings are open. The knot was only a ring that had lost its way.`,lose:'The Tangle pulls tight again',loseP:'All three lamps are out, but what you learned stays. Read the list and come back. The next battle has new questions.',
   m:(a,b)=>`Right method at the first try: <b>${a} of ${b}</b>`,sv:(a,b)=>`Solved without help: <b>${a} of ${b}</b>`,mix:'You mixed these up:',mixRow:(a,b)=>`You took <b>${a}</b>, but <b>${b}</b> was the one.`,when:x=>`<b>${x}</b> helps when `,all:'You chose every method at the first try. That is the hardest part of maths!',again:'New battle',read:x=>`Read again: ${x}`,
   h:'Boss battles',n:'Big battles with mixed topics. You choose the method yourself.',row:['Islands 1 to 3','Islands 1 to 6','Islands 1 to 9'],lock:n=>`Master islands 1 to ${n} first`,best:(a,b)=>`won · best: ${a} of ${b} methods`,new_:'not won yet',came:i=>`Something big floats near island ${i}: the Tangle! Look for the three lamps.`,end:'A boss battle is open: the Tangle mixes everything from these islands.',part:'Tangle freed',lamps:n=>`${n} of 3 lamps burn`},
  hi:{t:'उलझन',T:n=>`महामुकाबला ${n}`,sub:n=>n?`${n} मोड़`:'आज़ाद',info:'मिले-जुले सवालों से बनी एक ज़िंदा गाँठ। विषय कोई नहीं बताता। सही तरीका चुनो, फिर हल करो, और एक मोड़ खुल जाता है।',go:'मुकाबला शुरू करो',pr:'उलझन का सामना करो',
   in1:n=>`यह है उलझन, <b>${n} मोड़ों</b> वाली एक ज़िंदा गाँठ। हर मोड़ में उन टापुओं का एक सवाल है जिन्हें तुम जानते हो।`,in2:'पर विषय कोई नहीं बताएगा। <b>पहले तरीका चुनो। फिर हल करो।</b>',in3:'तुम्हारे पास तीन दीये हैं। दीया तभी बुझता है जब कोई सवाल दो कोशिशों में हल न हो। न घड़ी है, न अंक कटते हैं।',
   c:(a,b)=>`मोड़ ${a} / ${b}`,s1:'1. तरीका चुनो',s2:'2. हल करो',ask:'कौन सा तरीका ठीक बैठता है?',pick:'यही तरीका',first:'पहले एक कार्ड चुनो।',clue:'एक इशारा दो',yes:'हाँ, यही ठीक है!',also:x=>`यह भी चलेगा! ज़्यादातर लोग यहाँ <b>${x}</b> वाला तरीका लेंगे।`,no:x=>`<b>${x}</b> वाला तरीका तब काम आता है जब `,look:'कहानी फिर से देखो:',was:x=>`यहाँ <b>${x}</b> वाला तरीका ठीक बैठता है।`,solve:'अब हल करो',lost:'एक दीया बुझ गया। इसी तरह का नया सवाल बाद में आएगा।',back:'यह मोड़ अभी बंद है।',
   win:'उलझन सुलझ गई!',winP:n=>`सभी ${n} मोड़ खुल गए। गाँठ बस एक छल्ला थी जो रास्ता भूल गई थी।`,lose:'उलझन फिर से कस गई',loseP:'तीनों दीये बुझ गए, पर जो सीखा वह तुम्हारा है। नीचे की सूची पढ़ो और फिर आओ। अगली बार नए सवाल होंगे।',
   m:(a,b)=>`पहली बार में सही तरीका: <b>${b} में से ${a}</b>`,sv:(a,b)=>`बिना मदद के हल: <b>${b} में से ${a}</b>`,mix:'ये आपस में मिल गए:',mixRow:(a,b)=>`तुमने <b>${a}</b> चुना, पर वहाँ <b>${b}</b> वाला तरीका ठीक था।`,when:x=>`<b>${x}</b> वाला तरीका तब काम आता है जब `,all:'हर तरीका पहली बार में सही चुना। गणित में यही सबसे कठिन काम है!',again:'नया मुकाबला',read:x=>`फिर से पढ़ो: ${x}`,
   h:'महामुकाबले',n:'मिले-जुले विषयों वाले बड़े मुकाबले। तरीका तुम खुद चुनते हो।',row:['टापू 1 से 3','टापू 1 से 6','टापू 1 से 9'],lock:n=>`पहले टापू 1 से ${n} में महारत पाओ`,best:(a,b)=>`जीत लिया · सबसे अच्छा: ${b} में से ${a} तरीके`,new_:'अभी जीता नहीं',came:i=>`टापू ${i} के पास कुछ बड़ा तैर रहा है: उलझन! तीन दीये ढूँढो।`,end:'एक महामुकाबला खुल गया: उलझन में इन टापुओं का सब कुछ मिला हुआ है।',part:'उलझन सुलझी',lamps:n=>`3 में से ${n} दीये जल रहे हैं`}};
 const open=n=>Array.from({length:B[n].need},(_,i)=>i).every(i=>Save.mastered(i)),R=Ask.RND,key=b=>b.ref||'b:'+b.id;
 /* the order of the topics: every island at least once if there is room, never the same one twice in a row; the newest islands get the extra places */
 function plan(n){const{need:N,x}=B[n],L=[];for(let t=0;t<200;t++){let a=[];while(a.length<x)a=a.concat(R.s(Array.from({length:N},(_,i)=>i)));a=a.slice(0,x);if(a.every((v,i)=>!i||v!==a[i-1]))return a}return L}
 /* one question: a recipe of this topic that was shown the fewest times, and the cards */
 function ask(n,m,used){const b=Pool.take(BOSS.filter(b=>b.m===m),key,used),N=B[n].need,z=Pool.made({id:b.id,c:'puzzle',make:b.make}),q=Ask.make(z),L=Array.from({length:N},(_,i)=>i).filter(i=>i!==m);
  /* other methods that also work are no wrong cards: they only stand there when there are few topics, and then they count as right */
  const clean=L.filter(i=>!b.ok.includes(i)),near=NEAR[m].filter(i=>clean.includes(i)),rest=R.s(clean.filter(i=>!near.includes(i)));let o=[...near.slice(0,2),...rest,...near.slice(2)].slice(0,Math.min(3,N-1));if(o.length<2)o=o.concat(L.filter(i=>!o.includes(i))).slice(0,2);
  q.ib=m;return{b,key:key(b),m,ok:b.ok,q,cards:R.s([m,...o])}}
 return{B,LAMPS,ICON,WHEN,W,open,plan,ask}})();
