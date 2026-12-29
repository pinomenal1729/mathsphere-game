# People of MATHSPHERE: builds people.js and the pictures in people/ . Needs the MakeHuman base mesh and shapes, and its CC0 skins, hair and clothes.
from rig import *
import garm
import base64,io
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
from scipy.spatial import cKDTree
TX=A+'textures/';OUT='/tmp/mk2/out/';os.makedirs(OUT+'people',exist_ok=True)
SPEC=json.load(open('spec2.json'));FIT=json.load(open('fit.json'));CORR=json.load(open('corr.json'))
def SS(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def L_(a,b,x):return np.clip((x-a)/(b-a),0,1)
def hexc(c):return np.array([int(c[i:i+2],16) for i in(1,3,5)],float)/255
lin=lambda c:np.where(c<=.04045,c/12.92,((np.maximum(c,0)+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
# ---------- soft weights round the finger joints ----------
adj={}
for f in F['body']:
    q=[a[0] for a in f]
    if abs(v0[q[0]][0])>4.2:
        for i in range(len(q)):adj.setdefault(q[i],set()).update((q[i-1],q[(i+1)%len(q)]))
n_=W.copy()
for i,a in adj.items():n_[i]=.7*W[i]+.3*W[list(a)].mean(0)
W=n_
# ---------- parts of the skin ----------
fc=lambda f:v0[[a[0] for a in f]].mean(0);uvc=lambda f:vt[[a[1] for a in f]].mean(0)
cats={k:[] for k in('head','cav','neck','torso','arm','hand','foot')}
for f in F['body']:
    c=fc(f);u=uvc(f)
    if u[0]>.63 and u[1]>.145 and c[1]>5.2 and abs(c[0])<1.4:k='head'
    elif (u[0]>.75 and u[1]<.145 and abs(c[0])<1) or (u[0]<.155 and u[1]>.53 and u[1]<.64 and abs(c[0])<1):k='cav'
    elif (u[1]<.2 and u[0]>.36) or abs(c[0])>4.9:k='hand'
    elif u[1]<.18 and u[0]<.37:k='foot'
    elif abs(c[0])>1.75 and c[1]>1:k='arm'
    elif c[1]>5.6:k='neck'
    elif c[1]>.8:k='torso'
    else:continue
    cats[k].append(f)
soft={'tights':F['helper-tights'],'skirt':F['helper-skirt'],'teethU':F['helper-upper-teeth'],'teethL':F['helper-lower-teeth'],'tongue':F['helper-tongue']}
used=sorted({a[0] for k in cats for f in cats[k] for a in f}|{a[0] for k in soft for f in soft[k] for a in f});remap=-np.ones(19158,int);remap[used]=range(len(used));used=np.array(used)
print('points',len(used),{k:len(x) for k,x in cats.items()})
U0,U1,V0,V1=.635,1.,.145,.825
# the picture of the head gives most of its room to the face
KU=([0,.32,1],[0,.18,1]);KV=([0,.28,.72,1],[0,.17,.83,1])
def huv(u,v):return np.interp((u-U0)/(U1-U0),*KU),np.interp((v-V0)/(V1-V0),*KV)
split={};sv=[]
def sid(a,head):
    k=(a[0],a[1],head)
    if k not in split:
        u=vt[a[1]];split[k]=len(sv);sv.append((remap[a[0]],*(huv(*u) if head else u)))
    return split[k]
def tri(fs,fn):
    o=[]
    for f in fs:
        i=[fn(a) for a in f];o+=[i[0],i[1],i[2]]
        if len(i)==4 and i[3]!=i[0]:o+=[i[0],i[2],i[3]]
    return o
tris={k:tri(cats[k],lambda a:sid(a,k=='head')) for k in cats}
for k in soft:tris[k]=tri(soft[k],lambda a:int(remap[a[0]]))
# ---------- masks on the neutral face ----------
def mag(*n):
    m=sum(np.linalg.norm(tgt(x),axis=1) for x in n);return m/m.max()
lips=np.clip((mag('mouth/mouth-upperlip-volume-incr')+mag('mouth/mouth-lowerlip-volume-incr'))*1.5,0,1)
nose=np.clip(mag('nose/nose-point-width-incr','nose/nose-volume-incr')*1.5,0,1)
import glob
ear=mag(*['ears/'+os.path.basename(p)[:-7] for p in glob.glob(TD+'ears/*scale-incr.target')]);ear=(ear>.24)*1.
cheek=mag('cheek/l-cheek-volume-incr','cheek/r-cheek-volume-incr')
x,y,z=v0.T;body=np.arange(19158)<13380;eye=v0[14598:14670].mean(0)
hy=np.interp(z,[-.7,.0,.2,.42,.52,.75,1.05,1.3,1.6],[6.5,6.62,6.85,7.0,7.0,7.35,7.74,7.92,7.98])
hair=np.clip((y-hy)/.12+.5,0,1)*(1-ear)*body
by=np.interp(z,[.2,.45,.7,1.0,1.3,1.5,1.9],[6.7,7.1,6.95,6.74,6.74,6.83,6.84])
beard=np.clip((by-y)/.1+.5,0,1)*np.clip((y-6.18-np.clip(.9-z,0,1)*.5)/.12,0,1)*np.clip((z-.22)/.12,0,1)*(1-lips)*(1-ear)*body*(y>5.9)
beard*=np.where((nose>.35)&(y>6.82),0,1)
headset=np.zeros(19158);headset[list({a[0] for f in cats['head'] for a in f})]=1;hair*=headset;beard*=headset
# ---------- which triangle covers each dot of the head picture ----------
TW,TH=768,896
tid=-np.ones((TH,TW),int);bar=np.zeros((TH,TW,3),np.float32);HT=np.array(tris['head']).reshape(-1,3);SVU=np.array([[a[1],a[2]] for a in sv]);SVI=used[np.array([a[0] for a in sv])]
for t,q in enumerate(HT):
    P=SVU[q]*[TW,TH];P[:,1]=TH-P[:,1];x0,y0=np.floor(P.min(0)-1).astype(int);x1,y1=np.ceil(P.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,TW-1),min(y1,TH-1)
    if x1<x0 or y1<y0:continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);(ax,ay),(bx,by_),(cx,cy)=P;d=(by_-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if abs(d)<1e-9:continue
    a=((by_-cy)*(gx-cx)+(cx-bx)*(gy-cy))/d;b=((cy-ay)*(gx-cx)+(ax-cx)*(gy-cy))/d;c=1-a-b;m=(a>-.02)&(b>-.02)&(c>-.02)
    tid[y0:y1+1,x0:x1+1][m]=t;bar[y0:y1+1,x0:x1+1][m]=np.stack([a,b,c],-1)[m]
idx=distance_transform_edt(tid<0,return_distances=False,return_indices=True);tid=tid[idx[0],idx[1]];bar=bar[idx[0],idx[1]]
def tex(att):
    q=att[SVI[HT[tid]]];return (q*bar[...,None]).sum(2) if att.ndim>1 else (q*bar).sum(2)
PM=tex(np.concatenate([v0,np.stack([lips,nose,cheek,hair,beard,ear],1)],1))
# where each dot of our head picture sits in the big skin picture
uu=np.interp((np.arange(TW)+.5)/TW,KU[1],KU[0])*(U1-U0)+U0;vv=np.interp(1-(np.arange(TH)+.5)/TH,KV[1],KV[0])*(V1-V0)+V0
_sk={}
def skin(n):
    if n in _sk:return _sk[n]
    a=np.asarray(Image.open(TX+f'skin_{n}.jpg').convert('RGB'),float)/255;H_,W_=a.shape[:2];gy,gx=np.meshgrid((1-vv)*H_-.5,uu*W_-.5,indexing='ij')
    _sk[n]=np.stack([map_coordinates(a[...,c],[gy,gx],order=1,mode='nearest') for c in range(3)],-1);return _sk[n]
def noise(s,seed):
    n=gaussian_filter(np.random.default_rng(seed).normal(size=(TH,TW)),s);return n/n.std()
X,Y,Z=PM[...,0],PM[...,1],PM[...,2];AX=np.abs(X);LIP,NOS,CHK,HMK,BRD,EAR=[PM[...,i] for i in range(3,9)]
FRONT=SS(.35,.8,Z)*SS(6.2,6.5,Y)*(1-SS(7.7,8.0,Y))
cheekm=(CHK>.35)&(Z>.8)&(LIP<.05)
bandid=dict(up=[70,63,105,66,107],lo=[46,53,52,65,55])
def browline(sex):
    ids=CORR[sex];u=v0[[ids[i] for i in bandid['up']]];l=v0[[ids[i] for i in bandid['lo']]];o=np.argsort(np.abs(u[:,0]));u=u[o];o=np.argsort(np.abs(l[:,0]));l=l[o];return np.abs(u[:,0]),u[:,1],np.abs(l[:,0]),l[:,1]
BL=browline('male');print('brow',[q.round(2).tolist() for q in BL],'eye',eye.round(3))
def portrait(k,cam,crop,w,sex,LM):
    'soft light and dark of a very old painting or photo, laid on the head (only for people long dead)'
    from fitall import R
    ids=np.array(CORR[sex]);cen=macro(FIT[k]['p'])[ids].mean(0);im=np.asarray(Image.open(crop).convert('L'),float)/255
    L=np.array(LM)[:468];sc=np.linalg.norm(L[33,:2]-L[263,:2]);c=L.mean(0);yaw,pit,rol,s,tx,ty=cam;Q=(w-cen)@R(yaw,pit,rol).T
    # normals, to know what the painter could see
    N=np.zeros_like(Q)
    for f in cats['head']:
        i=[a[0] for a in f];n=np.cross(Q[i[1]]-Q[i[0]],Q[i[2]]-Q[i[0]])
        for j in i:N[j]+=n
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;d=1-Q[:,2:]/28.;q=(Q[:,:2]/d*s+[tx,ty])*[1,-1]*sc+c[:2];M_=v0.copy()
    P2=tex(np.c_[q,N[:,2]]);l=map_coordinates(im,[P2[...,1],P2[...,0]],order=1,mode='nearest');return l,np.clip((P2[...,2]-.35)/.4,0,1)
# mirrored texel: same place on the other side of the face
_t=cKDTree(np.c_[X.ravel(),Y.ravel(),Z.ravel()]);MIR=_t.query(np.c_[-X.ravel(),Y.ravel(),Z.ravel()],workers=4)[1]
flip=lambda a:a.reshape(TH*TW,-1)[MIR].reshape(a.shape)
def paint(k,p,seed,w):
    g=p['sex'];age=p['age'];tone=lin(hexc(p['tone']));mix={}
    for n,q in p['skin'].items():mix[n]=q
    S=sum(lin(skin(n))*q for n,q in mix.items())/sum(mix.values());m=np.median(S[cheekm],0);r=S/m
    # light parts and dark parts of the photo stay; its colour moves to this person's colour
    r=np.clip(r,.02,1.7);lum=r@[.3,.55,.15];cr=r/lum[...,None];img=tone*(lum**p.get('con',1.))[...,None]*cr**p.get('chroma',.75)
    img*=(1+.012*noise(9,seed)+.018*noise(1.1,seed+2))[...,None]
    def mixc(mk,c,q=1.):
        nonlocal img;mk=np.clip(mk*q,0,1)[...,None];img=img*(1-mk)+np.asarray(c)*mk
    # lips: only a little darker and redder than the skin
    lc=lin(hexc(p['lip']));lm=np.clip(LIP*1.7-.35,0,1)*SS(.95,1.1,Z);lumn=lum/np.median(lum[lm>.8]);mixc(gaussian_filter(lm,1.),lc*np.clip(lumn,.55,1.5)[...,None],.82)
    # warm nose, cheeks and ears
    fl=p.get('flush',.5);img*=1-np.stack([0*X,.16*X*0+1,.14*X*0+1],-1)*np.clip(CHK*.35+NOS*.45+EAR*.5,0,.8)[...,None]*fl*np.array([0,.26,.22])
    d_=np.hypot((AX-eye[0])/.30,(Y-eye[1]+.03)/.17);mixc(np.exp(-d_**2)*SS(.7,.9,Z),tone*[.60,.50,.46],p.get('socket',.35))
    P_=p.get('portrait')
    if P_:
        LM=json.load(open('/tmp/por/lm.json'))[P_['lm']];l,vis=portrait(k,FIT[k]['cam'][P_.get('i',0)],P_['crop'],w,g,LM)
        l=lin(l);lo=gaussian_filter(l*vis,P_.get('low',34))/np.maximum(gaussian_filter(vis,P_.get('low',34)),.02);hi=np.log(np.clip(gaussian_filter(l,P_.get('soft',1.2))+.03,.02,2)/(lo+.03))
        a,b=hi*vis,flip(hi)*flip(vis);dt=(a+b)/np.maximum(vis+flip(vis),.15);side=np.where(X>0,1,-1)
        own=P_.get('own',.35);dt=own*np.where(vis>.2,hi,dt)+(1-own)*dt
        eyeh=1-np.exp(-(np.hypot((AX-eye[0])/.24,(Y-eye[1])/.10))**4)     # not over the eyes themselves
        fm=FRONT*np.clip(vis+flip(vis),0,1)*eyeh*(1-SS(P_.get('top',7.75),P_.get('top',7.75)+.12,Y))*(1-.55*np.clip(LIP*1.5,0,1))
        if p.get('beard') or p.get('jaw'):fm=fm*(1-BRD)
        img*=np.exp(np.clip(dt,-.9,.5)*P_.get('k',.5)*gaussian_filter(fm,4))[...,None]
    # eyebrows: fine hairs, between the two lines measured on the face
    B=p['brow'];xu,yu,xl,yl=BL;t=(AX-xu[0])/(xu[-1]-xu[0]);up=np.interp(AX,xu,yu)+B.get('up',0);lo=np.interp(AX,xl,yl)+B.get('up',0);mid=(up+lo)/2+B.get('arch',0)*np.sin(np.clip(t,0,1)*2.4)-.02;hw=(up-lo)/2*B.get('w',1.)+.004;hw*=np.interp(t,[-.2,0,.15,.6,1.05],[.5,.85,1.05,.95,.35])
    if p.get('dbg'):pass
    wv=noise(3,seed+5);an=np.interp(t,[0,.25,1],[1.15,.5,.05]);pc,ps=np.cos(an),np.sin(an);u1=AX*pc+Y*ps;u2=-AX*ps+Y*pc
    fine=np.sin(u2*B.get('f',210)+wv*1.3+3*np.sin(u1*14))*.5+.5;e=(Y-mid)/hw;edge=np.clip(1.35-np.abs(e)-.55*(1-fine)*np.abs(e),0,1)*SS(-.06,.10,t+.03*noise(1.4,seed+6))*(1-SS(.92,1.12,t));bc=lin(hexc(B.get('c',p['hair'])))
    mixc(gaussian_filter(edge*(B.get('fill',.35)+(1-B.get('fill',.35))*fine),.5)*SS(.6,.8,Z),bc*(.75+.4*fine)[...,None],B.get('k',.85))
    # hair roots under the hair, with a soft natural edge
    hc=lin(hexc(p['hair']));sp=p.get('scalp',1.)
    if sp>0:
        full='young_african_male' if g=='male' else 'young_african_female';a=lin(skin(full)),lin(skin(full+'_bare'));q=1-(a[0]@[.3,.6,.1])/(a[1]@[.3,.6,.1]+1e-4);q=np.clip((q-.18)/.5,0,1)*(1-SS(.35,.6,EAR))*np.where(Z>.6,SS(p.get('line',7.55),p.get('line',7.55)+.25,Y+.06*noise(6,seed+8)*.4),1)
        if p.get('bald'):q=q*(1-SS(7.45,7.8,Y))
        gr=.55+.45*noise(.9,seed+3)*.5;mixc(gaussian_filter(q,1.)*np.clip(gr+.25,0,1),hc*.8,sp)
    # beard roots
    bw=p.get('beard',0);j=np.clip(BRD,0,1)
    if p.get('jaw'):
        # a close beard: along the jaw up to the sideburns, a little patch under the lip, a full moustache that comes down beside the mouth
        l_=np.interp(AX,[0,.03,.06,.09,.32,.43,.52,.62,.72,.80],[6.55,6.55,6.47,6.42,6.43,6.53,6.70,6.92,7.22,7.5]);l_=np.maximum(l_,6.2+1.2*(1-SS(.74,.96,Z)));low=np.clip(BRD*2.2,0,1);sb=SS(.45,.50,AX)*np.where(Y>6.82,SS(.58,.64,Z),SS(.36,.46,Z)*(1-SS(.70,.74,AX)))*(1-SS(.92,1.05,Z))*SS(6.35,6.5,Y)
        mu=np.clip(BRD*1.4,0,1)*(1-SS(.34,.40,AX))*SS(6.52,6.62,Y)*(1-SS(6.79,6.87,Y+.10*AX))*SS(1.0,1.1,Z)*np.where(Y<6.66,SS(.27,.32,AX),1);j=np.maximum(np.maximum(low,sb)*(1-SS(-.05,.05,Y-l_)),mu);j=gaussian_filter(j,2.0)
    if bw>0:mixc(j*(np.clip(.86+.14*noise(.8,seed+4)+.10*np.sin(X*190+3*noise(2,seed+7)),0,1) if p.get('jaw') else np.clip(.75+.2*noise(.8,seed+4),0,1)),hc*.7,bw)
    elif p.get('stub',0):mixc(j*np.clip(.6+.3*noise(.7,seed+4),0,1),tone*[.42,.44,.50],p['stub'])
    if p.get('mark')=='bindi':mixc(1-SS(.026,.034,np.hypot(X,(Y-(eye[1]+.30)))),lin(hexc('#a01024')),SS(1.,1.1,Z)*1.)
    if p.get('mark')=='tilak':
        for dy in(-.055,0,.055):mixc((1-SS(.012,.02,np.abs(Y-(eye[1]+.50+dy)-.05*X*X)))*(1-SS(.22,.27,AX))*np.clip(.75+.25*noise(1.5,seed+11),0,1),lin(hexc('#ded6c8')),SS(1.,1.1,Z)*.8)
        mixc(1-SS(.03,.04,np.hypot(X,Y-(eye[1]+.50))),lin(hexc('#9a2a1c')),SS(1.,1.1,Z)*.9)
    fade=1-SS(5.75,6.15,Y);bk=1-SS(-.2,.1,Z);mixc(np.maximum(fade,0),tone)
    a=(np.clip(srgb(img),0,1)*255).astype(np.uint8);Image.fromarray(a).save(OUT+f'people/{k}.webp',quality=84,method=6);return a
def bodymap():
    a=lin(np.asarray(Image.open(TX+'skin_young_caucasian_male_bare.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS),float)/255)
    b=np.stack([gaussian_filter(a[...,c],26) for c in range(3)],-1);r=(a/b);l=r@[.3,.55,.15]
    # hands and feet keep more of their own light and dark
    r=.55*r+.45*l[...,None];u=(np.arange(1024)+.5)/1024;UU,VV=np.meshgrid(u,1-u);e=(UU>.60)&(VV>.11);r=np.where((gaussian_filter(e.astype(float),10)[...,None]>0),1+(r-1)*(1-np.clip(gaussian_filter(e.astype(float),12)*2,0,1))[...,None],r)
    Image.fromarray((np.clip(srgb(np.clip(r/1.35,0,1)),0,1)*255).astype(np.uint8)).save(OUT+'people/body.webp',quality=80,method=6)
# ---------- shape of one person ----------
def jt(w,n):return w[J[n]].mean(0)
def person(k,p):
    f=FIT.get(k)
    if f:q=dict(f['p']);q['t']=dict(f['t'])
    else:q=dict(p['shape'])
    for n,x_ in p.get('add',{}).items():q['t'][n]=q['t'].get(n,0)+x_
    q.update(p.get('macro',{}));w=shape(q)
    if f:w=w+np.load(f'warp/{k}.npy')
    for s in 'LR':
        ac=jt(w,f'finger5-1.{s}____head')-jt(w,f'finger2-1.{s}____head');ac/=np.linalg.norm(ac)
        for fi in range(1,6):
            for kk in(3,2,1):
                a=(.12 if fi==1 else .16+.05*fi)*(1 if s=='L' else -1);wg=np.clip(sum(Wf[f'finger{fi}-{j}.{s}'] for j in range(kk,4)),0,1)[:,None];o=jt(w,f'finger{fi}-{kk}.{s}____head')
                r_=w-o;c,sn=np.cos(a),np.sin(a);w=w+(r_*c+np.cross(ac,r_)*sn+ac*(r_@ac)[:,None]*(1-c)-r_)*wg
    AXL=[]
    for s in 'LR':
        U=lambda v:v/np.linalg.norm(v);W0=jt(w,f'wrist.{s}____head');i1,i5,m1=[jt(w,f'finger{f_}-1.{s}____head') for f_ in(2,5,3)];n=U(np.cross(i5-W0,i1-W0))
        if n[1]>0:n=-n
        for f_ in range(1,6):
            a=jt(w,f'finger{f_}-{2 if f_==1 else 1}.{s}____head');tl=f'finger{f_}-3.{s}____tail';d=U(jt(w,tl if tl in J else f'finger{f_}-3.{s}____head')-a)
            to=U((m1+i5)/2-a) if f_==1 else n;AXL+=[*np.round(U(np.cross(d,to)),4)]
        AXL+=[*np.round(n,4)]
    jn=np.array([w[J[B[b]['head']]].mean(0) for b in KEEP]);gnd=w[used][:,1].min();off=np.array([0,gnd,0]);E_=[]
    for a,b in((14598,14670),(14670,14742)):
        q_=w[a:b];c=(q_.min(0)+q_.max(0))/2;E_+=[*((c-off)*.1),float((q_.max(0)-q_.min(0))[0]/2*.1)]
    return w,off,jn,E_,AXL
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def top4(ws):
    ti=np.argsort(-ws,1)[:,:4];tw=np.take_along_axis(ws,ti,1);tw=tw/np.maximum(tw.sum(1,keepdims=True),1e-9);q=np.round(tw*255).astype(int);q[:,0]+=255-q.sum(1);return ti.astype(np.uint8),q.astype(np.uint8)   # the four parts must add up to exactly one
bt=cKDTree(v0[:13380])
def sleeve(P,ws,TT):
    """the wide kimono sleeve becomes an ordinary one that ends at the wrist. Every point gets its place between shoulder (0) and hem (1)
    from the way along the cloth, then it is laid round the arm. Returns how far each point moves, and clean weights."""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import dijkstra
    dv=np.zeros_like(P);ws=ws.copy();T=np.array([t[0] for t in TT]).reshape(-1,3)
    E=np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],axis=1);u,c=np.unique(E,axis=0,return_counts=True);bd=np.unique(u[c==1]);ln=np.linalg.norm(P[u[:,0]]-P[u[:,1]],axis=1)
    G_=coo_matrix((np.r_[ln,ln],(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),(len(P),len(P))).tocsr()
    for sd in('L','R'):
        ch=[v0[J[B[b+'.'+sd]['head']]].mean(0) for b in('upperarm01','lowerarm01','wrist')];ia,if_=KEEP.index('upperarm01.'+sd),KEEP.index('lowerarm01.'+sd);sg=1 if sd=='L' else -1;x=P[:,0]*sg
        L1=np.linalg.norm(ch[1]-ch[0]);L2=np.linalg.norm(ch[2]-ch[1]);LT=L1+L2*.97
        arm=(x>1.95)&(P[:,1]>.9);hem=np.array([i for i in bd if x[i]>2.3 and P[i,1]>.9]);top=np.where((x>1.8)&(x<2.05)&(P[:,1]>3.6))[0]
        if sd=='L':print('sleeve points',arm.sum(),'hem',len(hem),'top',len(top))
        dh=dijkstra(G_,indices=hem,min_only=True);ds=dijkstra(G_,indices=top,min_only=True);t0=max(0,1.95-ch[0][0]*sg);far=~np.isfinite(ds+dh);arm&=~far;ds[far]=0;dh[far]=1;q=ds/(ds+dh+1e-9);t=t0+(LT-t0)*q
        ax=lambda t:np.where((t<L1)[:,None],ch[0]+(t/L1)[:,None]*(ch[1]-ch[0]),ch[1]+((t-L1)/L2)[:,None]*(ch[2]-ch[1]))
        # direction round the arm: seen from the nearest point of the arm
        best=None
        for n,(p,q_,L) in enumerate(((ch[0],ch[1],L1),(ch[1],ch[2],L2))):
            w_=np.clip(((P-p)@(q_-p))/L**2,0,1);c_=p+w_[:,None]*(q_-p);d=np.linalg.norm(P-c_,axis=1)
            best=(d,c_) if best is None else (np.minimum(d,best[0]),np.where((d<best[0])[:,None],c_,best[1]))
        C=ax(np.clip(t,0,LT));dirn=P-best[1];T_=ax(np.clip(t+.05,0,LT+.05))-ax(np.clip(t-.05,0,LT));T_/=np.linalg.norm(T_,axis=1,keepdims=True);dirn-=(dirn*T_).sum(1,keepdims=True)*T_;dirn/=np.linalg.norm(dirn,axis=1,keepdims=True)+1e-9
        R=np.interp(t,[0,L1*.5,L1,L1+L2*.5,LT],[.74,.60,.56,.47,.45]);d0=np.linalg.norm(P-C,axis=1);R=np.minimum(R,np.maximum(d0,.42))
        k=np.clip((x-1.95)/.55,0,1)*arm;k=k*k*(3-2*k);dv+=(C+dirn*R[:,None]-P)*k[:,None]
        z=np.clip((t-L1+.4)/.8,0,1);z=z*z*(3-2*z);n=np.zeros_like(ws);n[:,ia]=1-z;n[:,if_]=z;kk=np.clip((x-1.95)/.5,0,1)*arm;ws=ws*(1-kk[:,None])+n*kk[:,None]
    return dv,ws
KDV={}
def wproxy(n,parts,follow=None):
    'triangles, picture places and weights of a hair or cloth mesh (the same for everyone)'
    m,P,TT,uv,r,kk,dl=proxy(f'proxies/{n}.pack',v0);vi=np.array([t[0] for t in TT]);ui=np.array([t[1] for t in TT])
    if parts is not None:
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
        T3=vi.reshape(-1,3);g=coo_matrix((np.ones(len(T3)*2),(np.r_[T3[:,0],T3[:,1]],np.r_[T3[:,1],T3[:,2]])),(len(P),len(P)));_,l=connected_components(g,False);keep=np.repeat(np.isin(l[T3[:,0]],parts),3);vi=vi[keep];ui=ui[keep]
    key=vi.astype(np.int64)*100000+ui;u,first,inv=np.unique(key,return_index=True,return_inverse=True);V=vi[first];UVv=uv[ui[first]]
    ws=(W[r]*kk[...,None]).sum(1);bad=(W[r][:,:,0]>.99).any(1);ws[bad]=W[bt.query(P[bad])[1]] if bad.any() else ws[bad];ws=np.clip(ws,0,None)
    if follow=='head':ws=np.zeros_like(ws);ws[:,KEEP.index('head')]=1
    if follow=='hair':
        h=KEEP.index('head');lowb=np.clip((6.25-P[:,1])/.7,0,1);c=W[bt.query(P)[1]]*0;c[:,KEEP.index('neck01')]=1;c2=np.zeros_like(c);c2[:,KEEP.index('spine02')]=1;q=np.clip((5.6-P[:,1])/.8,0,1)[:,None];ws=np.zeros_like(ws);ws[:,h]=1;ws=ws*(1-lowb[:,None])+lowb[:,None]*(c*(1-q)+c2*q)
    if n=='outfit_mindfront_kimono':KDV['d'],ws=sleeve(P,ws,TT)
    ti,tw=top4(ws[V]);return dict(V=V,out=dict(tri=b64(inv.astype(np.uint16)),uv=b64(np.round(np.clip(UVv,0,1)*65535).astype(np.uint16)),si=b64(ti),sw=b64(tw),n=len(V),q=b64(np.round(P[V]*1000).astype(np.int16))),dl=dl,n0=P[V])
if __name__=='__main__':
    only=sys.argv[1].split(',') if len(sys.argv)>1 else list(SPEC);part=os.environ.get('PART')
    if not part:bodymap()
    ti,tw=top4(W[used]);UNI=json.load(open('units.json'))
    out={'v':int(__import__('time').time()),'bones':KEEP,'par':PAR,'n':len(used),'units':{u:{str(KEEP.index(b)):q for b,q in d.items()} for u,d in UNI.items()},'si':b64(ti),'sw':b64(tw),'hv':b64(np.array([a[0] for a in sv],np.uint16)),'huv':b64(np.round(np.clip(np.array([[a[1],a[2]] for a in sv]),0,1)*65535).astype(np.uint16)),
     'tri':{k:b64(np.array(x_,np.uint16)) for k,x_ in tris.items()},'hair':b64((hair[used]*255).astype(np.uint8)),'beard':b64((beard[used]*255).astype(np.uint8)),'y0':b64(np.round((v0[used]*1000)).astype(np.int16)),'brow':[q.round(3).tolist() for q in BL],'m':{},'p':{}}
    ms={}
    for i,k in enumerate(SPEC):
        p=SPEC[k]
        if part and k not in only:continue
        if k not in only and os.path.exists(f'cache/{k}.json'):
            c=json.load(open(f'cache/{k}.json'));out['p'][k]=c
            gg=json.load(open(f'cache/{k}.g.json'));ms.update({a:dict(out=b) for a,b in gg.items()})
            for q in c['w']:
                if q['m'] not in ms:ms[q['m']]=wproxy(*q['src'])
            continue
        w,off,jn,E_,AXL=person(k,p);paint(k,p,i*20+3,w);hid=np.zeros(19158,bool);wl=[]
        for q in p['wear']+[dict(id='eyelashes_eyelashes01',m='lash')]:
            key=q.get('m') or q['id']+('' if q.get('parts') is None else '_'+''.join(map(str,q['parts'])))
            src=(q['id'],q.get('parts'),q.get('follow'))
            if key not in ms:ms[key]=wproxy(*src)
            PP=proxy(f"proxies/{q['id']}.pack",w)[1][ms[key]['V']]
            if q['id']=='outfit_mindfront_kimono':PP=PP+KDV['d'][ms[key]['V']]*q.get('snug',1)
            if q.get('fn'):PP=eval(q['fn'],dict(np=np,P=PP,n0=ms[key]['n0'],w=w,SS=SS))
            if ms[key]['dl'] is not None and not q.get('keep'):hid[ms[key]['dl']]=True
            wl.append(dict(m=key,src=src,v=b64(np.round((PP-off)*1500).astype(np.int16)),**{a:q[a] for a in('mat','c','tint','cr','k') if a in q}))
        # cloth made for this person
        os.makedirs('cache',exist_ok=True);rb=[q for q in p['wear'] if q.get('mat')=='robe'];robe=None
        if rb:
            z=ms['outfit_mindfront_kimono'];PR=proxy('proxies/outfit_mindfront_kimono.pack',w)[1]+KDV['d']*rb[0].get('snug',1);TT=np.array([t[0] for t in proxy('proxies/outfit_mindfront_kimono.pack',v0)[2]]).reshape(-1,3);NR=np.zeros_like(PR);n_3=np.cross(PR[TT[:,1]]-PR[TT[:,0]],PR[TT[:,2]]-PR[TT[:,0]])
            for a in range(3):np.add.at(NR,TT[:,a],n_3)
            NR/=np.linalg.norm(NR,axis=1,keepdims=True)+1e-9;P0_=proxy('proxies/outfit_mindfront_kimono.pack',v0)[1];kp=np.abs(P0_[:,0])<2.0;robe=(PR[kp],NR[kp],PR[(P0_[:,0]>0)&(P0_[:,0]<2.5)&(P0_[:,1]>4.4)]);dd=cKDTree(PR).query(w[:13380])[0];ax=np.abs(v0[:13380,0]);hid[:13380]|=(dd<.16)&(ax>.8)&(v0[:13380,1]>.5)&(v0[:13380,1]<5.95)&(ax<4.1)
        if rb or k=='noether':ax=np.abs(v0[:,0]);hid|=(ax>1.5)&(ax<4.0)&(v0[:,1]>.5)
        if rb:hid[:13380]|=(dd<.12)&(np.abs(v0[:13380,0])>3)&(np.abs(v0[:13380,0])<4.7)
        if rb:hid[:13380]|=(np.abs(v0[:13380,0])>.62)&(np.abs(v0[:13380,0])<1.8)&(v0[:13380,1]>3)&(v0[:13380,1]<5.45)
        garm.HIDE.clear();GW=garm.wear(k,w,robe)
        for q_ in garm.HIDE:hid[q_]=True
        for g in GW:
            key=k+'_'+g['name'];ti_,tw_=top4(g['ws']);ms[key]=dict(out=dict(tri=b64(g['T'].astype(np.uint16)),uv=b64(np.round(np.clip(g['uv'],0,1)*65535).astype(np.uint16)),si=b64(ti_),sw=b64(tw_),n=len(g['P']),q=b64(np.round((g['P']-off*[0,1,0])*1000-[0,8200,0]).astype(np.int16))))
            wl.append(dict(m=key,src=('@',),v=b64(np.round((g['P']-off)*1500).astype(np.int16)),**g['o']))
        for q in wl:q['src']=list(q['src'])
        json.dump({q['m']:ms[q['m']]['out'] for q in wl if q['src'][0]=='@'},open(f'cache/{k}.g.json','w'))
        P0=(w[used]-off)*.1
        out['p'][k]={'v':b64(np.round(P0*15000).astype(np.int16)),'j':np.round((jn-off)*.1,4).tolist(),'e':np.round(E_,4).tolist(),'ax':[float(q) for q in AXL],'tone':p['tone'],'hair':p['hair'],'hid':b64(np.packbits(hid[used])),'w':wl}
        json.dump(out['p'][k],open(f'cache/{k}.json','w'));print(k,'height',round(P0[:,1].max(),2),os.path.getsize(OUT+f'people/{k}.webp')//1024,'KB',flush=True)
    if part:sys.exit()
    for k_,m in ms.items():out['m'][k_]=m['out']
    for c in out['p'].values():
        for q in c['w']:q.pop('src',None)
    # small numbers instead of large ones, low halves first and high halves after: the file gets much smaller when it is sent
    un=lambda q,t:np.frombuffer(base64.b64decode(q),t)
    def pk(a,st):
        a=np.asarray(a).astype(np.int64).reshape(-1,st);d=np.diff(a,axis=0,prepend=0*a[:1]);d=((d+32768)%65536-32768).T.ravel();z=np.where(d>=0,2*d,-2*d-1).astype(np.uint32);z=np.minimum(z,65535);return base64.b64encode(np.r_[(z&255).astype(np.uint8),(z>>8).astype(np.uint8)].tobytes()).decode()
    def p8(q):
        a=un(q,np.uint8).astype(int).reshape(-1,4);return base64.b64encode((np.diff(a,axis=0,prepend=0*a[:1])%256).astype(np.uint8).T.tobytes()).decode()
    Y=un(out['y0'],np.int16).astype(int);own={q['m'] for c in out['p'].values() for q in c['w'] if q['m'].split('_')[0] in SPEC}
    for c in out['p'].values():
        c['v']=pk(np.round((un(c['v'],np.int16)-1.5*Y)/2),3)
        for q in c['w']:
            v=un(q['v'],np.int16)
            if q['m'] in own:q['v']=pk(np.round(v/2),3)
            else:q['v']=pk(np.round((v-1.5*un(out['m'][q['m']]['q'],np.int16))/2),3)
    for k_,m in out['m'].items():
        m=out['m'][k_]=dict(m);m['tri']=pk(un(m['tri'],np.uint16),1);m['uv']=pk(un(m['uv'],np.uint16)//(64 if k_ in own else 8),2);m['f']=64 if k_ in own else 8;m['si']=p8(m['si']);m['sw']=p8(m['sw'])
        if k_ in own:m.pop('q')
        else:m['q']=pk(un(m['q'],np.int16),3)
    out['si']=p8(out['si']);out['sw']=p8(out['sw']);out['hv']=pk(un(out['hv'],np.uint16),1);out['huv']=pk(un(out['huv'],np.uint16),2);out['y0']=pk(Y,3);out['tri']={k:pk(un(q,np.uint16),1) for k,q in out['tri'].items()}
    s='window.PEOPLE='+json.dumps(out,separators=(',',':'))+';';open(OUT+'people.js','w').write(s);print(len(s)//1024,'KB')
