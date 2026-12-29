// Films the short intro video inside the game: one JPEG picture for each step of the game clock.
//   node film.js http://127.0.0.1:8123 en times.json pictures/ 24 0,1,2
//   (address of the game, language, caption times from voice.py, folder, pictures a second, scenes)
// PW: playwright module, CHROME: browser file, THREE: a local three.min.js when the network is closed.
const { chromium } = require(process.env.PW || 'playwright'), fs = require('fs');
const [base, lang, timesFile, out, fps, list] = process.argv.slice(2);
const FPS = +fps, T = JSON.parse(fs.readFileSync(timesFile))[lang], LAST = 7;
const from = n => n === 0 ? 0 : n === 8 ? from(5) + line(5, 1) + 1.7 : n === 9 ? from(0) + from(1) * .62 : T.lines.find(l => l[0] === n)[1] - .3;
const to = n => n === LAST ? T.len : n === 5 ? from(8) : n === 8 ? from(6) : n === 0 ? from(9) : n === 9 ? from(1) : from(n + 1);
const line = (n, k) => T.lines.filter(l => l[0] === n)[k][1] - from(n); // when sentence k of a scene starts

// What is saved before a scene starts: the number of finished islands.
const READY = { 0: 9, 1: 1, 6: 1, 8: 1, 9: 9 };

// [second in the scene, what happens then]
const SCENES = {
  0: [[0, () => { begin(); window.fly = 1; }]],
  9: [[0, () => { begin(); ganit.go(3.4); window.fly = 2; }]],
  1: [[0, () => { begin(); ganit.go(.5); const s = $$('stick'); s.hidden = false; put(0, 9.5); push(0, .001); }], [line(1, 1) - .1, () => { window.steer = 'pythagoras'; }],
    [line(1, 2) - .3, () => { window.steer = null; push(); }], [line(1, 2) + .1, () => { ganit.keys.r = 1; }], [line(1, 2) + 1.2, () => { ganit.keys.r = 0; }]],
  2: [[0, () => { begin(); stand('who', 0, -1.6, 2); }], [1.1, () => { tap('#pr', false); ganit.openSpot(ganit.spots.find(p => p.k === 'who')); ganit.go(.7); }],
    [line(2, 1) + .2, () => { ganit.Quest.shut(); Save.step(0, 'd', 1); Save.step(0, 'c', 1); ganit.Quest.talk(0); ganit.go(.8); }], [line(2, 1) + 1.0, () => tap('#lqb .op')],
    [line(2, 1) + 1.9, () => { ganit.Quest.shut(); ganit.openLab(ganit.spots.find(p => p.k === 'obj' && p.id === RULES.islands[0].lab)); ganit.go(.8); window.slide = 1; }]],
  3: [[0, () => { begin(); for (const k of ['d', 'c', 'p', 'e', 'u']) Save.step(0, k, 1); const Q = ganit.Quest; Q.talk(0); for (let k = 0; k < 40 && !(Q.S.q.k === 'num' && Q.stepText(Q.S.q)); k++) { Q.shut(); Q.talk(0); } ganit.go(1.5); }],
    [.5, () => tap('#lqh')], [line(3, 1) + .1, () => tap('#lqh')], [line(3, 1) + .9, () => tap('#lqh')]],
  4: [[0, () => { begin(); ganit.cards.euclid = 2; ganit.openQuiz(ganit.spots.find(p => p.k === 'who')); ganit.go(2); }], [.8, () => tap(document.querySelectorAll('#qo button')[QUIZ[localStorage.getItem('ganit-lang')].euclid[2].a])]],
  5: [[0, () => { begin(); for (const k of ['d', 'c', 'p', 'e', 'u', 'a']) Save.step(0, k, 1); Save.step(0, 'q', 4); stand('gate', 0, 0, 8); ganit.keys.u = 1; }],
    [1.4, () => { ganit.keys.u = 0; ganit.Quest.gate(0); ganit.go(.6); }], [1.9, () => tap('#lqa .main')], [2.7, () => { Ask.solve(ganit.Quest.S.q); tap('#lqn'); }]],
  8: [[0, () => { begin(); put(0, 9.5); ganit.keys.u = 1; }]],
  6: [[0, () => { begin(); ganit.openMap(); }], [.8, () => { const e = document.querySelectorAll('.isl')[0]; tap(e, false); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); const d = document.querySelector('.know'); if (d) { d.open = true; d.scrollIntoView({ block: 'end' }); } }]],
  7: [[0, () => { begin(); ganit.go(.6); }]],
};

// Helpers that live in the page.
function helpers() {
  const g = ganit; window.$$ = i => document.getElementById(i);
  const st = document.createElement('style');
  st.textContent = '*{animation:none!important;transition:none!important}#toast,#gain,#tip,#coach,#isle{display:none!important}.tapc{position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,200,60,.45);box-shadow:0 0 0 3px #fff,0 0 0 6px rgba(43,29,40,.5);z-index:9999;pointer-events:none;display:none}';
  document.head.append(st);
  const c = document.createElement('div'); c.className = 'tapc'; document.body.append(c); let left = 0;
  window.begin = () => { g.enter(); if (g.mode === 'host') g.shutHost(); g.go(.2); };
  window.stand = (k, i, x, back) => { const p = g.spots.filter(p => p.k === k)[i]; g.me.x = p.x + x; g.me.s = p.s - back; g.cam.yaw = Math.atan2(p.x - g.me.x, p.s - g.me.s); g.me.h = g.cam.yaw; g.cam.pos = null; g.go(.4); };
  window.put = (i, d) => { const m = g.me; m.x = 0; m.s = g.isles[i].s + d; m.y = g.ground(0, m.s); m.h = 0; g.cam.yaw = 0; g.cam.pos = null; g.go(.3); };
  window.follow = (who = 'euclid') => { const p = g.spots.find(p => p.k === 'who' && p.id === who); g.me.walk = { x: p.x - 1, s: p.s - 1.6, t: 0 }; };
  // a finger on the round joystick: push(right, ahead) from -1 to 1, push() lets go
  window.push = (x, y) => { const s = $$('stick'), b = s.getBoundingClientRect(), r = b.width / 2, go = (n, x, y) => s.dispatchEvent(new PointerEvent(n, { pointerId: 7, bubbles: true, cancelable: true, clientX: b.left + r + x, clientY: b.top + r - y })); if (x === undefined) { window.held = 0; return go('pointerup', 0, 0); } if (!window.held) { window.held = 1; go('pointerdown', 0, 0); } go('pointermove', x * r * .72, y * r * .72); };
  window.tap = (el, press = true) => { const e = typeof el === 'string' ? document.querySelector(el) : el; if (!e) { console.log('nothing to press: ' + el); return; } const r = e.getBoundingClientRect(); c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + r.height / 2 + 'px'; c.style.display = 'block'; left = .45; if (press) e.click(); };
  window.frame = (t, len, dt) => {
    if (window.slide) { const r = document.querySelector('#lx input[type=range]'); if (r) { const u = Math.sin((window.slideT = (window.slideT || 0) + dt) * 1.6) * .5 + .5; r.value = +r.min + (r.max - r.min) * u; r.dispatchEvent(new Event('input', { bubbles: true })); } }
    if (window.steer) { const p = g.spots.find(p => p.k === 'who' && p.id === window.steer), a = Math.atan2(p.x - 1 - g.me.x, p.s - 1.6 - g.me.s) - g.cam.yaw; window.pushed = Math.min(.95, (window.pushed || .2) + dt * .5); push(Math.sin(a) * window.pushed, Math.cos(a) * window.pushed); }
    let eye = null;
    if (window.fly) { const S = g.isles, u = t / len; if (window.fly === 1) { const s = S[0].s - 24 + u * 16; g.me.s = s + 14; g.me.x = 0; eye = [-13 + u * 4, s, 12 - u * 2, 0, S[1].s - 6, 0]; } else { const H = S[9]; g.me.s = H.s - 9; eye = [17 - u * 3, H.s - 17 + u * 3, H.y + 7 - u * 2, 0, H.s, H.y - 3 + u * 4]; } }
    g.go(dt); if (left > 0 && (left -= dt) <= 0) c.style.display = 'none';
    if (eye) { const e = g.eyeOf(); e.position.set(eye[0], eye[2], -eye[1]); e.lookAt(eye[3], eye[5], -eye[4]); e.updateMatrixWorld(); for (const i of document.body.children) if (i.id !== 'view') i.style.visibility = 'hidden'; }
    if (g.mode === 'free' || g.mode === 'lab' || window.fly || !(window.shots = ((window.shots || 0) + 1) % 5) || window.modeWas !== g.mode) g.draw(); window.modeWas = g.mode; // a standing picture is drawn five times less often
  };
}

(async () => {
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  fs.mkdirSync(out, { recursive: true });
  for (const n of list.split(',').map(Number)) {
    const cx = await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 4 / 3 }), p = await cx.newPage(); p.setDefaultTimeout(60000);
    p.on('pageerror', e => console.log('ERR scene', n, e.message)); p.on('console', m => /nothing to press/.test(m.text()) && console.log('scene', n, m.text()));
    await p.route('**/*', r => { const u = r.request().url(); if (process.env.THREE && u.includes('three.min.js')) return r.fulfill({ path: process.env.THREE, contentType: 'text/javascript' }); return u.startsWith(base) ? r.continue() : r.abort(); });
    await p.addInitScript(l => { localStorage.setItem('ganit-lang', l); localStorage.setItem('ganit-gfx', 'mid'); localStorage.setItem('ganit-pi', '1'); }, lang);
    const ready = () => p.waitForFunction(() => window.ganit && ganit.LV.length && !document.getElementById('go').disabled);
    await p.goto(base + '/index.html#test'); await ready();
    const done = READY[n] || 0;
    if (done) {
      await p.evaluate(done => { for (let i = 0; i < done; i++) { for (const k of ['d', 'c', 'p', 'e', 'u', 'a']) Save.step(i, k, 1); Save.step(i, 'q', 4); Save.S.mastery[i] = { ok: 1, best: 5, tries: 1 }; for (const s of Object.keys(LESSONS[i].skill).slice(0, 4)) Save.S.skill[RULES.islands[i].id + '.' + s] = { r: 3, w: 0, f: 0, g: s.length % 3 ? 1 : 9 }; } if (done > 8) { Save.S.old = 9; Save.S.hallUp = 1; localStorage.setItem('ganit-cards', JSON.stringify(Object.fromEntries(RULES.islands.map(r => [r.who, 3])))); } Save.save(); localStorage.setItem('ganit-stage', String(done)); }, done);
      await p.reload(); await ready();
    }
    await p.evaluate(helpers);
    const E = SCENES[n].map(([t, f]) => [t, f]), k0 = Math.round(from(n) * FPS), K = Math.round(to(n) * FPS) - k0; let e = 0;
    for (let k = 0; k < K; k++) {
      const t = k / FPS; while (e < E.length && E[e][0] <= t + 1e-6) await p.evaluate(E[e++][1]);
      await p.evaluate(([t, len, dt]) => frame(t, len, dt), [t, to(n) - from(n), 1 / FPS]);
      await p.screenshot({ path: `${out}/${lang}-${String(k0 + k).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
    console.log(lang, 'scene', n, K, 'pictures'); await cx.close();
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
