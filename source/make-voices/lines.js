const fs=require('fs');const W=new Function(fs.readFileSync('/tmp/pp/words.js','utf8')+';return WORDS')();
const src=fs.readFileSync('/tmp/pp/part-info.js','utf8').match(/c\.match\((\/.*?\/g)\)/)[1];const re=eval(src);
const seg=c=>(c.match(re)||[c]).map(x=>x.trim());
const o={};for(const l of ['en','hi']){o[l]={};for(const k in W[l].who)o[l][k]=[seg(W[l].who[k][2])];o[l].anupam=[...W[l].host.lines,W[l].host.again,...W[l].w.map(x=>x&&x.host).filter(Boolean)].map(seg)}
fs.writeFileSync('/tmp/vo/lines.json',JSON.stringify(o));for(const l in o){let n=0;for(const k in o[l]){n+=o[l][k].flat().join(' ').length;console.log(l,k,o[l][k].map(x=>x.join('|')).join(' || '))}console.log(l,n)}
