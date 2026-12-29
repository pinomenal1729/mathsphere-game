/* People for MATHSPHERE. Body shapes, skins, hair and clothes start from MakeHuman data (CC0); every face is shaped to a well-known picture
   of that person. Drapes, beards, eyes, gestures and expressions are made here. The numbers are in people.js, the pictures in people/ . */
const Human=(()=>{
const D=window.PEOPLE,raw=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
/* numbers are stored as small steps from one to the next */
const un=(s,st,T)=>{const u=raw(s,Uint8Array),n=u.length/2,o=new T(n),c=n/st;for(let k=0;k<st;k++){let v=0;for(let i=0;i<c;i++){const z=u[k*c+i]|u[n+k*c+i]<<8;v+=z&1?-(z+1)/2:z/2;o[i*st+k]=v}}return o},
 u8=s=>{const u=raw(s,Uint8Array),n=u.length,c=n/4,o=new Uint8Array(n);for(let k=0;k<4;k++){let v=0;for(let i=0;i<c;i++){v=v+u[k*c+i]&255;o[i*4+k]=v}}return o},I16=Int16Array,U16=Uint16Array;
const SI=u8(D.si),SW=u8(D.sw),HV=un(D.hv,1,U16),HUV=un(D.huv,2,U16),HAIR=raw(D.hair,Uint8Array),BEARD=raw(D.beard,Uint8Array),N0=un(D.y0,3,I16),TRI={},NB=D.bones.length;
for(const k in D.tri)TRI[k]=un(D.tri[k],1,U16);
/* clothes and hair are opened when somebody wears them */
const PIECE=(id,v)=>{const m=D.m[id];if(!m.ok){m.ok=1;m.tri=un(m.tri,1,U16);const f=m.f;m.uv=un(m.uv,2,U16).map(q=>q*f);m.si=u8(m.si);m.sw=u8(m.sw);if(m.q)m.q=Float32Array.from(un(m.q,3,I16),v=>v/1000)}const d=un(v,3,I16),o=new Float32Array(d.length);if(!m.q||m.own){m.own=1;for(let i=0;i<d.length;i++)o[i]=d[i]*2/15000;if(!m.q){m.q=new Float32Array(d.length);for(let i=0;i<d.length;i++)m.q[i]=o[i]*10-(i%3===1?8.2:0)}}else for(let i=0;i<d.length;i++)o[i]=(d[i]*2+1500*m.q[i])/15000;return[m,o]};
const SHORT=['hips','spine','chest','neck','head','jaw','lidL','lidR','clavL','armL','foreL','handL','clavR','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR',...['L','R'].flatMap(s=>[1,2,3,4,5].flatMap(f=>['f'+f+'a'+s,'f'+f+'b'+s]))];
const SKIN=['head','neck','torso','arm','hand','foot'],n0=(i,k)=>N0[i*3+k]/1000,V3=(x,y,z)=>new THREE.Vector3(x,y,z),S_=THREE.MathUtils.smoothstep,lin=c=>new THREE.Color(c).convertSRGBToLinear();
/* ---------- Pictures. Until a picture is here, one plain colour stands in for it. ---------- */
const PIC={};
function pic(name,c){if(PIC[name])return PIC[name];const k=document.createElement('canvas');k.width=k.height=4;const g=k.getContext('2d');if(c){g.fillStyle=c;g.fillRect(0,0,4,4)}
 const t=PIC[name]=new THREE.Texture(k);t.encoding=THREE.sRGBEncoding;t.anisotropy=LITE?2:6;t.needsUpdate=true;const im=new Image;t.ok=new Promise(f=>{im.onload=()=>{t.image=im;t.needsUpdate=true;f()};im.onerror=()=>f()});im.src='people/'+name+'.webp?v='+D.v;return t}
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bumpN(vec3 vp,vec3 N,float h,float k){vec3 sx=dFdx(vp),sy=dFdy(vp),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b)*k;return normalize(abs(d)*N-g);}
`;
/* ---------- Soft light. Light goes a little way into skin, hair and cloth, so the edge of a shadow is soft, and on skin it is warm. ---------- */
const C_=THREE.ShaderChunk,FL=x=>x.toFixed(3);
function soft(s,w){const v=`vec3(${w.map(FL).join()})`,wr=n=>`clamp((${n}+${v})/((1.+${v})*(1.+${v}*.45)),0.,1.)`;
 if(LITE)s.vertexShader=s.vertexShader.replace('#include <lights_lambert_vertex>',C_.lights_lambert_vertex.split('vLightFront += saturate( dotNL ) * directLightColor_Diffuse').join(`vLightFront += ${wr('dotNL')} * directLightColor_Diffuse`).split('vLightBack += saturate( -dotNL ) * directLightColor_Diffuse').join(`vLightBack += ${wr('-dotNL')} * directLightColor_Diffuse`));
 else s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',C_.lights_physical_pars_fragment.replace('irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );\n}',`PI*directLight.color*${wr('dot(geometry.normal,directLight.direction)')} * BRDF_Diffuse_Lambert( material.diffuseColor );\n}`))}
function mk(p,key,w,fn){const m=new THREE.MeshStandardMaterial(p);m.onBeforeCompile=s=>{soft(s,w);if(fn)fn(s)};m.customProgramCacheKey=()=>'p'+key;return m}
const withQ=s=>{s.vertexShader='attribute vec3 n0;varying vec3 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=n0;');s.fragmentShader='varying vec3 vQ;\n'+NOISE+s.fragmentShader};
const SKINW=[.30,.17,.12];
const skinMat=(map,color,head)=>mk({map,color,emissive:color?new THREE.Color(color):new THREE.Color(1,1,1),emissiveMap:map,emissiveIntensity:.17,roughness:head?.56:.6,skinning:true,...(LITE?{}:{bumpMap:map,bumpScale:head?.0042:.003})},'skin'+(head?1:0),SKINW,s=>{if(!LITE&&head)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.10*(.5-dot(diffuseColor.rgb,vec3(.4)));')});
/* cloth: the picture gives folds, the shader adds a weave and larger soft creases */
function clothMat(o){return mk({map:o.map,color:o.color,roughness:o.rough||.9,side:o.one?THREE.FrontSide:THREE.DoubleSide,skinning:o.skin!==false},'cloth'+[o.crease||0,o.weave||0,o.fn||'',o.tint||''].join('|'),[.16,.15,.14],s=>{withQ(s);const cr=FL(o.crease||0);
 s.fragmentShader=s.fragmentShader.replace('void main() {',(o.fn||'')+'\nfloat crs(vec3 q){float w=n3(q*vec3(1.1,.7,1.1)+3.);return (1.-abs(2.*n3(q*vec3(1.5,.9,1.5)+w*2.)-1.))*.6+n3(q*vec3(3.4,2.2,3.4)+w*3.)*.4;}\nvoid main() {').replace('#include <color_fragment>',`vec3 q=vQ;${o.tint||''} ${o.crease?`diffuseColor.rgb*=1.+${cr}*(crs(q)-.55);`:''}`);
 if(!LITE)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`{float h=${cr}*.016*crs(vQ);normal=bumpN(-vViewPosition,normal,h,1.);}`)})}
/* hair made of flat strips with a picture of strands */
const hairMat=(map,color,o={})=>mk({map,color,roughness:o.rough||.66,side:THREE.DoubleSide,skinning:true,alphaTest:o.soft?0:(LITE?.42:.5),transparent:!!o.soft,depthWrite:!o.soft},'hair'+(o.soft?1:0)+(o.solid?1:0)+(o.cut||'')+(o.str||''),[.30,.28,.26],s=>{withQ(s);
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',o.solid?`float st=.45+.9*n3(vec3(vUv.x*${FL(o.den||90)},vUv.y*5.,1.))*(.6+.8*n3(vec3(vUv.x*${FL((o.den||90)*2.7)},vUv.y*7.,4.)));diffuseColor.rgb*=st;`:`vec4 tx4=mapTexelToLinear(texture2D(map,vUv));tx4.rgb/=max(tx4.a,.08);diffuseColor*=tx4;${o.str?`diffuseColor.rgb*=${FL(1-o.str*.55)}+${FL(o.str)}*n3(vec3(vUv.x*170.,vUv.y*7.,2.));`:''}`).replace('#include <alphatest_fragment>',`${o.cut?`{vec3 q=vQ;${o.cut}}`:''}\n#include <alphatest_fragment>`)});
/* a picture of fine strands for beards, side hair and brows: four different locks next to each other */
let LOCK=null;function lockPic(){if(LOCK)return LOCK;const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';
 for(let k=0;k<4;k++)for(let i=0;i<44;i++){const x0=k*64+5+R()*54,x1=k*64+32+(x0-k*64-32)*(.35+.5*R())+(R()-.5)*12,top=R()*R()*60,l=(.55+.45*R())*250,v=150+R()*105|0;g.strokeStyle=`rgb(${v},${v},${v})`;const n=14;for(let j=0;j<n;j++){const u=j/n,w=(j+1)/n,X=u=>x0+(x1-x0)*u*u+Math.sin(u*5+i)*2;g.lineWidth=Math.max(.5,2.4*(1-u*.72));g.beginPath();g.moveTo(X(u),top+(l-top)*u);g.lineTo(X(w),top+(l-top)*w);g.stroke()}}
 LOCK=new THREE.CanvasTexture(c);LOCK.encoding=THREE.sRGBEncoding;LOCK.flipY=false;LOCK.anisotropy=LITE?2:4;return LOCK}

/* ---------- Shapes ---------- */
function normals(P,lists){const N=new Float32Array(P.length);for(const T of lists)for(let t=0;t<T.length;t+=3){const a=T[t]*3,b=T[t+1]*3,c=T[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of[a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
/* one skinned shape from lists of triangles of split points */
function geo(lists,P,N,hid){const map=new Map,idx=[],pos=[],nor=[],si=[],sw=[],uv=[],q=[];
 for(const T of lists)for(let t=0;t<T.length;t+=3){if(hid&&hid(HV[T[t]])&&hid(HV[T[t+1]])&&hid(HV[T[t+2]]))continue;for(let k=0;k<3;k++){const v=T[t+k];let j=map.get(v);if(j===undefined){j=map.size;map.set(v,j);const i=HV[v];for(let a=0;a<3;a++){pos.push(P[i*3+a]);nor.push(N[i*3+a]);q.push(n0(i,a))}for(let a=0;a<4;a++){si.push(SI[i*4+a]);sw.push(SW[i*4+a]/255)}uv.push(HUV[v*2]/65535,HUV[v*2+1]/65535)}idx.push(j)}}
 return build({idx,pos,nor,si,sw,uv,n0:q})}
function build(o){const g=new THREE.BufferGeometry,F=THREE.Float32BufferAttribute;g.setIndex(o.idx);g.setAttribute('position',new F(o.pos,3));g.setAttribute('normal',new F(o.nor,3));if(o.uv)g.setAttribute('uv',new F(o.uv,2));if(o.n0)g.setAttribute('n0',new F(o.n0,3));if(o.col)g.setAttribute('color',new F(o.col,3));g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(o.si,4));g.setAttribute('skinWeight',new F(o.sw,4));return g}
/* a piece of clothing or hair from the list */
function piece(m,v){const n=v.length/3,g=new THREE.BufferGeometry,B=THREE.BufferAttribute,p=v;g.setIndex(new B(m.tri,1));g.setAttribute('position',new B(p,3));g.setAttribute('uv',new B(m.uv,2,true));g.setAttribute('skinIndex',new B(m.si,4));g.setAttribute('skinWeight',new B(m.sw,4,true));g.setAttribute('n0',new B(m.q,3));
 /* points that were split for the picture share one normal, so no seam shows */
 const N=normals(p,[m.tri]),w=m.weld||(m.weld=(()=>{const h=new Map,o=new Uint16Array(n);for(let i=0;i<n;i++){const k=m.q[i*3].toFixed(3)+m.q[i*3+1].toFixed(3)+m.q[i*3+2].toFixed(3);if(!h.has(k))h.set(k,i);o[i]=h.get(k)}return o})()),A=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)A[w[i]*3+k]+=N[i*3+k];for(let i=0;i<n;i++){const j=w[i]*3,l=Math.hypot(A[j],A[j+1],A[j+2])||1;N[i*3]=A[j]/l;N[i*3+1]=A[j+1]/l;N[i*3+2]=A[j+2]/l}g.setAttribute('normal',new B(N,3));return g}
/* Locks of hair that grow out of the skin. grow() says how long and which way. The list is shuffled, so drawing only a part of it thins the hair evenly. */
const HP0=TRI.head.map(i=>HV[i]),HEADG={T:HP0,si:SI,sw:SW,q:n0};
function locks(P,N,mask,n,seed,grow,S=5,G=HEADG){const HP=G.T,SI=G.si,SW=G.sw,n0=G.q;if(LITE){n=Math.round(n*.62);S=Math.min(S,4)}let sd=seed;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,tr=[],cu=[];let sum=0;
 for(let t=0;t<HP.length;t+=3){const a=HP[t],b=HP[t+1],c=HP[t+2],m=(mask[a]+mask[b]+mask[c])/765;if(m<.12)continue;const e=V3(P[b*3]-P[a*3],P[b*3+1]-P[a*3+1],P[b*3+2]-P[a*3+2]),f=V3(P[c*3]-P[a*3],P[c*3+1]-P[a*3+1],P[c*3+2]-P[a*3+2]);sum+=e.cross(f).length()*m;tr.push(t);cu.push(sum)}if(!tr.length)return null;
 const o={idx:[],pos:[],nor:[],si:[],sw:[],uv:[],n0:[]},p=V3(),nn=V3(),q=V3(),d=V3(),s=V3(),a_=V3(),b_=V3(),x=V3();
 for(let i=0;i<n;i++){const g=(i+R())/n*sum;let lo=0,hi=cu.length-1;while(lo<hi){const m=lo+hi>>1;cu[m]<g?lo=m+1:hi=m}const t=tr[lo],vs=[HP[t],HP[t+1],HP[t+2]];let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const w=[1-u-v,u,v];p.set(0,0,0);nn.set(0,0,0);q.set(0,0,0);let mk=0;vs.forEach((v,k)=>{p.x+=P[v*3]*w[k];p.y+=P[v*3+1]*w[k];p.z+=P[v*3+2]*w[k];nn.x+=N[v*3]*w[k];nn.y+=N[v*3+1]*w[k];nn.z+=N[v*3+2]*w[k];q.x+=n0(v,0)*w[k];q.y+=n0(v,1)*w[k];q.z+=n0(v,2)*w[k];mk+=mask[v]/255*w[k]});nn.normalize();
  const h=grow(q,nn,R,mk);if(!h)continue;d.set(...h.dir).normalize();const vb=vs[w.indexOf(Math.max(...w))],base=o.pos.length/3,cell=(R()*4|0)/4,ph=R()*6.28,tw=(R()-.5)*(h.twist??1.1),sg=R()<.5?0:1;
  const at=(u,o)=>{const L=h.len;o.copy(p).addScaledVector(nn,(h.lift||0)*(u*(2-u))-.0015*(1-u)).addScaledVector(d,L*u);o.y-=(h.fall||0)*L*u*u;if(h.end)o.addScaledVector(x.set(...h.end),L*u*u);if(h.curl){a_.crossVectors(d,nn).normalize();o.addScaledVector(a_,h.curl*Math.sin(u*h.turns+ph)*Math.min(1,u*3));o.addScaledVector(nn,h.curl*.8*Math.cos(u*h.turns+ph)*Math.min(1,u*3))}return o};
  const pt=V3(),pu=V3();for(let j=0;j<=S;j++){const u=j/S;at(u,pt);at(Math.min(1,u+.05),pu);at(Math.max(0,u-.05),b_);b_.subVectors(pu,b_).normalize();s.crossVectors(b_,nn).normalize();a_.crossVectors(s,b_).normalize();const c=Math.cos(tw+u*tw),z=Math.sin(tw+u*tw),wd=h.w*(1-.45*u*u);
   for(const e of[-1,1]){o.pos.push(pt.x+(s.x*c+a_.x*z)*wd*e,pt.y+(s.y*c+a_.y*z)*wd*e,pt.z+(s.z*c+a_.z*z)*wd*e);x.copy(nn).multiplyScalar(.75).addScaledVector(a_,.45).addScaledVector(s,e*.35).normalize();o.nor.push(x.x,x.y,x.z);o.uv.push(cell+((e>0)!==!!sg?.245:.005),u);o.n0.push(q.x,q.y,q.z);for(let k=0;k<4;k++){o.si.push(SI[vb*4+k]);o.sw.push(SW[vb*4+k]/255)}}}
  for(let j=0;j<S;j++){const k=base+j*2;o.idx.push(k,k+1,k+2,k+2,k+1,k+3)}}
 const g=build(o);g.userData.step=S*6;return g}
function merge(gs){const o={position:[],normal:[],uv:[]},idx=[];let n=0;for(const g of gs){for(const k in o)o[k].push(...g.attributes[k].array);for(const i of g.index.array)idx.push(i+n);n+=g.attributes.position.count}const g=new THREE.BufferGeometry;g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(o.position,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.normal,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));return g}

/* ---------- Eyes: a wet ball with a ringed iris, a small light that is always there, and the shade of the lid ---------- */
const eyeGeo=(()=>{const g=new THREE.SphereGeometry(1,LITE?18:26,LITE?26:40);g.rotateX(Math.PI/2);return g})();
function eyeMat(c){const k=lin(c);return mk({roughness:.16},'eye'+c,[.25,.2,.18],s=>{s.vertexShader='varying vec3 vE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=normalize(position);');
 s.fragmentShader='varying vec3 vE;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`vec3 e=normalize(vE);float r=acos(clamp(e.z,-1.,1.)),an=atan(e.y,e.x);
  vec3 w=mix(vec3(.60,.56,.52),vec3(.50,.27,.22),smoothstep(.62,1.35,r+.10*n3(e*5.)));w*=1.-.05*smoothstep(.62,.70,n3(vec3(an*7.,r*3.,2.)))*smoothstep(.6,1.,r);
  vec3 ic=vec3(${FL(k.r)},${FL(k.g)},${FL(k.b)});float fb=.55+.75*n3(vec3(an*12.,r*5.,0.))+.35*n3(vec3(an*30.,r*7.,3.));vec3 ir=ic*fb*mix(1.55,.75,smoothstep(.2,.46,r));ir*=1.+.6*smoothstep(-.1,-.38,e.y);ir*=.62;ir=mix(ir,ic*.18,smoothstep(.40,.49,r));
  vec3 c=mix(vec3(.004),ir,smoothstep(.165,.20,r));diffuseColor.rgb=mix(c,w,smoothstep(.475,.53,r));
  /* shade under the upper lid and at the corners */ float sh=smoothstep(.62,.10,e.y+.10*e.x*e.x);diffuseColor.rgb*=mix(.34,1.,sh)*mix(.72,1.,smoothstep(.98,.55,abs(e.x)));`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 N=normalize(vNormalE),Vv=normalize(vPosE),R=reflect(-Vv,N);float a=dot(R,normalize(vec3(-.42,.62,.66))),b=dot(R,normalize(vec3(.55,.25,.80)));totalEmissiveRadiance+=vec3(1.,.98,.94)*(1.1*smoothstep(.972,.988,a)+.16*smoothstep(.90,.99,b))*smoothstep(1.2,.6,r);}`).replace('void main() {','varying vec3 vNormalE,vPosE;\nvoid main() {');
 s.vertexShader='varying vec3 vNormalE,vPosE;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvNormalE=normalize(normalMatrix*objectNormal);vPosE=-mvPosition.xyz;')})}

/* ---------- What each person wears ---------- */
const IRIS={newton:'#4c5558',gauss:'#4f6272',euler:'#4e4a35',noether:'#3a2a1e',boy:'#3a2012',girl:'#3d2213',anupam:'#24130a',archimedes:'#40382a'};
/* loose locks: at(x,y,z) or on(x,y,z) = where they grow */
const ear=(y,z)=>z>-.08&&z<.46&&y<7.58?0:1,box=(v,a,b,e=.08)=>S_(v,a-e,a+e)*(1-S_(v,b-e,b+e)),LOCKS={
 gauss:{at:(x,y,z)=>x>.45?ear(y,z)*box(y,6.72,7.75)*box(z,-.55,.80):box(y,6.5,7.4)*(z<-.2?1:0),n:520,len:.048,w:.008,curl:.006,turns:5,lift:.016,out:.55,k:1.35},
 pythagoras:{at:(x,y,z)=>x>.40?ear(y,z)*box(y,6.8,7.75)*box(z,-.7,.80):box(y,6.4,7.4)*(z<-.2?1:0),n:560,len:.055,w:.0085,curl:.007,turns:5,S:7,lift:.014,out:.4},
 euclid:{at:(x,y,z)=>x>.35?ear(y,z)*box(y,6.6,7.7)*box(z,-.8,.62):box(y,6.3,7.5)*(z<-.2?1:0),n:600,len:.13,w:.0095,curl:.005,turns:7,lift:.012,out:.12,c:'#4a3b2c',back:.15},
 khwarizmi:{at:(x,y,z)=>x>.40?(z<-.3?1:0)*box(y,6.8,7.6)*box(z,-.7,.75):box(y,6.5,7.3)*(z<-.2?1:0),n:380,len:.030,w:.007,curl:.002,turns:4,lift:.007,out:.2},
 euler:{at:(x,y,z)=>x>.40?(z<-.3?1:0)*box(y,6.9,7.6)*box(z,-.6,.70):box(y,6.5,7.3)*(z<-.2?1:0),n:320,len:.028,w:.007,curl:.002,turns:4,lift:.006,out:.15,k:1.2},
 newton:{on:(x,y,z)=>(y>8.15?.55:1)*(z>.75&&Math.abs(x)<.75&&y>7.2?0:1),n:900,len:.11,w:.0165,curl:.0125,turns:6,lift:.014,out:.10,k:1.0,S:9},
 aryabhata:{on:(x,y,z)=>(y>7.6?.12:1)*(z>.6?0:1),n:620,len:.085,w:.0105,curl:.006,turns:4,lift:.008,out:.12,k:1.4,S:7},
 archimedes:{on:(x,y,z)=>1,n:640,S:7,len:.036,w:.0085,curl:.0075,turns:5,lift:.012,out:.5,k:.95}};
/* beards: len = length at the chin in metres, w = width of a lock, n = how many locks */
const BEARDS={
 euclid:{len:.20,n:900,w:.0095,side:.028,fall:.18,curl:.0050,turns:9,c:'#8f7d5e'},
 pythagoras:{len:.115,n:900,w:.0085,side:.026,fall:.10,curl:.0055,turns:8},
 archimedes:{len:.062,n:1150,w:.0068,side:.026,fall:.05,curl:.0060,turns:9},
 khwarizmi:{len:.036,n:950,w:.0070,side:.013,fall:.12,curl:.0025,turns:5},
 anupam:{len:.0085,n:5600,w:.0012,side:.0034,fall:.05,trim:1}};
