import sys;sys.path.insert(0,'/tmp/mk2')
from core import *;from px import fit as proxy,pack,A
v0,vt,F=load()
RACE={'S':{'caucasian':.62,'african':.14,'asian':.24},'C':{'caucasian':1.},'M':{'caucasian':.8,'asian':.2}}
def T(n):
    'one shape change; * stands for the left and the right side'
    if '*' in n:return sum(tgt(n.replace('*',s)) for s in('l','r'))
    if '%' in n:return sum(tgt(n.replace('%',s)) for s in('left','right'))
    return tgt(n)
def macro(p):
    g=p['sex'];w=v0.copy();ag=p.get('age',0);fat=p.get('fat',0);thin=p.get('thin',.6)
    for race,rw in RACE[p['race']].items():
        for a,aw in(('young',1-ag),('old',ag)):
            if rw*aw:w=w+tgt(f'macrodetails/{race}-{g}-{a}')*rw*aw
    for a,aw in(('young',1-ag),('old',ag)):
        for n,q in[('averageweight',1-abs(fat)),('maxweight' if fat>0 else 'minweight',abs(fat))]:
            for mu,mq in(('averagemuscle',1-thin),('minmuscle',thin)):
                if aw*q*mq:w=w+tgt(f'macrodetails/universal-{g}-{a}-{mu}-{n}')*aw*q*mq
    return w
D_=TD
PAIRS=[]
def pr(d,a,b):PAIRS.append((f'{d}/{a}',f'{d}/{b}'))
for q in('*-eye-corner1','*-eye-corner2','*-eye-eyefold-angle'):pr('eyes',q+'-down',q+'-up')
for q in('*-eye-height1','*-eye-height2','*-eye-height3','*-eye-scale','*-eye-bag'):pr('eyes',q+'-decr',q+'-incr')
pr('eyes','*-eye-trans-down','*-eye-trans-up');pr('eyes','*-eye-trans-in','*-eye-trans-out');pr('eyes','*-eye-push1-in','*-eye-push1-out');pr('eyes','*-eye-push2-in','*-eye-push2-out')
pr('nose','nose-base-down','nose-base-up');pr('nose','nose-curve-concave','nose-curve-convex');pr('nose','nose-point-down','nose-point-up');pr('nose','nose-trans-down','nose-trans-up');pr('nose','nose-trans-backward','nose-trans-forward');pr('nose','nose-nostrils-angle-down','nose-nostrils-angle-up')
for q in'flaring greek hump nostrils-width point-width scale-depth scale-horiz scale-vert septumangle volume width1 width2 width3'.split():pr('nose',f'nose-{q}-decr',f'nose-{q}-incr')
for q in'cupidsbow cupidsbow-width lowerlip-height lowerlip-volume lowerlip-width philtrum-volume scale-depth scale-horiz scale-vert upperlip-height upperlip-volume upperlip-width'.split():pr('mouth',f'mouth-{q}-decr',f'mouth-{q}-incr')
pr('mouth','mouth-angles-down','mouth-angles-up');pr('mouth','mouth-trans-down','mouth-trans-up');pr('mouth','mouth-trans-backward','mouth-trans-forward');pr('mouth','mouth-lowerlip-middle-down','mouth-lowerlip-middle-up');pr('mouth','mouth-upperlip-middle-down','mouth-upperlip-middle-up')
for q in'bones height jaw-drop prognathism prominent width'.split():pr('chin',f'chin-{q}-decr',f'chin-{q}-incr')
for q in'bones inner volume'.split():pr('cheek',f'*-cheek-{q}-decr',f'*-cheek-{q}-incr')
pr('cheek','*-cheek-trans-down','*-cheek-trans-up')
for q in'fat scale-depth scale-horiz scale-vert'.split():pr('head',f'head-{q}-decr',f'head-{q}-incr')
for q in'diamond invertedtriangular oval rectangular round square triangular'.split():PAIRS.append((None,f'head/head-{q}'))
for q in'scale-vert temple nubian'.split():pr('forehead',f'forehead-{q}-decr',f'forehead-{q}-incr')
pr('forehead','forehead-trans-backward','forehead-trans-forward');pr('eyebrows','eyebrows-trans-down','eyebrows-trans-up');pr('eyebrows','eyebrows-angle-down','eyebrows-angle-up');pr('eyebrows','eyebrows-trans-backward','eyebrows-trans-forward')
def shape(p):
    w=macro(p)
    for n,q in p.get('t',{}).items():w=w+T(n)*q
    return w
