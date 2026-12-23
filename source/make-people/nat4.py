s=open('nature.v3.js').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:90],s.count(a));s=s.replace(a,b)
r("/* Sky, sea, ground, trees. Everything is drawn by code; no pictures are loaded. */","/* Sky, sea, ground, trees. The ground, rock, bark, leaves and grass use photo textures from pics.js; tree shapes come from trees.js. */")
r("const wind={value:0};","""const wind={value:0},busy=[];
/* a photo from pics.js as a texture */
const photo=(n,rep=true,srgb=true)=>{const t=new THREE.Texture(),i=new Image();busy.push(new Promise(y=>{i.onload=()=>{t.image=i;t.format=/^data:image.jpeg/.test(PICS[n])?THREE.RGBFormat:THREE.RGBAFormat;t.needsUpdate=true;y()};i.onerror=()=>y()}));i.src=PICS[n];if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
const PH={gA:{value:photo('ground',true,false)},gM:{value:photo('groundN',true,false)},rA:{value:photo('rock',true,false)},rM:{value:photo('rockN',true,false)}};
const PHEAD=`uniform sampler2D gA,gM,rA,rM;vec3 lin(vec3 c){return c*c*(.3*c+.7);}
vec3 wt(vec3 n){vec3 w=pow(abs(n),vec3(5.));return w/(w.x+w.y+w.z);}
vec3 rockA(vec3 p,vec3 n,float s){vec3 w=wt(n);p*=s;return lin(texture2D(rA,p.zy).rgb*w.x+texture2D(rA,p.xz).rgb*w.y+texture2D(rA,p.xy).rgb*w.z);}
vec3 rockN(vec3 p,vec3 n,float s,float k){vec3 w=wt(n);p*=s;vec2 a=texture2D(rM,p.zy).xy*2.-1.,b=texture2D(rM,p.xz).xy*2.-1.,c=texture2D(rM,p.xy).xy*2.-1.;return normalize(n+k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z));}
`,usePhotos=s=>Object.assign(s.uniforms,PH);""")
r("{vec3 bn=triN(vW*${(o.scale||.35).toFixed(3)},gN,${(o.bump===undefined?1.2:o.bump).toFixed(2)});","{vec3 bn=${o.norm||`triN(vW*${(o.scale||.35).toFixed(3)},gN,${(o.bump===undefined?1.2:o.bump).toFixed(2)})`};")
r("o.rcol,o.head,o.nobump]","o.rcol,o.head,o.nobump,o.norm]")
# ground
r("fhead:'varying vec3 vI;',","fhead:'varying vec3 vI;'+PHEAD,after:usePhotos,norm:`normalize(mix(rockN(vW,gN,.17,1.5),normalize(gN+vec3((texture2D(gM,vW.xz*.31).xy*2.-1.)*1.5,0.).xzy),flat_))`,")
r(" vec3 gr=mix(vec3(.055,.105,.018),vec3(.17,.225,.05),clamp(t2.r*1.3-.2+(tx.r-.5)*.7,0.,1.))*(.72+.6*t3.g);",""" vec3 ph=lin(mix(texture2D(gA,vW.xz*.31).rgb,texture2D(gA,vW.zx*.113+.37).rgb,smoothstep(.35,.65,t2.r)));float pl=dot(ph,vec3(.3,.6,.1));
 vec3 gr=ph*mix(vec3(.42,.62,.34),vec3(.80,.92,.55),clamp(t2.r*1.5-.3+(tx.r-.5)*.5,0.,1.));""")
r("vec3 dirt=mix(vec3(.24,.155,.085),vec3(.42,.30,.18),tx.r)*(.75+.5*t3.g);","vec3 dirt=mix(vec3(.75,.52,.33),vec3(1.05,.80,.55),tx.r)*(pl*1.55+.03);")
r("vec3 sand=mix(","vec3 sand=(.62+1.5*pl)*mix(")
i=s.index(" float st=texture2D(tN,vec2(vW.y*.16");j=s.index(" rock=mix(rock,gr*1.15",i)
s=s[:i]+""" float st=texture2D(tN,vec2(vW.y*.16+t2.r*.25,.3+vI.y*.1)).r;vec3 rock=mix(rockA(vW,gN,.17),rockA(vW+7.3,gN,.061),.42)*mix(vec3(.62,.50,.38),vec3(1.28,1.06,.82),clamp(st*1.5-.25+(tx.r-.5)*.5,0.,1.))*1.12;
"""+s[j:]
# rocks
r("rockM=surf('#85786a',{scale:.5,bump:2,amt:1})","rockM=surf('#85786a',{scale:.5,fhead:PHEAD,after:usePhotos,col:`vec3 rk=rockA(vW,gN,.42);diffuseColor.rgb=mix(rk*vec3(.95,.86,.74),lin(texture2D(gA,vW.xz*.5).rgb)*vec3(.6,.8,.4),smoothstep(.72,.95,gN.y)*smoothstep(.42,.62,tx.r)*.8);`,norm:'rockN(vW,gN,.42,1.6)'})")
# trees
i=s.index("const K={green:");j=s.index("const tuft=")
s=s[:i]+"""/* the trees from trees.js: [wood, leaves, bark, leaf material, shadow material, light wood, light leaves]; the light ones are for far islands */
const unpack=([S,um,p,n,u,i])=>{const b=(x,T)=>{const q=atob(x),a=new Uint8Array(q.length);for(let k=0;k<q.length;k++)a[k]=q.charCodeAt(k);return new T(a.buffer)};const P=Float32Array.from(b(p,Int16Array),v=>v/32767*S),N=Float32Array.from(b(n,Int8Array),v=>v/127),U=Float32Array.from(b(u,Int16Array),v=>v/32767*um),g=new THREE.BufferGeometry;g.setIndex(new THREE.BufferAttribute(b(i,Uint16Array),1));g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));return g};
const barkOf=(n,m,c)=>{const M=new THREE.MeshStandardMaterial({map:photo(n),roughness:.95,color:c});if(m){M.normalMap=photo(m,true,false);M.normalScale.set(1.6,1.6)}return M},BK=barkOf('bark','barkN','#cdbba4'),BP=barkOf('barkP',null,'#c9b5a2');
function tree(n,pic_,bk,color,glow=.07){const[w,l]=TREES[n].map(unpack),p=l.attributes.position,N=l.attributes.normal,q=V();let top=0;for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));for(let i=0;i<p.count;i++){q.set(p.getX(i),(p.getY(i)-top*.52)*1.1,p.getZ(i)).normalize();N.setXYZ(i,q.x*.8+N.getX(i)*.3,q.y*.8+.18,q.z*.8+N.getZ(i)*.3)}
 const lite=l.clone(),lp=lite.attributes.position,ix=[],c=V();for(let i=0;i<lp.count;i+=4){if((i/4)%7>1)continue;c.set(0,0,0);for(let k=0;k<4;k++)c.add(q.fromBufferAttribute(lp,i+k));c.multiplyScalar(.25);for(let k=0;k<4;k++){q.fromBufferAttribute(lp,i+k).sub(c).multiplyScalar(1.75).add(c);lp.setXYZ(i+k,q.x,q.y,q.z)}}const I=l.index.array;for(let i=0;i<I.length;i+=3)if(Math.floor(I[i]/4)%7<=1)ix.push(I[i],I[i+1],I[i+2]);lite.setIndex(ix);const lw=w.clone();lw.setIndex([...w.index.array].slice(0,Math.floor(w.index.count*.12/3)*3));
 const map=photo(pic_,false),sway=`.012*max(position.y-${(top*.22).toFixed(2)},0.)`;return[w,l,bk,leafMat(map,sway,{color,glow}),depth(map),lw,lite]}
const K={green:tree('oak','oak',BK,'#d3e0b4'),light:tree('ash','ash',BK,'#e2f0b8'),red:tree('fire','aspen',BK,'#ff9150',.12),pine:tree('pine','pine',BP,'#cfe0c4'),bush:tree('bush','ash',BK,'#c6dba0'),palm:[...palm(),barkP,leafMat(frondPic,'.012*max(position.y-3.,0.)'),depth(frondPic)]};
function plant(parent,list,far){const by={};for(const q of list)(by[q.k]=by[q.k]||[]).push(q);const d=new THREE.Object3D;for(const k in by){const[wg,lg,wm,lm,dm,lw,ll]=K[k],n=by[k].length,A=new THREE.InstancedMesh(far&&lw||wg,wm,n),B=new THREE.InstancedMesh(far&&ll||lg,lm,n);by[k].forEach((q,i)=>{d.position.set(q.x,q.y,-q.s);d.rotation.set(0,q.a||i*2.1,0);d.scale.setScalar(q.z||1);d.updateMatrix();A.setMatrixAt(i,d.matrix);B.setMatrixAt(i,d.matrix)});B.customDepthMaterial=dm;for(const o of[A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;parent.add(o)}}}
"""+s[j:]
r("new THREE.PlaneGeometry(.8,.42);g.translate(0,.19,0)","new THREE.PlaneGeometry(.95,.82);g.translate(0,.37,0)")
r("tuftM=leafMat(grassPic,'.05*max(position.y,0.)',{up:1,glow:.05})","tuftM=leafMat(photo('grass',false),'.07*max(position.y,0.)',{up:1,glow:.03,grass:1})")
r(" if(o.up)s.fragmentShader="," if(o.grass){s.vertexShader='varying vec4 vG;\\n'+s.vertexShader.replace('#include <project_vertex>','vG=vec4(instanceMatrix[3].xyz,position.y);\\n#include <project_vertex>');s.fragmentShader='varying vec4 vG;\\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\\n{float h=clamp(vG.w/.6,0.,1.),v=fract(sin(dot(floor(vG.xz*3.),vec2(12.99,78.23)))*43758.5),q=sin(vG.x*.31)*sin(vG.z*.27)*.5+.5;diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.75))*mix(vec3(.13,.17,.04),mix(vec3(.22,.40,.07),vec3(.50,.58,.17),clamp(q*.6+v*.45-.15,0.,1.)),h);}')}\n if(o.up)s.fragmentShader=")
r("return 'l'" if "return 'l'" in s else "()=>'l'+sway+(o.up||'')+(o.glow||'')","()=>'l'+sway+(o.up||'')+(o.glow||'')+(o.grass||'')")
r("return{SEA,SUN,","return{ready:Promise.all(busy),photo,PHEAD,usePhotos,SEA,SUN,")
s=s.replace("const bark=surf('#6d543c',{scale:.9,bump:2.2,amt:.9}),","const ").replace("const L1=leafPic(","const _L1=()=>leafPic(") if False else s
open('nature.js','w').write(s)
g=open('game.v2.js').read();import re
