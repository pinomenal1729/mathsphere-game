/* Fingers. Each pose: how far thumb, index, middle, ring and little finger bend, and how far they spread. */
const HANDS={rest:[.0,.10,.16,.22,.30,0],open:[-.18,-.20,-.22,-.24,-.24,.10],wave:[-.1,-.24,-.24,-.26,-.28,.13],point:[.75,-.24,1.25,1.35,1.4,0],explain:[-.05,-.06,.05,.18,.30,.06],pinch:[.55,.72,.28,.18,.10,.03],loose:[.2,.28,.36,.42,.5,0],fist:[.85,1.35,1.4,1.4,1.4,0],hold:[.45,.55,.6,.65,.7,0]};
const FA=new THREE.Vector3,FQ=new THREE.Quaternion,FN=new THREE.Vector3;
function fingers(H,dt){const A=H.ax;if(!A)return;for(const s of['L','R']){const P=HANDS[H.hp[s]]||HANDS.rest,F=H.fc[s],o=s==='L'?0:18,k=dt?Math.min(1,dt*9):1;H.sp=H.sp||{L:0,R:0};H.sp[s]+=(P[5]-H.sp[s])*k;FN.set(A[o+15],A[o+16],A[o+17]);
 for(let f=0;f<5;f++){F[f]+=(P[f]-F[f])*Math.min(1,k*(1.15-f*.09));const v=F[f]+.025*Math.sin(H.t*1.1+f*.9+(s==='L'?0:2)),a=H.b['f'+(f+1)+'a'+s],b=H.b['f'+(f+1)+'b'+s];FA.set(A[o+f*3],A[o+f*3+1],A[o+f*3+2]);a.quaternion.setFromAxisAngle(FA,v*(f?.9:.55));b.quaternion.setFromAxisAngle(FA,v*(f?1.15:.8));if(f){FQ.setFromAxisAngle(FN,H.sp[s]*(f-2.4)*(s==='L'?1:-1)*.8);a.quaternion.premultiply(FQ)}}}}
/* Where the hands go in each gesture: wrist, direction of the fingers, direction of the palm. The arm angles are found once for each person. */
const REACH={
 chin:(H,s)=>s<0?{w:[-.075,H.at.cy-.125,H.at.cz+.045],f:[.38,.9,-.12],p:[.35,.1,-.93],e:[-.27,H.at.by+.02,.13]}:{w:[-.02,H.at.by+.05,H.at.bz+.055],f:[-.97,.05,.1],p:[0,.1,-1],e:[.32,H.at.by+.02,.05+Math.max(0,H.at.bz-.13)*.8]},
 belly:(H,s)=>({w:[s*.085,H.at.by-.02,H.at.bz+(s>0?.075:.05)],f:[-s*.93,-.25,.12],p:[0,.1,-1],e:[s*.33,H.at.by+.1,-.02]}),
 /* people in robes clap higher and closer, so that the sleeves stay clear of the shawl */
 clap0:(H,s)=>H.robe?{w:[s*.105,H.jw.chest.y+.045,H.at.bz+.135],f:[s*.02,1,.22],p:[-s,0,0],e:[s*.37,H.jw.chest.y-.03,.08]}:{w:[s*.14,H.jw.chest.y-.03,H.at.bz+.17],f:[-s*.1,.55,.8],p:[-s,0,0],e:[s*.3,H.jw.chest.y-.17,.08]},
 clap1:(H,s)=>H.robe?{w:[s*.042,H.jw.chest.y+.045,H.at.bz+.135],f:[s*.03,1,.22],p:[-s,0,0],e:[s*.36,H.jw.chest.y-.03,.08]}:{w:[s*.072,H.jw.chest.y-.03,H.at.bz+.18],f:[s*.09,.55,.8],p:[-s,0,0],e:[s*.27,H.jw.chest.y-.17,.08]},
 /* palms together, with a small bow */
 namaste:(H,s)=>({w:[s*.034,H.jw.chest.y+.075,H.at.bz+.13],f:[s*.02,1,.12],p:[-s,0,0],e:[s*.36,H.jw.chest.y-.02,.08]}),
 /* one hand on the heart */
 heart:(H,s)=>s<0?{w:[-.05,H.jw.chest.y+.115,H.at.bz+.05],f:[.85,.45,.05],p:[0,.05,-1],e:[-.32,H.jw.chest.y-.06,.06]}:null,
 /* an open arm to the side: look over there */
 point:(H,s)=>s<0?{w:[-.5,H.jw.chest.y+.06,.2],f:[-.85,.16,.45],p:[.1,-.8,.5],e:[-.34,H.jw.chest.y-.09,.07]}:null,
 /* two hands show a size, wide and narrow */
 size:(H,s)=>H.robe?{w:[s*.19,H.jw.chest.y-.01,H.at.bz+.14],f:[s*.05,.75,.65],p:[-s,0,0],e:[s*.39,H.jw.chest.y-.06,.07]}:{w:[s*.2,H.jw.chest.y-.07,H.at.bz+.2],f:[s*.08,.12,.98],p:[-s,0,0],e:[s*.3,H.jw.chest.y-.2,.07]},
 wave:(H,s)=>s<0?{w:[-.36,H.jw.neck.y+.06,.17],f:[-.08,1,.05],p:[0,0,1],e:[-.36,H.jw.chest.y-.02,.1]}:null,
 hint:(H,s)=>s<0?{w:[-.24,H.jw.chest.y+.10,.23],f:[.05,1,.05],p:[.25,0,1],e:[-.3,H.jw.chest.y-.12,.1]}:null,
 show:(H,s)=>s<0?{w:[-.44,H.jw.chest.y-.06,.27],f:[-.75,.12,.6],p:[.1,.75,.5],e:[-.33,H.jw.chest.y-.18,.08]}:null};
const RH={chin:['loose','loose'],belly:['loose','loose'],clap0:['rest','rest'],clap1:['rest','rest'],hint:['rest','point'],show:['rest','explain'],namaste:['wave','wave'],heart:['loose','rest'],point:['rest','open'],size:['open','open']},EU=new THREE.Euler;
function reach(H,k,s){const c=H.sol||(H.sol={}),id=k+s;if(id in c)return c[id];const T=REACH[k](H,s);if(!T)return c[id]=null;const L=s>0?'L':'R',V=a=>new THREE.Vector3(...a),J=H.jw,o1=J['fore'+L].clone().sub(J['arm'+L]),o2=J['hand'+L].clone().sub(J['fore'+L]),A=H.ax,o=s>0?0:18,pn=V([A[o+15],A[o+16],A[o+17]]).normalize(),fd=o2.clone().normalize(),w=V(T.w),f=V(T.f).normalize(),p=V(T.p).normalize(),e=V(T.e),q=[0,1,2].map(()=>new THREE.Quaternion),v=new THREE.Vector3,u=new THREE.Vector3;
 /* the palm looks down when the arms are out */if(pn.y>0)pn.negate();
 const cost=a=>{q[0].setFromEuler(EU.set(a[0],a[1],a[2]));u.copy(o1).applyQuaternion(q[0]).add(J['arm'+L]);let z=u.distanceToSquared(e)*1.5;q[1].setFromEuler(EU.set(a[3],a[4],a[5])).premultiply(q[0]);v.copy(o2).applyQuaternion(q[1]).add(u);z+=v.distanceToSquared(w)*90;q[2].setFromEuler(EU.set(a[6],a[7],a[8])).premultiply(q[1]);z+=(1-v.copy(fd).applyQuaternion(q[2]).dot(f))*(k==='namaste'?.45:.12)+(1-v.copy(pn).applyQuaternion(q[2]).dot(p))*.12;return z+(a[6]*a[6]+a[7]*a[7]*.5+a[8]*a[8])*.025+(a[4]*a[4])*.004};
 let a=[-.5,0,-s*(H.A0-.2),-1.4,0,0,0,0,0],b=cost(a),d=.5;for(let n=0;n<90&&d>.004;n++){let g=false;for(let i=0;i<9;i++)for(const z of[d,-d]){a[i]+=z;const c=cost(a);if(c<b-1e-7){b=c;g=true;break}a[i]-=z}if(!g)d*=.6}
 return c[id]=[0,3,6].map(i=>new THREE.Quaternion().setFromEuler(EU.set(a[i],a[i+1],a[i+2])))}
/* start a gesture: act(person,'clap'|'chin'|'belly'|'hint'|'show'|'namaste'|'heart'|'point'|'size',seconds) */
function act(H,k,d){H.act={k,t:0,d,u:H.act&&H.act.u||0};}
/* Walking, talking, waving. mv: 0 standing, 1 walking fast. */
const SPEED=4.6,AQ=new THREE.Quaternion,BQ=new THREE.Quaternion,ZA=new THREE.Vector3(0,0,1),YA=new THREE.Vector3(0,1,0);
function pose(H,mv,dt){
 const b=H.b,S=Math.sin,C=Math.cos,cl=THREE.MathUtils.clamp,mix=THREE.MathUtils.lerp;H.t+=dt;H.mv=mix(H.mv||0,mv,Math.min(1,dt*8||1));const m=H.mv,run=cl((m-.75)/.25,0,1);{const v=m*SPEED;H.ph+=dt*6.2832*v/(.9+.36*v)};
 const p=H.ph,t=H.t,big=H.robe?.62:1,rot=(n,x,y,z)=>b[n].rotation.set(x,y,z);
 const leg=(s,q)=>{const sw=S(q),k=Math.max(0,S(q+1.25)),thigh=(-.52*sw-.08)*m*big*(1+.25*run),knee=(.12+.98*k*k*(1+.25*run))*m*(H.robe?.75:1)+.03,z=s*-(H.L0-.035);rot(s>0?'thighL':'thighR',thigh-.05*Math.max(0,-s*(H.wq||0)),s*.05,z+.055*(H.wq||0));rot(s>0?'shinL':'shinR',knee+.13*Math.max(0,-s*(H.wq||0)),0,0);rot(s>0?'footL':'footR',-(thigh+knee)*.55+(sw>0?-.16*sw:.22*sw*-1)*m,0,-z*.9-.02*(H.wq||0))};
 leg(1,p);leg(-1,p+Math.PI);
 b.hips.position.y=H.jw.hips.y-.012*m-.022*m*C(2*p+.4)*(1+run)-.004;const wt=S(t*.31+S(t*.17)*1.4),wq=Math.sign(wt)*Math.pow(Math.abs(wt),.45)*(1-m);H.wq=mix(H.wq||0,wq,Math.min(1,dt*1.6));b.hips.position.x=.012*S(p)*m+.020*H.wq;
 const br=S(t*1.7)*.012,A0=H.act,bow=A0?(A0.k==='namaste'?.2:A0.k==='heart'?.11:0)*A0.u*cl(S(Math.min(A0.t,2.2)/2.2*Math.PI)*1.6,0,1):0;H.ln=mix(H.ln||0,(H.lean||0)*(1-m),Math.min(1,dt*1.8));rot('hips',.03*m+.05*run,.09*S(p)*m,.03*S(p)*m-.035*H.wq);rot('spine',.02+.03*m+br*.4+.05*H.ln+bow*.6,-.07*S(p)*m,-.02*S(p)*m+.022*H.wq);rot('chest',.01-br+.03*H.ln+bow*.4,-.10*S(p)*m+.05*H.ln*S(t*.37),-.012*S(t*.7)*(1-m));
 // arms
 const T0=H.talk=mix(H.talk,H.talking?1:0,Math.min(1,dt*4||0)),wv=H.wave=Math.max(0,H.wave-dt);
 const down=H.A0-.07,arm=(s,q)=>{const L=s>0?'L':'R',sw=S(q);let ax=.42*sw*m*(1+.3*run)+.02,ay=0,az=-s*(down-.02*S(t*.9)*(1-m)-(H.robe?.05:.01)),fx=-(.09+.35*m+.25*Math.max(0,-sw)*m+.55*run),fy=0,fz=-s*.1,hx=0,hy=0,hz=0;
  if(T0>.01){// explaining with the hands: one leads, the other answers
   const T=T0*(.2+.8*cl(.62+.75*S(t*.71+(s>0?2.3:0)+S(t*.23)*1.3),0,1)),g=t*1.15+(s>0?0:2.2),e=.5+.5*S(g),o=.5+.5*S(g*1.7+1),beat=S(t*4.1+s)*.07;ax=mix(ax,-.42-.30*e,T);az=mix(az,-s*(down-.10-.20*o),T);fx=mix(fx,-1.15-.42*e+beat,T);fy=mix(fy,s*(-.15+.5*o),T);hx=mix(hx,-.15+.35*S(g*2.1),T);hy=mix(hy,s*.9*e,T);hz=mix(hz,s*-.2*o,T)}
  rot('clav'+L,0,-s*.03*sw*m,0);rot('arm'+L,ax,ay,az);rot('fore'+L,fx,fy,fz);rot('hand'+L,hx,hy,hz);
  let hp=wv>.15&&s<0?'wave':T0>.4?['explain','open','explain','pinch'][(t*.42+(s>0?1.4:0)|0)%4]:m>.6?'loose':'rest';
  if(G&&G.u>.002&&!(wv>0&&s<0)){const c=G.k==='clap',k=c?.5+.5*S(G.t*15):0,A_=reach(H,c?'clap0':G.k,s),B_=c?reach(H,'clap1',s):null;if(A_){const u=G.u;['arm','fore','hand'].forEach((n,i)=>{AQ.copy(A_[i]);if(B_)AQ.slerp(B_[i],k);if(G.k==='size'&&!i)AQ.premultiply(BQ.setFromAxisAngle(YA,s*(.12+.2*S(G.t*1.9))));if(G.k==='hint'&&i===1)AQ.multiply(BQ.setFromAxisAngle(ZA,.13*S(G.t*7)*Math.min(1,G.t)));b[n+L].quaternion.slerp(AQ,u)});if(u>.35)hp=RH[c?'clap0':G.k][s>0?0:1]}}
  if(wv>0&&s<0){let k=cl(Math.min(wv*2.2,(2.4-wv)*2.2),0,1);k=k*k*(3-2*k);const A_=reach(H,'wave',s);['arm','fore','hand'].forEach((n,i)=>{AQ.copy(A_[i]);if(i)AQ.premultiply(BQ.setFromAxisAngle(ZA,(i>1?.12:.24)*S(t*8.5-(i>1?.5:0))));b[n+L].quaternion.slerp(AQ,k)})}
  H.hp[L]=H.hold||hp};
 const G=H.act;if(G){G.t+=dt;const to=G.t<G.d&&m<.3?1:0;G.u=cl(G.u+(to?1:-1)*dt*1.9,0,1);if(!to&&G.u<=0)H.act=null;G.e=G.u;G.u=G.u*G.u*(3-2*G.u)}
 arm(1,p+Math.PI);arm(-1,p);if(G)G.u=G.e;fingers(H,dt);
 // head, eyes, mouth
 const lk=H.look,T=T0;H.nod=Math.max(0,(H.nod||0)-dt);const nod=(H.nod>0?.15*S((1.1-H.nod)/1.1*12.57)*Math.min(1,H.nod*2.5):0)+T*S(t*2.3)*.05+(G?(G.k==='clap'?.09*S(G.t*6.5)*G.u:G.k==='chin'?.06*G.u:0):0)+bow*.5+H.ln*(1-T)*.045*Math.max(0,S(t*2.6))*cl(S(t*.47)*3-1.4,0,1),sh=G&&G.k==='hint'&&G.t<1.6?.16*S(G.t*7)*G.u:0,tl=(G&&G.k==='chin'?.09*G.u:0)+.06*H.ln*(1-T)*S(t*.29);rot('neck',lk.x*.4+.02*S(t*.8),lk.y*.45-.02*S(p)*m,0);rot('head',lk.x*.6+nod+.02*S(t*.53)-.03*m,lk.y*.55+.05*S(t*.41)*(1-m*.7)+.03*S(p)*m+sh,T*S(t*1.1)*.05+tl);
 face(H,dt,T,m)}
/* ---------- The living face ----------
   Each shape of the face (smile, open, round, brows …) is a small movement of about thirty face bones; the numbers come from the MakeHuman expressions.
   H.feel('happy'|'kind'|'joy'|'think',seconds) starts a feeling. H.lip = how far the mouth opens, H.ls = [round, wide, closed] while a voice is heard. */
const FEEL={rest:{smile:.16},happy:{smile:.95,wide:.15,part:.25,slit:.55,browOutL:.2,browOutR:.2},kind:{smile:.42,browIn:.75,browUpL:.3,browUpR:.3},joy:{smile:1,open:.42,browUpL:1.2,browUpR:1.2,browOutL:.6,browOutR:.6,wideE:.6},think:{press:.45,pout:.15,browDn:.35,browOutR:.8,browUpR:.8},listen:{smile:.24,browUpL:.25,browUpR:.25},hear:{smile:.12,browUpL:.15,browUpR:.15}};
const UN=Object.keys(window.PEOPLE.units),FB=[...new Set(UN.flatMap(u=>Object.keys(window.PEOPLE.units[u]).map(Number)))],FT=new Float32Array(window.PEOPLE.bones.length*6),XK=['happy','joy'];
function face(H,dt,T,m){const S=Math.sin,cl=THREE.MathUtils.clamp,mix=THREE.MathUtils.lerp,X=H.ex,E=H.fx||(H.fx={}),lk=H.look;H.ft=(H.ft||0)+dt;
 if(H.fe&&(H.fe.t+=dt)>H.fe.d)H.fe=null;const act_=H.act,k=H.fe?H.fe.k:act_&&act_.k==='chin'?'think':act_&&act_.k==='clap'?'happy':act_&&act_.k==='hint'?'kind':T>.3?'hear':lk.on?'listen':'rest',F=FEEL[k];
 for(const u of UN)E[u]=F[u]||0;
 /* small signs of life: the brows and the corners of the mouth are never quite still */
 const t=H.t,n1=S(t*.9+S(t*.37)*2),n2=S(t*1.27+S(t*.53)*2+1.7);E.smile+=.05*n1;E.browUpL+=.10*n2;E.browUpR+=.10*n2;
 /* while speaking: the brows go up on strong words */
 if(T>.05){if((H.bt=(H.bt??.6)-dt)<0){H.bt=.7+Math.random()*1.9;H.bk=Math.random();H.bu=.28+Math.random()*.35}H.bu=Math.max(0,(H.bu||0)-dt);const u=Math.min(1,H.bu*6)*T;if(H.bk<.62){E.browUpL+=1.1*u;E.browUpR+=1.1*u;E.browOutL+=.35*u;E.browOutR+=.35*u}else if(H.bk<.8)E.browDn+=.6*u;else{E.browIn+=.8*u}}
 /* mouth */
 const own=H.lip==null&&T>.02,o=H.lip!=null?H.lip:own?T*Math.max(0,.30+.42*S(t*13)*S(t*5.3+1)+.2*S(t*21)):0,ls=H.lip!=null&&H.ls||(own?[Math.max(0,S(t*3.7))*.5*T,Math.max(0,S(t*4.9+1))*.4*T,0]:[0,0,0]),sp=Math.min(1,o*3+ls[0]+ls[1]);
 E.smile*=1-.45*Math.min(1,o*1.3+ls[0]);E.press*=1-sp;E.open=Math.max(E.open*(H.lip!=null||own?.35:1),.62*o);E.round+=.85*ls[0];E.wide+=.7*ls[1];E.press+=.55*ls[2];if(sp>.05)E.part+=.35*sp;
 const kf=Math.min(1,dt*(H.fe&&H.fe.k==='joy'?9:6)||1),km=Math.min(1,dt*26||1);for(const u of UN){const q=u==='open'||u==='round'||u==='wide'||u==='press'||u==='part'?km:kf;X[u]=mix(X[u]||0,E[u],q)}
 /* blinking: quick down, slower up, sometimes twice; more often while speaking */
 H.blink-=dt;const BL=.21;if(H.blink<-BL)H.blink=Math.random()<.14?.12:(T>.3?1.1:1.8)+Math.random()*3.4;const bt=H.blink<0?-H.blink/BL:0,bl=bt<=0?0:bt<.34?bt/.34:Math.pow(1-(bt-.34)/.66,1.4);
 /* the eyes: small quick jumps; with a thought they go up and away, then come back */
 if((H.sac=(H.sac||0)-dt)<0){const th=k==='think';H.sac=th?1.1+Math.random()*1.8:.35+Math.random()*1.9;const f=lk.on&&!th?.3:1;H.gz=th&&Math.random()<.72?[-.20-Math.random()*.08,(Math.random()<.5?-1:1)*(.2+.12*Math.random())]:[(Math.random()-.5)*.08*f,(Math.random()-.5)*.26*f];if(Math.abs(H.gz[1]-((H.ez||[0,0])[1]-(lk.ey||0)))>.24&&H.blink>.3&&Math.random()<.5)H.blink=0}
 const g=H.gz||[0,0],q=Math.min(1,dt*24);H.ez=H.ez||[0,0];H.ez[0]=mix(H.ez[0],g[0]+(lk.ex||0),q);H.ez[1]=mix(H.ez[1],g[1]+(lk.ey||0),q);const vg=H.name==='x'?0:.045;H.eyes.forEach((e,i)=>e.rotation.set(H.ez[0]+.015,H.ez[1]+(i?1:-1)*(lk.on?vg*.5:.01),0));
 /* move the bones */
 FT.fill(0);for(const u of UN){const v=X[u];if(Math.abs(v)<.002)continue;const M=window.PEOPLE.units[u];for(const i in M){const a=M[i];for(let j=0;j<6;j++)FT[i*6+j]+=a[j]*v}}
 for(const i of FB){const o=H.bones[i],r=H.rest[i];o.position.set(r[0]+FT[i*6]*.1,r[1]+FT[i*6+1]*.1,r[2]+FT[i*6+2]*.1);o.rotation.set(FT[i*6+3],FT[i*6+4],FT[i*6+5])}
 const up=cl(H.ez[0]*.55+.055,-.16,.2),shut=bl;H.b.lidL.rotation.x+=up+shut*LIDS;H.b.lidR.rotation.x+=up+shut*LIDS;}
const LIDS=.62;
/* fewer hairs when the person is far away */
function hairs(H,d,k=1){if(!H.rib)return;const n=Math.round(clampU(1.12-d*.09)*k*20)/20;if(H.rn===n)return;H.rn=n;for(const o of H.rib){o.visible=n>.05;o.castShadow=n>.5;o.geometry.setDrawRange(0,o.geometry.userData.step*Math.floor(o.userData.n/o.geometry.userData.step*n))}}
const clampU=x=>Math.max(.12,Math.min(1,x));
