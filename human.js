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
/* Portrait parameters are art direction, not biographical measurements.
   Surface age, cheek warmth, brow asymmetry, breathing rate, speech emphasis. */
const PORTRAITS={
 anupam:[.14,.61,.3,1.52,.94],
 euclid:[.64,.45,-.42,1.40,.68], brahmagupta:[.49,.57,.34,1.56,.79],
 pythagoras:[.73,.52,.38,1.32,.61], gauss:[.68,.78,-.58,1.54,.76],
 khwarizmi:[.42,.47,-.36,1.46,.84], archimedes:[.92,.68,.62,1.36,.87],
 aryabhata:[.31,.51,.44,1.65,.88], noether:[.46,.66,-.48,1.58,.93],
 euler:[.78,.61,.43,1.39,.65], newton:[.57,.53,-.55,1.44,.70],
 ramanujan:[.13,.59,.39,1.72,.81]
};
function portraitMat(map,e,profile){
 // Bind-space coordinates follow the animated skin without sliding.
 const origin=new THREE.Vector3((e[0]+e[4])/2,(e[1]+e[5])/2,(e[2]+e[6])/2);
 const params=new THREE.Vector4(1000*.035/Math.abs(e[0]),profile[0],profile[1],profile[2]);
 const detail={value:1},expression={value:new THREE.Vector2()};
 const mat=mk({map,skinning:true,roughness:.55,emissive:0xffffff,
  emissiveMap:map,emissiveIntensity:.062},'portrait-v1',SKINW,s=>{
  s.uniforms.eyeOrigin={value:origin};
  s.uniforms.portrait={value:params};
  s.uniforms.nearFace=detail;
  s.uniforms.expressionWeight=expression;
  s.vertexShader='uniform vec3 eyeOrigin; varying vec3 skinPoint;\n'+s.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nskinPoint=position-eyeOrigin;');
  s.fragmentShader=NOISE+`
varying vec3 skinPoint;
uniform vec4 portrait;
uniform float nearFace;
uniform vec2 expressionWeight;
float oval(vec2 u,vec2 radius){vec2 a=u/radius;return exp(-dot(a,a));}
`+s.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 fp=skinPoint*portrait.x;
float front=smoothstep(-33.,4.,fp.z);
vec2 sidePt=vec2(abs(fp.x),fp.y);
float orbit=oval(sidePt-vec2(35.,2.),vec2(22.,13.))*front;
float cheek=oval(sidePt-vec2(41.,-25.),vec2(24.,19.))*front;
float nose=oval(fp.xy-vec2(0.,-21.),vec2(13.,25.))*front;
float lowerLid=oval(sidePt-vec2(35.,-10.),vec2(17.,4.))*front;
float lipTint=oval(vec2(fp.x,fp.y+62.),vec2(23.,6.))*front;
diffuseColor.rgb*=vec3(1.)-lowerLid*vec3(.07,.105,.09)+lipTint*vec3(.11,-.14,-.075);
float relief=0.;
float micro=0.;
float crease=0.;
if(nearFace>0.01){
 float mottling=n3(fp*.115)-.5;
 diffuseColor.rgb*=1.+nearFace*(vec3(.12,.08,.06)*mottling);
 ${LITE?'':`
 // Fade detail by pixel footprint before it can shimmer.
 float px=max(length(dFdx(fp)),length(dFdy(fp)));
 micro=nearFace*(1.-smoothstep(.45,1.65,px))*(n3(fp*1.12)-.5);
 float y=fp.y+portrait.w*fp.x*.029+.0028*fp.x*fp.x+1.6*mottling+.55*sin(fp.x*.18);
 float brow=oval(vec2(fp.x,y-36.),vec2(43.,13.))*pow(max(0.,cos(y*.81)),5.);
 vec2 corner=sidePt-vec2(50.,0.);
 float fan=oval(corner-vec2(8.,-2.),vec2(10.,8.))*smoothstep(0.,8.,corner.x)
   *pow(max(0.,cos((corner.y+.19*corner.x+mottling)*1.45)),4.);
 float fold=oval(vec2(sidePt.x-16.+(fp.y+32.)*.45,fp.y+47.),vec2(2.6,16.));
 crease=front*nearFace*((.54*portrait.y+.42*expressionWeight.x)*brow+(.56*portrait.y+.44*expressionWeight.y)*fan+(.42*portrait.y+.32*expressionWeight.y)*fold)*(1.-smoothstep(1.,3.,px));
 relief=.000092*micro-.00024*crease;
 diffuseColor.rgb*=1.+.105*micro-.16*crease;
 `}
}
diffuseColor.rgb*=vec3(1.)+vec3(.12,-.048,-.058)*portrait.z*(cheek+.55*nose)
 -vec3(.105,.14,.115)*orbit;
`);
  if(!LITE)s.fragmentShader=s.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
float roughnessFactor=clamp(roughness+.045*portrait.y-.135*nose-.035*cheek+.11*micro,.35,.74);`)
   .replace('#include <normal_fragment_maps>',`
#include <normal_fragment_maps>
normal=bumpN(-vViewPosition,normal,relief,1.);`);
 });
 mat.userData.detail=detail;
 mat.userData.expression=expression.value;
 return mat;
}
/* cloth: the picture gives folds, the shader adds a weave and larger soft creases */
function clothMat(o){return mk({map:o.map,color:o.color,roughness:o.rough||.9,side:o.one?THREE.FrontSide:THREE.DoubleSide,skinning:o.skin!==false},'cloth'+[o.crease||0,o.weave||0,o.fn||'',o.tint||''].join('|'),[.16,.15,.14],s=>{withQ(s);const cr=FL(o.crease||0);
 s.fragmentShader=s.fragmentShader.replace('void main() {',(o.fn||'')+'\nfloat crs(vec3 q){float w=n3(q*vec3(1.1,.7,1.1)+3.);return (1.-abs(2.*n3(q*vec3(1.5,.9,1.5)+w*2.)-1.))*.6+n3(q*vec3(3.4,2.2,3.4)+w*3.)*.4;}\nvoid main() {').replace('#include <color_fragment>',`vec3 q=vQ;${o.tint||''} ${o.crease?`diffuseColor.rgb*=1.+${cr}*(crs(q)-.55);`:''}`);
 if(!LITE)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`{float h=${cr}*.016*crs(vQ);
 float threadFade=1.-smoothstep(.003,.012,length(fwidth(vQ)));
 h+=threadFade*.000045*sin(410.*vQ.y)*sin(380.*(vQ.x+vQ.z));normal=bumpN(-vViewPosition,normal,h,1.);}`)})}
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
  vec3 w=mix(vec3(.52,.49,.455),vec3(.50,.27,.22),smoothstep(.62,1.35,r+.10*n3(e*5.)));w*=1.-.05*smoothstep(.62,.70,n3(vec3(an*7.,r*3.,2.)))*smoothstep(.6,1.,r);
  vec3 ic=vec3(${FL(k.r)},${FL(k.g)},${FL(k.b)});float fb=.55+.75*n3(vec3(an*12.,r*5.,0.))+.35*n3(vec3(an*30.,r*7.,3.));vec3 ir=ic*fb*mix(1.55,.75,smoothstep(.2,.46,r));ir*=1.+.6*(1.-smoothstep(-.38,-.1,e.y));ir*=.62;ir=mix(ir,ic*.18,smoothstep(.326,.395,r));
  ir*=.84+.16*smoothstep(.18,.26,r);vec3 c=mix(vec3(.004),ir,smoothstep(.13,.165,r));diffuseColor.rgb=mix(c,w,smoothstep(.39,.425,r));
  /* shade under the upper lid and at the corners */ float sh=(1.-smoothstep(.10,.62,e.y+.10*e.x*e.x));diffuseColor.rgb*=mix(.34,1.,sh)*mix(.72,1.,(1.-smoothstep(.55,.98,abs(e.x))));`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 N=normalize(vNormalE),Vv=normalize(vPosE),R=reflect(-Vv,N);float a=dot(R,normalize(vec3(-.42,.62,.66))),b=dot(R,normalize(vec3(.55,.25,.80)));totalEmissiveRadiance+=vec3(1.,.98,.94)*(1.25*smoothstep(.993,.998,a)+.15*smoothstep(.946,.998,a)+.10*smoothstep(.965,.996,b))*(1.-smoothstep(.6,1.2,r));}`).replace('void main() {','varying vec3 vNormalE,vPosE;\nvoid main() {');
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
 euclid:{len:.129,n:900,w:.0095,side:.028,fall:.18,curl:.0050,turns:9,c:'#8f7d5e'},
 pythagoras:{len:.115,n:900,w:.0085,side:.026,fall:.10,curl:.0055,turns:8},
 archimedes:{len:.062,n:1150,w:.0068,side:.026,fall:.05,curl:.0060,turns:9},
 khwarizmi:{len:.036,n:950,w:.0070,side:.013,fall:.12,curl:.0025,turns:5},
 anupam:{len:.014,n:6800,w:.00135,side:.004,fall:.05,trim:1}};
/* a short beard: a clean line from the corner of the mouth to the ear */
const TL=[0,.03,.06,.09,.32,.43,.52,.62,.72,.80],TY=[6.55,6.55,6.47,6.42,6.43,6.53,6.70,6.92,7.22,7.5],TRIMB=q=>{const x=Math.min(.7999,Math.abs(q.x));let i=0;while(x>TL[i+1])i++;const l=TY[i]+(TY[i+1]-TY[i])*(x-TL[i])/(TL[i+1]-TL[i]),m=6.2+1.2*(1-S_(q.z,.74,.96));return 1-S_(q.y,Math.max(l,m)-.10,Math.max(l,m)+.01)};
const HSTR={hairlong:1.3},HEADSET=new Set(HP0);
// Tailoring is done in the bind pose. The badge inherits the skin weights of
// the outermost fabric at each sample so it bends with a greeting or bow.
const names={anupam:'Anupam Nigam',euclid:'Euclid',pythagoras:'Pythagoras',
 brahmagupta:'Brahmagupta',aryabhata:'Aryabhata',khwarizmi:'Al-Khwarizmi',
 archimedes:'Archimedes',newton:'Isaac Newton',noether:'Emmy Noether',
 euler:'Leonhard Euler',gauss:'Carl Friedrich Gauss',ramanujan:'Srinivasa Ramanujan'};
function wrapChest(name,jw,add){
 const cloth=new THREE.PlaneGeometry(1,1,48,12),p=cloth.attributes.position;
 const si=[],sw=[];
 for(let j=0;j<=12;j++)for(let i=0;i<=48;i++){
  const t=i*Math.PI/24,u=j/12,fold=.006*Math.sin(16*u+Math.sin(2*t)*1.5);
  const x=(.184+fold)*Math.sin(t);
  p.setXYZ(j*49+i,x,jw.armL.y-.05-.208*u+.036*Math.sin(t),.021+(.148+fold)*Math.cos(t));
  si.push(2,1,0,0);sw.push(1-.12*u,.12*u,0,0);
 }
 cloth.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));cloth.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 cloth.setAttribute('n0',new THREE.Float32BufferAttribute(Array.from(p.array,x=>x*10),3));cloth.computeVertexNormals();
 add(cloth,clothMat({color:lin(name==='aryabhata'?'#b65a23':'#d9c8a3'),skin:true,crease:.34}));
}
function chestPatch(name,root,y,add){
 const width=name==='noether'?.235:.277,height=width*.374;
 const nx=18,ny=8,count=(nx+1)*(ny+1),z=new Float32Array(count),joints=new Uint8Array(count*4),weights=new Float32Array(count*4);
 const g=new THREE.PlaneGeometry(width,height,nx,ny),pos=g.attributes.position;
 g.translate(0,y,0);
 for(const mesh of root.children){
  if(!mesh.isSkinnedMesh||mesh.material.transparent)continue;
  const a=mesh.geometry.attributes,p=a.position,idx=mesh.geometry.index.array;
  for(let i=0;i<idx.length;i+=3){
   const A=idx[i],B=idx[i+1],C=idx[i+2];
   if(p.getZ(A)<.04&&p.getZ(B)<.04&&p.getZ(C)<.04)continue;
   const ay=p.getY(A),by=p.getY(B),cy=p.getY(C);
   const lo=Math.ceil((.5-(Math.max(ay,by,cy)-y)/height)*ny),hi=Math.floor((.5-(Math.min(ay,by,cy)-y)/height)*ny);
   if(hi<0||lo>ny)continue;
   const ax=p.getX(A),bx=p.getX(B),cx=p.getX(C);
   const left=Math.ceil((.5+Math.min(ax,bx,cx)/width)*nx),right=Math.floor((.5+Math.max(ax,bx,cx)/width)*nx);
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-10)continue;
   for(let row=Math.max(0,lo);row<=Math.min(ny,hi);row++)for(let col=Math.max(0,left);col<=Math.min(nx,right);col++){
    const k=row*(nx+1)+col,x=pos.getX(k)-cx,t=pos.getY(k)-cy;
    const u=((by-cy)*x+(cx-bx)*t)/det,v=((cy-ay)*x+(ax-cx)*t)/det,w=1-u-v;
    if(Math.min(u,v,w)<-.0001)continue;
    const d=u*p.getZ(A)+v*p.getZ(B)+w*p.getZ(C);if(d<=z[k])continue;
    z[k]=d;
    const sums={};
    for(const [vertex,f] of [[A,u],[B,v],[C,w]])for(let l=0;l<4;l++){
     const off=vertex*4+l,id=a.skinIndex.array[off];
     sums[id]=(sums[id]||0)+Math.max(0,f)*a.skinWeight.array[off];
    }
    const top=Object.entries(sums).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((s,e)=>s+e[1],0);
    for(let l=0;l<4;l++){joints[k*4+l]=top[l]?+top[l][0]:0;weights[k*4+l]=top[l]?top[l][1]/sum:0}
   }
  }
 }
 for(let k=0;k<count;k++){
  if(!z[k]){joints[k*4]=2;weights[k*4]=1;z[k]=.15}
  let d=z[k];for(const j of [k-1,k+1,k-nx-1,k+nx+1])if(z[j]&&Math.abs(pos.getX(k)-pos.getX(j))<.03)d=Math.max(d,z[j]-.006);
  pos.setZ(k,d+(name==='anupam' ? .008 : .012));
 }
 g.setAttribute('skinIndex',new THREE.BufferAttribute(joints,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));g.computeVertexNormals();
 const cv=document.createElement('canvas');cv.width=1024;cv.height=384;
 const ctx=cv.getContext('2d');ctx.fillStyle='#101c2c';ctx.fillRect(0,0,1024,384);
 ctx.strokeStyle='#d5ac67';ctx.lineWidth=6;ctx.setLineDash([15,8]);ctx.strokeRect(15,15,994,354);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff9e8';
 ctx.font='bold 139px Arial, sans-serif';ctx.fillText(names[name],512,121,938);
 ctx.fillStyle='#ffd17b';ctx.font='bold 105px Arial, sans-serif';ctx.fillText('MathSphere',512,273,875);
 const map=new THREE.CanvasTexture(cv);map.encoding=THREE.sRGBEncoding;map.anisotropy=LITE?2:8;
 const m=new THREE.MeshStandardMaterial({map,skinning:true,roughness:.9,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.34});
 const tag=add(g,m,false,false);tag.name='MathSphere • '+names[name];
}
// Pullover upper, with the jeans left on the original combined clothing mesh.
// Anchor both lines in the shirt's bind space. The letters move with
// the fabric and never require a second plane in front of the chest.
function pullover(m){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=384;
 const ctx=cv.getContext('2d');
 ctx.fillStyle='#000';ctx.fillRect(0,0,1024,384);
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 137px Arial, sans-serif';ctx.fillText(names.anupam,512,121,968);
 ctx.font='bold 95px Arial, sans-serif';ctx.fillText('MathSphere',512,274,750);
 const thread=new THREE.CanvasTexture(cv);thread.anisotropy=LITE?2:8;
 m.addEventListener('dispose',()=>thread.dispose());
 const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-host-fleece';
 m.onBeforeCompile=s=>{
  compile(s);
  s.uniforms.hostThread={value:thread};
  s.vertexShader='varying vec3 garment;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngarment=position;');
  s.fragmentShader='uniform sampler2D hostThread; varying vec3 garment;\n'+s.fragmentShader.replace('#include <map_fragment>',`
#include <map_fragment>
float embroidery=0.;
if(garment.y>.936){
 float hem=1.-smoothstep(.965,.969,garment.y);
 float rib=.72+.08*sin(garment.x*1390.);
 float knit=n3(garment*86.);
 diffuseColor.rgb=vec3(.012,.013,.017)*(.89+.21*knit)*mix(1.,rib,hem);
 vec2 stitchUV=(garment.xy-vec2(0.,1.224))/vec2(.264,.099)+.5;
 embroidery=texture2D(hostThread,stitchUV).r*step(.08,garment.z);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.865,.84),embroidery);
}else{
 float denim=dot(diffuseColor.rgb,vec3(.21,.72,.07));
 diffuseColor.rgb=vec3(.006,.0065,.008)+denim*vec3(.115,.12,.14);
}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=vec3(.19)*embroidery;`);
 };
}
function hoodie(jw,on,addSleeve){
 const fleece=new THREE.MeshStandardMaterial({color:lin('#1d1e23'),roughness:.96,side:THREE.DoubleSide});
 const cuff=new THREE.MeshStandardMaterial({color:lin('#15161b'),roughness:.91,side:THREE.DoubleSide});
 const lace=new THREE.MeshStandardMaterial({color:lin('#202126'),roughness:.88});
 const gold=new THREE.MeshStandardMaterial({color:lin('#363639'),metalness:.53,roughness:.39});
 const pipe=(pts,r,m,loop=false)=>on('chest',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,loop),loop?56:20,r,7,loop),m,V3(0,0,0));
 // Draped hood, high at the nape and folded down between the shoulder blades.
 const hood=new THREE.PlaneGeometry(1,1,48,14),a=hood.attributes.position,rim=[];
 for(let i=0;i<=48;i++){
  const t=i*Math.PI/24,c=Math.cos(t),s=Math.sin(t),back=(1-c)/2;
  for(let j=0;j<=14;j++){
   const u=j/14,roll=Math.sin(u*Math.PI),r=.096+.045*roll+.021*u+.005*Math.sin(4*t+u*5);
   const q=V3(r*s*(1+.28*back),1.422+.095*back-.066*u-.197*u*back*back+.014*roll+.008*Math.cos(3*t+4*u),
    .022+r*c-.092*back*roll-.064*u*back);
   a.setXYZ(j*49+i,q.x,q.y,q.z);if(!j&&i<48)rim.push(q);
  }
 }
 hood.computeVertexNormals();on('chest',hood,fleece,V3(0,0,0));pipe(rim,.009,cuff,true);
 for(const sign of [-1,1]){
  const side=sign>0?'L':'R',arm=jw['arm'+side],elbow=jw['fore'+side],hand=jw['hand'+side];
  // Smooth elbow weighting on both halves of each sleeve.
  const cloth=new THREE.PlaneGeometry(1,1,24,26),pos=cloth.attributes.position,si=[],sw=[];
  const bend=hand.clone().sub(arm).normalize(),axis=V3(0,0,1).cross(bend).normalize(),other=bend.clone().cross(axis).normalize();
  for(let j=0;j<=26;j++){
   const t=j/26,center=t<.5?arm.clone().lerp(elbow,t*2):elbow.clone().lerp(hand,t*2-1);
   const f=S_(t,.37,.63),end=S_(t,.88,1);
   for(let i=0;i<=24;i++){
    const b=i*Math.PI/12,r=.087-.039*t+.005*Math.sin(j*1.89+2*b)*Math.sin(Math.PI*t)-.008*end;
    const q=center.clone().addScaledVector(axis,r*Math.cos(b)).addScaledVector(other,r*Math.sin(b));
    pos.setXYZ(j*25+i,q.x,q.y,q.z);si.push(sign>0?9:13,sign>0?10:14,0,0);sw.push(1-f,f,0,0);
   }
  }
  cloth.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(si,4));cloth.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));cloth.computeVertexNormals();
  const material=fleece.clone();material.skinning=true;addSleeve(cloth,material);
  const dir=hand.clone().sub(elbow).normalize(),band=new THREE.CylinderGeometry(.043,.049,.055,24);
  band.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),dir)));on('fore'+side,band,cuff,hand.clone().addScaledVector(dir,-.024));
  const x=.053*sign;
  on('chest',new THREE.TorusGeometry(.007,.002,6,16),gold,V3(x,1.406,.148));
  pipe([V3(x,1.406,.149),V3(x*1.02,1.375,.144),V3(sign*.059,1.337,.152),V3(sign*.06,1.301,.168)],.0035,lace);
  on('chest',new THREE.CylinderGeometry(.004,.004,.024,10),gold,V3(sign*.06,1.293,.169));
 }
 // Kangaroo pocket, turned edges and inset openings.
 const pocket=new THREE.PlaneGeometry(1,1,18,9),pp=pocket.attributes.position;
 for(let j=0;j<=9;j++)for(let i=0;i<=18;i++){
  const u=j/9,x=(i/9-1)*(.091+.074*S_(u,0,.73));
  pp.setXYZ(j*19+i,x,1.143-.158*u,.187-1.33*x*x+.01*Math.sin(Math.PI*u));
 }
 pocket.computeVertexNormals();on('chest',pocket,fleece,V3(0,0,0));
 for(const col of [0,18])pipe(Array.from({length:8},(_,j)=>V3().fromBufferAttribute(pp,j*19+col)),.004,cuff);
}
// Small offsets in millimetres over the original fitted heads.
// cheek width, jaw width, nasal bridge depth, brow ridge, chin projection
const sculpt={
 anupam:[3.4,2.4,1.7,1.1,1.8],ramanujan:[4.6,2.4,1.2,.8,1.5],
 newton:[-1.8,-1.6,3.1,1.6,2.2],noether:[3.8,1.5,.8,.3,1.1],
 gauss:[3.2,2.6,1.5,1.4,1.3],euler:[2.8,1.8,2.6,1.2,1.5],
 euclid:[-1.2,1.4,2.3,2.1,2.6],pythagoras:[-2.1,-1.4,3.2,1.8,1.3],
 archimedes:[1.4,2.3,2.7,2.5,2.8],aryabhata:[1.3,-1.2,1.7,1.3,1.9],
 brahmagupta:[2.1,.7,2.2,1.4,1.1],khwarizmi:[-.6,1.5,2.6,1.7,1.6]
};
function shapeFace(P,name,e){
 const fit=sculpt[name];if(!fit)return;
 for(const i of HEADSET){
  const k=3*i,x=P[k]*1000,y=(P[k+1]-e[1])*1000,z=(P[k+2]-e[2])*1000,a=Math.abs(x);
  if(z< -70||y< -140||y>90)continue;
  const area=(cx,cy,w,h)=>Math.exp(-(((a-cx)/w)**2+((y-cy)/h)**2));
  const mask=S_(z,-70,-15)*(1-area(36,0,20,11))*.001;
  P[k]+=mask*Math.tanh(x*.1)*(fit[0]*area(57,-32,25,20)+fit[1]*area(52,-72,21,23));
  P[k+2]+=mask*(fit[2]*area(0,-18,12,18)+fit[3]*area(32,22,22,9)+fit[4]*area(0,-94,25,14)
    +1.4*area(49,-24,20,14)-1.15*area(34,-12,17,6));
 }
}
// One curved midpoint per edge. Keep UV seams, preserve the four strongest
// bone influences and leave the neck junction in the original bind pose.
function refineHead(g,e){
 const a=g.attributes,p=a.position,n=a.normal,t=g.index.array,edges=new Map(),idx=[];
 const out={};for(const k in a)out[k]=Array.from(a[k].array);
 function mid(i,j){
  if(j<i)[i,j]=[j,i];
  const key=i*p.count+j;if(edges.has(key))return edges.get(key);
  const id=out.position.length/3;edges.set(key,id);
  const v=V3().fromBufferAttribute(p,i),b=V3().fromBufferAttribute(p,j),delta=b.clone().sub(v);
  const ni=V3().fromBufferAttribute(n,i),nj=V3().fromBufferAttribute(n,j);
  const m=v.lerp(b,.5),k=.22*S_(m.y-e[1],-.135,-.083)*S_(ni.dot(nj),.12,.8);
  m.addScaledVector(ni,-k*ni.dot(delta)).addScaledVector(nj,k*nj.dot(delta));
  out.position.push(m.x,m.y,m.z);ni.add(nj).normalize();out.normal.push(ni.x,ni.y,ni.z);
  for(const field of ['uv','n0'])for(let l=0;l<a[field].itemSize;l++){
   const d=a[field];out[field].push((d.array[i*d.itemSize+l]+d.array[j*d.itemSize+l])*.5);
  }
  const weights={};for(const h of [i,j])for(let l=4*h;l<4*h+4;l++){
   const bone=a.skinIndex.array[l];weights[bone]=(weights[bone]||0)+a.skinWeight.array[l];
  }
  const best=Object.entries(weights).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=best.reduce((s,v)=>s+v[1],0)||1;
  for(let l=0;l<4;l++){out.skinIndex.push(best[l]?+best[l][0]:0);out.skinWeight.push(best[l]?best[l][1]/sum:0)}
  return id;
 }
 for(let i=0;i<t.length;i+=3){
  const x=t[i],y=t[i+1],z=t[i+2],u=mid(x,y),v=mid(y,z),w=mid(z,x);
  idx.push(x,u,w,u,y,v,w,v,z,u,v,w);
 }
 return build({idx,pos:out.position,nor:out.normal,uv:out.uv,n0:out.n0,si:out.skinIndex,sw:out.skinWeight});
}
return function Human(name,opt={}){
 const p=D.p[name],V=un(p.v,3,I16),P=new Float32Array(V.length);for(let i=0;i<P.length;i++)P[i]=(V[i]*2+1.5*N0[i])/15000;const HB=raw(p.hid,Uint8Array),hid=i=>HB[i>>3]>>(7-(i&7))&1;
 shapeFace(P,name,p.e);
 const UT={};for(const k of[...SKIN,'cav'])UT[k]=TRI[k].map(i=>HV[i]);const N=normals(P,Object.values(UT));
 const root=new THREE.Group,b={},list=[];p.j.forEach((j,i)=>{const o=new THREE.Bone,a=D.par[i];o.name=SHORT[i]||D.bones[i];if(SHORT[i])b[SHORT[i]]=o;list.push(o);const q=a<0?[0,0,0]:p.j[a];o.position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);(a<0?root:list[a]).add(o)});
 root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list),jw={};SHORT.forEach((n,i)=>jw[n]=V3(...p.j[i]));
 const add=(g,m,sh=true,rc=true)=>{const o=new THREE.SkinnedMesh(g,m);o.bind(sk,new THREE.Matrix4);o.castShadow=sh;o.receiveShadow=rc;o.frustumCulled=false;root.add(o);return o};
 const on=(bone,g,m,pos,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.copy(pos).sub(jw[bone]);o.castShadow=sh;o.receiveShadow=true;b[bone].add(o);return o};
 const tone=lin(p.tone),hcol=lin(p.hair),wait=[],tx=(n,c)=>{const t=pic(n,c);wait.push(t.ok);return t};
 // skin: the head has its own picture, the rest shares one picture and takes the colour of the person
 const profile=PORTRAITS[name], skin=tx(name==='anupam'?'anupam-host':name,p.tone);
 const baseHead=geo([TRI.head],P,N,null);
 const face=add(baseHead,profile?portraitMat(skin,p.e,profile):skinMat(skin,'#ffffff',1));
 add(geo(SKIN.slice(1).map(k=>TRI[k]),P,N,hid),skinMat(tx('body','#dadada'),tone.clone().multiplyScalar(1.35)));
 // inside of the mouth, teeth and tongue
 {const G=[],o={idx:[],pos:[],nor:[],si:[],sw:[],col:[]},put=(T,un,c,dz=0,dy=0)=>{const NN=normals(P,[un]),map=new Map;for(const i of un){let j=map.get(i);if(j===undefined){j=o.pos.length/3;map.set(i,j);const z=n0(i,2),k=S_(z,.5,1.42)*.62+.38;for(let a=0;a<3;a++){o.pos.push(P[i*3+a]+(HEADSET.has(i)?0:a===2?dz:a===1?dy:0));o.nor.push(NN[i*3+a])}o.col.push(c[0]*k,c[1]*k,c[2]*k);for(let a=0;a<4;a++){o.si.push(SI[i*4+a]);o.sw.push(SW[i*4+a]/255)}}o.idx.push(j)}};
  put(0,UT.cav,[.13,.028,.024],-.0045);for(const up of[1,0]){/* teeth, one by one, on a curve */const T=up?TRI.teethU:TRI.teethL;let hw=0,y0=9,y1=-9,zf=-9;for(const i of T){hw=Math.max(hw,Math.abs(P[i*3]));y0=Math.min(y0,P[i*3+1]);y1=Math.max(y1,P[i*3+1]);zf=Math.max(zf,P[i*3+2])}hw*=.93;zf-=up?.0030:.0052;const e=up?y0-.0042:y1-.0112,W=up?[.0044,.0036,.0039,.0036,.0036,.0050]:[.0029,.0032,.0036,.0036,.0038,.0050],H=up?.0098:-.0085,k=(hw*1.02)/.0245;for(const s of[-1,1]){let x=0;W.forEach((w,n)=>{w*=k;const b0=o.pos.length/3;for(let a=0;a<4;a++)for(let r=0;r<4;r++){const u=a/3,v=r/3,X=s*(x+w*u),q=X/hw,ed=(a%3===0?.0011:0)+(r===0?.0007:0),z=zf-.030*q*q-.016*q*q*q*q-ed,dn=(n===1||n===3?.0007:0)+(a%3===0&&r===0?.0009:0);o.pos.push(X,e+(H*v)+(up?1:-1)*(r?0:dn),z);const m=Math.hypot(q*1.1,1);o.nor.push(q*1.1/m+(u-.5)*.5*s,0,1/m);const c=(a%3===0?.55:1)*(r===3?.35:1)*(1-.55*Math.min(1,q*q))*(up?1:.55);o.col.push(.40*c,.365*c,.30*c);o.si.push(up?4:5,0,0,0);o.sw.push(1,0,0,0)}for(let a=0;a<3;a++)for(let r=0;r<3;r++){const p=b0+a*4+r;o.idx.push(p,p+4,p+1,p+1,p+4,p+5)}x+=w})}}
  put(0,TRI.tongue,[.15,.036,.032],-.0050,-.0040);add(build(o),mk({vertexColors:true,roughness:.4,skinning:true,side:THREE.DoubleSide},'mouth',[.5,.4,.36]),false,false)}
 // eyes
 const em=eyeMat(IRIS[name]||'#3a1d0f'),eyes=[0,4].map(k=>{const e=on('head',eyeGeo,em,V3(p.e[k],p.e[k+1],p.e[k+2]),false);e.scale.setScalar(p.e[k+3]*.99);e.receiveShadow=false;return e});
 // clothes and hair
 let hairOn=null;const drawn=[],user=[],HCOL=c=>lin(c||p.hair);
 for(const w of p.w){const[m,pv]=PIECE(w.m,w.v),g=piece(m,pv),t=w.mat||'',c=w.c?lin(w.c):null;let mat;if(w.m!=='lash')drawn.push(pv);
  if(w.m==='lash'){add(g,new THREE.MeshBasicMaterial({map:tx('lash'),color:'#120c0a',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,skinning:true}),false,false);continue}
  if(t.startsWith('hair')){
   if(name==='anupam'){
    const a=g.attributes.position;
    for(let i=0;i<a.count;i++){
     const f=S_(a.getY(i)-p.e[1],.043,.098),sweep=S_(a.getZ(i),.018,.114);
     a.setXYZ(i,a.getX(i)+.009*f*sweep,a.getY(i)+.017*f*sweep,a.getZ(i)-.006*f);
    }
    g.computeVertexNormals();
   }if(t==='hair05'){add(g,hairMat(tx('plain','#ffffff'),HCOL(w.c),{solid:1,den:150}));continue}const T=tx(t),h=c||HCOL().multiplyScalar((w.k||1.5)*(LITE&&!w.k?1.7:1));hairOn=[m,g];add(g,hairMat(T,h,{cut:w.cut,str:HSTR[t],rough:t==='hair04'?.8:0}));if(!LITE){const o=add(g.clone(),hairMat(T,h,{soft:1,cut:w.cut,str:HSTR[t]}),false);o.renderOrder=2}continue}
  if(t==='strand'){add(g,hairMat(tx('plain','#ffffff'),HCOL(w.c),{solid:1,den:w.den||60}));continue}
  if(t==='plain')mat=clothMat({map:tx('plain','#ffffff'),color:c,crease:w.cr??.35,tint:w.tint,rough:w.rough});
  else if(t==='robe')mat=clothMat({map:tx('robe','#cccccc'),color:c||lin('#d9cdb4'),crease:w.cr??.5,tint:w.tint,fn:w.fnx});
  else if(t==='tee'||t==='fshirt'){mat=clothMat({map:tx(t,'#dddddd'),color:lin('#3b7dd8'),crease:.42,weave:170});user.push(mat)}
  else mat=clothMat({map:tx(t,'#777777'),color:c||'#ffffff',crease:w.cr??.12,rough:t==='shoe5'?.6:t==='suit'?.85:.9,tint:w.tint});
  if(name==='anupam'&&t==='shirt01')pullover(mat);
  if(name==='anupam'&&t==='shoe4')mat.color.copy(lin('#68696c'));
  add(g,mat)}
 if(name==='aryabhata'||name==='brahmagupta')wrapChest(name,jw,add);
 if(profile&&name!=='anupam')chestPatch(name,root,jw.armL.y-(name==='noether' ? .123 : name==='euclid' ? .174 : .153),add);
 if(name==='anupam')hoodie(jw,on,add);
 // beard and moustache: locks of strands that start in the skin; the lips stay free
 const rib=[],B=BEARDS[name],addL=(G,c)=>{if(!G)return;const o=add(G,hairMat(lockPic(),c,profile&&!LITE?{str:.32,rough:.71}:{}),false);o.userData.n=G.index.count;rib.push(o)};
 if(B){const bc=lin(B.c||p.hair).multiplyScalar(1.55);
  addL(locks(P,N,Array.from(BEARD,(v,i)=>n0(i,1)>6.70&&n0(i,2)>1.12||n0(i,1)>6.72&&n0(i,2)<.46&&!B.trim?0:B.trim&&Math.abs(n0(i,0))>.5&&n0(i,2)<1&&n0(i,1)>6.4&&n0(i,1)<7.35&&n0(i,2)>(n0(i,1)>6.82?.62:.42)?255:v),B.n,11,(q,n,R,k)=>{const front=S_(q.z,.55,1.3),chin=S_(6.98-q.y,.12,.62)*front,g=R()-.5,L=(B.side+(B.len-B.side)*chin)*(.62+.5*R())*(.35+.65*k);
   if(B.trim?R()>TRIMB(q)*1.05:Math.abs(q.x)<.27&&q.y>6.51)return null;return{len:L,dir:[-q.x*.55*chin+n.x*(B.trim?.15:.30-.2*chin)+g*.25,-.95,.10+.20*front+g*.12],lift:(B.trim?.0026:.003+.022*chin*Math.min(1,B.len/.1))*(.4+.8*R())*(.3+.7*k),w:B.w*(.7+.5*R()),curl:B.curl?B.curl*(.6+.6*R()):0,turns:(B.turns||0)*(.4+.6*L/B.len),fall:B.fall,twist:B.trim?.5:1.2}},B.trim?2:B.len>.09?8:5),bc);
  addL(locks(P,N,Array.from(BEARD,(v,i)=>n0(i,1)>6.62&&Math.abs(n0(i,0))<.55&&n0(i,2)>1.0?v:0),B.trim?1500:330,23,(q,n,R,k)=>{if(B.trim&&(Math.abs(q.x)>.35||q.y<6.62||q.y+.1*Math.abs(q.x)>6.815||R()>k*1.2-.1))return null;const s=Math.sign(q.x+(R()-.5)*.03)||1,a=Math.min(1,Math.abs(q.x)/.34),up=S_(q.y,6.66,6.84);const dy=1-.35*a,dx=s*(B.trim?.25+.55*a:.60+1.1*a),room=((q.y-6.715)*.1+.0015)*Math.hypot(dx,dy,.14)/dy;return{len:Math.min((B.trim?.0052+.005*a:.0080+.014*a)*(.75+.4*R())*(.55+.45*up),a>.85?1:Math.max(.0025,room)),dir:[dx,-dy,.14],lift:B.trim?.0020:.0055,w:B.trim?.0013:.0045,curl:B.curl?B.curl*.35:0,turns:5,fall:.2+.4*a,twist:.7}},4),bc)}
 sprout();
 // measure the head
 const hb=new THREE.Box3;for(let i=0;i<D.n;i++)if(HAIR[i]>200)hb.expandByPoint(V3(P[i*3],P[i*3+1],P[i*3+2]));const ey=p.e[1];
 let nz=-9;for(let i=0;i<D.n;i++)if(Math.abs(n0(i,0))<.15&&Math.abs(n0(i,1)-5.72)<.16&&n0(i,2)>.2)nz=Math.max(nz,P[i*3+2]);
 if(name==='anupam'){specs();wrist()}
 if((name==='boy'||name==='girl')&&!opt.nopack)pack();
 /* loose locks: side hair under a cap, curls on top of the combed hair */
 function sprout(){const L=LOCKS[name];if(!L)return;const c=lin(L.c||p.hair).multiplyScalar(L.k||1.5);let G=HEADG,PP=P,NN=N,M=null;
  if(L.on){const[m,g]=hairOn;G={T:m.tri,si:m.si,sw:m.sw,q:(i,k)=>m.q[i*3+k]};PP=g.attributes.position.array;NN=g.attributes.normal.array;M=Array.from({length:m.q.length/3},(_,i)=>L.on(m.q[i*3],m.q[i*3+1],m.q[i*3+2])*255)}else M=Array.from(HAIR,(v,i)=>v*L.at(Math.abs(n0(i,0)),n0(i,1),n0(i,2)));
  addL(locks(PP,NN,M,L.n,31,(q,n,R,k)=>{const g=R()-.5,o=L.out??.4;return{len:L.len*(.6+.6*R())*(L.lenAt?L.lenAt(q):1),dir:[n.x*o+g*.35,-1+Math.max(0,n.y)*.6,n.z*o+(R()-.5)*.35-(L.back||0)],lift:L.lift*(.5+.8*R()),w:L.w*(.7+.5*R()),curl:(L.curl||0)*(.6+.6*R()),turns:L.turns||0,fall:.25,twist:1.1}},L.S||6,G),c)}
 function specs(){const m=new THREE.MeshStandardMaterial({color:'#050506',metalness:.1,roughness:.3}),z=p.e[2]+p.e[3]+.015,W2=.034,H2=.0212,xe=Math.max(.0362,Math.abs(p.e[0]));let hx=.05;for(let i=0;i<D.n;i++){const y=P[i*3+1],d=z-P[i*3+2];if(Math.abs(y-ey)<.02&&d>.05&&d<.085&&n0(i,1)>7&&n0(i,2)>0)hx=Math.max(hx,Math.abs(P[i*3]))}
  for(const s of[-1,1]){const pt=[];for(let i=0;i<48;i++){const a=i/48*6.2832,e=x=>Math.sign(x)*Math.pow(Math.abs(x),.5);const X=e(Math.cos(a))*W2,Y=e(Math.sin(a))*H2;pt.push(V3(s*xe+X*(1.0+.102*Y/H2-.02),ey-.004+Y,z-Math.abs(s*xe+X)*.16))}on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt,true),72,.00122,8,true),m,V3(0,0,0));on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt.slice(3,22)),30,.00195,8),m,V3(0,0,0));
   const sh=new THREE.Shape(pt.map(v=>new THREE.Vector2(v.x,v.y))),gl=on('head',new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:'#dfeaf2',transparent:true,opacity:.07,roughness:.04,metalness:.1,depthWrite:false}),V3(0,0,z-.005),false);gl.receiveShadow=false;gl.renderOrder=4;
   const ex=s*(xe+W2),tm=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(ex,ey+.008,z-Math.abs(ex)*.16),V3(s*(hx+.002),ey+.008,z-.034),V3(s*(hx+.005),ey+.006,z-.075),V3(s*(hx+.004),ey-.004,z-.105)]),20,.0019,6);on('head',tm,m,V3(0,0,0))}
  const n=xe-W2*1.02;on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-n-.001,ey+.003,z-.001),V3(0,ey+.0065,z+.003),V3(n+.001,ey+.003,z-.001)]),12,.0019,8),m,V3(0,0,0))}
 function wrist(){const mw=(s,g,m,back)=>{const h=jw['hand'+s],d=h.clone().sub(jw['fore'+s]).normalize(),o=on('hand'+s,g,m,h.clone().addScaledVector(d,-back));o.quaternion.setFromUnitVectors(V3(0,1,0),d);return o};
  const band=new THREE.CylinderGeometry(.0315,.0315,.021,28,1,true);band.scale(1,1,1.12);const wt=mw('L',band,new THREE.MeshStandardMaterial({color:'#121214',roughness:.6,side:THREE.DoubleSide}),.03);const fc=new THREE.Mesh(new THREE.CylinderGeometry(.0205,.0205,.009,28),new THREE.MeshStandardMaterial({color:'#17181b',metalness:.6,roughness:.3})),dl=new THREE.Mesh(new THREE.CylinderGeometry(.0165,.0165,.0095,28),new THREE.MeshStandardMaterial({color:'#e9e9e4',roughness:.35}));for(const o of[fc,dl]){o.rotation.z=Math.PI/2;o.position.set(.033,0,0);wt.add(o)}
  const kd=new THREE.TorusGeometry(.0365,.0026,10,40);kd.rotateX(Math.PI/2);mw('R',kd,new THREE.MeshStandardMaterial({color:'#dfe3e8',metalness:.95,roughness:.18}),.026)}
 function n0of(g){const a=g.attributes.position,o=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){o[i*3]=a.getX(i)*10;o[i*3+1]=a.getY(i)*10;o[i*3+2]=a.getZ(i)*10}g.setAttribute('n0',new THREE.BufferAttribute(o,3));return g}
 function pack(){const cm=c=>clothMat({color:lin(c),skin:false,crease:.3}),g=new THREE.SphereGeometry(1,22,16);{const a=g.attributes.position;for(let i=0;i<a.count;i++){const f=x=>Math.sign(x)*Math.pow(Math.abs(x),.45);a.setXYZ(i,f(a.getX(i))*.168,f(a.getY(i))*.212,f(a.getZ(i))*.068)}g.computeVertexNormals()}on('chest',n0of(g),cm('#d08a2a'),V3(0,jw.chest.y+.06,jw.chest.z-.17));
  /* the logo panel follows the curve of the bag */
  const k=new THREE.PlaneGeometry(.29,.372,28,28);{const a=k.attributes.position,q=v=>Math.pow(Math.min(1,Math.abs(v)),2/.45);for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setXYZ(i,-x,y,-.068*Math.pow(Math.max(0,1-q(x/.168)-q(y/.212)),.225)-.003)}k.computeVertexNormals()}
  const T=new THREE.Texture(new Image);T.encoding=THREE.sRGBEncoding;T.anisotropy=8;T.image.onload=()=>{T.needsUpdate=true};T.image.src=BAGPIC;on('chest',k,new THREE.MeshStandardMaterial({map:T,roughness:.85}),V3(0,jw.chest.y+.06,jw.chest.z-.17));
  let sy=-9;for(let i=0;i<D.n;i++)if(Math.abs(n0(i,0)-1.0)<.16&&n0(i,1)>4&&n0(i,1)<6.3)sy=Math.max(sy,P[i*3+1]);for(const s of[-1,1]){const x=s*.100,c=new THREE.CatmullRomCurve3([V3(x,jw.chest.y+.18,jw.chest.z-.13),V3(x,sy-.012,jw.neck.z-.045),V3(x,sy+.012,jw.neck.z+.005),V3(x*1.03,sy-.035,nz+.012),V3(x*1.25,jw.chest.y+.02,nz+.022),V3(x*1.6,jw.chest.y-.06,jw.chest.z+.02)]);const t=new THREE.TubeGeometry(c,24,.016,6);t.scale(1,1,1);on('chest',n0of(t),cm('#8a5516'),V3(0,0,0))}}
 // resting pose: angle needed to bring the arms and legs straight
 const ang=(a,c)=>{const d=jw[c].clone().sub(jw[a]);return Math.atan2(Math.abs(d.x),-d.y)},A0=ang('armL','handL'),A1=ang('foreL','handL'),L0=ang('thighL','footL');
 const wide=p.w.some(c=>c.mat==='robe'||c.robe),H={root,b,jw,eyes,name,profile,selectHead(d){if(!profile)return;if(d<3.3){this.fineHead=this.fineHead||refineHead(baseHead,p.e);face.geometry=this.fineHead}else if(d>4)face.geometry=baseHead},eyeHeight:ey,expression:face.material.userData.expression,detail:face.material.userData.detail,robe:wide,h:jw.head.y,ph:0,mats:user,A0,A1,L0,rib,ready:Promise.all(wait),color(c){for(const m of user)m.color.copy(lin(c))},look:{x:0,y:0},ax:p.ax,hp:{L:'rest',R:'rest'},fc:{L:[0,0,0,0,0],R:[0,0,0,0,0]},blink:2,talk:0,wave:0,t:Math.random()*9,
  bones:list,rest:p.j.map((j,i)=>{const q=D.par[i]<0?[0,0,0]:p.j[D.par[i]];return[j[0]-q[0],j[1]-q[1],j[2]-q[2]]}),ex:{},feel(k,sec=2.5){H.fe={k,t:0,d:sec};if(k==='happy')H.nod=1.1}};
 {let cz=-9,cy=0,bz=-9;const by=jw.hips.y+.16;for(let i=0;i<D.n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(x)<.02&&Math.abs(n0(i,1)-6.2)<.12&&z>cz){cz=z;cy=y}if(Math.abs(x)<.09&&Math.abs(y-by)<.05&&z>bz)bz=z}
  for(const v of drawn)for(let i=0;i<v.length;i+=3)if(Math.abs(v[i])<.153&&Math.abs(v[i+1]-by)<.07)bz=Math.max(bz,v[i+2]);if(B&&!B.trim){cz+=.012}H.at={cy,cz,by,bz}}
 pose(H,0,0);return H}
})();
/* Fingers. Each pose: how far thumb, index, middle, ring and little finger bend, and how far they spread. */
const HANDS={rest:[.0,.10,.16,.22,.30,0],open:[-.18,-.20,-.22,-.24,-.24,.10],wave:[-.1,-.24,-.24,-.26,-.28,.13],point:[.75,-.24,1.25,1.35,1.4,0],explain:[-.05,-.06,.05,.18,.30,.06],pinch:[.55,.72,.28,.18,.10,.03],loose:[.2,.28,.36,.42,.5,0],fist:[.85,1.35,1.4,1.4,1.4,0],hold:[.45,.55,.6,.65,.7,0]};
const FA=new THREE.Vector3,FQ=new THREE.Quaternion,FN=new THREE.Vector3;
function fingers(H,dt){const A=H.ax;if(!A)return;for(const s of['L','R']){const P=HANDS[H.hp[s]]||HANDS.rest,F=H.fc[s],o=s==='L'?0:18,k=dt?Math.min(1,dt*9):1;H.sp=H.sp||{L:0,R:0};H.sp[s]+=(P[5]-H.sp[s])*k;FN.set(A[o+15],A[o+16],A[o+17]);
 for(let f=0;f<5;f++){F[f]+=(P[f]-F[f])*Math.min(1,k*(1.15-f*.09));const accent=H.profile&&P===HANDS.explain?H.talk*H.profile[4]*.072*Math.sin(H.t*3.7-f*.38+(s==='L'?1:0)):0;
 const v=F[f]+accent+.025*Math.sin(H.t*1.1+f*.9+(s==='L'?0:2)),a=H.b['f'+(f+1)+'a'+s],b=H.b['f'+(f+1)+'b'+s];FA.set(A[o+f*3],A[o+f*3+1],A[o+f*3+2]);a.quaternion.setFromAxisAngle(FA,v*(f?.9:.55));b.quaternion.setFromAxisAngle(FA,v*(f?1.15:.8));if(f){FQ.setFromAxisAngle(FN,H.sp[s]*(f-2.4)*(s==='L'?1:-1)*.8);a.quaternion.premultiply(FQ)}}}}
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
 const br=H.profile ? .012*S(t*H.profile[3]+.12*S(t*.58)):.012*S(t*1.7),A0=H.act,bow=A0?(A0.k==='namaste'?.2:A0.k==='heart'?.11:0)*A0.u*cl(S(Math.min(A0.t,2.2)/2.2*Math.PI)*1.6,0,1):0;H.ln=mix(H.ln||0,(H.lean||0)*(1-m),Math.min(1,dt*1.8));rot('hips',.03*m+.05*run,.09*S(p)*m,.03*S(p)*m-.035*H.wq);rot('spine',.02+.03*m+br*.4+.05*H.ln+bow*.6,-.07*S(p)*m,-.02*S(p)*m+.022*H.wq);rot('chest',.01-br+.03*H.ln+bow*.4,-.10*S(p)*m+.05*H.ln*S(t*.37),-.012*S(t*.7)*(1-m));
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
 const lk=H.look,T=T0;H.nod=Math.max(0,(H.nod||0)-dt);const nod=(H.nod>0?.15*S((1.1-H.nod)/1.1*12.57)*Math.min(1,H.nod*2.5):0)+T*(H.profile?H.profile[4]*(.032*S(t*2.3)+.022*S(t*3.7+.4)):.05*S(t*2.3))+(G?(G.k==='clap'?.09*S(G.t*6.5)*G.u:G.k==='chin'?.06*G.u:0):0)+bow*.5+H.ln*(1-T)*.045*Math.max(0,S(t*2.6))*cl(S(t*.47)*3-1.4,0,1),sh=G&&G.k==='hint'&&G.t<1.6?.16*S(G.t*7)*G.u:0,tl=(G&&G.k==='chin'?.09*G.u:0)+.06*H.ln*(1-T)*S(t*.29);rot('neck',lk.x*.4+.02*S(t*.8),lk.y*.45-.02*S(p)*m,0);rot('head',lk.x*.6+nod+.02*S(t*.53)-.03*m,lk.y*.55+.05*S(t*.41)*(1-m*.7)+.03*S(p)*m+sh,T*S(t*1.1)*.05+tl);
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
 if(H.profile){
  const bias=H.profile[2]*(.055+.095*T)*n1;
  E.browUpL=Math.max(0,E.browUpL+bias);
  E.browUpR=Math.max(0,E.browUpR-bias);
 }
 /* mouth */
 const own=H.lip==null&&T>.02,o=H.lip!=null?H.lip:own?T*Math.max(0,.30+.42*S(t*13)*S(t*5.3+1)+.2*S(t*21)):0,ls=H.lip!=null&&H.ls||(own?[Math.max(0,S(t*3.7))*.5*T,Math.max(0,S(t*4.9+1))*.4*T,0]:[0,0,0]),sp=Math.min(1,o*3+ls[0]+ls[1]);
 E.smile*=1-.45*Math.min(1,o*1.3+ls[0]);E.press*=1-sp;E.open=Math.max(E.open*(H.lip!=null||own?.35:1),.62*o);E.round+=.85*ls[0];E.wide+=.7*ls[1];E.press+=.55*ls[2];if(sp>.05)E.part+=.35*sp;
 const kf=Math.min(1,dt*(H.fe&&H.fe.k==='joy'?9:6)||1),km=Math.min(1,dt*26||1);for(const u of UN){const q=u==='open'||u==='round'||u==='wide'||u==='press'||u==='part'?km:kf;X[u]=mix(X[u]||0,E[u],q)}
 if(H.expression)H.expression.set(cl((X.browUpL+X.browUpR)*.5,0,1),cl(X.smile,0,1));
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
function hairs(H,d,k=1){if(H.selectHead)H.selectHead(d);if(H.detail)H.detail.value=1-THREE.MathUtils.smoothstep(d,1.5,4.5);if(!H.rib)return;const n=Math.round(clampU(1.12-d*.09)*k*20)/20;if(H.rn===n)return;H.rn=n;for(const o of H.rib){o.visible=n>.05;o.castShadow=n>.5;o.geometry.setDrawRange(0,o.geometry.userData.step*Math.floor(o.userData.n/o.geometry.userData.step*n))}}
const clampU=x=>Math.max(.12,Math.min(1,x));
