# Cloth made for one person: shawls and cloaks that follow the body, turbans, caps, collars, skirts. Units: decimetres, as in the base mesh.
from rig import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,gaussian_filter1d
def S(a,b,x):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def grid(nu,nv,closed=False):
    'triangles of a sheet with nu columns and nv rows; point k = i*nv+j'
    o=[]
    for i in range(nu if closed else nu-1):
        a=np.arange(nv-1)+i*nv;b=np.arange(nv-1)+((i+1)%nu)*nv;o.append(np.stack([a,b,a+1,a+1,b,b+1],1))
    return np.concatenate(o).reshape(-1)
_rng=np.random.default_rng(5);_G=gaussian_filter(_rng.normal(size=(64,64,64)),1.6,mode='wrap');_G/=_G.std()
def noise(x,y,z):
    from scipy.ndimage import map_coordinates
    return map_coordinates(_G,[np.ravel(np.broadcast_to(q,np.broadcast(x,y,z).shape))*4%64 for q in(x,y,z)],order=1,mode='grid-wrap').reshape(np.broadcast(x,y,z).shape)
HIDE=set()
class Dress:
    def __init__(s,w,robe=None):
        s.w=w;s.robe=robe;b=np.arange(13380);v=v0[:13380];arm=W[:13380][:,[KEEP.index(k) for k in KEEP if any(q in k for q in('arm','wrist','finger'))]].sum(1)
        tor=(arm<.35)&(v[:,1]<6.35)&(np.abs(v[:,0])<2.05);s.T=w[:13380][tor];s.TW=W[:13380][tor].copy();ab=[KEEP.index(k) for k in KEEP if any(q in k for q in('arm','wrist','finger'))]
        s.TW[:,ab]=0;s.TW/=s.TW.sum(1,keepdims=True)
        N=np.zeros_like(w)
        for f in F['body']:
            i=[a[0] for a in f];n=np.cross(w[i[1]]-w[i[0]],w[i[2]]-w[i[0]])
            for j in i:N[j]+=n
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;s.N=N[:13380][tor];s.tree=cKDTree(s.T)
        s.C=s.T if robe is None else np.r_[s.T,robe[0]];s.CN=s.N if robe is None else np.r_[s.N,robe[1]];s.ct=cKDTree(s.C)
        hd=(v[:,1]>6.95)&~((np.abs(v[:,0])>.70)&(v[:,2]<.45)&(v[:,1]<7.6));s.hc=np.array([0,(w[:13380][hd][:,1].max()+w[:13380][hd][:,1].min())/2+.05,w[:13380][hd][:,2].mean()]);H=w[:13380][hd]-s.hc;s.hr=np.linalg.norm(H,axis=1);s.ht=cKDTree(H/s.hr[:,None]);s.top=w[:13380][hd][:,1].max();s.eye=w[14598:14670].mean(0)
    def skull(s,d):
        dd,i=s.ht.query(d,k=10);k=np.exp(-(dd/.22)**2)+1e-6;return (s.hr[i]*k).sum(-1)/k.sum(-1)*.6+s.hr[i].max(-1)*.4
    def push(s,P,m,it=3):
        for _ in range(it):
            d,i=s.ct.query(P,k=4);n=s.CN[i].mean(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;h=((P-s.C[i].mean(1))*n).sum(1);P=P+n*np.clip(m-h,0,.5)[:,None]
        return P
    def near(s,P,k=12):
        d,i=s.tree.query(P,k=k);q=1/(d+.15)**2;return (s.TW[i]*q[...,None]).sum(1)/q.sum(1)[:,None]
    def out(s,P,T,uv,ws,name,**o):return dict(P=P,T=np.asarray(T),uv=uv,ws=ws,name=name,o=o)
    # ---------- a sheet that goes round the body, pulled tight like real cloth ----------
    def band(s,a,o,th,srange,off=.07,folds=5,amp=.07,nu=96,nv=22,closed=False,seed=0,lim=None,edge=.03,name='shawl',pts=None,wander=1.2,up_=0,**opt):
        '''a = direction across the sheet, o = middle; th = angles walked round the body; srange(th) -> from, to across the sheet'''
        a=np.array(a,float);a/=np.linalg.norm(a);e1=np.array([0,0,1.]);e1-=a*(a@e1);e1/=np.linalg.norm(e1);e2=np.cross(a,e1);o=np.array(o,float);C=s.C if pts is None else pts
        q=C-o;sv=q@a;x,y=q@e1,q@e2;S0=np.linspace(sv.min(),sv.max(),46);A=np.linspace(0,2*np.pi,181)[:-1];R=np.zeros((len(S0),len(A)));dc=np.cos(A),np.sin(A)
        for i,s0 in enumerate(S0):
            m=np.abs(sv-s0)<.16
            if m.sum()<6:R[i]=np.nan;continue
            h=(x[m][:,None]*dc[0]+y[m][:,None]*dc[1]).max(0);h=np.maximum(h,.05);D=(A[:,None]-A[None]);c=np.cos(D);R[i]=np.where(c>.02,h[None]/np.maximum(c,.02),1e9).min(1)
        ok=~np.isnan(R[:,0]);R=np.stack([np.interp(S0,S0[ok],R[ok,j]) for j in range(len(A))],1);R=gaussian_filter(R,[1.0,1.5],mode=('nearest','wrap'))
        from scipy.ndimage import map_coordinates
        def at(sx,t):return map_coordinates(R,[np.interp(sx,S0,np.arange(len(S0))),(t%(2*np.pi))/(2*np.pi)*180],order=1,mode='grid-wrap')
        # equal steps along the cloth, not equal angles
        tt=np.linspace(th[0],th[1],400);lo,hi=srange(tt);mid=(lo+hi)/2;r=at(mid,tt);Q=o+mid[:,None]*a+r[:,None]*(np.cos(tt)[:,None]*e1+np.sin(tt)[:,None]*e2);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];t=np.interp(np.linspace(0,L[-1],nu+(1 if closed else 0)),L,tt)[:nu];u=np.linspace(0,1,nu)
        lo,hi=srange(t);v=np.linspace(0,1,nv);sx=lo[:,None]+(hi-lo)[:,None]*v;tg=t[:,None]+0*v;g=np.clip(((hi-lo).max()/(hi-lo)-.55),.35,1.6)[:,None]
        ph=v*folds+wander*.35*noise(u[:,None]*1.6+seed,v*.8,seed*.37)+.18*np.sin(u[:,None]*5+seed);w1=np.abs(np.sin(np.pi*ph))**.75;w2=.35*np.abs(np.sin(np.pi*(ph*2.3+.8*noise(u[:,None]*2.2,v,seed+3.))));fold=(w1+w2)*amp*g*(1+.5*noise(u[:,None]*2,v*2,seed+9.))
        r_=at;r=at(sx,tg)+off+up_*np.clip((o+sx[...,None]*a+r_(sx,tg)[...,None]*(np.cos(tg)[...,None]*e1+np.sin(tg)[...,None]*e2))[...,1]-4.6,0,1)+fold+.02*noise(u[:,None]*5,v*5,seed+1.);e=np.minimum(v,1-v);r-=edge*np.exp(-(e/.02)**2)
        P=o+sx[...,None]*a+r[...,None]*(np.cos(tg)[...,None]*e1+np.sin(tg)[...,None]*e2);P=P.reshape(-1,3)
        if lim is not None:
            Q=P.reshape(nu,nv,3);h0,h1=lim;O=np.zeros_like(Q)
            for j in range(nv):
                y=Q[:,j,1];m=int(np.argmax(y));f=np.linspace(0,1,nu);a0=np.interp(h0,np.maximum.accumulate(y[:m+1]),f[:m+1]) if y[0]<h0 else 0;b0=1-np.interp(h1,np.maximum.accumulate(y[m:][::-1]),1-f[m:][::-1]) if y[-1]<h1 else 1;g_=np.linspace(a0,b0,nu)
                for q in range(3):O[:,j,q]=np.interp(g_,f,Q[:,j,q])
            P=O.reshape(-1,3)
        T=grid(nu,nv,closed);n=np.cross(P[T[1]]-P[T[0]],P[T[2]]-P[T[0]])
        if closed or True:
            m=len(T)//6*3;c=P[T[m:m+3]].mean(0)-o;
            if (np.cross(P[T[m+1]]-P[T[m]],P[T[m+2]]-P[T[m]])@(c-a*(c@a)))<0:T=T.reshape(-1,3)[:,::-1].reshape(-1)
        uv=np.stack([np.repeat(u,nv)*L[-1]/4%1.0001,np.tile(v,nu)*.5],1);return s.out(P,T,uv,s.near(P),name,**opt)
    def over(s,side,x0,x1,front,back,x0b=None,x1b=None,name='shawl',o=(0,3.6,.1),**k):
        'a cloth over one shoulder: it hangs in front and behind. side 1 = the left shoulder of the person'
        x0b=x0 if x0b is None else x0b;x1b=x1 if x1b is None else x1b;o=np.array(o,float);zf=1.3;tf=-np.arctan2(front-o[1],zf-o[2]);tb=np.arctan2(back-o[1],-(1.1)-o[2])
        # e1=+z, e2=cross(x,z)=-y ; up is angle -90
        t0=np.arctan2(-(front-o[1]),1.25);t1=np.arctan2(-(back-o[1]),-1.1);t1=t1 if t1<0 else t1-2*np.pi
        def sr(t):
            f=S(-np.pi/2-.25,-np.pi/2+.35,t);top=np.exp(-((t+np.pi/2)/.42)**2);lo=x0b+(x0-x0b)*f+top*.10;hi=x1b+(x1-x1b)*f-top*.12;return (lo,hi) if side>0 else (-hi,-lo)
        t0-=0;return s.band((1,0,0),o,(t0+.10,t1-.14),sr,name=name,lim=(front,back),**k)
    # ---------- skirts and dhotis ----------
    def skirt(s,top,hem,flare=.35,folds=26,amp=.05,nu=150,nv=26,seed=1,name='skirt',front=0,off=.09,**opt):
        b=s.w[:13380];v=v0[:13380];arm=np.abs(v[:,0])<2.0;m=arm&(v[:,1]<2.4);B_=b[m];ys=np.linspace(top,hem,nv);A=np.linspace(0,2*np.pi,nu+1)[:-1];P=[];c0=B_[np.abs(B_[:,1]-top)<.3].mean(0)
        rr=[];
        for y in ys:
            q=B_[np.abs(B_[:,1]-y)<.28][:,[0,2]]-c0[[0,2]];h=(q[:,:1]*np.sin(A)+q[:,1:]*np.cos(A)).max(0);D=A[:,None]-A[None];c=np.cos(D);rr.append(np.where(c>.02,h[None]/np.maximum(c,.02),1e9).min(1))
        R=np.array(rr);R=np.maximum.accumulate(R*1.0,0)*.75+R*.25;R=gaussian_filter(R,[1.2,3],mode=('nearest','wrap'));t=np.linspace(0,1,nv)[:,None];ph=A*folds/(2*np.pi)+.30*noise(np.cos(A)*1.5+seed,np.sin(A)*1.5,t*.6)
        wv=np.abs(np.sin(np.pi*ph))**.8-.5;ct=np.exp(-((((A+np.pi)%(2*np.pi)-np.pi)/.30)**2))
        R=R+off+flare*t**1.4*.9+wv*amp*(.35+1.6*t)*(1+.4*noise(np.cos(A)*2,np.sin(A)*2,seed+t))
        if front:R=R+front*ct*(.4+.6*t)*(.5+.5*np.sin(A*60))+front*.7*ct*S(0,.15,t)
        y=ys[:,None]+0*A+ .05*wv*t-.12*front*ct*t;P=np.stack([c0[0]+R*np.sin(A),y,c0[2]+R*np.cos(A)],-1).transpose(1,0,2).reshape(-1,3);T=grid(nu,nv,True)
        n=np.cross(P[T[1]]-P[T[0]],P[T[2]]-P[T[0]]);
        if n@(P[T[0]]-c0)*1.<0 and True:T=T.reshape(-1,3)[:,::-1].reshape(-1)
        jt=lambda n_:s.w[J[B[n_]['head']]].mean(0);hy=jt('upperleg01.L')[1];ky=jt('lowerleg01.L')[1];ws=np.zeros((len(P),len(KEEP)));l=S(-.75,.75,P[:,0]);th=1-S(hy-1.9,hy+.7,P[:,1]);sh=(1-S(ky-1.1,ky+.9,P[:,1]))*.8;i=KEEP.index
        ws[:,i('root')]=1-th;ws[:,i('upperleg01.L')]=th*(1-sh)*l;ws[:,i('upperleg01.R')]=th*(1-sh)*(1-l);ws[:,i('lowerleg01.L')]=th*sh*l;ws[:,i('lowerleg01.R')]=th*sh*(1-l)
        uv=np.stack([np.repeat(A/(2*np.pi)*3%1.0001,nv),np.tile(np.linspace(0,1,nv),nu)],1);return s.out(P,T,uv,ws,name,robe=1,**opt)
    # ---------- things on the head ----------
    def head(s,fn,rim,nu=88,nv=34,name='hat',**opt):
        'rim = height of the edge above the eyes: front, side, back; fn(angle,t) = how thick'
        A=np.linspace(0,2*np.pi,nu+1)[:-1];t=np.linspace(0,1,nv);A_,t_=np.meshgrid(A,t,indexing='ij');c=np.cos(A);ry=np.where(c>0,rim[1]+(rim[0]-rim[1])*np.abs(c)**1.5,rim[1]+(rim[2]-rim[1])*np.abs(c)**1.3)
        d0=np.stack([np.sin(A),0*A,np.cos(A)],1);R0=s.skull(d0);el0=np.arctan2(s.eye[1]+ry-s.hc[1],R0);el=el0[:,None]+(np.pi/2-el0)[:,None]*t_;d=np.stack([np.sin(A_)*np.cos(el),np.sin(el),np.cos(A_)*np.cos(el)],-1);r=s.skull(d.reshape(-1,3)).reshape(A_.shape)
        r=gaussian_filter(r,[2,1],mode=('wrap','nearest'));P=fn(d,r,A_,t_);P=(s.hc+P).reshape(-1,3);T=grid(nu,nv,True);k=(nu//4)*(nv-1)*6
        if np.cross(P[T[k+1]]-P[T[k]],P[T[k+2]]-P[T[k]])@(P[T[k]]-s.hc)<0:T=T.reshape(-1,3)[:,::-1].reshape(-1)
        ws=np.zeros((len(P),len(KEEP)));ws[:,KEEP.index('head')]=1;return s.out(P,T,np.stack([A_.ravel()/(2*np.pi)*2%1.0001,t_.ravel()],1),ws,name,**opt)
    def strip(s,path,w,side,nu=26,nv=9,amp=.05,folds=2.5,name='tail',push=.06,seed=2,headtop=True,**opt):
        'a hanging end of cloth along a path'
        path=np.array(path,float);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];u=np.linspace(0,1,nu);C=np.stack([gaussian_filter1d(np.interp(np.linspace(0,L[-1],nu*4),L,path[:,k]),6,mode='nearest')[::4] for k in range(3)],1);sd=np.array(side,float);sd/=np.linalg.norm(sd);v=np.linspace(-1,1,nv);n=np.cross(np.gradient(C,axis=0),sd);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;ww=np.interp(u,np.linspace(0,1,len(w)),w)
        f=np.sin(np.pi*(v*folds+.6*noise(u[:,None]*1.5,v,seed)))*amp;P=(C[:,None]+sd*(ww[:,None]*v)[...,None]+n[:,None]*f[...,None]).reshape(-1,3)
        if push:P=s.push(P,push)
        ws=s.near(P);k=S(5.7,6.6,P[:,1])[:,None] if headtop else 0;hh=np.zeros_like(ws);hh[:,KEEP.index('head')]=1;ws=ws*(1-k)+hh*k;return s.out(P,grid(nu,nv),np.stack([np.repeat(u,nv)*.5,np.tile((v+1)/2*.3,nu)],1),ws,name,**opt)
    # ---------- collars ----------
    def neckring(s,y,n=72):
        A=np.linspace(0,2*np.pi,n+1)[:-1];b=s.w[:13380];v=v0[:13380];m=(np.abs(v[:,0])<1.1)&(v[:,1]<6.35)&(v[:,1]>5.0);b=b[m];nk=s.w[J[B['neck01']['head']]].mean(0);dn=np.abs(b[:,1]-(nk[1]+.45));c=np.array([0,0,b[dn<=np.sort(dn)[40]][:,2].mean()])
        def R(yv):
            dd=np.abs(b[:,1]-yv);q=b[dd<=max(.13,np.sort(dd)[24])][:,[0,2]]-c[[0,2]];h=(q[:,:1]*np.sin(A)+q[:,1:]*np.cos(A)).max(0);return gaussian_filter1d(h,2,mode='wrap')
        return A,c,nk,R
    def collar(s,stand=.30,fold=.55,wing=.45,gap=.32,tilt=.30,name='collar',spread=.22,up=.10,**opt):
        'white collar: it stands round the neck and folds down on the coat; open in front'
        A,c,nk,R=s.neckring(0);n=64;a=gap+(2*np.pi-2*gap)*np.linspace(0,1,n);y0=nk[1]+up-tilt*np.cos(a);P=[];pt=np.clip(1-np.minimum(np.arange(n),n-1-np.arange(n))/11.,0,1);r0=np.interp(a,A,R(nk[1]+.40))+.05
        for dr,dy in((0,-.22),(.015,stand*.6),(.03,stand),(.075,stand+.015),(.13,stand-.08),(.13+spread*.45,stand-fold*.4),(.13+spread*.8,stand-fold*.75),(.13+spread,stand-fold)):
            low=np.clip((stand-dy)/fold,0,1) if dr>.1 else 0;P.append(np.stack([c[0]+(r0+dr)*np.sin(a)+np.sign(np.sin(a))*pt*low*wing*.5,y0+dy-pt*wing*low+.02*np.sin(a*7)*low,c[2]+(r0+dr)*np.cos(a)],1))
        P=np.stack(P,1);nv=P.shape[1];P[:,4:]=s.push(P[:,4:].reshape(-1,3),.055,4).reshape(n,nv-4,3);P=P.reshape(-1,3);T=grid(n,nv).reshape(-1,3)[:,::-1].reshape(-1);ws=np.zeros((len(P),len(KEEP)));i=KEEP.index;k=np.clip((P[:,1]-nk[1])/.6,0,.55);ws[:,i('neck01')]=k;ws[:,i('spine02')]=1-k;return s.out(P,T,np.stack([np.repeat(np.linspace(0,1,n),nv),np.tile(np.linspace(0,.3,nv),n)],1),ws,name,**opt)
    def shirt(s,ylow,wide,off=.05,name='shirtfront',top=6.22,deep=0,**opt):
        'the part of a shirt that shows in the opening of a coat'
        used={};T=[];P=[]
        N=np.zeros_like(s.w)
        for f in F['body']:
            i=[a[0] for a in f];n=np.cross(s.w[i[1]]-s.w[i[0]],s.w[i[2]]-s.w[i[0]])
            for j in i:N[j]+=n
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        for f in F['body']:
            c=v0[[a[0] for a in f]].mean(0)
            if c[1]<ylow or c[1]>top-deep*max(0,c[2]-.2)*(abs(c[0])<.42) or abs(c[0])>(wide if s.robe is None else (.85 if c[1]>5.35 else .5 if c[1]>4.7 else wide*.8)) or (c[2]<-.2 and c[1]<5.5):continue
            i=[a[0] for a in f];g=[]
            for q in i:
                if q not in used:used[q]=len(P);P.append(q)
                g.append(used[q])
            T+=[g[0],g[1],g[2],g[0],g[2],g[3]]
        P=np.array(P);X=s.w[P];of=np.full(len(P),float(off))
        if s.robe is not None:
            # the neckline is cut by the shader, so it is a smooth line; the skin below it is not drawn
            HIDE.update(int(q) for q in P if v0[q,1]<5.72 and abs(v0[q,0])<(.72 if v0[q,1]>5.4 else .42 if v0[q,1]>4.8 else wide*.8-.05) and v0[q,1]>ylow+.25);bod=s.w[:13380];yc=float(np.mean(bod[(np.abs(v0[:13380,1]-5.86)<.08)&(np.abs(v0[:13380,0])<.5)&(v0[:13380,2]>.2),1]))-float(bod[:,1].min())-8.2
            opt['tint']=f'if(q.y>{yc:.3f}-.10*0.+.12*(1.-smoothstep(.0,.9,q.z+.2)))discard;' 
            RT=s.robe[0];t=cKDTree(RT);d,i=t.query(X,k=6);gp=((RT[i]-X[:,None])*N[P][:,None]).sum(-1);la=np.linalg.norm((RT[i]-X[:,None])-gp[...,None]*N[P][:,None],axis=-1);gp=np.where(la<.22,gp,9).min(1);of=np.minimum(of,gp-.045)
        X=X+N[P]*of[:,None];return s.out(X,T,np.stack([X[:,0]*.2+.5,X[:,1]*.15],1)%1,W[P],name,**opt)
    def blob(s,ctr,r,shape,name,bone='head',nu=20,nv=12,**opt):
        A=np.linspace(0,2*np.pi,nu+1)[:-1];p=np.linspace(-np.pi/2,np.pi/2,nv);A_,p_=np.meshgrid(A,p,indexing='ij');d=np.stack([np.cos(p_)*np.sin(A_),np.sin(p_),np.cos(p_)*np.cos(A_)],-1);P=(np.array(ctr)+shape(d)*np.array(r)).reshape(-1,3);T=grid(nu,nv,True);ws=np.zeros((len(P),len(KEEP)));ws[:,KEEP.index(bone)]=1;return s.out(P,T,np.stack([A_.ravel()/6.29,p_.ravel()/3.2+.5],1),ws,name,**opt)
def join(a,*b):
    for q in b:
        n=len(a['P']);a=dict(a,P=np.r_[a['P'],q['P']],T=np.r_[a['T'],q['T']+n],uv=np.r_[a['uv'],q['uv']],ws=np.r_[a['ws'],q['ws']])
    return a
rolls=lambda f,p=.55:np.abs(np.sin(np.pi*f))**p
# ---------- who wears what ----------
def wear(k,w,robe):
    D=Dress(w,robe);o=[]
    if k=='euclid':
        o.append(D.shirt(3.2,.55,.05,c='#b99a6b',mat='plain',cr=.5))
        for sd in(1,-1):o.append(D.over(sd,.50,1.16,-3.6,-4.4,x0b=-.02,x1b=1.5,folds=3,amp=.10,off=.09,nu=92,nv=22,seed=sd+4,name='cloak'+('L' if sd>0 else 'R'),c='#2f6a4b',mat='plain',cr=.4))
        def cap(d,r,A,t):
            r=r+.10+.07*np.exp(-(t/.06)**2)+.015*noise(A*1.3,t*3,1.);P=d*r[...,None];up=np.clip(P[...,1]-.15,0,9);P[...,1]+=up*.50*S(0,.9,up);P[...,2]-=.12*up*S(.3,1.2,up);k_=1+.10*S(.3,1.1,up);P[...,0]*=k_;return P
        o.append(D.head(cap,(.34,.30,-.35),c='#8a8d8c',mat='plain',cr=.22,name='cap'))
    if k=='pythagoras':
        o.append(D.shirt(3.2,.55,.05,c='#e4dcc8',mat='plain',cr=.5))
        sr=lambda t:(-.95-.35*np.cos(t)*0-1.0*S(.2,1.0,np.sin(t)),.62+0*t)
        o.append(himation(D,'#cdbf9f'))
        def wrap(d,r,A,t):
            f1=t*4.6+.55*np.sin(A+.6)+.22*np.sin(2*A+1);f2=t*4.2-.75*np.sin(A)+.4;h1=rolls(f1)*.12+.05*np.sin(A);h2=rolls(f2)*.12-.07*np.sin(A)-.05;r=r+.05+.13*np.sin(np.pi*np.clip(t*1.25+.12,0,1))**.8+np.maximum(h1,h2)+.012*np.sin(f1*22)+.02*noise(A*2,t*5,2.);r-=.10*np.exp(-(t/.025)**2);return d*r[...,None]*np.array([1,.96,1])
        o.append(D.head(wrap,(.40,.38,-.20),nv=44,nu=110,c='#d9cfba',mat='plain',cr=.25,name='wrap'))
    if k=='archimedes':
        o.append(D.shirt(3.2,.55,.05,c='#cfc3a8',mat='plain',cr=.5));o.append(himation(D,'#7a4a26',3))
    if k in('aryabhata','brahmagupta'):
        A_=k=='aryabhata';o.append(D.skirt(1.62,-6.7 if A_ else -6.9,.25,34,.045,front=.22,seed=2 if A_ else 6,name='dhoti',c='#efe6d2' if A_ else '#e9e4da',mat='plain',cr=.25,tint='diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.06,.03),step(q.y,%s));'%('-6.45' if A_ else '-20.')))
        o.append(belt(D,1.52,.17,'#c9973a' if A_ else '#d8d2c4',.13))
        if A_:o.append(D.over(1,.55,1.55,-1.2,-2.2,folds=5,amp=.08,off=.06,nu=80,nv=24,seed=3,name='shawl',c='#c8641f',mat='plain',cr=.3,tint='if(abs(q.y+1.0)<.10)diffuseColor.rgb=vec3(.62,.40,.10);'));o.append(chain(D))
        else:o.append(D.over(-1,.50,1.75,-1.6,-3.0,folds=6,amp=.10,off=.06,nu=84,nv=28,seed=5,name='shawl',c='#ece7dc',mat='plain',cr=.3));o.append(D.over(1,1.0,1.75,-2.0,-3.0,folds=4,amp=.09,off=.06,nu=80,nv=18,seed=8,name='shawl2',c='#ece7dc',mat='plain',cr=.3))
    if k=='khwarizmi':
        o.append(D.shirt(3.2,.52,.05,c='#efe6d2',mat='plain',cr=.4,deep=0))
        def turb(d,r,A,t):
            f1=t*4.4+1.15*np.sin(A-.35)+.25*np.cos(2*A);f2=t*4.0-1.05*np.sin(A+.25)+.7;h1=rolls(f1,.5)*.13+.10*np.sin(A);h2=rolls(f2,.5)*.13-.10*np.sin(A)+.02;r=r+.05+.20*np.sin(np.pi*np.clip(t*1.02+.13,0,1))**.75+np.maximum(h1,h2)+.012*np.sin(np.where(h1>h2,f1,f2)*25)+.02*noise(A*2,t*4,7.);r-=.14*np.exp(-(t/.03)**2);P=d*r[...,None];P[...,1]*=1+.22*t;return P
        o.append(D.head(turb,(.30,.30,-.45),nu=120,nv=52,c='#efe6d6',mat='plain',cr=.2,name='turban'))
        hx=D.hc;o.append(D.strip([(.62,7.55,-.35),(.86,7.15,-.25),(.92,6.6,.0),(.95,6.0,.25),(1.0,5.5,.55),(.97,5.2,.95),(.95,4.9,1.2)],[.16,.26,.30,.32,.33,.34,.34],(1,0,-.45),nu=40,nv=11,amp=.05,seed=4,push=.19,name='tail',c='#efe6d6',mat='plain',cr=.25))
    if k=='newton':
        o.append(D.shirt(3.4,.55,.05,c='#e9e3d6',mat='plain',cr=.55));o.append(D.collar(.16,.50,.45,.42,.34,c='#efe9dc',mat='plain',cr=.35,name='collar'))
    if k=='gauss':
        o.append(D.shirt(3.2,.55,.06,c='#d9cba0',mat='plain',cr=.35));o.append(D.collar(.34,.85,.55,.22,.26,spread=.62,c='#f0eadb',mat='plain',cr=.3,name='collar'))
        def cap(d,r,A,t):
            g=np.sin(np.pi*np.clip(t*.98+.02,0,1));sd=.5+.5*np.sin(A+.5);n1=noise(np.cos(A)*1.1,np.sin(A)*1.1,t*1.6);n2=1-np.abs(noise(np.cos(A)*2.2+4,np.sin(A)*2.2,t*2.4))
            r=r+.06+.035*np.exp(-((t-.07)/.05)**2);P=d*r[...,None];q=g**.7*(.16+.36*sd)+.05*n1*S(.1,.4,t)+.045*n2*S(.12,.4,t)+(np.abs(np.sin(A*13+n1))-.5)*.022*S(.06,.16,t)*(1-S(.25,.5,t))
            P[...,0]*=1+q;P[...,2]*=1+q;P[...,1]+=(.10+.20*(1-sd))*g+.08*n1*S(.2,.6,t)-.06*n2*S(.5,1.,t);P[...,0]+=.12*S(.1,.7,t);P[...,2]-=.12*S(.1,.7,t);return P
        o.append(D.head(cap,(.44,.36,-.20),nu=110,nv=38,c='#121216',mat='plain',cr=.35,name='cap',rough=.7))
    if k=='euler':
        o.append(D.shirt(3.4,.44,.05,c='#ece6da',mat='plain',cr=.45));o.append(D.collar(.30,.42,.25,.20,.26,c='#f1ece2',mat='plain',cr=.45,name='collar'))
        def cloth_(d,r,A,t):
            bk=S(-.3,1.,-np.cos(A+.5));f=t*3.2+.9*np.sin(A+.4)+.3*noise(np.cos(A)*1.2,np.sin(A)*1.2,t*1.5);r=r+.06+.03*np.exp(-(t/.05)**2)+(.10+.46*bk)*np.sin(np.pi*np.clip(t*1.0+.05,0,1))**1.2+(1-np.abs(np.sin(np.pi*f)))**1.6*(.05+.17*S(.12,.4,t))+.05*noise(A*1.5,t*3,4.)*S(.1,.4,t);P=d*r[...,None];P[...,2]-=.15*bk*t;return P
        o.append(D.head(cloth_,(.52,.34,-.45),nu=110,nv=40,c='#e6d9c8',mat='plain',cr=.35,name='headcloth',tint='diffuseColor.rgb*=1.-.16*step(.80,fract(vUv.x*22.));'))
        o.append(D.strip([(.45,7.2,-.75),(.60,6.8,-.95),(.68,6.3,-.95),(.70,5.75,-.9)],[.10,.20,.26,.30],(1,0,.4),nu=20,nv=9,amp=.06,seed=6,name='tail',push=.05,c='#e6d9c8',mat='plain',cr=.35))
    if k=='noether':
        o.append(D.skirt(1.95,-7.7,1.25,22,.06,off=.17,nu=140,nv=26,seed=4,name='skirt',c='#4b4f58',mat='plain',cr=.25));o.append(belt(D,1.86,.15,'#2a2422',.16))
        nk=D.neckring(0);A,c,n,R=nk;r=np.interp(0,A,R(n[1]+.2));y=n[1]-.17;z=c[2]+r+.13
        lobe=lambda d:np.stack([d[...,0]+np.sign(1)*0,d[...,1]*(.35+.65*np.abs(d[...,0])**.8),d[...,2]*(.5+.5*np.abs(d[...,0]))],-1)
        o.append(join(D.blob((0,y-.04,z-.02),(.74,.33,.17),lobe,'bow','spine02',30,14,c='#1c1a1e',mat='plain',cr=.5),D.blob((0,y-.03,z+.03),(.13,.16,.15),lambda d:d,'k','spine02')))
        o.append(D.shirt(4.7,.36,.075,top=5.7,c='#e9e6e2',mat='plain',cr=.1,name='front'));a=A;P=[]
        for dy,dr in((-.25,.07),(.0,.06),(.3,.055),(.52,.06),(.55,.03)):
            rr=R(n[1]+.18+dy*.7)*.985+dr;P.append(np.stack([rr*np.sin(a),n[1]+.06+dy*.78-.16*np.cos(a),c[2]+rr*np.cos(a)],1))
        P=np.stack(P,1).reshape(-1,3);ws=np.zeros((len(P),len(KEEP)));ws[:,KEEP.index('neck01')]=.6;ws[:,KEEP.index('spine02')]=.4;T=grid(len(a),5,True);o.append(D.out(P,T,np.stack([np.repeat(a/6.2832*8%1,5),np.tile(np.linspace(0,1,5),len(a))],1),ws,'stand',c='#e9e6e2',mat='plain',cr=.1,tint='diffuseColor.rgb*=1.-.22*step(.6,fract(atan(q.x,q.z-.3)*16.));'))
    return o
def himation(D,c,seed=1):
    'a big cloth from the left shoulder, under the right arm and round the waist'
    a=np.array([-.87,.49,0]);a/=np.linalg.norm(a)
    def sr(t):
        up=np.exp(-((np.angle(np.exp(1j*(t-np.arctan2(*sh[::-1])))) )/.75)**2);return -1.15+.72*up,1.05-.62*up
    o=np.array([-.12,3.3,.15]);e1=np.array([0,0,1.]);e2=np.cross(a,e1);p=np.array([1.12,5.6,.1])-o;sh=(p@e1,p@e2)
    b=D.band(a,o,(0,2*np.pi),sr,closed=True,folds=7,amp=.085,off=.10,nu=120,nv=34,seed=seed,name='himation',up_=.16,c=c,mat='plain',cr=.35);return b
def belt(D,y,h,c,o=0):
    b=D.w[:13380];v=v0[:13380];m=(np.abs(v[:,0])<2)&(np.abs(b[:,1]-y)<.3);q=D.C[(np.abs(D.C[:,1]-y)<.25)&(np.abs(D.C[:,0])<2.1)];A=np.linspace(0,2*np.pi,73)[:-1];cc=q.mean(0);hh=((q[:,:1]-cc[0])*np.sin(A)+(q[:,2:]-cc[2])*np.cos(A)).max(0);hh=gaussian_filter1d(hh,2,mode='wrap')+o;P=[]
    for dy,dr in((-1,.05),(-.9,.10),(0,.12),(.9,.10),(1,.05)):P.append(np.stack([cc[0]+(hh+dr)*np.sin(A),y+dy*h+.02*np.sin(A*3),cc[2]+(hh+dr)*np.cos(A)],1))
    P=np.stack(P,1).reshape(-1,3);return D.out(P,grid(72,5,True),np.stack([np.repeat(A/6.29,5),np.tile(np.linspace(0,1,5),72)],1),D.near(P,20),'belt',c=c,mat='plain',cr=.2)
def chain(D):
    A,c,nk,R=D.neckring(0);n=90;a=np.linspace(0,2*np.pi,n+1)[:-1];f=np.clip(np.cos(a),0,1);P=np.stack([1.0*np.sin(a),nk[1]+.15-1.25*f**1.5,c[2]+1.0*np.cos(a)],1)
    for _ in range(4):P=D.push(P,.05,2);P[:,0]=gaussian_filter1d(P[:,0],1.5,mode='wrap');P[:,2]=gaussian_filter1d(P[:,2],1.5,mode='wrap')
    # keep close to the skin
    d,i=D.tree.query(P);far=((P-D.T[i])*D.N[i]).sum(1)>.12;P[far]=D.T[i][far]+D.N[i][far]*.06;P=np.stack([gaussian_filter1d(P[:,q],1.2,mode='wrap') for q in range(3)],1)
    m=6;t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);n1=np.cross(t,[0,1,.01]);n1/=np.linalg.norm(n1,axis=1,keepdims=True);n2=np.cross(t,n1);b=np.linspace(0,2*np.pi,m+1)[:-1];r=.035+.012*np.sin(np.arange(n)*np.pi)[:,None];Q=(P[:,None]+n1[:,None]*(np.cos(b)*r)[...,None]+n2[:,None]*(np.sin(b)*r)[...,None])
    T=[]
    for i in range(n):
        for j in range(m):p=lambda x,y:(x%n)*m+y%m;T+=[p(i,j),p(i,j+1),p(i+1,j),p(i+1,j),p(i,j+1),p(i+1,j+1)]
    Q=Q.reshape(-1,3);return D.out(Q,T,np.zeros((len(Q),2)),D.near(Q),'chain',c='#b98a35',mat='plain',cr=0,rough=.45)
