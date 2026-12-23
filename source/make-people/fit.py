import json,sys
exec(open('people.py').read().split("if __name__=='__main__':")[0])
from scipy.optimize import lsq_linear
P=json.load(open('spec.json'));p=dict(P['anupam']);p['race']=S;E='expression/units/caucasian/'
H=np.array(sorted({a[0] for f in cats['head'] for a in f}));v=v0
lipm=mag('mouth/mouth-upperlip-volume-incr','mouth/mouth-lowerlip-volume-incr')
eyL=(v0[14598:14670].min(0)+v0[14598:14670].max(0))/2;print('eye',eyL)
c=[i for i in H if lipm[i]>.12];cor=max(c,key=lambda i:v[i,0]);
mid=[i for i in H if abs(v[i,0])<.02 and v[i,2]>.9]
tip=max([i for i in mid if 6.6<v[i,1]<7.3],key=lambda i:v[i,2])
sub=min([i for i in mid if 6.73<v[i,1]<v[tip,1]],key=lambda i:v[i,2]);chin=min([i for i in mid],key=lambda i:v[i,1])
lm=[i for i in mid if lipm[i]>.3];mth=min(c,key=lambda i:abs(v[i,1]-v[cor,1])+abs(v[i,0]))
w1=max([i for i in H if nose[i]>.12 and 6.74<v[i,1]<6.95 and v[i,2]>1.33 and v[i,0]<.26],key=lambda i:v[i,0])
fw=max([i for i in H if abs(v[i,1]-eyL[1])<.06 and .66<v[i,2]<.9],key=lambda i:v[i,0]);jw_=max([i for i in H if abs(v[i,1]-v[cor,1])<.07 and v[i,2]>.25],key=lambda i:v[i,0])
L=dict(cor=cor,tip=tip,sub=sub,chin=chin,wing=w1,face=fw,jaw=jw_)
for k,i in L.items():print(k,i,v[i].round(3))
print('lipmid',sorted([(round(v[i,1],3),round(v[i,2],3)) for i in lm]))
def base(t):
    q=dict(p);q['t']=t;g=q['sex'];w=v0.copy()
    for race,rw in q['race'].items():
        for ag,aw in(('young',1-q['age']),('old',q['age'])):w=w+tgt(f'macrodetails/{race}-{g}-{ag}')*rw*aw
    fat=q['fat']
    for ag,aw in(('young',1-q['age']),('old',q['age'])):
        for n,x in(('averageweight',1-fat),('maxweight',fat)):
            for mu,mq in(('averagemuscle',1-q['thin']),('minmuscle',q['thin'])):w=w+tgt(f'macrodetails/universal-{g}-{ag}-{mu}-{n}')*aw*x*mq
    return w
def T(n):return sum(tgt(m) for m in([n.replace('*',s) for s in 'lr'] if '*' in n else [n]))
def me(w):
    e=[(w[a:b].min(0)+w[a:b].max(0))/2 for a,b in((14598,14670),(14670,14742))];s=e[0][0]-e[1][0];y=e[0][1]
    return np.array([(y-w[sub,1])/s,(y-w[cor,1])/s,(y-w[chin,1])/s,2*w[fw,0]/s,2*w[jw_,0]/s,2*w[w1,0]/s,2*w[cor,0]/s,s])
names=['nose','mouth','chin','facew','jaww','nosew','mouthw','eyegap']
goal=np.array([.67,.94,1.62,2.12,1.98,.58,.82,.62]);wt=np.array([3,3,2,2,1.5,2,2,4.])
cand=['nose/nose-width3-decr','nose/nose-width3-incr','nose/nose-flaring-decr','nose/nose-flaring-incr','nose/nose-trans-up','nose/nose-trans-down','nose/nose-scale-vert-decr','nose/nose-scale-vert-incr','mouth/mouth-trans-up','mouth/mouth-trans-down','mouth/mouth-scale-horiz-decr','mouth/mouth-scale-horiz-incr','chin/chin-height-decr','chin/chin-height-incr','chin/chin-width-incr','head/head-scale-horiz-incr','head/head-scale-horiz-decr','head/head-fat-incr','nose/nose-width1-incr','nose/nose-scale-horiz-incr','nose/nose-scale-horiz-decr','head/head-square','head/head-round','eyes/*-eye-trans-in','eyes/*-eye-trans-out','eyes/*-eye-scale-incr','chin/chin-bones-incr']
fix={"cheek/*-cheek-volume-incr":.2,"nose/nose-point-width-incr":.3,E+"mouth-corner-puller":.22,"eyes/*-eye-height2-incr":.25}
b=base({})
for n,q in fix.items():b=b+T(n)*q
m0=me(b);J=np.array([(me(b+T(n)*.5)-m0)/.5 for n in cand]).T
r=lsq_linear(np.vstack([J*wt[:,None],np.eye(len(cand))*.12]),np.r_[(goal-m0)*wt,np.zeros(len(cand))],bounds=(0,1));t={**fix,**{n:round(float(x),3) for n,x in zip(cand,r.x) if x>.03}}
w=b+sum(T(n)*x for n,x in zip(cand,r.x));m1=me(w)
for i,n in enumerate(names):print(n,'goal',goal[i],'before',m0[i].round(3),'after',m1[i].round(3))
print(t);P['anupam'].update(t=t,tone='#9b6443',lip='#87503f',jawbeard=1,beard=0,stub=.1,brow=.05,sides=1);json.dump(P,open('spec.json','w'))
