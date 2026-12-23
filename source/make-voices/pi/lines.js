// writes lines.json for make-pi-voices.py from pi-words.js:  node lines.js path/to/pi-words.js out.json
const fs=require('fs');const f=new Function(fs.readFileSync(process.argv[2],'utf8')+';return piLines')();
const re=/(?:[^.!?।]|[.!?।](?=[^\s.!?।”"]))+[.!?।]*[”"]?\s*/g;const o={};
for(const l of['en','hi'])o[l]=f(l).map(([k,x])=>[k,x.match(re).map(s=>s.trim())]);fs.writeFileSync(process.argv[3],JSON.stringify(o));console.log(o.en.length,o.hi.length)
