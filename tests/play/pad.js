// The round joystick with real touch: push any way, slow and fast, let go, two fingers, a finger outside the ring, no walking in circles. MOB=1
const ev=(f,a)=>p.evaluate(f,a),ok=(n,c,x='')=>console.log((c?'ok   ':'BAD  ')+n,x);const F=await p.context().newCDPSession(p);
await ev(()=>{ganit.enter();ganit.shutHost();ganit.travel(0);ganit.go(1)});await shot('pad');
/* a wide free place on the fifth island */
await ev(()=>{Save.S.old=8;ganit.travel(4);ganit.go(1);const I=ganit.IS[4];const c=[];for(let x=-4;x<=4;x+=.5)for(let s=-5;s<=5;s+=.5){let m=99;for(const q of ganit.spots)m=Math.min(m,Math.hypot(q.x-x,q.s-I.s-s));let f=0;for(let a=0;a<12;a++)for(const d of[1,2,3,4])if(ganit.can(x+Math.sin(a*.524)*d,I.s+s+Math.cos(a*.524)*d)===null)f++;c.push([f*2-m,x,s])}c.sort((a,b)=>a[0]-b[0]);window.HOME=[c[0][1],I.s+c[0][2]]});
const box=await ev(()=>{const r=document.getElementById('stick').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width/2]}),at=(x,y)=>({x:box[0]+box[2]*x,y:box[1]-box[2]*y});
const S=()=>ev(()=>({x:ganit.me.x,s:ganit.me.s,yaw:ganit.cam.yaw,on:document.getElementById('stick').classList.contains('on')}));
const send=(type,pts)=>F.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({...q,id:i}))});
/* finger down at a, move to b, hold; the way is measured as it looks from the camera at the start */
const hold=async(a,b,sec,yaw=0,name)=>{await ev(y=>{ganit.me.x=HOME[0];ganit.me.s=HOME[1];ganit.cam.yaw=y;ganit.go(.1);ganit.cam.yaw=y},yaw);const s=await S();await send('touchStart',[a]);if(b)await send('touchMove',[b]);await p.waitForTimeout(60);await go(sec);const e=await S();if(name)await shot(name);await send('touchEnd',[]);await p.waitForTimeout(60);await go(.4);const c=await S();await go(.5);const d=await S();
 const dx=e.x-s.x,ds=e.s-s.s,l=Math.hypot(dx,ds);return{l,w:l>.05?Math.atan2(dx*Math.cos(yaw)-ds*Math.sin(yaw),dx*Math.sin(yaw)+ds*Math.cos(yaw)):0,yaw:e.yaw-s.yaw,on:e.on,off:!c.on,drift:Math.hypot(d.x-c.x,d.s-c.s)}};
const f=o=>JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(2):v),near=(a,b,e)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<e;let r;
const WAY={up:[0,1,0],'up right':[.7,.7,.785],right:[1,0,1.571],down:[0,-1,3.14],left:[-1,0,-1.571]};
for(const yaw of[0,2])for(const k in WAY){const[x,y,w]=WAY[k];r=await hold(at(0,0),at(x*.9,y*.9),.6,yaw,k==='up right'&&!yaw&&'hold');ok(k+', camera '+yaw,r.l>1.6&&near(r.w,w,.28)&&r.off&&r.drift<.03&&Math.abs(r.yaw)<.45,f(r))}
r=await hold(at(0,0),at(0,.9),.6);const fast=r.l;r=await hold(at(0,0),at(0,.28),.6);ok('a little push is a slow walk',r.l>.25&&r.l<fast*.5,f([r.l,fast]));
r=await hold(at(0,0),at(.03,.06),.5);ok('a resting finger does nothing',r.l<.02,f(r));
r=await hold(at(.3,-.2),null,.5);ok('finger down beside the middle: no jump',r.l<.02,f(r));
r=await hold(at(0,.8),null,.5);ok('finger down at the edge walks at once',r.l>1&&near(r.w,0,.15),f(r));
r=await hold(at(0,0),at(.2,3),.6);ok('the finger may leave the ring',near(r.w,0,.2)&&Math.abs(r.l-fast)<.4,f(r));
r=await hold(at(0,0),at(.1,.9),.8);ok('nearly straight is straight',near(r.w,0,.05),f(r));
/* the fault of the first joystick: held to the side, the camera swung and the player went round in a small circle */
r=await hold(at(0,0),at(1,0),1.5);ok('held to the side: the camera stays calm',Math.abs(r.yaw)<.8,f(r));
/* one finger walks, a second one turns the picture */
await ev(()=>{ganit.me.x=HOME[0];ganit.me.s=HOME[1];ganit.go(.1);ganit.cam.yaw=0});let a=await S();await send('touchStart',[at(0,0)]);await send('touchMove',[at(0,.9)]);const W=await ev(()=>[innerWidth*.75,innerHeight*.45]);await send('touchStart',[at(0,.9),{x:W[0],y:W[1]}]);for(let i=1;i<6;i++)await send('touchMove',[at(0,.9),{x:W[0]-i*12,y:W[1]}]);await p.waitForTimeout(60);await go(.4);let b=await S();ok('walk with one finger, look with the other',Math.abs(b.yaw-a.yaw)>.1&&Math.hypot(b.x-a.x,b.s-a.s)>.8,f(b.yaw-a.yaw));await send('touchEnd',[]);await p.waitForTimeout(60);
/* a menu opens while the finger is down */
await send('touchStart',[at(0,0)]);await send('touchMove',[at(0,.9)]);await p.waitForTimeout(60);await ev(()=>ganit.openMap());await go(.3);ok('a menu stops the walk',!(await S()).on);await send('touchEnd',[]);
