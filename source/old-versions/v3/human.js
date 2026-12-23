/* People for Ganit Island. Body shapes come from the MakeHuman base mesh (CC0); clothes, hair, faces and movement are made here. */
const Human=(()=>{
const D=window.PEOPLE,raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const SI=raw(D.si,Uint8Array),SW=raw(D.sw,Uint8Array),HV=raw(D.hv,Uint16Array),HUV=raw(D.huv,Uint16Array),HAIR=raw(D.hair,Uint8Array),BEARD=raw(D.beard,Uint8Array),N0=raw(D.y0,Int16Array),TRI={};
for(const k in D.tri)TRI[k]=raw(D.tri[k],Uint16Array);
const HEADP=TRI.head.map(i=>HV[i]),NB=D.bones.length,SHORT=['hips','spine','chest','neck','head','jaw','lidL','lidR','clavL','armL','foreL','handL','clavR','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const n0=(i,k)=>N0[i*3+k]/1000;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bumpN(vec3 vp,vec3 N,float h,float k){vec3 sx=dFdx(vp),sy=dFdy(vp),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b)*k;return normalize(abs(d)*N-g);}
`;
/* Cloth: cut() decides the shape of the garment, tint() its colours. Both read q, the place on a standard body. */
function cloth(color,o={}){
 const m=new THREE.MeshStandardMaterial({color,roughness:o.rough||.88,side:THREE.DoubleSide,skinning:o.skin!==false});
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 n0;varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=n0;');
  s.fragmentShader='varying vec3 vQ;\n'+NOISE+`\n${o.fn||''}\n`+s.fragmentShader.replace('#include <color_fragment>',`vec3 q=vQ;${o.cut||''}
   ${o.tint||''} diffuseColor.rgb*=.86+.22*n3(q*vec3(3.,1.3,3.))+.07*(n3(q*42.)-.5);`)
   .replace('#include <normal_fragment_maps>',`{vec3 q=vQ;float a=atan(q.x,q.z),w=n3(q*vec3(2.2,1.1,2.2));float sk=${o.folds?`smoothstep(1.9,-3.,q.y)*${(+o.folds).toFixed(2)}`:'0.'};
   float h=sk*(sin(a*13.+w*5.)+.5*sin(a*27.+w*9.))*.012+.010*n3(q*vec3(3.2,2.,3.2)+w)+.0045*n3(q*vec3(8.,5.,8.));normal=bumpN(-vViewPosition,normal,h,${((o.bump||1)*.7).toFixed(2)});}`)};
 m.customProgramCacheKey=()=>'c'+JSON.stringify([o.cut,o.tint,o.fn,o.folds,o.bump]);return m}
function hairMat(color,o={}){
 const m=new THREE.MeshStandardMaterial({color,roughness:.62,skinning:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 n0;attribute float sh;varying vec3 vQ;varying float vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=n0;vT=sh;');
  s.fragmentShader='varying vec3 vQ;varying float vT;\n'+NOISE+(o.jaw?MASK:'')+s.fragmentShader.replace('#include <color_fragment>',`float N=${(o.den||46).toFixed(1)};vec3 c=vQ*N,ci=floor(c);float r=h3(ci),l=.45+.55*r;if(vT>.01&&(vT>l||length(fract(c)-.5)>.78*(1.-.75*vT/l)))discard;${o.jaw?'if(jm(vQ)+(r-.5)*.3<.30+.45*vT)discard;':''}
  diffuseColor.rgb*=(.42+.75*vT)*(.72+.5*r);`)};
 if(o.jaw)m.roughness=.92;m.customProgramCacheKey=()=>'h'+(o.den||46)+(o.jaw||'');return m}
function strandMat(color){const m=new THREE.MeshStandardMaterial({color,roughness:.5});m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');
 s.fragmentShader='varying vec2 vS;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>','float g=n3(vec3(vS.y*26.,vS.x*2.5,1.));diffuseColor.rgb*=.5+.75*g;').replace('#include <normal_fragment_maps>','normal=bumpN(-vViewPosition,normal,.004*n3(vec3(vS.y*26.,vS.x*2.5,1.)),1.);')};m.customProgramCacheKey=()=>'s';return m}

function normals(P,lists){const N=new Float32Array(P.length);for(const T of lists)for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
/* one skinned geometry from a list of triangles; at(i,out) may move the point */
function geo(T,P,N,{split,at,keep}={}){
 const map=new Map,idx=[],pos=[],nor=[],si=[],sw=[],q=[],uv=[],o=[0,0,0];
 for(let t=0;t<T.length;t+=3){if(keep&&!(keep(T[t])||keep(T[t+1])||keep(T[t+2])))continue;
  for(let k=0;k<3;k++){const v=T[t+k];let j=map.get(v);if(j===undefined){j=map.size;map.set(v,j);const p=split?HV[v]:v;o[0]=P[p*3];o[1]=P[p*3+1];o[2]=P[p*3+2];if(at)at(p,o);pos.push(...o);nor.push(N[p*3],N[p*3+1],N[p*3+2]);for(let m=0;m<4;m++){si.push(SI[p*4+m]);sw.push(SW[p*4+m]/255)}q.push(n0(p,0),n0(p,1),n0(p,2));if(split)uv.push(HUV[v*2]/65535,HUV[v*2+1]/65535)}idx.push(j)}}
 const g=new THREE.BufferGeometry,F=THREE.Float32BufferAttribute;g.setIndex(idx);g.setAttribute('position',new F(pos,3));g.setAttribute('normal',new F(nor,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new F(sw,4));g.setAttribute('n0',new F(q,3));if(split)g.setAttribute('uv',new F(uv,2));return g}
function shells(T,P,N,mask,layers,move){const base=geo(T,P,N,{keep:i=>mask[i]>40}),n=base.attributes.position.count,I=base.index.array,out={position:[],normal:[],skinIndex:[],skinWeight:[],n0:[],sh:[]},idx=[],p=V3(),nn=V3(),q=V3();
 // which standard vertex is each one? rebuild the same order
 const ord=[],seen=new Set;for(let t=0;t<T.length;t+=3){if(!(mask[T[t]]>40||mask[T[t+1]]>40||mask[T[t+2]]>40))continue;for(let k=0;k<3;k++)if(!seen.has(T[t+k])){seen.add(T[t+k]);ord.push(T[t+k])}}
 for(let l=1;l<layers;l++){const t=l/(layers-1);for(let i=0;i<n;i++){p.fromBufferAttribute(base.attributes.position,i);nn.fromBufferAttribute(base.attributes.normal,i);q.fromBufferAttribute(base.attributes.n0,i);move(p,nn,q,t,mask[ord[i]]/255);out.position.push(p.x,p.y,p.z);out.normal.push(nn.x,nn.y,nn.z);out.n0.push(q.x,q.y,q.z);out.sh.push(t+(1-mask[ord[i]]/255)*.9*(t>0?1:0));for(let m=0;m<4;m++){out.skinIndex.push(base.attributes.skinIndex.array[i*4+m]);out.skinWeight.push(base.attributes.skinWeight.array[i*4+m])}}for(const j of I)idx.push(j+(l-1)*n)}
 const g=new THREE.BufferGeometry,F=THREE.Float32BufferAttribute;g.setIndex(idx);for(const[k,s]of[['position',3],['normal',3],['skinWeight',4],['n0',3],['sh',1]])g.setAttribute(k,new F(out[k],s));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(out.skinIndex,4));return g}

const eyeGeo=(()=>{const g=new THREE.SphereGeometry(1,20,40);g.rotateX(Math.PI/2);return g})();
function eyeMat(c){const m=new THREE.MeshStandardMaterial({roughness:.12});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=normalize(position);');const k=new THREE.Color(c);
 s.fragmentShader='varying vec3 vE;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`float r=acos(clamp(normalize(vE).z,-1.,1.));vec3 w=vec3(.80,.77,.73)*(1.-.35*smoothstep(.5,1.2,r));vec3 ir=vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})*(.6+.8*n3(vec3(atan(vE.y,vE.x)*9.,r*4.,0.)));ir*=smoothstep(.47,.38,r)*.75+.25;diffuseColor.rgb=mix(mix(vec3(.008),ir,smoothstep(.17,.2,r)),w,smoothstep(.44,.48,r));`)};m.customProgramCacheKey=()=>'e'+c;return m}

/* ---------- Clothes for each person ---------- */
const BAND='float bd(vec3 q){return abs(q.x*.787-q.y*.617+2.37);}';
const top=(c,o)=>({cat:'tights',off:.014,color:c,cut:'if(q.y<1.35&&(abs(q.x)<2.6||q.y<-1.))discard;',...o}),legs=(c,o)=>({cat:'tights',off:.012,color:c,cut:'if(q.y>1.7||q.y<-7.55||(abs(q.x)>2.4&&q.y>.4))discard;',...o}),
 skirt=(c,o)=>({cat:'skirt',off:.022,color:c,folds:1,...o}),shoes=(c,o)=>({cat:'tights',off:.012,color:c,cut:'if(q.y>-7.35)discard;',rough:.5,bump:.3,...o}),
 belt=(c,y=1.6,h=.28)=>({cat:'tights',off:.036,color:c,cut:`if(abs(q.y-${y.toFixed(2)})>${h.toFixed(2)}||abs(q.x)>2.)discard;`}),
 shawl=(c,trim)=>({cat:'tights',off:.044,color:c,fn:BAND,cut:'if(q.y<1.2||bd(q)>.95||abs(q.x)>2.05)discard;',tint:trim?`if(bd(q)>.8)diffuseColor.rgb=${trim};`:'',bump:1.8,drape:1});
const NECK=(d,w)=>`if(q.z>.2&&q.y>${(5.9-d).toFixed(2)}&&abs(q.x)<(q.y-${(5.9-d).toFixed(2)})*${w.toFixed(2)})discard;`;
const MASK='float L_(float a,float b,float x){return clamp((x-a)/(b-a),0.,1.);}float jm(vec3 q){float x=abs(q.x),Y=q.y,Z=q.z,t=mix(6.28,6.38,smoothstep(.20,.40,x));t=mix(t,6.60,smoothstep(.39,.50,x));t=mix(t,7.3,smoothstep(.565,.68,x));t=max(t,mix(6.85,6.25,smoothstep(.74,.98,Z)));float j=smoothstep(-.05,.05,t-Y)*smoothstep(0.,.1,Y-6.08-clamp(.9-Z,0.,1.)*.55)*smoothstep(.52,.62,Z);float yc=6.755-.015*smoothstep(.05,.15,x)-.09*smoothstep(.14,.25,x)-.03*smoothstep(.24,.30,x),h=.032+.013*smoothstep(.04,.2,x)-.035*smoothstep(.21,.31,x);return max(j,(1.-smoothstep(h-.012,h+.018,abs(Y-yc)))*smoothstep(1.05,1.15,Z)*step(x,.33));}float hm(vec3 q){float Z=q.z;return (q.y-(6.5+.12*L_(-.7,0.,Z)+.38*L_(0.,.1,Z)+.5*L_(.1,.2,Z)-.4*L_(.55,.6,Z)+.4*L_(.7,.76,Z)+.3*L_(.76,.85,Z)+.17*L_(.85,.97,Z)+.08*L_(.97,1.1,Z)+.07*L_(1.1,1.3,Z)));}\n';
/* smooth combed hair: one surface with fine lines that run back */
function combMat(color){const m=new THREE.MeshStandardMaterial({color,roughness:.62,skinning:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 n0;varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=n0;');
 s.fragmentShader='varying vec3 vQ;\n'+NOISE+MASK+'float hh;\n'+s.fragmentShader.replace('#include <color_fragment>',`{vec3 q=vQ;float a=atan(q.x,q.y-7.25)+.30*q.z+.22*n3(q*1.5),e=n3(vec3(a*70.,q.z*2.2,3.));if(hm(q)<.05*(e-.65))discard;float f=n3(vec3(a*46.,q.z*1.1,1.)),g=n3(vec3(a*150.,q.z*1.6,5.));hh=.6*n3(vec3(a*15.,q.z*.7,8.))+.5*f+.32*g;diffuseColor.rgb*=.45+.85*f*g+.35*g;}`).replace('#include <normal_fragment_maps>','normal=bumpN(-vViewPosition,normal,.0065*hh,1.);')};m.customProgramCacheKey=()=>'comb';return m}
const CHECK='vec3 ck(vec3 q){float s=abs(q.x)>1.95?1.:0.;vec2 g=mix(vec2(atan(q.x,q.z+.9)*1.55,q.y),vec2(q.x*.72-q.y*.7,q.x*.7+q.y*.72),s)/.66,f=fract(g);vec2 w=fwidth(g)+.02,b=smoothstep(vec2(0.),w,f)*(1.-smoothstep(vec2(.40),vec2(.40)+w,f)),l=1.-smoothstep(vec2(.028),vec2(.028)+w,abs(f-.70)),k=1.-smoothstep(vec2(.018),vec2(.018)+w,abs(f-.86));vec3 c=vec3(.50,.56,.72);c=mix(c,vec3(.075,.095,.26),(b.x+b.y)*.48);c=mix(c,vec3(.05,.07,.24),max(l.x,l.y)*.7);return mix(c,vec3(.42,.36,.24),max(k.x,k.y)*.4);}';
const loose={loose:1};
const WEAR={
 boy:{skin:['head','cav','neck','hand','arm','torso'],w:[top('#ffffff',{user:1,bump:.5,cut:'if(q.y<.6||q.y<-1.||(abs(q.x)>2.75&&q.y<4.))discard;'+NECK(.75,.5),off:.02}),legs('#2f3d55',{off:.018}),shoes('#e9e4da')],hair:{len:.03,up:.2},pack:1},
 girl:{skin:['head','cav','neck','hand','arm','torso'],w:[top('#ffffff',{user:1,bump:.5,cut:'if(q.y<.6||q.y<-1.||(abs(q.x)>3.2&&q.y<4.))discard;'+NECK(.9,.6),off:.016}),{...skirt('#ffffff'),user:1,cut:'if(q.y<-4.2)discard;',off:.034,folds:.5},legs('#f1e7d6',{off:.007}),shoes('#8a4a32')],hair:{len:.02,up:.1,part:1},locks:{n:100,len:.34,r:.015,wave:.006,back:1},pack:1},
 pythagoras:{skin:['head','cav','neck','hand','foot','torso','arm'],w:[top('#efe7d6',{...loose,cut:'if(q.y<1.35&&(abs(q.x)<2.6||q.y<-1.))discard;if(abs(q.x)>3.1)discard;'}),skirt('#efe7d6'),shawl('#e4d8bf','vec3(.35,.07,.05)')],beard:{len:.10},turban:{c:'#eee6d6',flat:1}},
 euclid:{skin:['head','cav','neck','hand','foot','torso','arm'],w:[top('#c9b48c',loose),skirt('#c9b48c'),shawl('#7d3f2c'),belt('#5a3423')],hair:{len:.035,curl:1},beard:{len:.075,curl:1}},
 archimedes:{skin:['head','cav','neck','hand','foot','torso','arm'],w:[top('#dcd9cf',{cut:'if(q.y<1.35&&(abs(q.x)<2.6||q.y<-1.))discard;if(abs(q.x)>2.7)discard;'}),skirt('#dcd9cf'),shawl('#3f6480','vec3(.6,.45,.18)')],hair:{len:.03,curl:1,bald:1},beard:{len:.09,curl:1}},
 aryabhata:{skin:['head','cav','neck','torso','arm','hand','foot'],w:[skirt('#f4eddc',{tint:'if(q.y<-6.7)diffuseColor.rgb=vec3(.55,.12,.05);',off:.016}),belt('#c9862b',1.45,.2),shawl('#e08a2e','vec3(.55,.1,.05)')],hair:{len:.022,back:1},knot:1,moustache:1,beads:'#6b3a1e'},
 brahmagupta:{skin:['head','cav','neck','torso','arm','hand','foot'],w:[top('#f0e7d2',{...loose,cut:'if(q.y<1.35&&(abs(q.x)<2.6||q.y<-1.))discard;'+NECK(.9,.4)}),skirt('#f0e7d2',{tint:'if(q.y<-6.8)diffuseColor.rgb=vec3(.62,.36,.05);'}),shawl('#a83a24','vec3(.75,.5,.12)')],beard:{len:.12},turban:{c:'#d9772b'},beads:'#5a2f18'},
 khwarizmi:{skin:['head','cav','neck','hand','torso'],w:[top('#1f5c58',{...loose,tint:'if(q.z>.0&&abs(q.x)<.42-.02*q.y)diffuseColor.rgb=vec3(.80,.72,.55);',off:.024}),skirt('#1f5c58',{tint:'if(q.z>.3&&abs(q.x)<.36)diffuseColor.rgb=vec3(.80,.72,.55);else if(q.z>.3&&abs(q.x)<.5||q.y<-6.8)diffuseColor.rgb=vec3(.62,.42,.12);'}),belt('#a8532a',1.6,.36),shoes('#5a3423')],beard:{len:.085},turban:{c:'#f2ece0'}},
 newton:{skin:['head','cav','neck','hand'],w:[top('#5b2f22',{off:.026,tint:'if(q.z>.0&&abs(q.x)<.34)diffuseColor.rgb=vec3(.42,.30,.15);if(abs(q.x)>3.95&&q.y<3.)diffuseColor.rgb=vec3(.86,.83,.76);if(q.z>.3&&abs(abs(q.x)-.42)<.05&&fract(q.y*1.7)<.35)diffuseColor.rgb=vec3(.75,.55,.2);'}),{...skirt('#5b2f22'),folds:.7,cut:'if(q.y<-3.1||(q.z>.4&&abs(q.x)<.28+.09*(1.6-q.y)))discard;'},legs('#2d2622',{tint:'if(q.y<-3.6)diffuseColor.rgb=vec3(.80,.77,.70);'}),shoes('#1d1613')],locks:{n:120,len:.30,r:.015,wave:.02,curl:1},hair:{len:.03,part:1},cravat:'#f3efe6'},
 euler:{skin:['head','cav','neck','hand'],w:[top('#3b5876',{...loose,off:.024,tint:'if(q.z>.0&&abs(q.x)<.4)diffuseColor.rgb=vec3(.82,.78,.70);else if(q.z>.0&&abs(q.x)<.62)diffuseColor.rgb=vec3(.45,.13,.12);'}),skirt('#3b5876',{cut:'if(q.y<-5.6)discard;',tint:'if(q.z>.4&&abs(q.x)<.62&&abs(q.x)>.4)diffuseColor.rgb=vec3(.45,.13,.12);'}),legs('#d9d2c2'),shoes('#231a16')],turban:{c:'#6f88a3',flat:1,soft:1},cravat:'#f3efe6',hair:{len:.02}},
 gauss:{skin:['head','cav','neck','hand'],w:[top('#23242b',{off:.026,tint:'if(q.z>.0&&abs(q.x)<(q.y-2.6)*.24)diffuseColor.rgb=vec3(.86,.83,.77);'}),{...skirt('#23242b'),folds:.5,cut:'if(q.y<-3.6||(q.z>.4&&abs(q.x)<.1+.05*(1.6-q.y)))discard;'},legs('#4a4640'),shoes('#141210')],hair:{len:.035},cap:'#17181d',cravat:'#f3efe6'},
 noether:{skin:['head','cav','neck','hand'],w:[top('#efe9dc',{...loose,tint:'if(q.z>.2&&abs(q.x)<.05)diffuseColor.rgb*=.7;'}),skirt('#3a3f4f',{off:.02}),belt('#2a2420',1.7,.2),shoes('#1f1814')],hair:{len:.042,back:1,part:1},bun:1,glasses:1,tie:'#2a2d3a'},
 anupam:{skin:['head','cav','neck','hand','arm','torso'],w:[top('#ffffff',{fn:CHECK,off:.026,bump:.8,cut:'if(q.y<.2+.28*smoothstep(.9,1.8,abs(q.x))&&abs(q.x)<2.6||q.y<-1.||(abs(q.x)>3.35&&q.y<4.))discard;'+NECK(.85,.42),tint:'diffuseColor.rgb=ck(q);if(abs(q.x)>3.12&&q.y<4.)diffuseColor.rgb*=.62;if(q.z>.3&&abs(q.x)<1.){if(abs(abs(q.x)-.16)<.016)diffuseColor.rgb*=.45;if(length(vec2(q.x,(fract(q.y*1.25)-.5)/1.25))<.055)diffuseColor.rgb=vec3(.02,.02,.03);}if(q.z>.3&&q.x>.55&&q.x<1.45&&q.y>3.0&&q.y<4.1&&(q.x<.58||q.x>1.42||q.y<3.04||q.y>4.05))diffuseColor.rgb*=.5;'}),legs('#cdbfaa',{off:.018}),shoes('#3a2a20')],comb:1,beard:{len:.012,trim:1},specs:1,shirt:1,wrist:1},
 ramanujan:{skin:['head','cav','neck','hand'],w:[top('#3c4048',{off:.026,cut:'if(q.y<.2&&(abs(q.x)<2.6||q.y<-1.))discard;',tint:'if(q.z>.0&&abs(q.x)<(q.y-3.1)*.22)diffuseColor.rgb=vec3(.88,.86,.82);'}),legs('#3c4048',{off:.018}),shoes('#17120f')],hair:{len:.034,back:1},tie:'#7a2a24',collar:1}};

return function Human(name,opt={}){
 const p=D.p[name],V=raw(p.v,Int16Array),P=new Float32Array(V.length);for(let i=0;i<P.length;i++)P[i]=V[i]/15000;
 const NBd=normals(P,[HEADP,TRI.cav,TRI.neck,TRI.torso,TRI.arm,TRI.hand,TRI.foot]),NC={tights:normals(P,[TRI.tights]),skirt:normals(P,[TRI.skirt])};
 const root=new THREE.Group,b={},list=[];p.j.forEach((j,i)=>{const o=new THREE.Bone,a=D.par[i];o.name=SHORT[i];b[SHORT[i]]=o;list.push(o);const q=a<0?[0,0,0]:p.j[a];o.position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);(a<0?root:list[a]).add(o)});
 root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);
 const add=(g,m,sh=true)=>{const o=new THREE.SkinnedMesh(g,m);o.bind(sk,new THREE.Matrix4);o.castShadow=sh;o.receiveShadow=true;o.frustumCulled=false;root.add(o);return o};
 const on=(bone,g,m,pos,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.copy(pos).sub(jw[bone]);o.castShadow=sh;o.receiveShadow=true;b[bone].add(o);return o},jw={};SHORT.forEach((n,i)=>jw[n]=V3(...p.j[i]));
 const w=WEAR[name],im=new Image,tex=new THREE.Texture(im);tex.encoding=THREE.sRGBEncoding;im.onload=()=>{tex.needsUpdate=true};im.src='data:image/jpeg;base64,'+p.img;tex.anisotropy=4;
 const lin=c=>new THREE.Color(c).convertSRGBToLinear(),tone=new THREE.MeshStandardMaterial({color:lin(p.tone),roughness:.6,skinning:true});
 add(geo(TRI.head,P,NBd,{split:1}),new THREE.MeshStandardMaterial({map:tex,roughness:.56,skinning:true}));
 for(const c of w.skin)if(c!=='head')add(geo(TRI[c],P,NBd),c==='cav'?new THREE.MeshStandardMaterial({color:'#3a0f0c',roughness:.7,skinning:true}):tone,c!=='cav');
 // eyes
 const irisC=name==='newton'||name==='gauss'?'#4d6675':name==='euler'?'#5d6f5a':name==='anupam'?'#140905':'#3a1d0f',em=eyeMat(irisC),eyes=[0,4].map(k=>{const e=on('head',eyeGeo,em,V3(p.e[k],p.e[k+1],p.e[k+2]),false);e.scale.setScalar(p.e[k+3]*.985);return e});
 // clothes
 const user=[];
 for(const c of w.w){const N=NC[c.cat],mat=cloth(lin(c.color),c),g=geo(TRI[c.cat],P,N,{at:(i,o)=>{let d=c.off;const x=Math.abs(n0(i,0)),y=n0(i,1);if(c.loose&&x>2)d+=Math.min(1,(x-2)/2.4)*.04;if(c.cat==='skirt')d*=Math.min(1,.5+(1.8-y)*.3);if(c.cat==='skirt'||c.cat==='tights'&&y<1.6)d+=0;o[0]+=N[i*3]*d;o[1]+=N[i*3+1]*d*(c.loose&&x>3?1.3:1);o[2]+=N[i*3+2]*d;if(c.loose&&x>2.6&&N[i*3+1]<0)o[1]-=Math.min(1,(x-2.6)/1.7)*.05}});add(g,mat);if(c.user)user.push(mat)}
 // measure the head
 const hb=new THREE.Box3;for(let i=0;i<D.n;i++)if(HAIR[i]>200)hb.expandByPoint(V3(P[i*3],P[i*3+1],P[i*3+2]));const hc=hb.getCenter(V3()),hs=hb.getSize(V3()),topY=hb.max.y,ey=p.e[1],hw=hs.x/2,hd=(hb.max.z-hb.min.z)/2;
 const hcol=lin(p.hair);
 if(w.hair){const h=w.hair;add(shells(HEADP,P,NBd,HAIR,h.len>.03?9:7,(o,n,q,t,k)=>{const bare=h.bald?THREE.MathUtils.smoothstep(q.y,7.55,7.9):0,L=h.len*k*(1-bare)*((w.cap||w.turban)?1-THREE.MathUtils.smoothstep(q.y,7.5,7.72):1)*(h.bald&&q.z>.9?0:1)*(h.up?.22+.78*THREE.MathUtils.smoothstep(q.y,7.35,7.9):1);const side=Math.sign(q.x+.12)||1;
   o.addScaledVector(n,L*t*(h.back?.55:.8));o.y-=L*t*t*.5*(h.up?1-h.up*2:1);if(h.back)o.z-=L*t*.8;if(h.part)o.x+=side*L*t*.7*THREE.MathUtils.smoothstep(q.y,7.6,8.4);else if(h.up)o.z+=L*t*.35;if((w.cap||w.turban)&&q.y>7.6||h.bald&&bare>.6)o.addScaledVector(n,-.004)}),hairMat(hcol,{den:h.curl?20:44}))}
 if(w.beard||w.moustache){const L=w.beard?w.beard.len:.0;const trim=w.beard&&w.beard.trim;add(shells(HEADP,P,NBd,trim?BEARD.map((v,i)=>{const y=n0(i,1),z=n0(i,2);return y<7.3&&y>5.95&&z>.4&&(z>.62||y<7)?255:0}):w.moustache?BEARD.map((v,i)=>n0(i,1)>6.66&&Math.abs(n0(i,0))<.42&&n0(i,2)>1.15?v:0):BEARD,w.beard?12:6,(o,n,q,t,k)=>{const front=THREE.MathUtils.smoothstep(q.z,.5,1.35),chin=THREE.MathUtils.smoothstep(6.95-q.y,.2,.75),mst=q.y>6.66&&q.z>1.3?1:0;
   if(trim){o.addScaledVector(n,(mst?.0045:.0035+.0075*THREE.MathUtils.smoothstep(6.6-q.y,0,.3))*t);o.y-=(mst?.003:.006)*t*t;return}
   if(mst){o.addScaledVector(n,.011*t*k);o.y-=.014*t*t;o.x+=Math.sign(q.x)*.012*t;return}
   const l=(.012+L*front*chin)*k;o.addScaledVector(n,Math.min(l,.03)*t*.8);o.y-=l*t*(.35+.75*front);o.x*=1-.28*t*front*chin;o.z+=l*t*.12}),hairMat(hcol,{jaw:trim,den:trim?64:(w.beard&&w.beard.curl)?22:40}))}
 if(w.locks){const l=w.locks,m=strandMat(hcol),pts=[],pick=[];for(let i=0;i<D.n;i++)if(HAIR[i]>150&&n0(i,1)>(l.back?6.7:6.9)&&!(n0(i,2)>(l.back?.6:.95)&&n0(i,1)<(l.back?9:8.1)))pick.push(i);
  const gs=[];for(let k=0;k<l.n;k++){const i=pick[(k*97)%pick.length],q=V3(P[i*3],P[i*3+1],P[i*3+2]),n=V3(NBd[i*3],NBd[i*3+1],NBd[i*3+2]),c=[],sd=Math.sin(k*12.9898)*.5+.5;q.addScaledVector(n,.004);const out=V3(q.x-hc.x,0,q.z-hc.z).normalize();const end=(l.back?jw.chest.y+.16:jw.chest.y+.27)-sd*.06,N=11;
   for(let j=0;j<=N;j++){const t=j/N,y=q.y+(t<.12?.01*Math.sin(t*26):0)-(q.y-end)*Math.pow(t,1.25),wv=l.wave*Math.min(1,t*3),ry=THREE.MathUtils.clamp((q.y-y)/.1,0,1),R=.012+.02*ry;
    let x=hc.x+out.x*Math.max(Math.hypot(q.x-hc.x,q.z-hc.z)+.012,(hw+R)*ry),z=hc.z+out.z*Math.max(Math.hypot(q.x-hc.x,q.z-hc.z)+.012,(hd*.93+R)*ry);if(l.back||z>hc.z+.02){z=Math.min(z,hc.z+.02+(q.z-hc.z)*(1-ry))}if(l.back){x*=1-.25*ry;z-=.02*t}const low=THREE.MathUtils.smoothstep(topY-.27-y,0,.1);if(!l.back){x+=out.x*.03*low}
    c.push(V3(x+Math.sin(t*(l.curl?20:9)+k)*wv,y,z+Math.cos(t*(l.curl?20:9)+k*1.7)*wv))}
   const cu=new THREE.CatmullRomCurve3(c),g=new THREE.TubeGeometry(cu,18,l.r*(.75+sd*.5),5),a=g.attributes.position;for(let v=0;v<a.count;v++){const r=Math.floor(v/6),t=r/18,s=t>.72?1-(t-.72)/.28*.85:1,c0=cu.getPointAt(Math.min(1,t));a.setXYZ(v,c0.x+(a.getX(v)-c0.x)*s,c0.y+(a.getY(v)-c0.y)*s,c0.z+(a.getZ(v)-c0.z)*s)}gs.push(g)}
  const g=merge(gs);on('head',g,m,V3(0,0,0))}
 const cm=(c,o)=>{const m=cloth(lin(c),{skin:false,bump:.8,...o});return m},n0of=g=>{const a=g.attributes.position,o=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){o[i*3]=a.getX(i)*10;o[i*3+1]=a.getY(i)*10;o[i*3+2]=a.getZ(i)*10}g.setAttribute('n0',new THREE.BufferAttribute(o,3));return g};
 if(w.turban){const T=w.turban,gs=[],rows=T.flat?4:7,H=T.flat?.07:.095,by=ey+.052;for(let i=0;i<rows;i++){const t=i/(rows-1),k=1-t*t*(T.flat?.45:.5),g=new THREE.TorusGeometry(1,T.flat?.26:.24,10,40);g.rotateX(Math.PI/2);g.scale((hw+.006)*k,.115,(hd+.010)*k);g.rotateX(-.16+(i%2?.12:-.06)*(1-t*.6));g.rotateZ((i%2?.24:-.24)*(1-t*.5));g.translate(hc.x,by+t*H,hc.z+.004);gs.push(g)}
  const d=new THREE.SphereGeometry(1,24,12,0,7,0,1.6);d.scale(hw*.97,(topY-by)+(T.flat?.02:.045),hd*.97);d.translate(hc.x,by,hc.z);gs.push(d);on('head',n0of(merge(gs)),cm(T.c,{bump:1.6}),V3(0,0,0))}
 if(w.cap){const g=new THREE.SphereGeometry(1,30,14,0,7,0,1.6);g.scale(hw+.016,topY-ey-.062,hd+.014);g.translate(hc.x,ey+.085,hc.z);const r=new THREE.CylinderGeometry(1,1,.05,30,1,true);r.scale(hw+.014,1,hd+.012);r.translate(hc.x,ey+.077,hc.z);const c=on('head',n0of(merge([g,r])),cm(w.cap),V3(0,0,0));c.rotation.x=-.0}
 if(w.knot){const m=strandMat(hcol),g=new THREE.SphereGeometry(.038,16,12);g.scale(1,1.15,1);on('head',g,m,V3(0,topY+.03,hc.z-.02));const r=new THREE.TorusGeometry(.022,.008,8,18);r.rotateX(Math.PI/2);on('head',r,new THREE.MeshStandardMaterial({color:'#8c5a17',metalness:.6,roughness:.4}),V3(0,topY+.002,hc.z-.02))}
 if(w.bun){const g=new THREE.SphereGeometry(.05,18,14);g.scale(1.1,1,.8);on('head',g,strandMat(hcol),V3(0,hc.y+.0,hb.min.z-.022))}
 if(w.comb){const hy=z=>{const L=(a,b)=>Math.min(1,Math.max(0,(z-a)/(b-a)));return 6.5+.12*L(-.7,0)+.38*L(0,.1)+.5*L(.1,.2)-.4*L(.55,.6)+.4*L(.7,.76)+.3*L(.76,.85)+.17*L(.85,.97)+.08*L(.97,1.1)+.07*L(1.1,1.3)},S=THREE.MathUtils.smoothstep,ok=i=>n0(i,1)>hy(n0(i,2))-.12&&!(n0(i,1)<7.5&&n0(i,2)>.05&&n0(i,2)<.5);
  const g=geo(HEADP,P,NBd,{keep:ok,at:(i,o)=>{const x=n0(i,0),y=n0(i,1),z=n0(i,2),e=S(y-hy(z),-.02,.24),t=S(y,7.7,8.35),f=S(z,.55,1.05)*t,side=1-t,d=e*(.0055+.0115*t+.0075*f+.003*side*S(y,7.4,7.8))+.0012;o[0]+=NBd[i*3]*d;o[1]+=NBd[i*3+1]*d+.006*e*f;o[2]+=NBd[i*3+2]*d-.003*e*f}});g.computeVertexNormals();add(g,combMat(hcol))}
 if(w.specs){const m=new THREE.MeshStandardMaterial({color:'#020203',metalness:.1,roughness:.35}),z=p.e[2]+p.e[3]+.017,W2=.0292,H2=.0192,xe=Math.max(.0355,Math.abs(p.e[0])+.002);let hx=.05;for(let i=0;i<D.n;i++){const y=P[i*3+1],d=z-P[i*3+2];if(Math.abs(y-ey)<.02&&d>.05&&d<.085&&n0(i,1)>7)hx=Math.max(hx,Math.abs(P[i*3]))}for(const s of[-1,1]){const pt=[];for(let i=0;i<40;i++){const a=i/40*6.2832,e=x=>Math.sign(x)*Math.pow(Math.abs(x),.42);const X=e(Math.cos(a))*W2,Y=e(Math.sin(a))*H2;pt.push(V3(s*xe+X*(1.0+.075*Y/H2-.03),ey-.0035+Y,z-Math.abs(s*xe+X)*.16))}on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt,true),64,.0009,8,true),m,V3(0,0,0));const top_=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt.slice(4,17)),24,.0017,8);on('head',top_,m,V3(0,0,0));
   const sh=new THREE.Shape(pt.map(v=>new THREE.Vector2(v.x,v.y))),gl=on('head',new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:'#dfeaf2',transparent:true,opacity:.10,roughness:.04,metalness:.1,depthWrite:false}),V3(0,0,z-.005),false);gl.receiveShadow=false;
   const ex=s*(xe+W2),tm=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(ex,ey+.008,z-Math.abs(ex)*.16),V3(s*(hx+.001),ey+.008,z-.034),V3(s*(hx+.004),ey+.006,z-.075),V3(s*(hx+.003),ey-.004,z-.105)]),20,.0017,6);on('head',tm,m,V3(0,0,0))}
  const n=xe-W2*1.03;on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-n-.001,ey+.004,z-.001),V3(0,ey+.0075,z+.003),V3(n+.001,ey+.004,z-.001)]),12,.0018,8),m,V3(0,0,0))}
 if(w.shirt){/* collar that folds down, open at the front */const g=new THREE.BufferGeometry,q=[],id=[],N=44,cy=jw.neck.y,cz=jw.neck.z+.012;for(let i=0;i<=N;i++){const a=.34+(6.2832-.68)*i/N,f=Math.max(0,Math.cos(a)),d=(1-Math.min(1,Math.min(i,N-i)/7)),sx=Math.sin(a),c=Math.cos(a),ys=cy+.036-.045*f*f;for(const[r,y]of[[.060,ys-.012],[.062,ys+.018],[.068,ys+.022],[.082+.006*d,ys-.004],[.092+.012*d,ys-.026-.028*d]])q.push(sx*r*1.06,y,cz+c*r*(1+.22*f))}for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j;id.push(a,a+5,a+1,a+1,a+5,a+6)}g.setIndex(id);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();on('neck',n0of(g),cloth(lin('#ffffff'),{skin:false,fn:CHECK,tint:'diffuseColor.rgb=ck(vec3(q.x,q.y,q.z));',bump:.4}),V3(0,0,0));}
 if(w.wrist){const mk=(s,g,m,back)=>{const h=jw['hand'+s],d=h.clone().sub(jw['fore'+s]).normalize(),o=on('hand'+s,g,m,h.clone().addScaledVector(d,-back));o.quaternion.setFromUnitVectors(V3(0,1,0),d);return o};
  const band=new THREE.CylinderGeometry(.0315,.0315,.021,28,1,true);band.scale(1,1,1.12);const bm=new THREE.MeshStandardMaterial({color:'#121214',roughness:.6,side:THREE.DoubleSide}),wt=mk('L',band,bm,.03);const fc=new THREE.Mesh(new THREE.CylinderGeometry(.0205,.0205,.009,28),new THREE.MeshStandardMaterial({color:'#17181b',metalness:.6,roughness:.3})),dl=new THREE.Mesh(new THREE.CylinderGeometry(.0165,.0165,.0095,28),new THREE.MeshStandardMaterial({color:'#e9e9e4',roughness:.35}));for(const o of[fc,dl]){o.rotation.z=Math.PI/2;o.position.set(.033,0,0);wt.add(o)}
  const kd=new THREE.TorusGeometry(.0365,.0026,10,40);kd.rotateX(Math.PI/2);mk('R',kd,new THREE.MeshStandardMaterial({color:'#dfe3e8',metalness:.95,roughness:.18}),.026)}
 if(w.glasses){const m=new THREE.MeshStandardMaterial({color:'#2a2420',metalness:.7,roughness:.3}),z=p.e[2]+p.e[3]+.018;for(const k of[0,4])on('head',new THREE.TorusGeometry(.024,.0017,8,30),m,V3(p.e[k],ey-.002,z));const c=new THREE.CylinderGeometry(.0015,.0015,.02,6);c.rotateZ(1.571);on('head',c,m,V3(0,ey+.004,z+.002));for(const s of[-1,1]){const t=new THREE.CylinderGeometry(.0014,.0014,.1,6);t.rotateX(1.571);on('head',t,m,V3(s*(Math.abs(p.e[0])+.026),ey+.004,z-.05))}}
 const nk=V3(0,(jw.neck.y+jw.head.y)/2,0);let nz=-9;for(let i=0;i<D.n;i++)if(Math.abs(n0(i,0))<.15&&Math.abs(n0(i,1)-5.72)<.16&&n0(i,2)>.2)nz=Math.max(nz,P[i*3+2]);
 if(w.cravat){const g=new THREE.TorusGeometry(1,.34,10,26);g.rotateX(1.571);g.scale(.062,.075,.066);g.rotateX(.3);g.translate(0,jw.neck.y+.045,jw.neck.z+.022);const f=new THREE.SphereGeometry(1,14,12);f.scale(.034,.075,.02);f.translate(0,jw.neck.y-.045,nz+.02);on('neck',n0of(merge([g,f])),cm(w.cravat,{bump:1.8}),V3(0,0,0))}
 if(w.tie){const g=new THREE.CylinderGeometry(.013,.026,.24,4,1);g.scale(1,1,.3);g.rotateX(-.16);const k=new THREE.CylinderGeometry(.02,.012,.035,6);k.scale(1,1,.7);k.translate(0,.13,-.012);on('chest',n0of(merge([g,k])),cm(w.tie,{bump:.3}),V3(0,jw.neck.y-.115,nz+.035))}
 if(w.collar){const g=new THREE.TorusGeometry(1,.3,8,26);g.rotateX(1.571);g.scale(.058,.05,.062);g.rotateX(.28);g.translate(0,jw.neck.y+.035,jw.neck.z+.024);on('neck',n0of(g),cm('#f2efe8',{bump:.3}),V3(0,0,0))}
 if(w.beads){const m=new THREE.MeshStandardMaterial({color:w.beads,roughness:.45}),n=34,I=new THREE.InstancedMesh(new THREE.SphereGeometry(.0085,8,6),m,n),M4=new THREE.Matrix4;for(let i=0;i<n;i++){const a=i/n*6.2832,f=Math.max(0,Math.cos(a));M4.setPosition(Math.sin(a)*(.085-.012*f),jw.neck.y+.0-f*f*.17,jw.neck.z+.01+Math.cos(a)*(.06+.06*f));I.setMatrixAt(i,M4)}I.castShadow=true;I.position.sub(jw.chest);b.chest.add(I)}
 if(w.pack&&!opt.nopack){const m=cm('#d08a2a',{bump:.6}),g=new THREE.SphereGeometry(1,18,14);{const a=g.attributes.position;for(let i=0;i<a.count;i++){const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.45);a.setXYZ(i,f(a.getX(i))*.135,f(a.getY(i))*.19,f(a.getZ(i))*.065)}g.computeVertexNormals()}on('chest',n0of(g),m,V3(0,jw.chest.y+.06,jw.chest.z-.17));
  const k=g.clone();k.scale(.7,.42,.5);on('chest',n0of(k),cm('#a96a1c',{bump:.6}),V3(0,jw.chest.y-.02,jw.chest.z-.235));
  for(const s of[-1,1]){const x=s*.105,c=new THREE.CatmullRomCurve3([V3(x,jw.chest.y+.2,jw.chest.z-.13),V3(x*.95,jw.neck.y+.0,jw.neck.z-.01),V3(x*1.05,jw.neck.y-.09,nz+.02),V3(x*1.25,jw.chest.y+.02,nz-.005),V3(x*1.5,jw.chest.y-.06,jw.chest.z)]);const t=new THREE.TubeGeometry(c,20,.016,6);on('chest',n0of(t),cm('#8a5516'),V3(0,0,0))}}
 // resting pose: angle needed to bring the arms and legs straight
 const ang=(a,c)=>{const d=jw[c].clone().sub(jw[a]);return Math.atan2(Math.abs(d.x),-d.y)},A0=ang('armL','handL'),A1=ang('foreL','handL'),L0=ang('thighL','footL');
 const wide=w.w.some(c=>c.cat==='skirt'),H={root,b,jw,eyes,name,robe:wide,h:jw.head.y,ph:0,mats:user,A0,A1,L0,color(c){for(const m of user)m.color.copy(lin(c))},look:{x:0,y:0},blink:2,talk:0,wave:0,t:Math.random()*9};
 pose(H,0,0);return H}

function merge(gs){const o={position:[],normal:[],uv:[]},idx=[];let n=0;for(const g of gs){for(const k in o)o[k].push(...g.attributes[k].array);for(const i of g.index.array)idx.push(i+n);n+=g.attributes.position.count}const g=new THREE.BufferGeometry;g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(o.position,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.normal,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));return g}
})();
/* Walking, talking, waving. mv: 0 standing, 1 walking fast. */
const SPEED=4.6;
function pose(H,mv,dt){
 const b=H.b,S=Math.sin,C=Math.cos,cl=THREE.MathUtils.clamp,mix=THREE.MathUtils.lerp;H.t+=dt;H.mv=mix(H.mv||0,mv,Math.min(1,dt*8||1));const m=H.mv,run=cl((m-.75)/.25,0,1);{const v=m*SPEED;H.ph+=dt*6.2832*v/(.9+.36*v)};
 const p=H.ph,t=H.t,big=H.robe?.62:1,rot=(n,x,y,z)=>b[n].rotation.set(x,y,z);
 const leg=(s,q)=>{const sw=S(q),k=Math.max(0,S(q+1.25)),thigh=(-.52*sw-.08)*m*big*(1+.25*run),knee=(.12+.98*k*k*(1+.25*run))*m*(H.robe?.75:1)+.03,z=s*-(H.L0-.035);rot(s>0?'thighL':'thighR',thigh,s*.05,z);rot(s>0?'shinL':'shinR',knee,0,0);rot(s>0?'footL':'footR',-(thigh+knee)*.55+(sw>0?-.16*sw:.22*sw*-1)*m,0,-z*.9)};
 leg(1,p);leg(-1,p+Math.PI);
 b.hips.position.y=H.jw.hips.y-.012*m-.022*m*C(2*p+.4)*(1+run)-.004;b.hips.position.x=.012*S(p)*m+.008*S(t*.7)*(1-m);
 const br=S(t*1.7)*.012;rot('hips',.03*m+.05*run,.09*S(p)*m,.03*S(p)*m+.012*S(t*.7)*(1-m));rot('spine',.02+.03*m+br*.4,-.07*S(p)*m,-.02*S(p)*m);rot('chest',.01-br,-.10*S(p)*m,-.012*S(t*.7)*(1-m));
 // arms
 const T=H.talk=mix(H.talk,H.talking?1:0,Math.min(1,dt*4||0)),wv=H.wave=Math.max(0,H.wave-dt);
 const down=H.A0-.07,arm=(s,q)=>{const L=s>0?'L':'R',sw=S(q);let ax=.42*sw*m*(1+.3*run)+.02,ay=0,az=-s*(down-.02*S(t*.9)*(1-m)-(H.robe?.05:.01)),fx=-(.09+.35*m+.25*Math.max(0,-sw)*m+.55*run),fy=0,fz=-s*.1,hx=0,hy=0,hz=0;
  if(T>.01){// explaining with the hands: one leads, the other answers
   const g=t*1.15+(s>0?0:2.2),e=.5+.5*S(g),o=.5+.5*S(g*1.7+1),beat=S(t*4.1+s)*.07;ax=mix(ax,-.42-.30*e,T);az=mix(az,-s*(down-.10-.20*o),T);fx=mix(fx,-1.15-.42*e+beat,T);fy=mix(fy,s*(-.15+.75*o),T);hx=mix(hx,-.15+.35*S(g*2.1),T);hy=mix(hy,s*.9*e,T);hz=mix(hz,s*-.2*o,T)}
  if(wv>0&&s<0){const k=Math.min(1,wv*3,(2.4-wv)*4);ax=mix(ax,-.2,k);az=mix(az,s*-(H.A0-2.0),k);fx=mix(fx,-.35,k);fz=mix(fz,.55+.42*S(t*11),k)}
  rot('clav'+L,0,-s*.03*sw*m,0);rot('arm'+L,ax,ay,az);rot('fore'+L,fx,fy,fz);rot('hand'+L,hx,hy,hz)};
 arm(1,p+Math.PI);arm(-1,p);
 // head, eyes, mouth
 const lk=H.look,nod=T*S(t*2.3)*.05;rot('neck',lk.x*.4+.02*S(t*.8),lk.y*.45-.02*S(p)*m,0);rot('head',lk.x*.6+nod+.02*S(t*.53)-.03*m,lk.y*.55+.05*S(t*.41)*(1-m*.7)+.03*S(p)*m,T*S(t*1.1)*.05);
 rot('jaw',H.lip!=null?.012+.155*H.lip:T*Math.max(0,.05+.075*S(t*13)*S(t*5.3+1)+.035*S(t*21)),0,0);
 H.blink-=dt;if(H.blink<-.16)H.blink=1.5+Math.random()*3.5;const bl=H.blink<0?S(-H.blink/.16*Math.PI):0;rot('lidL',.1+bl*.5,0,0);rot('lidR',.1+bl*.5,0,0);
 const ex=.04*S(t*.6),eyy=.07*S(t*.37);for(const e of H.eyes)e.rotation.set(ex*.5+.03,eyy,0)}
