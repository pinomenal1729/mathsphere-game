/* Lets MATHSPHERE open without internet. Raise V when old saved files must go. */
const V='mathsphere-1',HERE=new URL('./',self.location).href;
/* the page itself tells which files the game needs, so no list has to be kept here */
async function files(){const h=await(await fetch('./',{cache:'no-cache'})).clone().text();return[...h.matchAll(/(?:src|href)="([^"#:]+\.(?:js|css|png|webmanifest)(?:\?[^"]*)?)"/g)].map(m=>m[1])}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V),L=await files();await c.addAll(['./',...new Set(L)]);
 /* the pictures of faces, hair and clothes */
 const P=await(await fetch('people/list.json?v=2',{cache:'no-cache'})).json();await Promise.all(P.map(n=>c.add('people/'+n)));
 const css=await(await c.match(L.find(f=>f.startsWith('lib/fonts.css')))).text();await Promise.all([...css.matchAll(/url\(([^)]+)\)/g)].map(m=>c.add('lib/'+m[1]).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mathsphere-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
const keep=async(q,r)=>{if(r.ok&&r.status===200){const c=await caches.open(V);/* an old version of the same file is not needed any more */if(new URL(q.url).search)for(const k of await c.keys(q,{ignoreSearch:true}))if(k.url!==q.url)await c.delete(k);await c.put(q,r)}};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(HERE))return;
 /* the Android file, the film and other pages are not part of the game */
 const at=q.url.slice(HERE.length).split(/[?#]/)[0];if(at.startsWith('download/')||at.startsWith('video/')||q.mode==='navigate'&&at&&at!=='index.html')return;
 e.respondWith((async()=>{const c=await caches.open(V);
  /* the page: the newest one, and the saved one when the internet is slow or away */
  if(q.mode==='navigate'){const net=fetch(q).then(r=>{if(r.ok)e.waitUntil(c.put('./',r.clone()));return r}),old=await c.match('./');if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(y=>setTimeout(()=>y(old),4000))])}
  const hit=await c.match(q);
  /* a file with a version number never changes; the others are brought again behind the scenes */
  if(hit){if(!new URL(q.url).search&&!/\/voice\//.test(q.url))e.waitUntil(fetch(q,{cache:'no-cache'}).then(r=>keep(q,r)).catch(()=>{}));return hit}
  const r=await fetch(q);e.waitUntil(keep(q,r.clone()));return r})())});
/* all voices, one after the other, only when the game is installed */
self.addEventListener('message',e=>{if(e.data!=='voices')return;e.waitUntil((async()=>{const c=await caches.open(V),L=await(await fetch('voice/list.json')).json();for(const n of L){const u='voice/'+n;if(!await c.match(u))await c.add(u).catch(()=>{});await new Promise(r=>setTimeout(r,250))}})())});
