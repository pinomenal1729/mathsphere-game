import sys;sys.path.insert(0,'/tmp/mk')
from core import *
import base64,io
from PIL import Image,ImageFilter
v0,vt,F=load()
rng=np.random.default_rng(4)
# ---------- skeleton ----------
sk=json.load(open(M+'default.mhskel'));B=sk['bones'];J=sk['joints']
KEEP=['root','spine04','spine02','neck01','head','jaw','orbicularis03.L','orbicularis03.R','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','upperleg01.R','lowerleg01.R','foot.R']+[f'finger{f}-{j}.{s}' for s in 'LR' for f in range(1,6) for j in((2,3) if f==1 else (1,2))]
def anc(b,s=KEEP):
    while b not in s:b=B[b]['parent']
    return KEEP.index(b)
PAR=[-1 if B[k]['parent'] is None else anc(B[k]['parent']) for k in KEEP]
W=np.zeros((19158,len(KEEP)));raw=json.load(open(M+'default_weights.mhw'))['weights']
Wf={}
for b,l in raw.items():
    a=np.array(l);i=a[:,0].astype(int);np.add.at(W,(i,anc(b)),a[:,1])
    if b.startswith('finger'):
        w=np.zeros(19158);w[i]=a[:,1];Wf[b]=w
s=W.sum(1,keepdims=True);W=np.where(s>0,W/np.maximum(s,1e-9),0);W[s[:,0]==0,0]=1
# soft weights round the finger joints
HN=[i for i,k in enumerate(KEEP) if k.startswith('finger') or k.startswith('wrist')]
adj={}
for f in F['body']:
    q=[a[0] for a in f]
    if abs(v0[q[0]][0])>4.2:
        for i in range(len(q)):adj.setdefault(q[i],set()).update((q[i-1],q[(i+1)%len(q)]))
for _ in range(1):
    n=W.copy()
    for i,a in adj.items():n[i]=.7*W[i]+.3*W[list(a)].mean(0)
    W=n
# lids: only the upper lid closes
# ---------- choose vertices ----------
def fc(f):return v0[[a[0] for a in f]].mean(0)
cats={k:[] for k in('head','cav','neck','torso','arm','hand','foot','tights','skirt')}
def uvc(f):return vt[[a[1] for a in f]].mean(0)
for f in F['body']:
    c=fc(f);u=uvc(f)
    if u[0]>.63 and u[1]>.145:k='head'
    elif (u[0]>.75 and u[1]<.145 and abs(c[0])<1) or (u[0]<.155 and u[1]>.53 and u[1]<.64 and abs(c[0])<1):k='cav'
    elif (u[1]<.2 and u[0]>.36) or abs(c[0])>4.9:k='hand'
    elif u[1]<.18 and u[0]<.37:k='foot'
    elif abs(c[0])>1.75 and c[1]>1:k='arm'
    elif c[1]>5.6:k='neck'
    elif c[1]>.8:k='torso'
    else:continue
    cats[k].append(f)
cats['tights']=[f for f in F['helper-tights']];cats['skirt']=F['helper-skirt']
used=sorted({a[0] for k in cats for f in cats[k] for a in f});remap=-np.ones(19158,int);remap[used]=range(len(used));used=np.array(used)
print('verts',len(used),{k:len(x) for k,x in cats.items()})
# split verts for head (uv)
U0,U1,V0,V1=.635,1.,.145,.825
split={};sv=[]
def sid(a):
    k=tuple(a)
    if k not in split:split[k]=len(sv);sv.append((remap[a[0]],(vt[a[1]][0]-U0)/(U1-U0),(vt[a[1]][1]-V0)/(V1-V0)))
    return split[k]
def tri(fs,fn):
    o=[]
    for f in fs:
        i=[fn(a) for a in f];o+=[i[0],i[1],i[2]]
        if len(i)==4 and i[3]!=i[0]:o+=[i[0],i[2],i[3]]
    return o
tris={'head':tri(cats['head'],sid)}
for k in cats:
    if k!='head':tris[k]=tri(cats[k],lambda a:int(remap[a[0]]))
# ---------- masks on the neutral face ----------
def mag(*n):
    m=sum(np.linalg.norm(tgt(x),axis=1) for x in n);return m/m.max()
lips=np.clip((mag('mouth/mouth-upperlip-volume-incr')+mag('mouth/mouth-lowerlip-volume-incr'))*1.5,0,1)
nose=np.clip(mag('nose/nose-point-width-incr','nose/nose-volume-incr')*1.5,0,1)
import glob
ear=mag(*['ears/'+os.path.basename(p)[:-7] for p in glob.glob(TD+'ears/*scale-incr.target')]);ear=(ear>.24)*1.
cheek=mag('cheek/l-cheek-volume-incr','cheek/r-cheek-volume-incr')
x,y,z=v0.T;ax=np.abs(x);body=np.arange(19158)<13380
eye=v0[14598:14670].mean(0);print('eye',eye,'ear',v0[(ear>0)&body].min(0),v0[(ear>0)&body].max(0),'lips',v0[(lips>.6)&body].min(0),v0[(lips>.6)&body].max(0))
hy=np.interp(z,[-.7,.0,.2,.42,.52,.75,1.05,1.3,1.6],[6.5,6.62,6.85,7.0,7.0,7.35,7.74,7.92,7.98])
hair=np.clip((y-hy)/.12+.5,0,1)*(1-ear)*body
lipy=v0[(lips>.6)&body].mean(0)[1]
by=np.interp(z,[.2,.45,.7,1.0,1.3,1.5,1.9],[6.7,7.1,6.95,6.74,6.74,6.83,6.84])
beard=np.clip((by-y)/.1+.5,0,1)*np.clip((y-6.18-np.clip(.9-z,0,1)*.5)/.12,0,1)*np.clip((z-.22)/.12,0,1)*(1-lips)*(1-ear)*body*(y>5.9)
beard*=np.where((nose>.35)&(y>6.82),0,1)
headset=np.zeros(19158);headset[list({a[0] for f in cats['head'] for a in f})]=1;hair*=headset;beard*=headset
# ---------- texture space maps ----------
TW,TH=384,704
pm=np.zeros((TH,TW,8),np.float32);cov=np.zeros((TH,TW),bool)
att=np.concatenate([v0,np.stack([lips,nose,cheek,hair,beard],1)],1)
def rast(ids,uvs):
    P=[(u*TW,(1-w)*TH) for u,w in uvs];xs=[p[0] for p in P];ys=[p[1] for p in P]
    x0,x1=int(max(0,min(xs)-1)),int(min(TW-1,max(xs)+1));y0,y1=int(max(0,min(ys)-1)),int(min(TH-1,max(ys)+1))
    if x1<x0 or y1<y0:return
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
    (ax_,ay),(bx,by_),(cx,cy)=P;d=(by_-cy)*(ax_-cx)+(cx-bx)*(ay-cy)
    if abs(d)<1e-9:return
    a=((by_-cy)*(gx-cx)+(cx-bx)*(gy-cy))/d;b=((cy-ay)*(gx-cx)+(ax_-cx)*(gy-cy))/d;c=1-a-b
    m=(a>-.02)&(b>-.02)&(c>-.02)
    val=a[...,None]*att[ids[0]]+b[...,None]*att[ids[1]]+c[...,None]*att[ids[2]]
    pm[y0:y1+1,x0:x1+1][m]=val[m];cov[y0:y1+1,x0:x1+1]|=m
h=tris['head']
for i in range(0,len(h),3):
    q=[sv[j] for j in h[i:i+3]];rast([used[a[0]] for a in q],[(a[1],a[2]) for a in q])
from scipy.ndimage import distance_transform_edt,gaussian_filter
idx=distance_transform_edt(~cov,return_distances=False,return_indices=True);pm=pm[idx[0],idx[1]]
def noise(s,seed):
    n=gaussian_filter(np.random.default_rng(seed).normal(size=(TH,TW)),s);return n/n.std()
def hexc(c):return np.array([int(c[i:i+2],16) for i in(1,3,5)],float)/255
def L_(a,b,x):return np.clip((x-a)/(b-a),0,1)
def SS(a,b,x):t=L_(a,b,x);return t*t*(3-2*t)
def jawmask(X,Y,Z):
    x=np.abs(X);mx=lambda a,b,t:a*(1-t)+b*t
    top=mx(6.28,6.38,SS(.20,.40,x));top=mx(top,6.60,SS(.39,.50,x));top=mx(top,7.3,SS(.565,.68,x));top=np.maximum(top,mx(6.25,6.85,1-SS(.74,.98,Z)))
    j=SS(-.05,.05,top-Y)*SS(0,.1,Y-6.08-np.clip(.9-Z,0,1)*.55)*SS(.52,.62,Z)
    yc=6.755-.015*SS(.05,.15,x)-.09*SS(.14,.25,x)-.03*SS(.24,.30,x);h=.032+.013*SS(.04,.2,x)-.035*SS(.21,.31,x)
    return np.maximum(j,(1-SS(h-.012,h+.018,np.abs(Y-yc)))*SS(1.05,1.15,Z)*(x<.33))
def hairmask(Y,Z):
    hy=6.5+.12*L_(-.7,0,Z)+.38*L_(0,.1,Z)+.5*L_(.1,.2,Z)-.4*L_(.55,.6,Z)+.4*L_(.7,.76,Z)+.3*L_(.76,.85,Z)+.17*L_(.85,.97,Z)+.08*L_(.97,1.1,Z)+.07*L_(1.1,1.3,Z)
    return SS(-.05,.05,Y-hy)
def paint(p,seed):
    X,Y,Z=pm[...,0],pm[...,1],pm[...,2];A=np.abs(X);L,N,C,H,Bd=[pm[...,i] for i in range(3,8)]
    tone=hexc(p['tone']);img=np.ones((TH,TW,3))*tone
    def mix(m,c,k=1.):
        nonlocal img;m=np.clip(m*k,0,1)[...,None];img=img*(1-m)+np.asarray(c)*m
    img*=(1+.018*noise(14,seed)+.014*noise(3,seed+1)+.02*noise(.7,seed+2))[...,None]
    red=tone*np.array([1.08,.78,.74]);mix(np.clip(C*.35+N*.4,0,.5)*p.get('flush',1),red);ex,ey=eye[0],eye[1]
    d=np.hypot((A-ex)/.27,(Y-ey+.02)/.16);mix(np.exp(-(d**2))*.45*(Z>.8),tone*.62)            # around the eyes
    mix(np.clip(1-abs(d-.98)/.16,0,1)*(Z>.9)*(Y>ey-.02)*.6,tone*.26)                            # lash line
    age=p.get('age',0)
    if age>.25:
        fh=np.exp(-((Y-7.78)/.17)**2)*(A<.6)*(Z>.9);w=np.clip(np.sin((Y+.03*np.cos(X*4))*68+noise(9,seed)*.5)-.55,0,1)
        mix(fh*w*age*.28,tone*.62);cf=np.exp(-(((A-ex-.36)/.12)**2+((Y-ey)/.13)**2));mix(cf*np.clip(np.sin((Y-ey)*70+(A-ex)*9)-.4,0,1)*age*.4,tone*.6)
        mix(np.clip(noise(5,seed+7)-1.7,0,1)*age*.35,tone*.7)
    lip=p.get('lip');lipc=hexc(lip) if lip else tone*np.array([.92,.6,.58]);mix(np.clip(L*1.5-.35,0,1)*(Z>1.),lipc,.85)
    hc=hexc(p['hair']);sn=noise(.8,seed+3)
    # eyebrows
    t=(A-.12)/.44;arc=ey+.245+p.get('browup',0)+.075*np.sin(np.clip(t,0,1)*2.1)-.05*np.clip(t,0,1)
    if p.get('browflat'):arc=ey+.232+.05*np.sin(np.clip(t,0,1)*1.9)-.03*np.clip(t,0,1)
    th=p.get('brow',.05)*(1.1-.65*np.clip(t,0,1));bm=np.clip(1.35-(np.abs(Y-arc)/th)**2,0,1)*np.clip(t*9,0,1)*np.clip((1.02-t)*7,0,1)*(Z>.7)
    st=np.clip(.72+.45*np.sin((A*1.0+Y*.55)*150+noise(2,seed+9)*1.2)+.2*sn,0,1);mix(bm*st,hexc(p.get('browc',p['hair']))*.8,0)
    if p.get('jawbeard'):
        by_=ey+.165+.045*SS(.08,.30,A)-.085*SS(.32,.56,A);bh=.052+.004*SS(.1,.25,A)-.045*SS(.28,.54,A);mix((1-SS(bh-.02,bh+.02,np.abs(Y-by_)))*SS(.07,.13,A)*(1-SS(.50,.56,A))*(Z>.7)*np.clip(.9+.14*np.sin((A+Y*.8)*120+noise(2,seed+9))+.12*sn,0,1),hc*.9,.93)
    if p.get('jawbeard'):H=hairmask(Y,Z)*.8;Bd=np.maximum(Bd,jawmask(X,Y,Z));mix(jawmask(X,Y,Z)*np.clip(.9+.1*sn,0,1),hc*.6,.9)
    elif p.get('sides'):
        c1=lambda q:np.clip(q,0,1);sm=c1((Y-7.54)/.10)*c1((.80-Z)/.14);bn=c1((Y-6.45)/.1)*c1((7.55-Y)/.08)*c1((.88-Z)/.08)*c1((Z-.66)/.08);mix(np.maximum(sm,bn)*np.clip(.86+.1*sn,0,1),hc*.55,.93)
    if p.get('beard',0)>0:mix(np.clip(Bd,0,1),hc*.55,.8)
    else:mix(np.clip(Bd,0,1)*p.get('stub',0),tone*.55+np.array([0,.01,.03]))
    if not p.get('bald'):mix(np.clip(H*1.6-.3,0,1),hc*.5,.95)
    else:mix(np.clip(H*1.6-.3,0,1)*np.clip((7.75-Y)/.2,0,1)*np.clip((1.0-Z)/.15,0,1),hc*.6,.9)
    fade=np.clip((6.15-Y)/.35,0,1);mix(fade,tone)
    if p.get('bindi'):mix(np.clip(1.4-np.hypot(X,Y-(ey+.33))/.035,0,1)*(Z>1),hexc('#b3122a'))
    b=io.BytesIO();Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).save(b,'JPEG',quality=82);return b.getvalue()
# ---------- people ----------
def person(p):
    g=p['sex'];w=v0.copy()
    for race,rw in p['race'].items():
        for ag,aw in(('young',1-p.get('age',0)),('old',p.get('age',0))):
            if rw*aw:w=w+tgt(f'macrodetails/{race}-{g}-{ag}')*rw*aw
    fat=p.get('fat',0);wt=[('averageweight',1-abs(fat)),('maxweight' if fat>0 else 'minweight',abs(fat))]
    for ag,aw in(('young',1-p.get('age',0)),('old',p.get('age',0))):
        for n,q in wt:
            for mu,mq in(('averagemuscle',1-p.get('thin',.75)),('minmuscle',p.get('thin',.75))):
                if aw*q*mq:w=w+tgt(f'macrodetails/universal-{g}-{ag}-{mu}-{n}')*aw*q*mq
    for n,q in p.get('t',{}).items():
        for m in([n.replace('*',s) for s in('l','r')] if n.startswith('*') or '/*' in n else [n]):w=w+tgt(m)*q
    # relaxed fingers
    def jt(n):return w[J[n]].mean(0)
    for s in 'LR':
        pal=np.cross(jt(f'finger5-1.{s}____head')-jt(f'wrist.{s}____head'),jt(f'finger2-1.{s}____head')-jt(f'wrist.{s}____head'));
        ac=jt(f'finger5-1.{s}____head')-jt(f'finger2-1.{s}____head');ac/=np.linalg.norm(ac)
        for f in range(1,6):
            for k in(3,2,1):
                a=(.12 if f==1 else .16+.05*f)*(1 if s=='L' else -1)
                kk=ac if s=='L' else ac
                wgt=sum(Wf[f'finger{f}-{j}.{s}'] for j in range(k,4))[:,None];wgt=np.clip(wgt,0,1);o=jt(f'finger{f}-{k}.{s}____head')
                q=w-o;c,sn=np.cos(a),np.sin(a);r=q*c+np.cross(kk,q)*sn+kk*(q@kk)[:,None]*(1-c);w=w+(r-q)*wgt
    AX=[]
    for s in 'LR':
        U=lambda v:v/np.linalg.norm(v);W0=jt(f'wrist.{s}____head');i1,i5,m1=[jt(f'finger{f}-1.{s}____head') for f in(2,5,3)]
        n=U(np.cross(i5-W0,i2-W0) if False else np.cross(i5-W0,i1-W0));n=n if s=='L' else n
        if n[1]>0:n=-n                                   # the palm looks down in the base pose
        for f in range(1,6):
            a=jt(f'finger{f}-{2 if f==1 else 1}.{s}____head');d=U(jt(f'finger{f}-3.{s}____tail' if f'finger{f}-3.{s}____tail' in J else f'finger{f}-3.{s}____head')-a)
            to=U((m1+i5)/2-a) if f==1 else n;ax=U(np.cross(d,to));AX+=[*np.round(ax,4)]
        AX+=[*np.round(n,4)]
    joints=np.array([w[J[B[b]['head']]].mean(0) for b in KEEP])
    gnd=w[used][:, 1].min();off=np.array([0,gnd,0]);E_=[]
    for a,b in((14598,14670),(14670,14742)):
        q=w[a:b];c=(q.min(0)+q.max(0))/2;E_+=[*((c-off)*.1),float((q.max(0)-q.min(0))[0]/2*.1)]
    return (w[used]-off)*.1,(joints-off)*.1,E_,[float(q) for q in AX]
S={'caucasian':.55,'african':.2,'asian':.25};C={'caucasian':1.}
P=json.load(open('spec.json'))
if __name__=='__main__':
    Q=np.array([0.0])
    ws=W[used];ti=np.argsort(-ws,1)[:,:4];tw=np.take_along_axis(ws,ti,1);tw/=tw.sum(1,keepdims=True)
    b64=lambda a:base64.b64encode(a.tobytes()).decode()
    out={'bones':KEEP,'par':PAR,'n':len(used),'si':b64(ti.astype(np.uint8)),'sw':b64(np.round(tw*255).astype(np.uint8)),
     'hv':b64(np.array([a[0] for a in sv],np.uint16)),'huv':b64(np.round(np.clip(np.array([[a[1],a[2]] for a in sv]),0,1)*65535).astype(np.uint16)),
     'tri':{k:b64(np.array(x,np.uint16)) for k,x in tris.items()},'hair':b64((hair[used]*255).astype(np.uint8)),'beard':b64((beard[used]*255).astype(np.uint8)),
     'y0':b64(np.round((v0[used]*1000)).astype(np.int16)),'p':{}}
    for n,(k,p) in enumerate(P.items()):
        p['race']={'S':S,'C':C}[p['race']] if isinstance(p['race'],str) else p['race']
        w,j,e,ax=person(p);out['p'][k]={'v':b64(np.round(w*15000).astype(np.int16)),'j':np.round(j,4).tolist(),'e':np.round(e,4).tolist(),'ax':ax,'tone':p['tone'],'hair':p['hair'],'img':base64.b64encode(paint(p,n*20)).decode()}
        print(k,'height',round(w[:,1].max(),2),len(out['p'][k]['img'])//1024,'KB')
    s='window.PEOPLE='+json.dumps(out,separators=(',',':'))+';';open('/tmp/mk/people.js','w').write(s);print(len(s)//1024,'KB')
