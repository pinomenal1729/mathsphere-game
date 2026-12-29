/* a short beard: a clean line from the corner of the mouth to the ear */
const TL=[0,.03,.06,.09,.32,.43,.52,.62,.72,.80],TY=[6.55,6.55,6.47,6.42,6.43,6.53,6.70,6.92,7.22,7.5],TRIMB=q=>{const x=Math.min(.7999,Math.abs(q.x));let i=0;while(x>TL[i+1])i++;const l=TY[i]+(TY[i+1]-TY[i])*(x-TL[i])/(TL[i+1]-TL[i]),m=6.2+1.2*(1-S_(q.z,.74,.96));return 1-S_(q.y,Math.max(l,m)-.10,Math.max(l,m)+.01)};
const HSTR={hairlong:1.3},HEADSET=new Set(HP0);
return function Human(name,opt={}){
 const p=D.p[name],V=un(p.v,3,I16),P=new Float32Array(V.length);for(let i=0;i<P.length;i++)P[i]=(V[i]*2+1.5*N0[i])/15000;const HB=raw(p.hid,Uint8Array),hid=i=>HB[i>>3]>>(7-(i&7))&1;
 const UT={};for(const k of[...SKIN,'cav'])UT[k]=TRI[k].map(i=>HV[i]);const N=normals(P,Object.values(UT));
 const root=new THREE.Group,b={},list=[];p.j.forEach((j,i)=>{const o=new THREE.Bone,a=D.par[i];o.name=SHORT[i]||D.bones[i];if(SHORT[i])b[SHORT[i]]=o;list.push(o);const q=a<0?[0,0,0]:p.j[a];o.position.set(j[0]-q[0],j[1]-q[1],j[2]-q[2]);(a<0?root:list[a]).add(o)});
 root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list),jw={};SHORT.forEach((n,i)=>jw[n]=V3(...p.j[i]));
 const add=(g,m,sh=true,rc=true)=>{const o=new THREE.SkinnedMesh(g,m);o.bind(sk,new THREE.Matrix4);o.castShadow=sh;o.receiveShadow=rc;o.frustumCulled=false;root.add(o);return o};
 const on=(bone,g,m,pos,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.copy(pos).sub(jw[bone]);o.castShadow=sh;o.receiveShadow=true;b[bone].add(o);return o};
 const tone=lin(p.tone),hcol=lin(p.hair),wait=[],tx=(n,c)=>{const t=pic(n,c);wait.push(t.ok);return t};
 // skin: the head has its own picture, the rest shares one picture and takes the colour of the person
 const face=add(geo([TRI.head],P,N,null),skinMat(tx(name,p.tone),'#ffffff',1));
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
  if(t.startsWith('hair')){if(t==='hair05'){add(g,hairMat(tx('plain','#ffffff'),HCOL(w.c),{solid:1,den:150}));continue}const T=tx(t),h=c||HCOL().multiplyScalar((w.k||1.5)*(LITE&&!w.k?1.7:1));hairOn=[m,g];add(g,hairMat(T,h,{cut:w.cut,str:HSTR[t],rough:t==='hair04'?.8:0}));if(!LITE){const o=add(g.clone(),hairMat(T,h,{soft:1,cut:w.cut,str:HSTR[t]}),false);o.renderOrder=2}continue}
  if(t==='strand'){add(g,hairMat(tx('plain','#ffffff'),HCOL(w.c),{solid:1,den:w.den||60}));continue}
  if(t==='plain')mat=clothMat({map:tx('plain','#ffffff'),color:c,crease:w.cr??.35,tint:w.tint,rough:w.rough});
  else if(t==='robe')mat=clothMat({map:tx('robe','#cccccc'),color:c||lin('#d9cdb4'),crease:w.cr??.5,tint:w.tint,fn:w.fnx});
  else if(t==='tee'||t==='fshirt'){mat=clothMat({map:tx(t,'#dddddd'),color:lin('#3b7dd8'),crease:.42,weave:170});user.push(mat)}
  else mat=clothMat({map:tx(t,'#777777'),color:c||'#ffffff',crease:w.cr??.12,rough:t==='shoe5'?.6:t==='suit'?.85:.9,tint:w.tint});
  add(g,mat)}
 // beard and moustache: locks of strands that start in the skin; the lips stay free
 const rib=[],B=BEARDS[name],addL=(G,c)=>{if(!G)return;const o=add(G,hairMat(lockPic(),c),false);o.userData.n=G.index.count;rib.push(o)};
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
 function specs(){const m=new THREE.MeshStandardMaterial({color:'#050506',metalness:.1,roughness:.3}),z=p.e[2]+p.e[3]+.015,W2=.0312,H2=.0208,xe=Math.max(.0362,Math.abs(p.e[0]));let hx=.05;for(let i=0;i<D.n;i++){const y=P[i*3+1],d=z-P[i*3+2];if(Math.abs(y-ey)<.02&&d>.05&&d<.085&&n0(i,1)>7&&n0(i,2)>0)hx=Math.max(hx,Math.abs(P[i*3]))}
  for(const s of[-1,1]){const pt=[];for(let i=0;i<48;i++){const a=i/48*6.2832,e=x=>Math.sign(x)*Math.pow(Math.abs(x),.5);const X=e(Math.cos(a))*W2,Y=e(Math.sin(a))*H2;pt.push(V3(s*xe+X*(1.0+.07*Y/H2-.02),ey-.0052+Y,z-Math.abs(s*xe+X)*.16))}on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt,true),72,.0010,8,true),m,V3(0,0,0));on('head',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt.slice(3,22)),30,.0015,8),m,V3(0,0,0));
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
 const wide=p.w.some(c=>c.mat==='robe'||c.robe),H={root,b,jw,eyes,name,robe:wide,h:jw.head.y,ph:0,mats:user,A0,A1,L0,rib,ready:Promise.all(wait),color(c){for(const m of user)m.color.copy(lin(c))},look:{x:0,y:0},ax:p.ax,hp:{L:'rest',R:'rest'},fc:{L:[0,0,0,0,0],R:[0,0,0,0,0]},blink:2,talk:0,wave:0,t:Math.random()*9,
  bones:list,rest:p.j.map((j,i)=>{const q=D.par[i]<0?[0,0,0]:p.j[D.par[i]];return[j[0]-q[0],j[1]-q[1],j[2]-q[2]]}),ex:{},feel(k,sec=2.5){H.fe={k,t:0,d:sec};if(k==='happy')H.nod=1.1}};
 {let cz=-9,cy=0,bz=-9;const by=jw.hips.y+.16;for(let i=0;i<D.n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(x)<.02&&Math.abs(n0(i,1)-6.2)<.12&&z>cz){cz=z;cy=y}if(Math.abs(x)<.09&&Math.abs(y-by)<.05&&z>bz)bz=z}
  for(const v of drawn)for(let i=0;i<v.length;i+=3)if(Math.abs(v[i])<.153&&Math.abs(v[i+1]-by)<.07)bz=Math.max(bz,v[i+2]);if(B&&!B.trim){cz+=.012}H.at={cy,cz,by,bz}}
 pose(H,0,0);return H}
})();
