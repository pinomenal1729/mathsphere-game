/* The Install button, and playing without internet. In the Android app both are not needed. */
(()=>{
const T={en:{b:'⬇ Install app',ios:'On iPhone: tap the Share button of Safari, then “Add to Home Screen”.',ok:'Installed. Look for the Pi icon on your phone.'},
 hi:{b:'⬇ ऐप लगाओ',ios:'iPhone पर: Safari का शेयर बटन दबाओ, फिर “Add to Home Screen” चुनो।',ok:'ऐप लग गया। फ़ोन पर पाई का चिह्न देखो।'}};
const b=document.getElementById('inst'),inApp=!!window.MathSphereApp||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches&&!document.fullscreenElement||navigator.standalone===true,
 w=()=>T[document.documentElement.lang==='hi'?'hi':'en'],ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const say=s=>{const m=document.getElementById('sm');m.textContent=s;m.hidden=false},show=on=>{b.textContent=w().b;b.hidden=!on};
let ask=null;
if(!inApp){
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;show(true)});
 addEventListener('appinstalled',()=>{ask=null;show(false);say(w().ok)});
 if(ios)show(true);
 b.onclick=async()=>{if(!ask)return say(w().ios);const a=ask;ask=null;a.prompt();const r=await a.userChoice;if(r&&r.outcome!=='accepted')show(false)};
 new MutationObserver(()=>{if(!b.hidden)b.textContent=w().b}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
/* keeps the game on the phone after the first visit; the installed app also keeps the voices */
if('serviceWorker'in navigator&&location.protocol==='https:'&&!window.MathSphereApp||location.hash==='#sw')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{
 if(inApp&&!(navigator.connection&&navigator.connection.saveData))setTimeout(()=>r.active&&r.active.postMessage('voices'),30000)}).catch(()=>{}));
})();
