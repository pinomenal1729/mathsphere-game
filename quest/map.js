/* The island map. Its order, distances and heights come from the real 3D islands. A closed island can be read about, but never entered. */
const IslandMap=G=>{
 const $=G.$,NS='http://www.w3.org/2000/svg',W=()=>MAPW[G.lang()],k_=()=>G.lang()==='hi'?1:0,RI=RULES.islands;
 const f=n=>+n.toFixed(1),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 /* small signs, drawn in a box of 20 x 20 around 0,0 */
 const SIGN={
  slope:'<path d="M-7 6H7V-6Z" fill="#0a6f86"/>',tri:'<path d="M-7 6H6V-6Z" fill="none" stroke="#c8321f" stroke-width="2.6"/><path d="M2 6V2H6" fill="none" stroke="#c8321f" stroke-width="1.6"/>',
  stairs:'<path d="M-8 7H8V-7H4V-3H0V1H-4V4H-8Z" fill="#e09a00"/>',light:'<path d="M-3 7L-1.6-4H1.6L3 7Z" fill="#c8321f"/><path d="M0-6L9-9V-3Z" fill="#ffc629"/>',
  arc:'<path d="M-8 7Q0-19 8 7" fill="none" stroke="#0a6f86" stroke-width="2.6"/>',wave:'<path d="M-9 0Q-4.5-13 0 0T9 0" fill="none" stroke="#6a4a9c" stroke-width="2.6"/>',
  arrow:'<path d="M-7 6L5-5M5-5H-2M5-5V2" fill="none" stroke="#c8321f" stroke-width="2.8" stroke-linecap="round"/>',tangent:'<path d="M-8 5Q0 9 6-7" fill="none" stroke="#0a6f86" stroke-width="2.4"/><path d="M-6 9L8-3" stroke="#c8321f" stroke-width="2.2"/>',
  dice:'<rect x="-7" y="-7" width="14" height="14" rx="3" fill="#c8321f"/><g fill="#fff"><circle cx="-3" cy="-3" r="1.6"/><circle cx="3" cy="3" r="1.6"/><circle r="1.6"/></g>',
  lamp:'<path d="M-7 1Q0 9 7 1Z" fill="#b06a00"/><path d="M0-9Q5-2 0 0Q-5-2 0-9" fill="#ffc629"/>',
  lock:'<path d="M-3.6-1V-4a3.6 3.6 0 0 1 7.2 0V-1" fill="none" stroke="#4a4550" stroke-width="2.2"/><rect x="-6" y="-1.4" width="12" height="9.4" rx="2" fill="#4a4550"/>',
  who:'<circle cy="-3.4" r="3.6" fill="#8a5a3c"/><path d="M-6.4 7Q-6 .8 0 .8T6.4 7Z" fill="#3a1420"/>',card:'<path d="M0-8L2.4-2.6 8-2.2 3.8 1.6 5.2 7.4 0 4.2-5.2 7.4-3.8 1.6-8-2.2-2.4-2.6Z" fill="#ffc629" stroke="#8a5a00"/>',
  lab:'<path d="M-2.4-7H2.4M-1.6-7V-2L-6 6.4H6L1.6-2V-7" fill="#cfe9f0" stroke="#0a6f86" stroke-width="1.8" stroke-linejoin="round"/>',num:'<rect x="-6" y="-7" width="12" height="14" rx="2.4" fill="#fff" stroke="#6a4a9c" stroke-width="1.8"/><path d="M-2.5-2.5H2.5M-2.5 2.5H2.5M-1-4.5V4.5M1.4-4.5V4.5" stroke="#6a4a9c" stroke-width="1.2"/>',
  gate:'<path d="M-6 7V-1a6 6 0 0 1 12 0V7" fill="none" stroke="#7f1735" stroke-width="2.6"/><circle cy="1" r="2.2" fill="#ffc629"/>',tick:'<circle r="8" fill="#2e8b57"/><path d="M-3.6 0L-1 3 4-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'};
 const sign=(n,x,y,s=1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${SIGN[n]}</g>`,icon=n=>`<svg class="ic" viewBox="-10 -10 20 20" aria-hidden="true">${SIGN[n]}</svg>`;
 let DH=620,sel=0,vb=null,full=null,P=[],tall=false;
 const state=i=>G.roam()?1:i===9?(G.hall()?(Save.S.hall>8?3:2):0):i>G.reach()?0:Save.mastered(i)?3:i===G.cur()?2:1;
 const hereI=()=>{let b=0,d=1e9;G.isles().forEach((I,i)=>{const q=Math.abs(I.s-G.me.s);if(q<d){d=q;b=i}});return b};
 /* the place of a point of the world on the paper: along the walk, and as high as it really is */
 function place(){const I=G.isles(),a=I[0].s,z=I[8].s,hs=I.slice(0,9).map(q=>q.y),lo=Math.min(...hs),hi=Math.max(...hs),L=960/9,U=tall?1120:860;
  /* islands stand in their real order; the gaps follow the real distances, but never so small that two names touch */
  let at=0;const xs=[0];for(let i=1;i<9;i++){at+=Math.max(L*.86,(I[i].s-I[i-1].s)/(z-a)*U);xs.push(at)}const k=U/at;
  P=xs.map((x,i)=>{const h=(I[i].y-lo)/(hi-lo||1),zz=i%2?1:-1;return tall?{x:210+zz*76,y:1330-x*k,h}:{x:86+x*k,y:DH*.56-h*DH*.13+zz*Math.min(96,DH*.15),h}});
  P.push(tall?{x:210,y:96,h:1}:{x:985,y:DH*.13,h:1})}
 const top=(r,i)=>{let s='';for(let q=0;q<=22;q++){const a=q/22*6.2832,w=1+.07*Math.sin(a*3+i*2)+.05*Math.sin(a*5+i);s+=(q?'L':'M')+f(Math.cos(a)*r*w)+' '+f(Math.sin(a)*r*.46*w)}return s+'Z'};
 const cliff=(r,h,i)=>{let s=`M${f(-r)} 0`;for(let q=0;q<=10;q++){const x=-r+2*r*q/10,e=Math.sqrt(Math.max(0,1-(x/r)**2));s+=`L${f(x*.93)} ${f(e*r*.42+h*(.75+.25*Math.sin(q*2.1+i))*Math.min(1,e*1.6))}`}return s+`L${f(r)} 0Z`};
 function isle(i){const p=P[i],st=state(i),r=i===8?56:i===9?50:46,h=14+p.h*20,w=W(),name=i<9?LESSONS[i].name[k_()]:w.hall,on=st>0,c=i===0||i%4===2?['#e6cf95','#cbb06d']:['#8fc164','#6fa347'],fog=i===9&&!on;let s=`<g class="isl s${st}${sel===i?' sel':''}" transform="translate(${f(p.x)} ${f(p.y)})" data-i="${i}" role="button" tabindex="0" aria-label="${esc((i<9?w.island(i+1)+': ':'')+name+'. '+w.st[st])}">`;
  s+=`<ellipse cy="${f(r*.42+h*.55)}" rx="${f(r*1.24)}" ry="${f(r*.56)}" fill="#fff" opacity=".34"/>`;if(st===3)s+=`<ellipse class="glow" rx="${r*1.55}" ry="${r*1.05}" fill="url(#mg)"/>`;if(st===2)s+=`<ellipse class="now" cy="4" rx="${r*1.26}" ry="${f(r*.72)}" fill="none" stroke="#ffc629" stroke-width="5" stroke-dasharray="10 8"/>`;
  s+=`<g class="land"${fog?' opacity=".45"':''}><path d="${cliff(r,h,i)}" fill="${on?'#a5794f':'#9a9aa0'}"/><path d="${cliff(r*.96,h*.45,i+3)}" fill="${on?'#8c6440':'#8a8a92'}"/><path d="${top(r,i)}" fill="${on?c[0]:'#c3c6c8'}" stroke="${on?c[1]:'#aeb2b6'}" stroke-width="2"/>`;
  for(const[a,b]of[[-.62,-.1],[.6,-.16],[-.3,-.3],[.68,.14]].slice(0,i===9?0:4))s+=`<g transform="translate(${f(a*r)} ${f(b*r)})"><path d="M-1 0V-7H1V0" fill="#6b4a2c"/><path d="M0-22L7-9H3.6L8-3H-8L-3.6-9H-7Z" fill="${on?'#3f7d3a':'#9ba39c'}"/></g>`;s+='</g>';
  s+=`<circle cy="-4" r="19" fill="#fffaf0" stroke="${st===3?'#e09a00':st===2?'#ffc629':'#3a1420'}" stroke-width="${st>1?4:2}"/>`+sign(on?(i<9?RI[i].icon:'lamp'):'lock',0,-4,1.25);
  if(on&&i<9){const q=signs(i).filter(a=>a.on&&!a.more),n=q.length;q.forEach((a,j)=>s+=`<g transform="translate(${f((j-(n-1)/2)*17)} ${f(r*.42+7)})"><circle r="8.4" fill="#fffaf0"/>${sign(a.s,0,0,.72)}</g>`)}
  const y=r*.42+h+18,pw=Math.max(112,Math.round(name.length*(k_()?10:10)+46));s+=`<g transform="translate(0 ${f(y)})"><rect class="plate" x="${f(-pw/2)}" y="-1" width="${pw}" height="28" rx="9"/><text y="19" text-anchor="middle">${i<9?i+1+'. ':''}${esc(name)}</text></g>`;return s+'</g>'}
 /* what a player can do on island i, and what is done */
 function signs(i){const L=[],F=G.found,t=G.t();for(const p of G.spots()){if(p.i!==i)continue;if(p.k==='who'&&t.who[p.id])L.push({s:(G.cards[p.id]||0)>2?'card':'who',on:(G.cards[p.id]||0)>2||F.has('who:'+p.id),n:t.who[p.id][0]+' · '+G.stars(G.cards[p.id]||0),d:(G.cards[p.id]||0)>2});if(p.k==='obj')L.push({s:'lab',on:F.has('lab:'+p.id),d:F.has('lab:'+p.id),n:t.obj[p.id][0]});if(p.k==='num')L.push({s:'num',on:F.has('num:'+p.id),d:F.has('num:'+p.id),n:W().l.num})}
  const m=Save.mastered(i);L.push({s:'gate',on:m,d:m,n:W().l.gate});/* on the paper one flask is enough */let seen=0;for(const a of L)if(a.s==='lab'){if(a.on&&seen++)a.more=1}return L}
 function xpOf(i){const O=Save.S.once,id=RI[i].id,sp=G.spots().filter(p=>p.i===i).map(p=>p.k==='obj'?['lab:'+p.id]:p.k==='num'?['num:'+p.id]:p.k==='who'?['who:'+p.id,'card:'+p.id,'adv:'+p.id]:[]).flat();let n=0;for(const k in O)if(k.startsWith('c:'+id+':')||k.startsWith('w:'+id+':')||k==='island:'+i||k.startsWith('q:'+i+':')||sp.includes(k))n+=+O[k]||0;return Math.max(0,Math.round(n))}
 function draw(){{const b=$('msv').getBoundingClientRect();DH=Math.min(860,Math.max(520,1120*b.height/Math.max(1,b.width)))}place();const w=W(),D=tall?[420,1470]:[1120,DH];full=[0,0,...D];if(!vb||vb.t!==tall)vb=Object.assign([...full],{t:tall});const R=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5;return q-Math.floor(q)};
  let s=`<defs><radialGradient id="mg"><stop offset=".35" stop-color="#ffd84a" stop-opacity=".95"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient><linearGradient id="ms_" x2="0" y2="1"><stop stop-color="#8fcfe0"/><stop offset="1" stop-color="#3f9fbd"/></linearGradient></defs><rect x="-900" y="-900" width="${D[0]+1800}" height="${D[1]+1800}" fill="url(#ms_)"/>`;
  s+='<g fill="none" stroke="#fff" stroke-width="2" opacity=".4" stroke-linecap="round">';for(let i=0;i<54;i++){const x=R(i,1)*D[0],y=R(i,2)*D[1];s+=`<path d="M${f(x)} ${f(y)}q6-6 12 0t12 0"/>`}s+='</g>';
  /* a compass rose and a small boat */
  {const x=tall?56:70,y=tall?1420:80;s+=`<g transform="translate(${x} ${y})" aria-hidden="true"><circle r="27" fill="#fffaf0" opacity=".85"/><path d="M0-22L6 0 0 22-6 0Z" fill="#c8321f"/><path d="M-22 0L0-6 22 0 0 6Z" fill="#3a1420" opacity=".75"/></g><g transform="translate(${tall?360:640} ${tall?1250:f(DH*.1)})" aria-hidden="true"><path d="M-22 6H22L14 16H-14Z" fill="#7a4a2b"/><path d="M0 4V-26L18 2Z" fill="#fffaf0"/><path d="M-3 3V-20L-15 2Z" fill="#ffc629"/></g>`}
  /* the paths: planks where a bridge is built, dots where it is not */
  for(let i=0;i<(G.hall()?9:8);i++){const a=P[i],b=P[i+1],ok=i<G.stage()||i<(Save.S.old|0)||i===8,mx=(a.x+b.x)/2+(tall?(i%2?30:-30):0),my=(a.y+b.y)/2+(tall?0:26),d=`M${f(a.x)} ${f(a.y)}Q${f(mx)} ${f(my)} ${f(b.x)} ${f(b.y)}`;s+=ok?`<path d="${d}" fill="none" stroke="#6b4327" stroke-width="13"/><path d="${d}" fill="none" stroke="#e2b77e" stroke-width="9" stroke-dasharray="6 2.5"/>`:`<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round" opacity=".8"/>`}
  for(let i=0;i<10;i++)s+=isle(i);
  {const i=hereI(),p=P[i],y=p.y-46;s+=`<g class="here" transform="translate(${f(p.x)} ${f(y)})"><path d="M0 14L-9-2A15 15 0 1 1 9-2Z" fill="${G.color()}" stroke="#fff" stroke-width="3"/><circle cy="-13" r="5" fill="#fff"/><g transform="translate(${i===8?-76:0} ${i===8?-10:-36})"><rect x="-54" y="-15" width="108" height="22" rx="9" fill="#3a1420"/><text y=".8" text-anchor="middle" fill="#fff">${esc(w.here)}</text></g></g>`}
  const v=$('msv');v.innerHTML=s;view();for(const g of v.querySelectorAll('.isl')){g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();pick(+g.dataset.i)}}}}
 const view=()=>$('msv').setAttribute('viewBox',vb.map(f).join(' '));
 function zoom(k,cx,cy){const w=Math.min(full[2]*1.05,Math.max(full[2]/5,vb[2]*k)),q=w/vb[2];if(cx===undefined){cx=vb[0]+vb[2]/2;cy=vb[1]+vb[3]/2}vb[0]=cx-(cx-vb[0])*q;vb[1]=cy-(cy-vb[1])*q;vb[2]=w;vb[3]*=q;keep();view()}
 function keep(){for(const i of[0,1])vb[i]=Math.min(full[i+2]-vb[i+2]*.3,Math.max(-vb[i+2]*.7,vb[i]))}
 /* the paper starts big enough to read: on a phone it shows the part around the player */
 function fit(all){const b=$('msv').getBoundingClientRect(),r=b.width/Math.max(1,b.height),w=all?Math.max(full[2],full[3]*r):Math.min(Math.max(full[2],full[3]*r),b.width*1.12),p=P[sel];vb[2]=w;vb[3]=w/r;if(all||vb[2]>=full[2]&&vb[3]>=full[3]){vb[0]=(full[2]-vb[2])/2;vb[1]=(full[3]-vb[3])/2}else{vb[0]=vb[2]>=full[2]?(full[2]-vb[2])/2:Math.min(full[2]-vb[2],Math.max(0,p.x-vb[2]/2));vb[1]=vb[3]>=full[3]?(full[3]-vb[3])/2:Math.min(full[3]-vb[3],Math.max(0,p.y-vb[3]*.5))}view()}
 function pick(i){sel=i;G.sound('look');draw();panel()}
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e},btn=(x,g,main)=>{const b=el('button',main?'main':'');b.type='button';b.textContent=x;b.onclick=()=>{G.sound('click');g()};return b};
 /* the Hall: what is done, and a button for each thing that is still missing */
 function hallList(L){const n=NEWW[G.lang()],k=k_(),A=RI.map((r,i)=>i).filter(i=>!Save.mastered(i)),B=RI.filter(r=>(G.cards[r.who]||0)<3),row=(ok,x)=>el('li',ok?'ok':'',x);
  const u=el('ul','has');u.append(row(!A.length,n.hallI(9-A.length)),row(!B.length,n.hallK(9-B.length)));L.push(u);if(G.hall())return;
  if(!A.length&&!B.length){L.push(btn(n.hallGo,()=>{G.hallCheck();draw();panel()},1));return}
  /* only what can be done now, at most four buttons */const d=el('div','miss'),M=[...A.map(i=>[i,btn(n.missI(LESSONS[i].name[k]),()=>G.travel(i))]),...B.map(r=>[RI.indexOf(r),btn(n.missK(G.t().who[r.who][0]),()=>G.quiz(r.who))])].filter(x=>x[0]<=G.reach()).slice(0,4);d.append(...M.map(x=>x[1]));if(M.length)L.push(el('b','',n.left),d)}
 function panel(){const w=W(),i=sel,st=state(i),k=k_(),q=QW[G.lang()],a=el('div','acts'),L=[];
  L.push(el('h2','',(i<9?`<small>${w.island(i+1)}</small> ${LESSONS[i].name[k]}`:w.hall)),el('p','stt s'+st,(st?'':icon('lock'))+w.st[st]+(i<9?' · '+LESSONS[i].cls[k]:'')));
  L.push(el('p','',i<9?`<b>${w.aim}:</b> ${LESSONS[i].aim[k]}`:w.hallA));if(i===9)hallList(L);
  if(!st&&(i<9||Save.count()<1))L.push(el('p','lockd',`<b>${w.how}:</b> ${i===9?w.hallH:G.t().locked(i)}`));
  if(G.roam()&&i<9){const u=el('ul','has');for(const s of signs(i))if(s.s!=='gate')u.append(el('li','',icon(s.s)+`<span>${esc(s.s==='who'?s.n.split(' · ')[0]:s.n)}</span>`));L.push(el('b','',w.acts),u);a.append(btn(w.lesson,()=>G.lesson(i)));if(i===0)a.append(btn(w.garden,()=>G.garden()))}
  else if(i<9&&st){const at=Save.at(i),o=el('ol','stp');q.steps.forEach((n,j)=>o.append(el('li',j<at||at>5?'ok':j===at?'now':'',n)));L.push(o);const m=Save.S.mastery[i];L.push(el('p','mxp',`<b>${xpOf(i)}</b> ${w.xp}${m?' · '+w.best(m.best,RULES.challenge.questions):''}`));
   const u=el('ul','has');for(const s of signs(i))u.append(el('li',s.d?'ok':'',icon(s.s)+`<span>${esc(s.n)}</span>`));L.push(el('b','',w.acts),u);
   {const K=Object.entries(LESSONS[i].skill).map(([s,x])=>[x[k],Memo.level(RI[i].id+'.'+s)]),n=K.filter(x=>x[1]>1).length,d=el('details','know',`<summary>${NEWW[G.lang()].know(n,K.length)}</summary>`),l=el('ul','learn');for(const[x,v]of K.sort((a,b)=>b[1]-a[1]))l.append(el('li','l'+v,['○ ','◐ ','✓ ','★ '][v]+x));d.append(l);if(at>2)L.push(d)}
   if(at>5)a.append(btn(q.ckuT+(Save.S.chk[i]?` · ${Save.S.chk[i].b}/6`:''),()=>G.checkup(i)));for(const p of PUZ)if(p.i===i&&at>4)a.append(btn((Save.S.puz[p.id]===1?'✓ ':'')+q.pzT+': '+p.t[k],()=>G.puzzle(p.id)));
   if(at>3)a.append(btn(w.lesson,()=>G.lesson(i)));if(at>5)a.append(btn(w.again,()=>G.play(i)));if(i===0&&at>4)a.append(btn(w.garden,()=>G.garden()))}
  if(st)a.append(btn(i===hereI()?w.stay:w.visit,()=>G.travel(i),1));L.push(a);$('mpn').replaceChildren(...L);$('mpn').scrollTop=0}
 function open(){const w=W();tall=innerWidth/innerHeight<.95;$('mapc').classList.toggle('tall',tall);$('mt').textContent=w.t;$('mhint').textContent=w.hint;$('mhint').hidden=false;sel=G.cur()<0?hereI():Math.min(9,G.cur());for(const[i,n]of[['mzi','in'],['mzo','out'],['mzf','fit']]){$(i).setAttribute('aria-label',w[n]);$(i).title=w[n]}
  $('mleg').replaceChildren(...[...['who','card','lab','num','gate'].map(n=>[icon(n),w.l[n]]),['<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M0 10H20" stroke="#6b4327" stroke-width="9"/><path d="M0 10H20" stroke="#e2b77e" stroke-width="6" stroke-dasharray="4 2"/></svg>',w.l.bridge],['<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10H20" stroke="#0a6f86" stroke-width="4" stroke-dasharray=".1 7" stroke-linecap="round"/></svg>',w.l.nobridge],[icon('lock'),w.st[0]]].map(([a,b])=>el('span','',a+esc(b))));$('mlg').firstElementChild.textContent=w.leg;$('mo').textContent=G.t().note+G.t().credit;vb=null;draw();panel();fit(!tall)}
 /* drag, pinch, wheel */
 {const v=$('msv'),T=new Map;let mv=0,d0=0;const u=e=>{const b=v.getBoundingClientRect();return[(e.clientX-b.left)/b.width*vb[2]+vb[0],(e.clientY-b.top)/b.height*vb[3]+vb[1]]};
  v.addEventListener('pointerdown',e=>{T.set(e.pointerId,[e.clientX,e.clientY]);if(T.size===1)mv=0;d0=0;$('mhint').hidden=true});
  v.addEventListener('pointermove',e=>{const o=T.get(e.pointerId);if(!o)return;const b=v.getBoundingClientRect(),dx=e.clientX-o[0],dy=e.clientY-o[1];mv+=Math.hypot(dx,dy);if(mv>7&&!v.hasPointerCapture(e.pointerId))try{v.setPointerCapture(e.pointerId)}catch(q){}if(T.size===1&&mv>7){const k=vb[2]/b.width;vb[0]-=dx*k;vb[1]-=dy*k;keep();view()}o[0]=e.clientX;o[1]=e.clientY;if(T.size===2){const[a,c]=[...T.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1]);if(d0){const m=u({clientX:(a[0]+c[0])/2,clientY:(a[1]+c[1])/2});zoom(d0/d,m[0],m[1])}d0=d;mv=99}});
  for(const n of['pointerup','pointercancel'])v.addEventListener(n,e=>{T.delete(e.pointerId);d0=0});
  v.addEventListener('click',e=>{if(mv>7)return;const g=e.target.closest('.isl');if(g)pick(+g.dataset.i)});v.addEventListener('wheel',e=>{e.preventDefault();const m=u(e);zoom(e.deltaY>0?1.14:.88,m[0],m[1])},{passive:false});
  $('mzi').onclick=()=>zoom(.75);$('mzo').onclick=()=>zoom(1.33);$('mzf').onclick=()=>fit(true);$('mx').onclick=()=>G.close();
  addEventListener('resize',()=>{if(!$('mapc').hidden){const s=sel;open();if(s!==sel)pick(s)}})}
 return{open,pick,state,xpOf,get sel(){return sel}}};
