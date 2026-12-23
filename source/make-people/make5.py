# game.js for version 5: runs make4.py, then adds Pi, the guide (part-pi.js)
import subprocess
print(subprocess.run(['python3','make4.py'],capture_output=True,text=True).stdout)
s=open('game.js').read()
def r(a,b,c=1):
    global s
    if s.count(a)!=c:print('MISS5',s.count(a),a[:90]);return
    s=s.replace(a,b)
r("/* ---------- Touch and change ---------- */",open('part-pi.js').read()+"/* ---------- Touch and change ---------- */")
r("if(ride)rideTick(dt);foxTick(dt);","if(ride)rideTick(dt);foxTick(dt);piTick(dt);")
r("words();showDial();ui()}\nfunction closePuzzle(){","piStep=0;piRow();words();showDial();ui()}\nfunction closePuzzle(){if(pi&&pi.clip)hush();")
r("say(PT(stage).ok(g),true);mode='done';Sound.play('right')}","say(PT(stage).ok(g),true);mode='done';Sound.play('right');piEnd(true)}")
r("mode='puzzle';lock(false);Sound.play('wrong')}","mode='puzzle';lock(false);Sound.play('wrong');piEnd(false)}")
r("if(drag&&drag.m<=8&&mode==='free'){","if(drag&&drag.m<=8&&piHit(e))piTap();else if(drag&&drag.m<=8&&mode==='free'){")
r("if(e.target.type==='range')return;const k=KM[e.code];","if(e.target.type==='range')return;if(e.code==='KeyH'&&!e.repeat){if(mode==='free'&&pi&&pi.root.visible)piTap();else if(mode==='puzzle'&&!$('pm').hidden)$('pm').click();return}const k=KM[e.code];")
r("closePuzzle();openPuzzle()}else if(mode==='done')say(PT(stage).ok(G[stage]),true);","closePuzzle();openPuzzle()}else if(mode==='done'){say(PT(stage).ok(G[stage]),true);$('ph').hidden=true}")
r("lang=lang==='en'?'hi':'en';","lang=lang==='en'?'hi':'en';piT=0;")
r("  if(stage<NL){const g=goalPos()","  if(pi&&pi.root.visible&&piN<2&&piT<=0&&!info&&!pi.leap)put(PW().name,PW().say,pi.x,pi.s,pi.y+1.25,'pi');\n  if(stage<NL){const g=goalPos()")
r("avatar.wave=2.4;Sound.play('win');","avatar.wave=2.4;if(pi){pi.jump=7;pi.wave=7}Sound.play('win');")
r("get fox(){return fox},","get fox(){return fox},get pi(){return pi},piTap,eyeOf(){return eye},")
r("+(tries>1||l.eager||l.two?q.hint(g):''));mode='puzzle'",");mode='puzzle'")
r("Sound.play('wrong');piEnd(false)}","Sound.play('wrong');piEnd(false,tries>1||l.eager||l.two)}")
r("if(!fox.go&&!fox.said){fox.said=1;toast(t.foxT)}","if(!fox.go&&!fox.said&&piT<=0&&piMet()){fox.said=1;if(pi&&pi.root.visible&&!info)piSay('fox',PW().fox);else toast(t.foxT)}")
r("off=n?ch*.42:0;cam.ox=n?0:W*.17}","off=n?ch*.42:0;cam.ox=n?-W*.13:W*.17}")
open('game.js','w').write(s)
h=open('index.html').read()
if 'pi.js' not in h:
    h=h.replace('<script src="game.js">','<script src="pi-words.js"></script>\n<script src="pi-voice.js"></script>\n<script src="pi.js"></script>\n<script src="game.js">',1)
    h=h.replace('<p id="msg" role="status" hidden></p><button id="act"','<p id="msg" role="status" hidden></p>\n<div id="ph"><i id="pf" aria-hidden="true"></i><div><p id="pw" role="status" hidden></p><button id="pm"></button></div></div><button id="act"',1)
    h=h.replace('<section id="ride"','<p id="pb" role="status" hidden></p>\n<section id="ride"',1)
    h=h.replace('#start{padding:20px 22px 22px}','''#ph{display:grid;grid-template-columns:58px 1fr;gap:10px;align-items:center}#pf{width:58px;height:62px;background:url(pi-face.png) 0 0/400% 100%}#pf.think{background-position:33.33% 0}#pf.yes{background-position:66.67% 0}#pf.no{background-position:100% 0}
#ph>div{display:grid;gap:6px;justify-items:start}#pw{background:#f6dfe2;border-radius:12px;padding:8px 12px;line-height:1.32}#pm{background:#7f1735;color:#fff;min-height:44px;font-size:17px}#pm:hover{background:#5f0f27}
#pb{position:fixed;left:0;top:0;z-index:3;width:max-content;max-width:min(290px,calc(100% - 20px));background:#7f1735;color:#fff;border-radius:16px;padding:9px 14px;line-height:1.3;pointer-events:none}.lb.pi{background:#7f1735;color:#fff}
#start{padding:20px 22px 22px}''',1)
    open('index.html','w').write(h)
