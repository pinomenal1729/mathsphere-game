import {register} from 'module';register('file:///tmp/as/gen/hook.mjs');
globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
const {Tree}=await import('file:///tmp/as/ezt/src/lib/index.js');import fs from 'fs';
const P=n=>JSON.parse(fs.readFileSync(`/tmp/as/ezt/src/lib/presets/${n}.json`));
// name, preset, seed, height in metres, changes
const mix=(o,p)=>{for(const k in p)if(typeof p[k]==='object'&&!Array.isArray(p[k]))mix(o[k]=o[k]||{},p[k]);else o[k]=p[k];return o};
const J=[
 ['oak','oak_medium',35729,6.6,{branch:{children:{0:7,1:4,2:3},sections:{0:7,1:4,2:2,3:1},segments:{0:8,1:5,2:3,3:3},start:{1:.42}},leaves:{count:7,size:4.4,start:.2}}],
 ['ash','ash_medium',2101,7,{branch:{sections:{0:7,1:4,2:2,3:1},segments:{0:8,1:4,2:3,3:3}},leaves:{count:8,size:4.2}}],
 ['fire','oak_medium',777,6,{branch:{children:{0:7,1:4,2:3},sections:{0:7,1:4,2:2,3:1},segments:{0:8,1:5,2:3,3:3},length:{0:30},start:{1:.4}},leaves:{type:'aspen',count:7,size:4.4,start:.2}}],
 ['pine','pine_medium',13977,8.5,{branch:{children:{0:58},sections:{0:7,1:4},segments:{0:8,1:3},start:{1:.18}},leaves:{count:20,size:1.9}}],
 ['bush','bush_1',45590,1.5,{branch:{children:{0:6,1:3,2:2},sections:{0:2,1:3,2:2,3:1},segments:{0:3,1:3,2:3,3:3}},leaves:{count:6,size:3.6}}]];
const out={};for(const[name,pre,seed,h,ch]of J){const t=new Tree();const o=mix(P(pre),ch);o.seed=seed;t.options.copy?t.options.copy(o):Object.assign(t.options,o);t.generate();
 const one=m=>{const g=m.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array,i=g.index.array;return{p,n,u,i}};const b=one(t.branchesMesh),l=one(t.leavesMesh);
 let my=0;for(let i=1;i<l.p.length;i+=3)my=Math.max(my,l.p[i]);const s=h/my;let mr=0;for(let i=0;i<l.p.length;i+=3)mr=Math.max(mr,Math.hypot(l.p[i],l.p[i+2])*s);
 const enc=a=>{const S=Math.max(...a.p.map?Array.from(a.p,Math.abs):[1])*s,q=new Int16Array(a.p.length);for(let i=0;i<q.length;i++)q[i]=Math.round(a.p[i]*s/S*32767);const nn=new Int8Array(a.n.length);for(let i=0;i<nn.length;i++)nn[i]=Math.round(a.n[i]*127);const um=Math.max(...Array.from(a.u,Math.abs))||1,uu=new Int16Array(a.u.length);for(let i=0;i<uu.length;i++)uu[i]=Math.round(a.u[i]/um*32767);const ii=new Uint16Array(a.i);if(a.p.length/3>65535)throw 'big';const B=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength).toString('base64');return[S,um,B(q),B(nn),B(uu),B(ii)]};
 out[name]=[enc(b),enc(l)];console.log(name,'wood tris',b.i.length/3,'leaf tris',l.i.length/3,'spread',mr.toFixed(1),'scale',s.toFixed(3),JSON.stringify(out[name]).length/1024|0,'KB')}
fs.writeFileSync('/tmp/as/trees.json',JSON.stringify(out));
