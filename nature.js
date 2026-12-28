/* Sky, sea, ground, trees. The ground, rock, bark, leaves and grass use photo textures from pics.js; tree shapes come from trees.js. */
const Nature=(()=>{
const SEA=-2,SUN=new THREE.Vector3(-.72,.52,.10).normalize();
const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
/* ---- one repeating noise picture: height, grain, and the two slopes ---- */
const noiseTex=(()=>{const N=256,H=new Float32Array(N*N),G=new Float32Array(N*N),R=rng(7);
 const add=(A,c,a)=>{const g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=R();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*c,v=y/N*c,i=u|0,j=v|0;let f=u-i,h=v-j;f=f*f*(3-2*f);h=h*h*(3-2*h);const i1=(i+1)%c,j1=(j+1)%c;A[y*N+x]+=a*((g[j*c+i]*(1-f)+g[j*c+i1]*f)*(1-h)+(g[j1*c+i]*(1-f)+g[j1*c+i1]*f)*h)}};
 add(H,4,.36);add(H,8,.26);add(H,16,.17);add(H,32,.11);add(H,64,.07);add(H,128,.03);add(G,64,.4);add(G,128,.6);
 const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],dy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x];d[i*4]=Math.min(255,Math.max(0,(H[i]-.5)*1.5+.5)*255);d[i*4+1]=G[i]*255;d[i*4+2]=Math.min(255,Math.max(0,dx*3+.5)*255);d[i*4+3]=Math.min(255,Math.max(0,dy*3+.5)*255)}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const wind={value:0},busy=[];
/* a photo from pics.js as a texture */
const photo=(n,rep=true,srgb=true)=>{const t=new THREE.Texture(),i=new Image();busy.push(new Promise(y=>{i.onload=()=>{t.image=i;t.format=/^data:image.jpeg/.test(PICS[n])?THREE.RGBFormat:THREE.RGBAFormat;t.needsUpdate=true;y()};i.onerror=()=>y()}));i.src=PICS[n];if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
const PH={gA:{value:photo('ground',true,false)},gM:{value:photo('groundN',true,false)},rA:{value:photo('rock',true,false)},rM:{value:photo('rockN',true,false)}};
/* How awake every island is. uI: [middle, radius, 0 asleep .. 1 awake, how far the wave of colour has come]; uP: the same for the tall islands far away */
const AL={I:{value:Array.from({length:10},()=>new THREE.Vector4(9999,1,1,0))},P:{value:1},W:{value:0}/* how wet the ground is */};
const WAKE=`uniform vec4 uI[10];uniform float uP,uW;
float awake(vec3 w){if(abs(w.x)>26.)return uP;float a=-1.;for(int i=0;i<10;i++){vec4 q=uI[i];if(abs(-w.z-q.x)<q.y+3.5)a=max(q.z,1.-smoothstep(q.w-1.6,q.w+.4,distance(vec2(w.x,-w.z),vec2(0.,q.x+q.y))));}return a<0.?uP:a;}
vec3 quiet(vec3 c,float a){float l=dot(c,vec3(.3,.59,.11));return mix(mix(vec3(l)*vec3(.84,.87,.88),c,.44),c,a);}
`,wakeU=s=>{s.uniforms.uI=AL.I;s.uniforms.uP=AL.P;s.uniforms.uW=AL.W};
const PHEAD=WAKE+`uniform sampler2D gA,gM,rA,rM;vec3 lin(vec3 c){return c*c*(.3*c+.7);}
vec3 wt(vec3 n){vec3 w=pow(abs(n),vec3(5.));return w/(w.x+w.y+w.z);}
vec3 rockA(vec3 p,vec3 n,float s){p*=s;${LITE?'n=abs(n);return lin(texture2D(rA,n.y>.6?p.xz:n.x>n.z?p.zy:p.xy).rgb);':'vec3 w=wt(n);return lin(texture2D(rA,p.zy).rgb*w.x+texture2D(rA,p.xz).rgb*w.y+texture2D(rA,p.xy).rgb*w.z);'}}
vec3 rockN(vec3 p,vec3 n,float s,float k){vec3 w=wt(n);p*=s;vec2 a=texture2D(rM,p.zy).xy*2.-1.,b=texture2D(rM,p.xz).xy*2.-1.,c=texture2D(rM,p.xy).xy*2.-1.;return normalize(n+k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z));}
`,usePhotos=s=>{Object.assign(s.uniforms,PH);wakeU(s)};
/* ---- a surface with grain and small bumps. own:true makes the grain move with the thing ---- */
function surf(color,o={}){const m=new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),roughness:o.rough===undefined?.85:o.rough,metalness:o.metal||0,side:o.side||THREE.FrontSide,vertexColors:!!o.vc,...(o.more||{})});if(o.glow){m.emissive=new THREE.Color(color).convertSRGBToLinear();m.emissiveIntensity=o.glow}
 m.onBeforeCompile=s=>{s.uniforms.tN={value:noiseTex};s.uniforms.uT=wind;
  s.vertexShader='varying vec3 vW,vWN;uniform float uT;\n'+(o.head||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n${o.vert||''}`).replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 w=vec4(transformed,1.);vec3 wn=objectNormal;
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;wn=mat3(instanceMatrix)*wn;
   #endif
   vW=${o.own?'w.xyz':'(modelMatrix*w).xyz'};vWN=normalize(${o.own?'wn':'mat3(modelMatrix)*wn'});${o.vert2||''}}`);
  s.fragmentShader='varying vec3 vW,vWN;uniform sampler2D tN;uniform float uT;\n'+(o.fhead||'')+`
${LITE?'vec4 tri(vec3 p,vec3 n){n=abs(n);return texture2D(tN,n.y>.6?p.xz:n.x>n.z?p.zy:p.xy);}':'vec4 tri(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(tN,p.zy)*w.x+texture2D(tN,p.xz)*w.y+texture2D(tN,p.xy)*w.z;}'}
vec3 triN(vec3 p,vec3 n,float k){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec2 a=texture2D(tN,p.zy).ba-.5,b=texture2D(tN,p.xz).ba-.5,c=texture2D(tN,p.xy).ba-.5;return normalize(n-k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z));}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec3 gN=normalize(vWN);vec4 tx=tri(vW*${(o.scale||.35).toFixed(3)},gN);${o.col||`diffuseColor.rgb*=1.+${(o.amt===undefined?.5:o.amt).toFixed(2)}*(tx.r-.5)+${((o.amt===undefined?.5:o.amt)*.5).toFixed(2)}*(tx.g-.5);`}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(tx.r-.5)*.25,.04,1.);${o.rcol||''}`)
   .replace('#include <normal_fragment_maps>',o.nobump?'':`{vec3 bn=${o.norm||`triN(vW*${(o.scale||.35).toFixed(3)},gN,${(o.bump===undefined?1.2:o.bump).toFixed(2)})`};vec3 d=${o.own?'mat3(modelViewMatrixF)*(bn-gN)':'mat3(viewMatrix)*(bn-gN)'};normal=normalize(normal+d);}`);
  if(o.own){s.uniforms.mvF={value:null};s.fragmentShader=s.fragmentShader.replace('mat3(modelViewMatrixF)','mat3(viewMatrix)')}
  if(o.after)o.after(s)};
 m.customProgramCacheKey=()=>'n'+JSON.stringify([o.own,o.vert,o.vert2,o.col,o.scale,o.amt,o.bump,o.rcol,o.head,o.nobump,o.norm]);return m}

/* ---- sky ---- */
const SKY=`uniform float uDusk;uniform vec3 uSun;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 skyCol(vec3 d){float h=max(d.y,0.);float sd=max(dot(d,uSun),0.);
 vec3 day=mix(vec3(.56,.75,.88),vec3(.045,.20,.56),pow(clamp(h*1.25,0.,1.),.52));day+=vec3(1.,.78,.5)*(pow(sd,900.)*18.+pow(sd,40.)*.35+pow(sd,6.)*.10);
 vec3 dsk=mix(vec3(1.0,.60,.36),vec3(.08,.13,.32),pow(clamp(h*1.5,0.,1.),.5));dsk+=vec3(1.,.5,.2)*pow(1.-h,12.)*.2;
 vec3 c=mix(day,dsk,uDusk);
 if(d.y>.012){vec2 p=d.xz/(d.y+.13)*1.05+vec2(3.7,1.2);float n=fb(p),m=fb(p+uSun.xz*.22);float a=smoothstep(.47,.74,n);float lit=clamp(.62+(n-m)*3.4,0.,1.);
  vec3 cl=mix(mix(vec3(.50,.57,.66),vec3(1.18,1.13,1.06),lit),mix(vec3(.30,.25,.36),vec3(1.12,.66,.46),lit),uDusk);cl+=vec3(1.,.8,.5)*pow(sd,18.)*.5*(1.-a);a*=smoothstep(.012,.16,d.y);c=mix(c,cl,a*.94);
  float cir=smoothstep(.45,.95,fb(p*vec2(.5,2.6)+9.))*.35*smoothstep(.1,.5,d.y);c=mix(c,mix(vec3(1.),vec3(1.,.72,.58),uDusk),cir);}
 float az=atan(d.x,-d.z);for(int k=0;k<3;k++){float f=float(k),r=.018+.05*(1.-f*.28)*fb(vec2(cos(az),sin(az))*(2.6+f*1.7)+f*17.)*1.7-.012*f;vec3 mc=mix(mix(vec3(.50,.63,.74),vec3(.30,.44,.50),f*.4),vec3(.46,.33,.38)-.07*f,uDusk);c=mix(c,mc,smoothstep(.0025,-.0025,d.y-r)*(.72+.1*f));}
 return c;}`;
function sky(ren,scene){
 const big=ren.capabilities.maxTextureSize>=4096&&!matchMedia('(pointer:coarse)').matches,W=big?2048:1024,rt=[0,1].map(()=>new THREE.WebGLRenderTarget(W,W/2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,wrapS:THREE.RepeatWrapping}));
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{uDusk:{value:0},uSun:{value:SUN}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;${SKY}void main(){float a=(u.x-.5)*6.28318,b=(u.y-.5)*3.14159;vec3 d=vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b));gl_FragColor=vec4(sqrt(clamp(skyCol(d)/4.,0.,1.)),1.);}`}));q.frustumCulled=false;
 const s=new THREE.Scene,c=new THREE.Camera;s.add(q);const oe=ren.outputEncoding;ren.outputEncoding=THREE.LinearEncoding;rt.forEach((t,i)=>{q.material.uniforms.uDusk.value=i;ren.setRenderTarget(t);ren.render(s,c)});ren.setRenderTarget(null);ren.outputEncoding=oe;
 const U={a:{value:rt[0].texture},b:{value:rt[1].texture},k:{value:0},dw:{value:0},nt:{value:0},rn:{value:0},sun:{value:SUN}},get=`uniform sampler2D a,b;uniform float k,dw,nt,rn;/* sunrise, for the opening film */vec3 dawn(vec3 d,vec3 p){float h=max(d.y,0.),s=max(dot(d,normalize(vec3(-.34,.075,-1.))),0.),l=dot(p,vec3(.333)),w=clamp(1.-(p.b-p.r)*1.9,0.,1.)*smoothstep(.03,.16,h);vec3 g=mix(mix(vec3(1.20,.56,.26),vec3(.82,.50,.54),smoothstep(0.,.17,h)),vec3(.17,.30,.58),smoothstep(.09,.62,h));g=mix(g,vec3(1.18,.66,.54)*(.45+.62*l),w*.75);return g+vec3(1.,.58,.24)*(pow(s,1400.)*16.+pow(s,60.)*.8+pow(s,7.)*.32);}float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
/* night: the same clouds in moonlight, stars, and a moon where the sun was */
vec3 nightS(vec3 d,vec3 p){float h=max(d.y,0.),cl=clamp(1.-(p.b-p.r)*1.9,0.,1.)*smoothstep(.02,.14,h),l=dot(p,vec3(.333)),m=max(dot(d,normalize(vec3(${[SUN.x,SUN.y,SUN.z].map(v=>v.toFixed(4)).join(',')}))),0.);vec3 c=mix(vec3(.050,.082,.150),vec3(.010,.018,.052),smoothstep(0.,.5,h));c+=vec3(.05,.06,.09)*cl*(.3+l);
 float st=0.;for(int i=0;i<2;i++){vec3 q=d*(i<1?70.:130.),f=floor(q);float r=hs(f);if(r>.965)st+=smoothstep(.32,.0,length(fract(q)-.5))*(r-.965)*28.;}
 float mw=exp(-pow(dot(d,normalize(vec3(.7,.45,.35)))*3.6,2.));c+=(st*(1.+mw)*vec3(.80,.88,1.)+mw*vec3(.020,.020,.036))*(1.-cl*.85)*smoothstep(.0,.12,h);
 return c+vec3(.62,.74,1.)*(pow(m,900.)*.5+pow(m,24.)*.10)+vec3(1.25,1.22,1.08)*smoothstep(.99962,.99972,m);}
vec3 rainS(vec3 d,vec3 p){float h=max(d.y,0.),l=dot(p,vec3(.333));return mix(vec3(.56,.62,.66),vec3(.26,.30,.35),smoothstep(0.,.75,h))*(.74+.5*clamp(l*.6,0.,1.));}
vec3 skyT(vec3 d){vec2 u=vec2(atan(d.x,-d.z)/6.28318+.5,asin(clamp(d.y,-1.,1.))/3.14159+.5);vec3 p=texture2D(a,u).rgb,q=texture2D(b,u).rgb;vec3 c=mix(p*p,q*q,k)*4.;if(nt>0.)c=mix(c,nightS(d,p*p*4.),nt);if(rn>0.)c=mix(c,rainS(d,p*p*4.),rn);return dw>0.?mix(c,dawn(d,p*p*4.),dw):c;}`;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${get}void main(){gl_FragColor=vec4(skyT(normalize(d)),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));dome.frustumCulled=false;dome.renderOrder=LITE?5:-5;/* on phones the sky fills only the part that nothing else covers */scene.add(dome);
 // soft light from the whole sky
 const pm=new THREE.PMREMGenerator(ren),es=new THREE.Scene,em=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,toneMapped:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${get}void main(){vec3 n=normalize(d);vec3 c=skyT(vec3(n.x,abs(n.y),n.z));if(n.y<0.)c=mix(c*.5,vec3(.12,.17,.13),smoothstep(0.,-.3,n.y));gl_FragColor=vec4(min(c*vec3(.86,.80,.72),vec3(3.)),1.);
#include <encodings_fragment>
}`}));es.add(em);/* the light of each weather is made one time, when it is first needed */
 const env={},kinds={day:[0,0,0],sunset:[1,0,0],night:[0,1,0],rain:[0,0,1]},envOf=n=>{if(env[n])return env[n];const K=[U.k,U.nt,U.rn,U.dw],o=K.map(u=>u.value);U.dw.value=0;kinds[n].forEach((v,i)=>K[i].value=v);env[n]=pm.fromScene(es,.02,.1,100).texture;K.forEach((u,i)=>u.value=o[i]);return env[n]};scene.environment=envOf('day');
 return{dome,U,get,envOf}}

/* ---- sea for phones: two waves, the six nearest islands, and a simple mirror of the sky ---- */
const seaLite=S=>({fragmentShader:`varying vec3 w;uniform sampler2D tN;uniform float t;uniform vec3 isl[15];uniform vec3 fogC,sun;uniform float k,nt,rn;
 void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;vec4 a=texture2D(tN,p*.13+vec2(-t*.021,t*.017)),b=texture2D(tN,p.yx*.41+vec2(t*.05,-t*.037));
 float far=1./(1.+D*.012);vec2 g=((a.ba-.5)*1.3+(b.ba-.5)*.6)*.62*far;vec3 N=normalize(vec3(g.x,1.,g.y));
 float d=1e4;for(int i=0;i<6;i++)d=min(d,distance(p,isl[i].xy)-isl[i].z);
 float wob=(a.r-.5)*4.,sh=smoothstep(13.,-1.,d+wob);
 vec3 deep=mix(vec3(.006,.085,.135),vec3(.018,.022,.06),k),shal=mix(vec3(.05,.42,.40),vec3(.10,.10,.13),k);vec3 c=mix(deep,shal,sh*sh);c+=vec3(.22,.20,.12)*smoothstep(2.6,-.6,d+wob*.25)*(1.-k*.7);c*=(1.-.86*nt)*(1.-.35*rn);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);float h=clamp(abs(R.y),0.,1.);
 vec3 zen=mix(mix(vec3(.16,.36,.66),vec3(.16,.18,.34),k),mix(vec3(.012,.022,.058),vec3(.30,.34,.38),rn),max(nt,rn));c=mix(c,mix(fogC,zen,smoothstep(0.,.5,h)),clamp(F,0.,.92));
 c+=mix(vec3(1.,.9,.7)*4.,vec3(.6,.75,1.)*1.4,nt)*pow(max(dot(R,sun),0.),180.)*(1.-k)*(1.-rn);
 float ed=d+(b.r-.5)*1.4,foam=smoothstep(.9,.1,abs(ed-.4))*.9+smoothstep(.45,.0,abs(ed-2.2-.5*sin(t*.7)))*.45;c=mix(c,mix(vec3(.93,.97,.98),vec3(.6,.4,.4),k)*(1.-.80*nt)*(1.-.3*rn),clamp(foam*smoothstep(.36,.62,b.g*.6+a.r*.45),0.,1.));
 c=mix(c,fogC,1.-exp(-pow(D*.0036,1.7)));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
/* ---- sea ---- */
function sea(scene,S){const isl=Array.from({length:15},()=>new THREE.Vector3(0,9999,1));
 const m=new THREE.ShaderMaterial({uniforms:{...S.U,tN:{value:noiseTex},t:wind,isl:{value:isl},fogC:{value:new THREE.Color}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 w;uniform sampler2D tN;uniform float t;uniform vec3 isl[15];uniform vec3 fogC,sun;${S.get}
 void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;
 vec2 g=(texture2D(tN,p*.045+vec2(t*.011,t*.007)).ba-.5)*1.1+(texture2D(tN,p.yx*.13+vec2(-t*.021,t*.017)).ba-.5)*.8+(texture2D(tN,p*.41+vec2(t*.05,-t*.037)).ba-.5)*.5;
 float far=1./(1.+D*.012);vec3 N=normalize(vec3(g.x*.62*far,1.,g.y*.62*far));
 float d=1e4;for(int i=0;i<15;i++){float q=length(p-isl[i].xy)-isl[i].z;d=min(d,q);}
 float wob=(texture2D(tN,p*.05).r-.5)*5.;float sh=smoothstep(13.,-1.,d+wob);
 vec3 deep=mix(vec3(.006,.085,.135),vec3(.018,.022,.06),k),shal=mix(vec3(.05,.42,.40),vec3(.10,.10,.13),k);vec3 body=mix(deep,shal,sh*sh);body+=vec3(.22,.20,.12)*smoothstep(2.6,-.6,d+wob*.25)*(1.-k*.7);body*=(1.-.86*nt)*(1.-.35*rn);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;vec3 c=mix(body,min(skyT(normalize(R)),vec3(2.5)),clamp(F,0.,.92));
 float sp=pow(max(dot(normalize(R),sun),0.),260.);c+=mix(vec3(1.,.9,.7)*5.,vec3(.6,.75,1.)*1.6,nt)*sp*(1.-k)*(1.-rn);
 float f1=texture2D(tN,p*.35+vec2(t*.03,0.)).r,f2=texture2D(tN,p*.9-vec2(0.,t*.05)).g;float ed=d+(f1-.5)*1.4;
 float foam=smoothstep(.9,.1,abs(ed-.4))*.9+smoothstep(.45,.0,abs(ed-2.2-.5*sin(t*.7)))*.45;c=mix(c,mix(vec3(.93,.97,.98),vec3(.6,.4,.4),k)*(1.-.80*nt)*(1.-.3*rn),clamp(foam*smoothstep(.36,.62,f2*.6+f1*.45),0.,1.));
 float crest=smoothstep(.72,.86,texture2D(tN,p*.06+vec2(t*.013,t*.008)).r)*smoothstep(.55,.75,f2);c=mix(c,vec3(.85),crest*.35*(1.-k)*(1.-.9*nt));
 c=mix(c,fogC,1.-exp(-pow(D*.0036,1.7)));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
 if(LITE)Object.assign(m,seaLite(S));const o=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),m);if(LITE)o.renderOrder=4;o.rotation.x=-Math.PI/2;o.position.y=SEA;scene.add(o);return{o,m,isl}}

/* ---- islands ---- */
const fbm=(x,y,s)=>Math.sin(x*1.7+s)*.5+Math.sin(x*3.9-y*1.3+s*2.1)*.28+Math.sin(x*8.3+y*2.9+s*3.7)*.14+Math.sin(x*17+y*6.1+s)*.08;
/* the ground for phones: the same colours from 4 photo look-ups for each pixel, not 25 */
const groundLite=()=>surf('#ffffff',{scale:.23,head:'attribute vec3 isle;varying vec3 vI;varying float vAk;'+WAKE,vert2:'vI=isle;vAk=awake(vW);',fhead:'varying vec3 vI;varying float vAk;'+PHEAD,after:usePhotos,
 col:`vec4 t2=texture2D(tN,vW.xz*.047+vW.y*.031);float flat_=smoothstep(.62,.86,gN.y),hSea=vW.y+2.;
 vec3 ph=lin(texture2D(gA,vW.xz*.31).rgb);float pl=dot(ph,vec3(.3,.6,.1));
 vec3 gr=ph*mix(vec3(.42,.62,.34),vec3(.80,.92,.55),clamp(t2.r*1.5-.3+(tx.r-.5)*.5,0.,1.));
 vec3 dirt=mix(vec3(.75,.52,.33),vec3(1.05,.80,.55),tx.r)*(pl*1.55+.03);vec3 sand=(.62+1.5*pl)*mix(vec3(.56,.43,.27),vec3(.72,.58,.39),tx.r)*(.86+.28*tx.g);
 gr=mix(gr,sand,vI.z*smoothstep(.25,.55,tx.r+t2.r*.6));
 float path=smoothstep(1.25,.75,abs(vW.x)+(tx.r-.5)*1.5)*step(.5,vI.y);vec3 topc=mix(gr,mix(dirt,sand,vI.z),path*.9);
 vec3 rock=rockA(vW,gN,.12)*mix(vec3(.62,.50,.38),vec3(1.28,1.06,.82),clamp(t2.r*1.5-.25+(tx.r-.5)*.5,0.,1.))*1.12;
 rock=mix(rock,gr*1.15,smoothstep(.52,.75,t2.r+gN.y*.45)*.75);rock=mix(rock,vec3(.07,.075,.06),smoothstep(1.1,.1,hSea)*.65);
 vec3 lowc=mix(sand,rock,smoothstep(.6,2.2,hSea+(tx.r-.5)*2.));diffuseColor.rgb=mix(rock,mix(lowc,topc,step(.5,vI.y)),flat_);
 diffuseColor.rgb*=mix(1.,.55,smoothstep(.0,-3.,vI.x)*smoothstep(-9.,-2.,vI.x)*(1.-flat_));diffuseColor.rgb=quiet(diffuseColor.rgb,vAk)*(1.-.34*uW);`});
const ground=LITE?groundLite():surf('#ffffff',{scale:.23,bump:1.7,rough:.95,head:'attribute vec3 isle;varying vec3 vI;',vert2:'vI=isle;',fhead:'varying vec3 vI;'+PHEAD,after:usePhotos,norm:`normalize(mix(rockN(vW,gN,.17,1.5),normalize(gN+vec3((texture2D(gM,vW.xz*.31).xy*2.-1.)*1.5,0.).xzy),flat_))`,
 col:`vec4 t2=tri(vW*.047,gN),t3=tri(vW*1.3,gN);float flat_=smoothstep(.62,.86,gN.y),hSea=vW.y+2.;
 vec3 ph=lin(mix(texture2D(gA,vW.xz*.31).rgb,texture2D(gA,vW.zx*.113+.37).rgb,smoothstep(.35,.65,t2.r)));float pl=dot(ph,vec3(.3,.6,.1));
 vec3 gr=ph*mix(vec3(.42,.62,.34),vec3(.80,.92,.55),clamp(t2.r*1.5-.3+(tx.r-.5)*.5,0.,1.));
 vec3 dirt=mix(vec3(.75,.52,.33),vec3(1.05,.80,.55),tx.r)*(pl*1.55+.03);vec3 sand=(.62+1.5*pl)*mix(vec3(.56,.43,.27),vec3(.72,.58,.39),tx.r)*(.86+.28*t3.g);
 gr=mix(gr,sand,vI.z*smoothstep(.25,.55,tx.r+t2.r*.6));
 float path=smoothstep(1.25,.75,abs(vW.x)+(tx.r-.5)*1.5)*step(.5,vI.y);vec3 topc=mix(gr,mix(dirt,sand,vI.z),path*.9);
 float st=texture2D(tN,vec2(vW.y*.16+t2.r*.25,.3+vI.y*.1)).r;vec3 rock=mix(rockA(vW,gN,.17),rockA(vW+7.3,gN,.061),.42)*mix(vec3(.62,.50,.38),vec3(1.28,1.06,.82),clamp(st*1.5-.25+(tx.r-.5)*.5,0.,1.))*1.12;
 rock=mix(rock,gr*1.15,smoothstep(.52,.75,t2.r+gN.y*.45)*.75);rock=mix(rock,vec3(.07,.075,.06),smoothstep(1.1,.1,hSea)*.65);
 vec3 lowc=mix(sand,rock,smoothstep(.6,2.2,hSea+(tx.r-.5)*2.));diffuseColor.rgb=mix(rock,mix(lowc,topc,step(.5,vI.y)),flat_);
 float ao=mix(1.,.55,smoothstep(.0,-3.,vI.x)*smoothstep(-9.,-2.,vI.x)*(1.-flat_));diffuseColor.rgb*=ao;diffuseColor.rgb=quiet(diffuseColor.rgb,awake(vW))*(1.-.34*uW);`,rcol:'roughnessFactor=mix(roughnessFactor,.34+.3*tx.g,uW*flat_);'});
function isle(parent,x,s,y,r,seed,sand=0,seg=112){const h=y-SEA,rows=[];for(const q of[0,.35,.7,.9,.985])rows.push([q*r,0,1]);rows.push([r*1.004,-.12,1],[r*.998,-.4,0]);const n=Math.max(8,Math.min(30,Math.round(h*1.3)+6));for(let i=1;i<=n;i++)rows.push([0,-.4-(h-.7)*i/n,2+i/n]);rows.push([0,-h-.15,9],[0,-h-.9,10],[0,-h-3,11]);
 const pos=[],iv=[],idx=[];rows.forEach(([q,dy,k],j)=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,ca=a;let R=q,Y=y+dy;if(k>=2){const t=k>=9?1:k-2,ov=Math.sin(Math.min(1,t*1.2)*Math.PI)*.10;R=r*(1-ov)-(.45+.45*fbm(ca*2,dy*.35,seed)+.35*Math.abs(Math.sin(dy*1.1+seed+Math.sin(ca*3))))*Math.min(1,t*5)*(r>6?1:.4);if(t>.62)R+=Math.pow((t-.62)/.38,2)*r*.16;if(k===9)R+=.8;if(k===10)R+=2.8+fbm(ca*2,1,seed);if(k===11)R+=6}else if(k===1)Y+=q>r*.2&&q<r*.95?.035*fbm(ca*3,q,seed)-.03:-.012;
   pos.push(x+Math.sin(a)*R,Y,-s-Math.cos(a)*R);iv.push(dy,k<=1?1:0,sand)}});
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const g=new THREE.BufferGeometry;g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('isle',new THREE.Float32BufferAttribute(iv,3));g.computeVertexNormals();
 const N=g.attributes.normal;for(let j=0;j<rows.length;j++){const a=j*(seg+1),b=a+seg;for(const k of['X','Y','Z']){const v=(N['get'+k](a)+N['get'+k](b))/2;N['set'+k](a,v);N['set'+k](b,v)}}
 const m=new THREE.Mesh(g,ground);if(LITE)m.renderOrder=3;/* the ground after the things that stand on it */m.receiveShadow=true;m.castShadow=r<30;parent.add(m);return m}

/* ---- pictures for leaves and grass ---- */
function pic(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
const leafPic=(cols,n,seed,sz=1)=>pic(256,256,(q)=>{const R=rng(seed);for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*98,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;q.save();q.translate(x,y);q.rotate(R()*6.28);const c=cols[R()*cols.length|0];q.fillStyle=c;const l=(15+R()*12)*sz,w=l*.36;q.beginPath();q.moveTo(-l,0);q.quadraticCurveTo(0,-w*1.6,l,0);q.quadraticCurveTo(0,w*1.6,-l,0);q.fill();q.strokeStyle='rgba(255,255,220,.22)';q.lineWidth=1;q.beginPath();q.moveTo(-l,0);q.lineTo(l,0);q.stroke();q.restore()}});
const grassPic=pic(256,128,(q)=>{const R=rng(5);for(let i=0;i<64;i++){const f=(R()+R()+R())/1.5-1,x=128+f*62,h=(46+R()*78)*(1-.35*Math.abs(f)),l=f*62+(R()-.5)*46,w=2+R()*2.2,g=q.createLinearGradient(0,128,0,128-h);g.addColorStop(0,'#6f6f3a');g.addColorStop(.3,'#4d6420');g.addColorStop(.65,['#5d7a26','#6d8a30','#4f6d22'][R()*3|0]);g.addColorStop(1,['#a9b858','#8fa845','#c2bd6a'][R()*3|0]);q.fillStyle=g;q.beginPath();q.moveTo(x-w,128);q.quadraticCurveTo(x-w*.4+l*.3,128-h*.6,x+l,128-h);q.quadraticCurveTo(x+w+l*.3,128-h*.55,x+w,128);q.fill()}});
const frondPic=pic(128,512,(q)=>{q.strokeStyle='#8a9a4a';q.lineWidth=6;q.beginPath();q.moveTo(64,512);q.lineTo(64,8);q.stroke();const R=rng(3);for(let y=500;y>8;y-=7){const l=62*Math.min(1,(y/70))*(.86+R()*.14)*Math.min(1,(520-y)/60+.25);for(const s of[-1,1]){q.fillStyle=['#3f6d24','#4d7f2b','#5c8f35'][R()*3|0];q.beginPath();q.moveTo(64,y);q.quadraticCurveTo(64+s*l*.6,y-10,64+s*l,y-34);q.quadraticCurveTo(64+s*l*.5,y-1,64,y+6);q.fill()}}});
/* leaves and trunks between the camera and the person it looks at, or very near the camera, dissolve into small dots */
const CLEAR={e:{value:new THREE.Vector3},f:{value:new THREE.Vector3},on:{value:0}};
function clearSight(s){s.uniforms.cE=CLEAR.e;s.uniforms.cF=CLEAR.f;s.uniforms.cOn=CLEAR.on;s.vertexShader='varying vec3 vCl;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;
 #endif
 vCl=(modelMatrix*q).xyz;}`);s.fragmentShader='uniform vec3 cE,cF;uniform float cOn;varying vec3 vCl;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
 if(cOn>.5){vec3 a=cF-cE,b=vCl-cE;float t=dot(b,a)/max(dot(a,a),.01),k=smoothstep(1.,2.6,length(b));if(t>0.&&t<.97)k=min(k,smoothstep(.5,1.25,length(b-a*t)));if(k<.98&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k*.92)discard;}`)}
function leafMat(map,sway,o={}){const m=new THREE.MeshStandardMaterial({map,alphaTest:.45,side:THREE.DoubleSide,roughness:.75,color:o.color||0xffffff});m.onBeforeCompile=s=>{s.uniforms.uT=wind;wakeU(s);if(!o.grass&&!o.bloom)clearSight(s);s.vertexShader='uniform float uT;varying float vAw;\n'+WAKE+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=vec3(instanceMatrix[3]);
 #endif
 vAw=awake((modelMatrix*vec4(ip,1.)).xyz);${o.bloom?'transformed*=vAw*(1.+.35*sin(vAw*3.1416));':o.grass?'transformed.y*=.6+.4*vAw;':''}
 float w=${sway};transformed.x+=w*(sin(uT*1.6+ip.x*.7+ip.z*.5+position.y*.6)+.5*sin(uT*3.7+ip.z*1.9+position.x*2.));transformed.z+=w*.6*cos(uT*1.3+ip.x+position.y*.5);}`);
 s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','').replace('#include <alphatest_fragment>','diffuseColor.rgb=quiet(diffuseColor.rgb,vAw);\n#include <alphatest_fragment>').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${(o.glow||.10).toFixed(2)};`);
 s.fragmentShader='varying float vAw;\n'+WAKE+s.fragmentShader;
 if(o.grass){s.vertexShader='varying vec4 vG;\n'+s.vertexShader.replace('#include <project_vertex>','vG=vec4(instanceMatrix[3].xyz,position.y);\n#include <project_vertex>');s.fragmentShader='varying vec4 vG;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float h=clamp(vG.w/.6,0.,1.),v=fract(sin(dot(floor(vG.xz*3.),vec2(12.99,78.23)))*43758.5),q=sin(vG.x*.31)*sin(vG.z*.27)*.5+.5;diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.75))*mix(vec3(.13,.17,.04),mix(vec3(.22,.40,.07),vec3(.50,.58,.17),clamp(q*.6+v*.45-.15,0.,1.)),h);}')}
 if(o.up&&LITE)s.vertexShader=s.vertexShader.replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\ntransformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normalize(transformedNormal)*.25);');
 if(LITE)s.fragmentShader=s.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*(\w+)\s*:\s*\w+/g,'$1');/* both sides of a leaf get the same light */
 if(o.up)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.25);')};m.customProgramCacheKey=()=>'l'+sway+(o.up||'')+(o.glow||'')+(o.grass||'')+(o.bloom||'');return m}
const depth=map=>new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.45});
function join(gs){const o={position:[],normal:[],uv:[]},idx=[];let n=0;for(const g0 of gs){const g=g0;for(const k in o)o[k].push(...g.attributes[k].array);if(g.index)for(const i of g.index.array)idx.push(i+n);else for(let i=0;i<g.attributes.position.count;i++)idx.push(i+n);n+=g.attributes.position.count}const g=new THREE.BufferGeometry;g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(o.position,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.normal,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));return g}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const limb=(pts,r0,r1,seg=8,n=9)=>{const c=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(c,n,1,seg),a=g.attributes.position,q=V();for(let i=0;i<a.count;i++){const t=Math.floor(i/(seg+1))/n;c.getPointAt(t,q);const r=(r0+(r1-r0)*Math.pow(t,.7))*(1+.12*Math.sin(i*2.3));a.setXYZ(i,q.x+(a.getX(i)-q.x)*r,q.y+(a.getY(i)-q.y)*r,q.z+(a.getZ(i)-q.z)*r)}g.computeVertexNormals();return g};
function broad(seed){const R=rng(seed),wood=[],leaf=[],tips=[];const fl=[];for(let i=0;i<5;i++){const a=i*1.257+.4;fl.push(limb([V(Math.sin(a)*.55,-.15,Math.cos(a)*.55),V(Math.sin(a)*.24,.15,Math.cos(a)*.24),V(0,.7,0)],.12,.08,6,5))}
 wood.push(limb([V(0,-.2,0),V(.06,.9,.05),V(-.08,1.8,.02),V(.05,2.7,0)],.27,.16),...fl);
 for(let i=0;i<7;i++){const a=i*.9+R(),l=1.3+R()*.8,y=1.7+R()*.9,up=.75+R()*.7,e=V(Math.sin(a)*l,y+up+.35,Math.cos(a)*l);wood.push(limb([V(0,y,0),V(Math.sin(a)*l*.5,y+up*.45,Math.cos(a)*l*.5),e],.10,.035,6,6));tips.push([e,.85+R()*.3])}tips.push([V(0,3.9,0),1.15],[V(.35,3.4,-.3),1.]);
 const pos=[],nor=[],uv=[],idx=[],ctr=V(0,3,0),n=V(),u=V(),w=V();for(const[c,r]of tips)for(let i=0;i<34;i++){const d=V(R()-.5,(R()-.42),R()-.5).normalize(),p=c.clone().addScaledVector(d,r*(.45+.55*R()));p.y=c.y+(p.y-c.y)*.72;n.set(R()-.5,R()-.5,R()-.5).normalize();u.crossVectors(n,V(0,1,.01)).normalize();w.crossVectors(n,u);const s=.42+R()*.26,o=p.clone().sub(ctr).normalize().multiplyScalar(.75).add(d.multiplyScalar(.5)).normalize(),b=pos.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(p.x+(u.x*x+w.x*y)*s,p.y+(u.y*x+w.y*y)*s,p.z+(u.z*x+w.z*y)*s);nor.push(o.x,o.y,o.z);uv.push(x/2+.5,y/2+.5)}idx.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new THREE.BufferGeometry;g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return[join(wood),g]}
function palm(){const wood=[limb([V(0,-.3,0),V(.15,1.4,0),V(.5,3.2,.05),V(1.05,5.1,.1)],.2,.11,8,16)],leaf=[],R=rng(9);for(let i=0;i<15;i++){const a=i*2.4,l=2.3+R()*.6,el=.75-i*.085,g=new THREE.PlaneGeometry(.95,1,2,8),p=g.attributes.position;for(let v=0;v<p.count;v++){const t=p.getY(v)+.5,x=p.getX(v),h=l*(Math.sin(el)*t*1.2-t*t*.95),r=l*t*(.95-.18*t);const xx=x*(1-.15*t);p.setXYZ(v,1.05+Math.sin(a)*r+Math.cos(a)*xx,5.1+h-Math.abs(x)*.45,.1+Math.cos(a)*r-Math.sin(a)*xx)}g.computeVertexNormals();const n=g.attributes.normal;for(let v=0;v<n.count;v++){const y=Math.abs(n.getY(v));n.setXYZ(v,n.getX(v)*.4,y*.6+.5,n.getZ(v)*.4)}leaf.push(g)}return[join(wood),join(leaf)]}
const bark=surf('#6d543c',{scale:.9,bump:2.2,amt:.9}),barkP=surf('#8a7358',{scale:1.1,bump:1.6,amt:.7,col:'diffuseColor.rgb*=(.65+.6*tx.r)*(.8+.3*step(.5,fract(vW.y*3.2)));'});
const L1=leafPic(['#3f6a22','#4f7d2a','#5e8c33','#39601f','#6d9a3c'],130,2,.72),L2=leafPic(['#d8391b','#e85a22','#c42a17','#f07a2c','#4f7d2a','#e0451d'],84,4),L3=leafPic(['#5a8a2c','#79a23a','#8fb347','#6b9a35'],130,8,.72);
/* the trees from trees.js: [wood, leaves, bark, leaf material, shadow material, light wood, light leaves]; the light ones are for far islands */
const unpack=([S,um,p,n,u,i])=>{const b=(x,T)=>{const q=atob(x),a=new Uint8Array(q.length);for(let k=0;k<q.length;k++)a[k]=q.charCodeAt(k);return new T(a.buffer)};const P=Float32Array.from(b(p,Int16Array),v=>v/32767*S),N=Float32Array.from(b(n,Int8Array),v=>v/127),U=Float32Array.from(b(u,Int16Array),v=>v/32767*um),g=new THREE.BufferGeometry;g.setIndex(new THREE.BufferAttribute(b(i,Uint16Array),1));g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));return g};
const barkOf=(n,m,c)=>{const M=new THREE.MeshStandardMaterial({map:photo(n),roughness:.95,color:c});if(m&&!LITE){M.normalMap=photo(m,true,false);M.normalScale.set(1.6,1.6)}M.onBeforeCompile=clearSight;M.customProgramCacheKey=()=>'bark'+(M.normalMap?1:0);return M},BK=barkOf('bark','barkN','#cdbba4'),BP=barkOf('barkP',null,'#c9b5a2');
function tree(n,pic_,bk,color,glow=.07){const[w,l]=TREES[n].map(unpack),p=l.attributes.position,N=l.attributes.normal,q=V();let top=0;for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));for(let i=0;i<p.count;i++){q.set(p.getX(i),(p.getY(i)-top*.52)*1.1,p.getZ(i)).normalize();N.setXYZ(i,q.x*.8+N.getX(i)*.3,q.y*.8+.18,q.z*.8+N.getZ(i)*.3)}
 const lite=l.clone(),lp=lite.attributes.position,ix=[],c=V();for(let i=0;i<lp.count;i+=4){if((i/4)%7>1)continue;c.set(0,0,0);for(let k=0;k<4;k++)c.add(q.fromBufferAttribute(lp,i+k));c.multiplyScalar(.25);for(let k=0;k<4;k++){q.fromBufferAttribute(lp,i+k).sub(c).multiplyScalar(1.75).add(c);lp.setXYZ(i+k,q.x,q.y,q.z)}}const I=l.index.array;for(let i=0;i<I.length;i+=3)if(Math.floor(I[i]/4)%7<=1)ix.push(I[i],I[i+1],I[i+2]);lite.setIndex(ix);const lw=w.clone();lw.setIndex([...w.index.array].slice(0,Math.floor(w.index.count*.12/3)*3));
  /* n of every 14 leaf cards, each one larger */
 const part=(n,k)=>{const g=l.clone(),p=g.attributes.position,c=V(),ix=[],on=i=>{const j=Math.floor(i/4)*5%14;return j<n};for(let i=0;i<p.count;i+=4){if(!on(i))continue;c.set(0,0,0);for(let m=0;m<4;m++)c.add(q.fromBufferAttribute(l.attributes.position,i+m));c.multiplyScalar(.25);for(let m=0;m<4;m++){q.fromBufferAttribute(l.attributes.position,i+m).sub(c).multiplyScalar(k).add(c);p.setXYZ(i+m,q.x,q.y,q.z)}}for(let i=0;i<I.length;i+=3)if(on(I[i]))ix.push(I[i],I[i+1],I[i+2]);g.setIndex(ix);return g};
 const map=photo(pic_,false),sway=`.012*max(position.y-${(top*.22).toFixed(2)},0.)`;return[w,LITE?part(7,1.36):l,bk,leafMat(map,sway,{color,glow}),depth(map),lw,LITE?part(1,3):lite]}
const K={green:tree('oak','oak',BK,'#d3e0b4'),light:tree('ash','ash',BK,'#e2f0b8'),red:tree('fire','aspen',BK,'#ff9150',.12),pine:tree('pine','pine',BP,'#cfe0c4'),bush:tree('bush','ash',BK,'#c6dba0'),palm:[...palm(),barkP,leafMat(frondPic,'.012*max(position.y-3.,0.)'),depth(frondPic)]};
function plant(parent,list,far){const by={};for(const q of list)(by[q.k]=by[q.k]||[]).push(q);const d=new THREE.Object3D;for(const k in by){const[wg,lg,wm,lm,dm,lw,ll]=K[k],n=by[k].length,A=new THREE.InstancedMesh(far&&lw||wg,wm,n),B=new THREE.InstancedMesh(far&&ll||lg,lm,n);by[k].forEach((q,i)=>{d.position.set(q.x,q.y,-q.s);d.rotation.set(0,q.a||i*2.1,0);d.scale.setScalar(q.z||1);d.updateMatrix();A.setMatrixAt(i,d.matrix);B.setMatrixAt(i,d.matrix)});const box=new THREE.Box3;by[k].forEach(q=>{box.expandByPoint(V(q.x-6*(q.z||1),q.y-1,-q.s-6*(q.z||1)));box.expandByPoint(V(q.x+6*(q.z||1),q.y+11*(q.z||1),-q.s+6*(q.z||1)))});const ball=box.getBoundingSphere(new THREE.Sphere);B.customDepthMaterial=dm;for(const o of[A,B]){o.castShadow=o.receiveShadow=true;const g=new THREE.BufferGeometry;g.setIndex(o.geometry.index);for(const n in o.geometry.attributes)g.setAttribute(n,o.geometry.attributes[n]);g.boundingSphere=ball;o.geometry=g;parent.add(o)}}}
const tuft=(()=>{const gs=[];for(let i=0;i<3;i++){const g=new THREE.PlaneGeometry(.95,.82);g.translate(0,.37,0);g.rotateY(i*1.047);gs.push(g)}return join(gs)})(),tuftM=leafMat(photo('grass',false),'.07*max(position.y,0.)',{up:1,glow:.03,grass:1});
function grass(parent,x,s,y,r,n,free,seed){const R=rng(seed+3),d=new THREE.Object3D,o=new THREE.InstancedMesh(tuft,tuftM,n);let c=0;for(let i=0;i<n*3&&c<n;i++){const a=R()*6.283,q=Math.sqrt(R())*(r-.25),px=Math.sin(a)*q,ps=Math.cos(a)*q;if(Math.abs(px)<1.15+R()*.5||!free(px,ps))continue;d.position.set(x+px,y-.07,-(s+ps));d.rotation.set(0,R()*6.28,0);const k=.6+R()*.75;d.scale.set(k,k*(.6+R()*.7),k);d.updateMatrix();o.setMatrixAt(c++,d.matrix)}o.count=c;o.receiveShadow=true;o.geometry=o.geometry.clone();o.geometry.boundingSphere=new THREE.Sphere(V(x,y,-s),r+1);o.frustumCulled=false;parent.add(o);return o}
const rockG=(()=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=.82+.22*Math.sin(q.x*3.1+q.y*2)+.12*Math.sin(q.z*5.3+q.x*4.1);p.setXYZ(i,q.x*k,q.y*k*.72,q.z*k)}g.computeVertexNormals();return g})(),rockM=surf('#85786a',{scale:.5,...(LITE?{head:'varying float vAk;'+WAKE,vert2:'vAk=awake(vW);'}:{}),fhead:(LITE?'varying float vAk;':'')+PHEAD,after:usePhotos,col:`vec3 rk=rockA(vW,gN,.42);diffuseColor.rgb=mix(rk*vec3(.95,.86,.74),lin(texture2D(gA,vW.xz*.5).rgb)*vec3(.6,.8,.4),smoothstep(.72,.95,gN.y)*smoothstep(.42,.62,tx.r)*.8);diffuseColor.rgb=quiet(diffuseColor.rgb,${LITE?'vAk':'awake(vW)'});`,norm:'rockN(vW,gN,.42,1.6)'});
function rocks(parent,list){const o=new THREE.InstancedMesh(rockG,rockM,list.length),d=new THREE.Object3D;list.forEach((q,i)=>{d.position.set(q.x,q.y,-q.s);d.rotation.set(i,i*2.3,0);d.scale.setScalar(q.z);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;parent.add(o)}
/* birds */
function birds(scene){const g=new THREE.Group,m=new THREE.MeshBasicMaterial({color:'#2c3238',side:THREE.DoubleSide}),L=[];for(let i=0;i<14;i++){const b=new THREE.Group,w=s=>{const q=new THREE.BufferGeometry;q.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.12,s*.75,.05,.1,0,0,.16],3));const k=new THREE.Mesh(q,m);b.add(k);return k};b.userData={l:w(-1),r:w(1),p:i*1.7,o:V((i%5-2)*2.2,(i%3)*.9,i*1.3)};g.add(b);L.push(b)}scene.add(g);const fly=(t,c)=>{const a=t*.05;L.forEach(b=>{const u=b.userData,q=a+u.o.z*.012;b.position.set(c.x+Math.sin(q)*42+u.o.x,c.y+17+u.o.y+Math.sin(t*.4+u.p),c.z-25+Math.cos(q)*42+u.o.z);b.rotation.y=q+Math.PI/2+Math.PI;const f=Math.sin(t*7+u.p)*.55*(Math.sin(t*.5+u.p)>-.3?1:.15);u.l.rotation.z=-f;u.r.rotation.z=f})};fly.g=g;return fly}
/* joins the parts of one group that never move alone and have the same surface: fewer things to draw, the same picture */
function fuse(g,keep=[]){const by=new Map;for(const o of[...g.children]){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible||keep.includes(o)||Array.isArray(o.material))continue;const k=o.material.uuid+(o.castShadow?1:0);(by.get(k)||by.set(k,[]).get(k)).push(o)}
 for(const L of by.values()){if(L.length<2)continue;const P=[],N=[],U=[],I=[];let n=0;for(const o of L){o.updateMatrix();const q=o.geometry.clone().applyMatrix4(o.matrix),a=q.attributes;P.push(...a.position.array);N.push(...a.normal.array);U.push(...(a.uv?a.uv.array:new Float32Array(a.position.count*2)));if(q.index)for(const i of q.index.array)I.push(i+n);else for(let i=0;i<a.position.count;i++)I.push(i+n);n+=a.position.count;g.remove(o)}
  const q=new THREE.BufferGeometry;q.setIndex(I);q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));const m=new THREE.Mesh(q,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=true;g.add(m)}}
return{CLEAR,clearSight,fuse,AL,WAKE,ready:Promise.all(busy),photo,PHEAD,usePhotos,SEA,SUN,rng,noiseTex,wind,surf,sky,sea,isle,plant,grass,rocks,birds,join,limb,leafMat,V}})();
