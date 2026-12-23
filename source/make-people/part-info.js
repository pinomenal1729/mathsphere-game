let voiceOn=store.get('voice')!=='0',speaking=false,talkT=0,clip=null;/* clip: the voice that is playing now */
function spotText(p){return p.k==='who'?t.who[p.id]:p.k==='host'?[t.host.n,t.host.d,wld?t.w[wld].host:t.host.again]:p.k==='gate'?t.gate:[t.obj[p.id][0],t.look,t.obj[p.id][1]]}
let seen=0;function showInfo(p){info=p;seen=clock;const[a,b,c]=spotText(p),key=p.k+':'+p.id;$('in').textContent=a;$('is').textContent=b;$('is').hidden=!b;caption('ip',c);$('info').hidden=false;$('info').className=p.k;talkT=c.length/CPS()+.4;
 const q=$('try');q.hidden=p.k==='host';q.textContent=p.k==='who'?t.askMe+(cards[p.id]?' '+'★'.repeat(cards[p.id]):''):p.k==='gate'?t.pick:t.touch+(found.has('lab:'+p.id)?' ✓':'');
 if((p.k==='who'||p.k==='obj')&&!found.has(key)){found.add(key);save();Sound.play(p.k==='who'?'meet':'look');mapCount()}hearBtn();if(voiceOn&&p.k==='who')speak(c,p.id)}
function hideInfo(){if(!info)return;info=null;$('info').hidden=true;hush()}
/* ----- Lips that follow the words. The text is cut into sentences; the voice tells us which one it is saying and how far it is. ----- */
let lip=null;const CPS=()=>lang==='hi'?12.5:14.5,OPEN={a:1,e:.6,i:.42,o:.85,u:.5,y:.35,m:0,b:0,p:0,f:.1,v:.1,w:.3,' ':.12,',':0,'.':0,'!':0,'?':0,'।':0,'ा':1,'आ':1,'अ':.6,'ि':.4,'ी':.42,'इ':.4,'ई':.42,'ु':.4,'ू':.45,'उ':.4,'े':.6,'ै':.75,'ए':.6,'ो':.8,'ौ':.85,'ओ':.8,'म':0,'ब':0,'प':0,'भ':0,'फ':.1,'्':.12};
function caption(el,c){const s=c.match(/(?:[^.!?।]|[.!?।](?=[^\s.!?।”"]))+[.!?।]*[”"]?\s*/g)||[c],o=[];for(const x of s)o.push(x.trim());$(el).replaceChildren(...o.map((x,i)=>{const e=document.createElement('span');e.textContent=x+(i<o.length-1?' ':'');return e}));lip={el,s:o,i:0,ms:0,go:true};mark()}
function mark(){if(!lip)return;[...$(lip.el).children].forEach((e,k)=>e.classList.toggle('on',k===lip.i&&talkT>0))}
function lips(dt){if(!lip||talkT<=0){if(lip&&!lip.off){lip.off=1;mark()}return 0}if(!lip.go)return 0;const f=(c,x)=>OPEN[(c[x]||'.').toLowerCase()]??.28;
 if(clip&&lip.at){const s=clip.time(),A=lip.at;let i=0;while(i<A.length-1&&s>=A[i+1][0]-.05)i++;if(i!==lip.i){lip.i=i;mark()}const c=lip.s[i]||'',u=(s-A[i][0])/(A[i][1]-A[i][0]);if(u<0||u>1)return 0;const k=u*c.length,a=Math.floor(k);return Math.min(1,clip.level(s)*(.35+.8*mix(f(c,a),f(c,a+1),k-a)))}
 lip.ms+=dt*1000;const c=lip.s[lip.i]||'',k=lip.ms/1000*CPS()*.98;if(k>c.length+4&&lip.i<lip.s.length-1){lip.i++;lip.ms=0;mark()}if(k>=c.length)return 0;const a=Math.floor(k);return mix(f(c,a),f(c,a+1),k-a)}
function hush(){sayN++;if(clip)clip.stop();clip=null;speaking=false;if(lip){lip.go=true;lip.at=null}Sound.set(snd>0,snd>1)}
function hearBtn(){for(const i of['hear','hh']){$(i).hidden=i==='hear'&&!(info&&(info.k==='who'||info.k==='host'));$(i).textContent=speaking?t.stop:t.listen}}
let sayN=0;const HOSTSAYS=()=>[...t.host.lines,t.host.again,...t.w.filter(w=>w&&w.host).map(w=>w.host)],clipName=(who,c)=>lang+'-'+who+(who==='anupam'?'-'+HOSTSAYS().indexOf(c):'');
/* Plays the voice of one person. If the sound cannot play, the words and the lips go on without it. */
function speak(c,who){if(clip)clip.stop();clip=null;const n=++sayN,k=clipName(who,c),live=()=>n===sayN;speaking=true;talkT=99;Sound.set(snd>0,false);hearBtn();lip.i=0;lip.ms=0;lip.go=false;lip.off=0;lip.at=VOICES[k]||null;mark();
 Voice.play(k,live,c).then(x=>{if(!x||!live())return;clip=x;if(x.free)lip.at=null;lip.go=true;return x.done.then(()=>1)}).catch(e=>{if(live()&&e&&e.message==='silent'&&!TEST)toast(t.noSound+' ('+Voice.code()+')');return 0}).then(ok=>{if(!live()||ok===undefined)return;clip=null;speaking=false;talkT=ok?.25:lip?lip.s.join(' ').length/CPS():0;if(lip){lip.go=!ok;lip.at=null}Sound.set(snd>0,snd>1);hearBtn();if(mode==='host')hostT=ok?.5:3})}
$('hear').onclick=()=>{if(speaking){hush();talkT=1;hearBtn()}else if(info){speak(spotText(info)[2],info.k==='host'?'anupam':info.id)}};
function voBtn(){$('vo').hidden=false;$('vo').textContent=t.vo[voiceOn?1:0];$('vo').setAttribute('aria-pressed',voiceOn)}$('vo').onclick=()=>{voiceOn=!voiceOn;store.set('voice',voiceOn?1:0);voBtn()};
$('ix').onclick=()=>{infoOff=info;hideInfo()};
$('try').onclick=()=>{const p=info;if(!p)return;Sound.play('click');if(p.k==='who')openQuiz(p);else if(p.k==='gate')openMap();else openLab(p)};
voBtn();Voice.load(clipName('anupam',t.host.lines[0])).catch(()=>{});
/* The sound test on the first screen */
$('st').onclick=()=>{const n=++sayN,k=clipName('anupam',t.host.lines[0]),m=$('sm');m.hidden=false;m.textContent='…';Sound.wake();Voice.play(k,()=>n===sayN,t.host.lines[0]).then(x=>{if(!x)return;clip=x;m.textContent=t.soundOk+' ('+Voice.code()+')'}).catch(()=>{m.textContent=t.noSound+' ('+Voice.code()+')'})};

/* ---------- A camera that looks at one thing ---------- */
let chat=null,still=0;/* stand still next to a mathematician: the camera comes closer */
const see=(p,a,d,up)=>{focus={p:p.clone(),a,d,up}};
const rest=m=>{hideInfo();stopStick();me.walk=null;me.mv=0;mode=m};
/* ---------- Anupam says welcome ---------- */
let hostT=0;const HELLO=()=>wld?[t.w[wld].host]:t.host.lines;
function openHost(){const p=spots.find(p=>p.k==='host');rest('host');host={i:-1,p};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.75,1.29);cam.pos=null;$('host').hidden=false;$('hn').textContent=t.host.n;$('hd').textContent=t.host.d;hostNext();ui();if(people.anupam)people.anupam.wave=2.4}
function hostNext(){if(!host)return;const L=HELLO();if(host.i>=L.length-1)return;host.i++;const c=L[host.i];caption('hp',c);$('hg').textContent=t.host.go;talkT=c.length/CPS()+.3;hostT=c.length/CPS()+1.1;if(voiceOn&&!host.quiet){hostT=0;speak(c,'anupam')}hearBtn();if(L[host.i+1])Voice.load(clipName('anupam',L[host.i+1])).catch(()=>{})}
function shutHost(){if(!host)return;host=null;focus=null;$('host').hidden=true;hush();mode='free';infoOff=spots.find(p=>p.k==='host');cam.yaw=0;ui();if(!wld&&stage===0)$('tip').hidden=false;Sound.play('click');if(people.anupam)people.anupam.wave=2.4}
$('hg').onclick=shutHost;$('hh').onclick=()=>{if(speaking){host.quiet=true;hush();hostT=2;hearBtn()}else{host.quiet=false;hostT=0;speak(HELLO()[host.i],'anupam')}};
/* ---------- Challenges ---------- */
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function openQuiz(p){rest('quiz');const n=cards[p.id]||0;quiz={p,i:n>=3?0:n,right:false};see(V(p.x,p.s,p.y),Math.atan2(me.x-p.x,p.s-me.s),2.9,1.15);talkT=6;$('quiz').hidden=false;drawQuiz();ui()}
function drawQuiz(){const p=quiz.p,q=QUIZ[lang][p.id][quiz.i];quiz.right=false;$('qc').textContent=t.who[p.id][0]+' · '+t.qn(quiz.i+1);$('qs').textContent=stars(cards[p.id]||0);$('qq').textContent=q.q;$('qm').hidden=$('qx').hidden=true;$('qo').replaceChildren(...q.o.map((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>answer(i,b);return b}))}
function answer(i,b){if(quiz.right)return;const p=quiz.p,q=QUIZ[lang][p.id][quiz.i],m=$('qm');m.hidden=false;if(i!==q.a){b.disabled=true;b.className='no';m.className='';m.textContent=t.hint+' '+q.h;Sound.play('wrong');talkT=2.5;return}
 quiz.right=true;b.className='yes';for(const k of $('qo').children)if(k!==b)k.disabled=true;const n0=cards[p.id]||0,n=Math.max(n0,quiz.i+1),won=n===3&&n0<3;cards[p.id]=n;store.set('cards',JSON.stringify(cards));m.className='ok';m.textContent=t.yesR+' '+q.w+(won?' '+t.wonCard(t.who[p.id][0]):'');$('qs').textContent=stars(n);Sound.play(won?'card':'right');if(won)confetti(V(p.x,p.s,p.y+2.2));if(people[p.id])people[p.id].wave=2;$('qx').hidden=false;$('qx').textContent=quiz.i<2?t.nextQ:t.done;mapCount()}
$('qx').onclick=()=>{Sound.play('click');if(quiz.i<2){quiz.i++;talkT=5;drawQuiz()}else shutQuiz()};
function shutQuiz(){quiz=null;focus=null;$('quiz').hidden=true;infoOff=null;mode='free';ui()}$('qz').onclick=shutQuiz;
function confetti(o){const m=[G_Y,G_U,G_A,G_G],L=[],g=new THREE.Group,q=new THREE.PlaneGeometry(.09,.06);world.add(g);for(const k of m)k.side=THREE.DoubleSide;for(let i=0;i<80;i++){const k=new THREE.Mesh(q,m[i%4]);k.position.copy(o);g.add(k);L.push([k,(Math.random()-.5)*3.4,2+Math.random()*3,(Math.random()-.5)*3.4])}run(2.6,(z,dt)=>L.forEach(k=>{k[2]-=dt*4.6;k[1]*=.985;k[3]*=.985;k[0].position.x+=k[1]*dt;k[0].position.y+=k[2]*dt;k[0].position.z+=k[3]*dt;k[0].rotation.x+=dt*7;k[0].rotation.y+=dt*5}),()=>world.remove(g))}
/* ---------- Touch and change ---------- */
function openLab(p){const D=Labs[p.id];if(!D||!p.g)return;rest('lab');const g=new THREE.Group;g.position.copy(p.g.position);g.rotation.copy(p.g.rotation);p.z.add(g);p.g.visible=false;lab={p,g,D,v:D.sl.map(s=>s[3]),ok:false};lab.api=D.make(g);lab.api.set(lab.v);see(g.position,g.rotation.y,6.2,1.8);$('lab').hidden=false;drawLab();ui()}
function drawLab(){const D=lab.D,L=LABW[lang][lab.p.id];$('ln').textContent=t.obj[lab.p.id][0];$('lg').textContent=L.g;$('lx').replaceChildren(...D.sl.map((s,i)=>{const w=document.createElement('label'),a=document.createElement('span'),b=document.createElement('b'),r=document.createElement('input');a.textContent=L.s[i];r.type='range';r.min=s[0];r.max=s[1];r.step=s[2];r.value=lab.v[i];const f=()=>{b.textContent=(L.fm?L.fm(lab.v[i]):lab.v[i])+(L.u||'')};f();r.oninput=()=>{lab.v[i]=+r.value;f();lab.api.set(lab.v);Sound.play('slide',(lab.v[i]-s[0])/(s[1]-s[0]));readLab()};w.append(a,b,r);return w}));readLab()}
function readLab(){const L=LABW[lang][lab.p.id],k='lab:'+lab.p.id;$('lr').innerHTML=L.r(lab.v);if(lab.D.goal(lab.v)&&!lab.ok){lab.ok=true;if(!found.has(k)){found.add(k);save()}Sound.play('right');confetti(lab.g.position.clone().add(new THREE.Vector3(0,3,0)))}const m=$('lk');m.hidden=!lab.ok;m.innerHTML='<b>'+t.foundIt+'</b> '+L.ok;$('lt').textContent=(found.has(k)?'✓ ':'')+t.try_}
function shutLab(){if(!lab)return;lab.p.z.remove(lab.g);disposeAll(lab.g);lab.p.g.visible=true;lab=null;focus=null;$('lab').hidden=true;mode='free';ui()}$('lz').onclick=shutLab;
