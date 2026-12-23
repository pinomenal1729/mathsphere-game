# Solves every question again in a different way and compares. python3 check-bank.py bank.json
import json,sys,math,re,itertools
from fractions import Fraction as Fr
L=json.load(open(sys.argv[1]));bad={};done=set()
def fail(e,m):bad.setdefault((e['isl'],e['id'],m[:10]),(e,m))
r=math.radians;near=lambda a,b,t=1e-6:abs(a-b)<=t
sl=lambda f,x:(f(x+1e-5)-f(x-1e-5))/2e-5
def argm(f,a,b,s=1):
    n=20001;xs=[a+(b-a)*i/(n-1) for i in range(n)];return max(xs,key=lambda x:s*f(x))
tan3={30:1/math.sqrt(3),45:1,60:math.sqrt(3)}
def coins(n,k):return sum(1 for t in itertools.product([0,1],repeat=n) if sum(t)==k)
def parts(n,m=None):
    m=m or n
    if n==0:return 1
    return sum(parts(n-i,min(i,n-i) or 1) if n-i else 1 for i in range(1,min(m,n)+1))
N={ # number answers, solved again
'slope:rise':lambda v:v['u']/v['d'],'slope:two':lambda v:(v['Y']-v['y'])/(v['X']-v['x']),'slope:line':lambda v:sum([v['a']]*v['x'])+v['c'],
'pyth:hyp':lambda v:math.hypot(v['a'],v['b']),'pyth:area':lambda v:v['a']+v['b'],'pyth:ladder':lambda v:next(b for b in range(1,99) if b*b+v['a']**2==v['c']**2),'pyth:dist':lambda v:math.dist((v['x'],v['y']),(v['X'],v['Y'])),
'ap:next':lambda v:[v['a']+i*v['d'] for i in range(5)][-1],'ap:nth':lambda v:list(range(v['a'],v['a']+v['d']*99,v['d']))[v['n']-1],'ap:whichn':lambda v:list(range(v['a'],9999,v['d'])).index(v['x'])+1,'ap:sum':lambda v:sum(v['a']+i*v['d'] for i in range(v['n'])),'ap:mid':lambda v:(v['x']+v['z'])/2,
'trig:ratio':lambda v:{'sin':math.sin,'cos':math.cos,'tan':math.tan}[v['k']](math.atan2(v['a'],v['b'])),'trig:height':lambda v:v['d']*math.tan(r(v['A'])),'trig:ship':lambda v:v['h']/math.tan(r(v['A'])),'trig:ident':lambda v:math.cos(math.asin(v['p']/v['c'])),
'parab:mid':lambda v:argm(lambda x:-(x-v['a'])*(x-v['b']),-20,20),'parab:sym':lambda v:2*v['t']-(v['t']-v['d']),'parab:min':lambda v:min(x*x/1e4-v['b']*x/100+v['c'] for x in range(-2000,2000)),'parab:value':lambda v:v['x']**2/v['K']+v['c'],
'sine:val':lambda v:math.sin(r(v['a'])),'sine:period':lambda v:next(p for p in [i/2 for i in range(1,800)] if all(near(math.sin(r(v['k']*(x+p))),math.sin(r(v['k']*x)),1e-9) for x in (3,17,71,111))),'sine:twin':lambda v:next(x for x in range(0,181) if x!=v['a'] and near(math.sin(r(x)),math.sin(r(v['a'])),1e-9)),'sine:arc':lambda v:v['R']*r(v['a'])/math.pi,
'vec:len':lambda v:math.hypot(v['a'],v['b']),'vec:scale':lambda v:v['n'],'vec:dot':lambda v:sum(x*y for x,y in zip(v['a'],v['b'])),'vec:right':lambda v:next(y for y in range(1,60) if v['s0']*v['x']+v['s1']*y==0),
'calc:at':lambda v:sl(lambda x:v['a']*x*x+v['b']*x,v['x']),'calc:fall':lambda v:sl(lambda t:5*t*t,v['t']),'calc:turn':lambda v:argm(lambda x:v['a']*x*x-2*v['a']*v['h']*x+v['c'],-10,10,-1),'calc:area':lambda v:sum(v['k']*(i+.5)*v['b']/1000*v['b']/1000 for i in range(1000)),
'prob:spin':lambda v:v['k']/v['n'],'prob:not':lambda v:1-v['p'],'prob:dice':lambda v:sum(1 for a in range(1,7) for b in range(1,7) if a+b==v['s']),'prob:coins':lambda v:coins(v['n'],v['k']),'prob:both':lambda v:sum(1 for a in range(v['a']) for b in range(v['b']) if a==b==0)/(v['a']*v['b']),
'adv:euclid:euclid':lambda v:math.gcd(v['x'],v['y']),'adv:gauss:gauss':lambda v:sum(x for x in range(1,v['N']+1) if x%v['d']==0),'adv:khwarizmi:khwarizmi':lambda v:next(x for x in range(1,99) if x*x+2*v['h']*x==v['x']**2+2*v['h']*v['x']),'adv:archimedes:archimedes':lambda v:sum(v['h']*(1-(2*(i+.5)/2000-1)**2)*v['b']/2000 for i in range(2000)),
'adv:aryabhata:aryabhata':lambda v:next(x for x in range(1,999) if x%v['L'][0]==v['L'][1] and x%v['L'][2]==v['L'][3]),'adv:newton:newton':lambda v:v['x']-(v['x']**2-v['N'])/(2*v['x']),'adv:ramanujan:ramanujan':lambda v:parts(v['n']),
'adv:brahmagupta:brahmagupta':lambda v:(lambda a,b,c,d:math.sqrt(math.prod((a+b+c+d)/2-x for x in(a,b,c,d))))(*v['L'][:4]),'adv:noether:noether':lambda v:sum(1 for k in range(v['n']) for s in(1,-1))}
P={ # questions with parts
'slope:ramp':lambda v:[v['h']*v['R'],100*v['h']/(v['h']*v['R']/v['k']),v['k']],'pyth:box':lambda v:[math.hypot(v['a'],v['b']),math.sqrt(v['a']**2+v['b']**2+v['h']**2)],'ap:seats':lambda v:[v['a']+(v['n']-1)*v['d'],sum(v['a']+i*v['d'] for i in range(v['n']))],
'trig:twoang':lambda v:[v['h']/math.tan(r(60)),v['h']/math.tan(r(30)),v['h']/math.tan(r(30))-v['h']/math.tan(r(60))],'parab:ball':lambda v:(lambda f:[next(t/100 for t in range(1,2000) if f(t/100)<=1e-9),argm(f,0,10),max(f(t/1000) for t in range(10000))])(lambda t:v['u']*t-5*t*t),
'sine:wheel':lambda v:[v['c']+v['R']*math.sin(r(30)),max(v['c']+v['R']*math.sin(r(x)) for x in range(360)),v['c']+v['R']*math.sin(r(210))],'vec:need':lambda v:[v['T'][0]-v['w'][0],v['T'][1]-v['w'][1]],'vec:river':lambda v:[math.hypot(v['a'],v['b']),v['t'],v['a']*v['t']],
'calc:fence':lambda v:(lambda f:[argm(f,0,v['P']/2),max(f(x/100) for x in range(v['P']*50))])(lambda x:x*(v['P']/2-x)),'prob:fair':lambda v:[v['win']/v['n'],(v['cost']-v['win']/v['n'])*v['n']*10],
'adv:pythagoras:pythagoras':lambda v:[v['p']**2-v['q']**2,2*v['p']*v['q'],math.hypot(v['p']**2-v['q']**2,2*v['p']*v['q'])],'adv:euler:euler':lambda v:[(v['p']*(5 if v['p']==12 else 4)+6*v['h'])//2,2+(v['p']*(5 if v['p']==12 else 4)+6*v['h'])//2-v['p']-v['h']]}
def frac(s):
    s=s.replace('−','-').strip();m=re.fullmatch(r'(-?)<span class="fr"><i>(-?\d+)</i><i>(-?\d+)</i></span>',s)
    if m:return Fr(int(m[2]),int(m[3]))*(-1 if m[1] else 1)
    try:return Fr(s.replace(' m','').replace('°',''))
    except Exception:return None
def pt(s):return tuple(int(x) for x in s.replace('−','-').strip('()').split(','))
def one(e,right,isok,o):
    if not isok(o[0]):fail(e,'marked choice is wrong '+str(o[0]))
    for x in o[1:]:
        if isok(x):fail(e,'another choice is right too '+str(x))
def tri(s):
    a=sorted(int(x) for x in s.split(','));return a[0]**2+a[1]**2==a[2]**2
def nums(s):return sorted(re.findall(r'\d+(?:\.\d+)?',re.sub(r'<[^>]*>',' ',s)))
for e in L:
    k=e['isl']+':'+e['id'];v=e['v'];done.add(k)
    try:
        for f in ('q','w'):
            if not(isinstance(e[f],list) and len(e[f])==2 and all(e[f])):fail(e,f+' needs two languages')
        if len(e['h'])!=2:fail(e,'needs two hints')
        tx=[e['q'],e['w'],*e['h'],*[p['q'] for p in e.get('parts') or []],*[o for o in (e.get('o') or []) if isinstance(o,list)],*(e.get('steps') or [])]
        for t in tx:
            if re.search(r'undefined|NaN|null|\[object|Infinity',' '.join(map(str,t))):fail(e,'broken text '+str(t)[:90])
            if nums(t[0])!=nums(t[1]):fail(e,'numbers differ between languages: '+t[0][:60]+' | '+t[1][:60])
            if re.search(r'\+ −|− −|\+ -|-\d',re.sub(r'<[^>]*>','',t[0])):fail(e,'ugly sign: '+t[0][:80])
        if re.search('NaN|undefined|Infinity',str(e['fig'])):fail(e,'broken picture')
        if e.get('o'):
            o=[x[0] if isinstance(x,list) else x for x in e['o']]
            if len(set(o))!=len(o):fail(e,'same choice twice '+str(o))
            if len(o)<3:fail(e,'too few choices')
        if e.get('pairs'):
            rr=[json.dumps(p[1]) for p in e['pairs']];ll=[json.dumps(p[0]) for p in e['pairs']]
            if len(set(rr))!=len(rr) or len(set(ll))!=len(ll):fail(e,'pairs repeat '+str(rr))
        if e['k']=='num' and e['isl']!='hall':
            if not near(N[k](v),e['a'],max(e['tol'],1e-6) if 'trig' in k or 'archi' in k or 'parab:m' in k or 'turn' in k else 2e-6):fail(e,f"answer {e['a']} but solved {N[k](v)}")
        if e['k']=='multi':
            for i,(x,p) in enumerate(zip(P[k](v),e['parts'])):
                if not near(x,p['a'],p['tol']+1e-6):fail(e,f"part {i} {p['a']} but solved {x}")
            if len(P[k](v))!=len(e['parts']):fail(e,'part count')
        if e['k']=='graph' and (not e['ok'] or e['start'] or e['hits']<1 or e['hits']>max(2,e['all']*.1)):fail(e,f"graph: ok {e['ok']} start {e['start']} hits {e['hits']}/{e['all']}")
        if e['k']=='mcq':
            if k=='slope:steep':one(e,0,lambda x:Fr(int(re.findall(r'\d+',x)[0]),int(re.findall(r'\d+',x)[1]))==max(Fr(a,b) for a,b in v['L']),o)
            if k in('slope:graphm',):one(e,0,lambda x:frac(x)==Fr(str(v['s'])),o)
            if k=='slope:perp':one(e,0,lambda x:frac(x)*v['s']==-1,o)
            if k=='pyth:which':one(e,0,tri,o)
            if k=='pyth:angle':a,b,c=sorted((v['a'],v['b'],v['c']));z=a*a+b*b-c*c;ok='more than' if z<0 else 'less than';one(e,0,lambda x:ok in x,o);assert a+b>c
            if k=='pyth:root':d=v['n']*math.sqrt(2);assert abs(float(o[0][:-2])-d)==min(abs(float(x[:-2])-d) for x in o)
            if k=='ap:isap':one(e,0,lambda x:(lambda q:len({b-a for a,b in zip(q,q[1:])})==1)([int(y) for y in x.replace('−','-').split(',')]),o)
            if k=='trig:std':
                fn={'sin':math.sin,'cos':math.cos,'tan':math.tan}[v['x'][:3]](r(int(re.findall(r'\d+',v['x'])[0])))
                ev=lambda s:eval(re.sub(r'√(\d)',r'math.sqrt(\1)',re.sub(r'<span class="fr"><i>(.*?)</i><i>(.*?)</i></span>',r'(\1)/(\2)',s)))
                one(e,0,lambda x:near(ev(x),fn,1e-9),o)
            if k=='trig:crane':one(e,0,lambda x:near(v['L']*math.cos(r(int(x[:-1]))),v['g'],.15),o)
            if k=='parab:roots':one(e,0,lambda x:all(q*q-v['s']*q+v['p']==0 for q in [int(z) for z in re.findall(r'-?\d+',x.replace('−','-'))]),o)
            if k=='parab:disc':d=v['b']**2-4*v['a']*v['c'];w='2 points' if d>0 else '1 point' if d==0 else 'never';one(e,0,lambda x:w in x,o)
            if k=='sine:amp':one(e,0,lambda x:near(float(x),max(v['A']*math.sin(r(v['k']*t/4)) for t in range(1441)),1e-3),o)
            if k=='vec:add':one(e,0,lambda x:pt(x)==(v['a'][0]+v['b'][0],v['a'][1]+v['b'][1]),o)
            if k=='vec:unit':
                def un(x):
                    q=[float(Fr(int(a),int(b))) for a,b in re.findall(r'<i>(\d+)</i><i>(\d+)</i>',x)] or [1,1];return near(math.hypot(*q),1,1e-9) and near(q[0]*v['b'],q[1]*v['a'],1e-9)
                one(e,0,un,o)
            if k=='calc:pow':
                def pv(s,x):
                    m=re.fullmatch(r'(\d*)x?([²³⁴⁵⁶]?)',s);c=int(m[1] or 1);p='xx²³⁴⁵⁶'.index(m[2]) if m[2] else (1 if 'x' in s else 0);return c*x**p
                d=sl(lambda x:v['c']*x**v['n'],1.7);one(e,0,lambda s:near(pv(s,1.7),d,1e-4),o)
            if k=='prob:range':one(e,0,lambda x:0<=(float(x[:-1])/100 if x.endswith('%') else float(frac(x)))<=1,o)
        if k=='parab:vert':
            for (a,b),(h,q) in zip(e['pairs'],v['P']):assert pt(b)==(h,q) and eval(re.sub(r'\((x [+−] \d)\)²',r'(\1)**2',a.split('=')[1]).replace('x²','x**2').replace('−','-'),{'x':h})==q
        if k=='ap:diffs':
            for a,b in e['pairs']:z=[int(x) for x in a.replace('−','-').replace('…','').split(',')];assert z[1]-z[0]==z[2]-z[1]==int(b.replace('−','-'))
        if k=='sine:rad':
            for a,b in e['pairs']:x=re.sub(r'<span class="fr"><i>(.*?)</i><i>(.*?)</i></span>',r'\1/\2',b).replace('2π','2*math.pi').replace('π','math.pi');assert near(eval(x),r(int(a[:-1])),1e-9)
        if k=='calc:pair':
            g={'x²':lambda x:x*x,'5x':lambda x:5*x,'x³':lambda x:x**3,'7':lambda x:7,'sin x':math.sin,'x² + 3x':lambda x:x*x+3*x};h={'2x':lambda x:2*x,'5':lambda x:5,'3x²':lambda x:3*x*x,'0':lambda x:0,'cos x':math.cos,'2x + 3':lambda x:2*x+3}
            for a,b in e['pairs']:assert near(sl(g[a],.7),h[b](.7),1e-4)
    except AssertionError:fail(e,'a check failed')
    except Exception as x:fail(e,'could not check: '+repr(x))
# the Hall
H=[9/12,math.hypot(12,9),sum(3+2*i for i in range(15)),math.degrees(math.atan2(10,10)),max(6*x/100-(x/100)**2 for x in range(601)),9+2*math.sin(r(210)),math.hypot(6,8),argm(lambda t:10*t-t*t,0,10),sum(1 for t in itertools.product([0,1],repeat=3) if any(t))/8]
for i,(h,e) in enumerate(zip(H,[e for e in L if e['isl']=='hall'])):
    if not near(h,e['a'],1e-3):print('HALL',i,h,e['a']);bad[('hall',i,'')]=(e,'')
print(len(L),'questions from',len(done),'recipes checked;',len(bad),'kinds of problems')
for k in list(bad)[:40]:print(k[:2],bad[k][1][:230],json.dumps(bad[k][0]['v'],ensure_ascii=False)[:90])
