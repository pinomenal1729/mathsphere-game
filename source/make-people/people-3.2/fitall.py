from mh import *
from scipy.optimize import least_squares
from scipy.interpolate import RBFInterpolator
LM=json.load(open('/tmp/por/lm.json'));CO=json.load(open('corr.json'))
OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
EYE=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
LIP=[61,146,91,181,84,17,314,405,321,375,291,185,40,39,37,0,267,269,270,409,78,95,88,178,87,14,317,402,318,324,308,191,80,81,82,13,312,311,310,415]
NOSE=[1,2,98,327,4,5,6,168,197,195,64,294,48,278,115,344,129,358,97,326,19,94,49,279]
BROW=[70,63,105,66,107,55,65,52,53,46,300,293,334,296,336,285,295,282,283,276]
def R(a,b,c):
    ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    return np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])@np.array([[1,0,0],[0,cb,-sb],[0,sb,cb]])@np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]])
def run(name,p,imgs,reg=.35,wz=.25,rbf=.7,age_free=False):
    b=macro(p);ids=np.array(CO[p['sex']])
    D=[];
    for a,c in PAIRS:D.append((None if a is None else T(a)[ids],T(c)[ids]))
    Ls=[]
    for k,iw in imgs:
        L=np.array(LM[k])[:468];sc=np.linalg.norm(L[33,:2]-L[263,:2]);c=L.mean(0);Ls.append(((L-c)/sc*np.array([1,-1,-1]),iw,k))
    W=np.full(468,.55);W[OV]=.35;W[EYE]=1.3;W[LIP]=1.1;W[NOSE]=1.2;W[BROW]=.9;W[[152,148,377]]=1.
    if p.get('bearded'):
        W[LIP]*=.6;W[OV]*=.35;W[[152,148,377,175,199,200]]=.25
    nT=len(PAIRS);B0=b[ids]
    def pts(t):
        q=B0.copy()
        for x,(a,c) in zip(t,D):
            if x>=0:q=q+c*x
            elif a is not None:q=q-a*x
        return q
    def proj(P,cam,cen):
        yaw,pit,rol,s,tx,ty=cam;Q=(P-cen)@R(yaw,pit,rol).T;d=1-Q[:,2:]/28.;return np.c_[Q[:,:2]/d*s+[tx,ty],Q[:,2]*s]
    cen=B0.mean(0)
    def res(x,out=False):
        t=x[:nT];P=pts(t);r=[]
        for i,(L,iw,k) in enumerate(Ls):
            cam=x[nT+6*i:nT+6*i+6];q=proj(P,cam,cen);e=(q-L);zo=np.median(e[:,2]);e[:,2]-=zo
            w=W.copy();vis=np.ones(468)
            yaw=cam[0];side=(P[:,0]-cen[0])*np.sign(yaw)       # turned away side counts less
            w=w*np.where((side<0)&(abs(yaw)>.2),.8,1.)
            if out:r.append((e,w,cam))
            else:r+=[*(e[:,0]*w*iw),*(e[:,1]*w*iw),*(e[:,2]*w*iw*wz)]
        return r if out else np.array(r+list(t*reg*.55))
    x0=np.zeros(nT+6*len(Ls));lo=np.array([-0. if a is None else -1. for a,_ in PAIRS]+[-1,-.8,-.8,.2,-2,-2]*len(Ls));hi=np.array([1.]*nT+[1,.8,.8,2.5,2,2]*len(Ls))
    for i in range(len(Ls)):x0[nT+6*i:nT+6*i+6]=[.0,0,0,.95,0,0]
    # how the head is turned: compare the 3D points with those of the neutral head
    NL=np.array(json.load(open('neulm.json'))[p['sex']])[:468]*[1,-1,-1];NL-=NL.mean(0);rots=[]
    for i,(L,iw,k) in enumerate(Ls):
        a=(L-L.mean(0))*[1,1,1.];st=[i_ for i_ in range(468) if i_ not in OV and i_ not in LIP]
        u=lambda c:((NL[st]/np.linalg.norm(NL[33,:2]-NL[263,:2]))@R(*c[:3]).T*c[3]+[c[4],c[5],c[6]]-a[st]).ravel()
        rots.append(least_squares(u,[0,0,0,1,0,0,0],loss='soft_l1',f_scale=.05).x[:3])
        for m in range(3):lo[nT+6*i+m]=rots[-1][m]-.04;hi[nT+6*i+m]=rots[-1][m]+.04;x0[nT+6*i+m]=rots[-1][m]
    # camera first
    f=lambda c:res(np.r_[np.zeros(nT),c]);c=least_squares(f,x0[nT:],bounds=(lo[nT:],hi[nT:])).x
    x0[nT:]=c;x0[:nT]=1e-3
    s=least_squares(res,x0,bounds=(lo,hi),max_nfev=40,loss='soft_l1',f_scale=.08).x
    before=np.sqrt(np.mean([np.mean((e[:,:2]*w[:,None])**2) for e,w,_ in res(np.r_[np.zeros(nT),c],True)]));O=res(s,True);after=np.sqrt(np.mean([np.mean((e[:,:2]*w[:,None])**2) for e,w,_ in O]))
    t={}
    for x,(a,c_) in zip(s[:nT],PAIRS):
        if x>.03:t[c_]=round(float(x),3)
        elif x<-.03 and a:t[a]=round(float(-x),3)
    # what is left: a smooth warp of the head, the same on both sides
    q=dict(p);q['t']={**t};w=shape(q);acc=np.zeros((468,3));ww=np.zeros(468)
    for (e,wt,cam),(L,iw,k) in zip(O,Ls):
        m=R(*cam[:3]);dd=np.c_[-e[:,:2]/cam[3],np.zeros(468)]@m;acc+=dd*(wt*iw)[:,None];ww+=wt*iw
    acc/=ww[:,None];src=w[ids]
    # mirror: average with the other side
    S=np.r_[src,src*[-1,1,1]];V=np.r_[acc,acc*[-1,1,1]];u,ix=np.unique(np.round(S,2),axis=0,return_index=True);S=S[ix];V=V[ix]
    vm=(ww/ww.max())[ix%468][:,None];r=RBFInterpolator(S,V*rbf*np.clip(vm*1.6,0,1),kernel='thin_plate_spline',smoothing=.6,neighbors=60)
    hd=np.where((w[:,1]>5.3)&(np.arange(len(w))<14742)|((np.arange(len(w))>=14742)&(w[:,1]>5.9)))[0];d=np.zeros_like(w);d[hd]=r(w[hd])
    f=np.clip((w[:,2]+.1)/.7,0,1)*np.clip((w[:,1]-5.75)/.5,0,1)*np.clip((8.6-w[:,1])/.6,0,1);f=f*f*(3-2*f);l=np.linalg.norm(d,axis=1);d*=np.minimum(1,.32/np.maximum(l,1e-9))[:,None];d*=f[:,None]
    # eyes stay round: the eyeball moves as one piece
    for a_,b_ in((14598,14670),(14670,14742)):d[a_:b_]=d[a_:b_].mean(0)
    print(name,'cam yaw/pitch',[(round(float(c[0]),2),round(float(c[1]),2)) for _,_,c in O],'err',round(before,4),'->',round(after,4),'warp max',round(float(np.abs(d).max()),3),flush=True)
    return t,d,[c.tolist() for _,_,c in O]
SPEC={
 'newton':(dict(sex='male',race='C',age=.3,fat=-.35,thin=.7),[('newton',1)],{}),
 'gauss':(dict(sex='male',race='C',age=.62,fat=.05,thin=.6),[('gauss',1)],{}),
 'euler':(dict(sex='male',race='C',age=.35,fat=.35,thin=.6),[('euler',1)],{}),
 'noether':(dict(sex='female',race='C',age=.02,fat=.12,thin=.5),[('noether',1)],{}),
 'ramanujan':(dict(sex='male',race='S',age=.03,fat=.25,thin=.6),[('ramanujan',1),('ramanujan2',.7)],{}),
 'pythagoras':(dict(sex='male',race='C',age=.4,fat=0.,thin=.5,bearded=1),[('pythagoras',1)],{}),
 'archimedes':(dict(sex='male',race='C',age=.6,fat=.05,thin=.5,bearded=1),[('archimedes2',1),('archimedes',.35)],{}),
 'euclid':(dict(sex='male',race='C',age=.55,fat=.05,thin=.5,bearded=1),[('euclid',.9),('euclid2',.45)],{}),
 'khwarizmi':(dict(sex='male',race='M',age=.36,fat=0,thin=.5,bearded=1),[('khwarizmi',1),('khwarizmi3',.35)],{}),
 'aryabhata':(dict(sex='male',race='S',age=.05,fat=.08,thin=.45),[('aryabhata',.9)],dict(reg=.5)),
 'brahmagupta':(dict(sex='male',race='S',age=.42,fat=-.2,thin=.6),[('brahma',.6)],dict(reg=.9,rbf=.3)),
 'anupam':(dict(sex='male',race='S',age=.08,fat=.35,thin=.45),[('an1',1),('an2',1),('an3',.6)],{}),
}
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    want=sys.argv[1].split(',') if len(sys.argv)>1 else list(SPEC);J=json.load(open('fit.json')) if os.path.exists('fit.json') else {}
    os.makedirs('warp',exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        fu={k:ex.submit(run,k,SPEC[k][0],SPEC[k][1],**SPEC[k][2]) for k in want}
        for k,f in fu.items():t,d,c=f.result();J[k]=dict(p=SPEC[k][0],t=t,cam=c);np.save(f'warp/{k}.npy',d.astype(np.float32))
    json.dump(J,open('fit.json','w'),indent=1)
