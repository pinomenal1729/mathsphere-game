# game.js for version 6 (MATHSPHERE): runs make5.py, then adds the islands that wake up, the festival and the equation garden (part-garden.js)
import subprocess
print(subprocess.run(['python3','make5.py'],capture_output=True,text=True).stdout)
s=open('game.js').read()
def r(a,b,c=1):
    global s
    if s.count(a)!=c:print('MISS6',s.count(a),a[:90]);return
    s=s.replace(a,b)
s=s.replace('Ganit Island:','MATHSPHERE:',1)
r("function disposeAll(o){",open('part-garden.js').read().split('/* ---------- The equation garden')[0]+"function disposeAll(o){")
r("/* ---------- Touch and change ---------- */","/* ---------- The equation garden"+open('part-garden.js').read().split('/* ---------- The equation garden')[1]+"/* ---------- Touch and change ---------- */")
r("Life.waterfall(z,0,c,y,r-.35,FL[1],FL[0])}","mist[i]=Life.waterfall(z,0,c,y,r-.35,FL[1],FL[0])}")
r("  if(i===0){if(!wld){pavilion(","  if(i===0){if(!wld){const gx=5.35,gs=c-4.9;spots.push({k:'garden',id:'garden',x:gx,s:gs,y,r:3.5,b:2.5,h:3.2,i,f:()=>{},g:gardenSpot(z,gx,gs,y),z});pavilion(")
r("innerWidth<700?22:42,","innerWidth<700?34:66,")
r("function setStage(){","function setStage(){wakeSync();")
r("function proceed(){const l=LV[stage],v=view;closePuzzle();stage++;shut=false;if(l.trip)","function proceed(){const l=LV[stage],v=view;closePuzzle();if(!wld){wakeUp(stage,()=>{cam.pos=null;proceed2(l,v)});return}proceed2(l,v)}\nfunction proceed2(l,v){mode='free';stage++;shut=false;if(l.trip)")
r("piTick(dt);\n","piTick(dt);wakeTick(dt);gardenTick(dt);\n")
r("p.k==='ride'?t.ride:p.k==='num'","p.k==='ride'?t.ride:p.k==='garden'?[gw().name,gw().sub,gw().info]:p.k==='num'")
r("p.k==='ride'?t.fly:t.touch","p.k==='ride'?t.fly:p.k==='garden'?gw().open:t.touch")
r("else if(p.k==='ride')openRide(p);else openLab(p)","else if(p.k==='ride')openRide(p);else if(p.k==='garden')openGarden(p);else openLab(p)")
r("ride:shutRide}[mode]","ride:shutRide,garden:shutGarden}[mode]")
r("if(e.target.id==='nick'){if(e.key==='Enter')$('go').click();return}","if(e.target.id==='nick'){if(e.key==='Enter')$('go').click();return}if(e.target.id==='gi'){if(e.key==='Enter')$('gi').blur();else if(e.key==='Escape')shutGarden();return}")
r("else if(mode==='lab')drawLab();","else if(mode==='lab')drawLab();else if(mode==='garden'){gOk='';drawGarden(true)}")
r("cv.addEventListener('pointerup',e=>{","cv.addEventListener('pointerup',e=>{if(show)show.fast=true;")
r("h.textContent=i?t.w[i].n:t.h1;","h.textContent=i?t.w[i].n:t.isl;")
r("$('fade').textContent=i?t.w[i].n:t.h1;","$('fade').textContent=i?t.w[i].n:t.isl;")
r("$('mapc').hidden=false;$('mapc').scrollTop=0;","$('gmap').textContent=gw().map;$('mapc').hidden=false;$('mapc').scrollTop=0;")
r("tasks.clear();view=null;wld=i;","tasks.clear();view=null;show=null;wld=i;")
r(" else if(focus||chat){const F="," else if(show){const I=show.I,u=clamp(show.t/show.L,0,1),n=W<H,a=mix(-1.15,-.55,u*u*(3-2*u)),R=(I.r+9)*(n?1.45:1)*(1-.12*u);at=V(0,I.s+1,I.y+.6);pos=V(Math.sin(a)*R,I.s-Math.cos(a)*R,I.y+(n?11:7.5)-1.5*u)}\n else if(focus||chat){const F=")
r("ren.toneMappingExposure=.92;if","ren.toneMappingExposure=.92-.34*fest;if")
r("bfly.g.visible=petal.g.visible=!wld;","{const a=awakeAt(me.s);bfly.g.visible=petal.g.visible=a;fly.g.visible=sea_&&(!!wld||stage>0||!!show)}")
r("L.push(stage<NL?'level':'top');","if(!found.has('garden')&&i===0)L.unshift('garden');L.push(stage<NL?'level':'top');",1)
r("p.k==='num')continue;const d=","p.k==='num')continue;const d=",1)
r("get pi(){return pi},","get pi(){return pi},get fest(){return fest},get plants(){return plants},get show(){return show},AL,")
r("(p.k==='who'?.9:1)*","(p.k==='who'?.9:p.k==='garden'?.55:1)*")
r("hh=big?4.2:","hh=big?F.k||4.2:");r("ww=big?4.6:","ww=big?F.k||4.6:")
open('game.js','w').write(s)
h=open('index.html').read()
if 'garden.js' not in h:
    h=h.replace('<script src="pi-words.js">','<script src="garden.js"></script>\n<script src="pi-words.js">',1)
    h=h.replace('<section id="album"','''<section id="gard" class="card" hidden><button id="gz" class="shut" aria-label="Close">×</button><h2 id="gn"></h2><p id="gq"></p>
<div><label id="gl" for="gi"></label><input id="gi" type="text" maxlength="48" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><div id="gk"></div>
<p id="gm" role="status"></p><div id="gs"></div><div id="gx"></div><div class="grow"><div id="gc"></div><button id="gp"></button></div><div id="gf"></div></section>
<section id="album"''',1)
    h=h.replace('<button id="sky"></button>','<div class="acts"><button id="gmap"></button><button id="sky"></button></div>',1)
    h=h.replace('#album{width','''#gard{gap:8px}#gard h2{padding-right:44px}#gq{font-size:17px}#gl{display:block;font-size:15px;font-weight:700;color:#7a4a35}#gi{width:100%;min-height:50px;border:2px solid var(--ink);border-radius:14px;background:#fff;padding:4px 14px;font:800 22px/1.2 "Baloo 2",Mukta,sans-serif;user-select:text;-webkit-user-select:text}
#gk{display:none;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:6px}#gard:focus-within #gk{display:grid}#gk button{min-height:44px;padding:0;background:#f0dfc2}
#gm{background:#fbe8c6;border-radius:12px;padding:7px 13px;line-height:1.3}#gm.ok{background:#bfe8d2}#gs{display:grid;gap:2px}#gs label{display:grid;grid-template-columns:46px 1fr;align-items:center;gap:8px}#gs b{font:800 22px/1 "Baloo 2",sans-serif;text-align:center}#gs input{width:100%;height:38px;margin:0;accent-color:var(--red);touch-action:pan-y}
#gx,#gf{display:flex;gap:7px;overflow-x:auto;padding-bottom:3px}#gx button,#gf button{flex:none;background:#fbe8c6;min-height:44px;padding:3px 12px;font-size:16px}#gf button{border:3px solid;background:#fff}
.grow{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}#gc{display:flex;gap:8px}#gc button{width:44px;min-height:44px;padding:0;border-radius:50%;border:2px solid #d9c3a0}#gc button[aria-pressed=true]{box-shadow:0 0 0 3px var(--paper),0 0 0 6px var(--ink)}#gp{background:var(--red);color:#fff;flex:1;min-height:48px;white-space:nowrap}
.lb.garden{background:#8d1238;color:#fff}#gmap{background:#ffd1dc}
#album{width''',1)
    h=h.replace('#panel,#lab,#quiz,#host{left:auto','#panel,#lab,#quiz,#host,#gard{left:auto',1)
    open('index.html','w').write(h)
