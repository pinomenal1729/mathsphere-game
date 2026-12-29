from mh import *
sk=json.load(open(M+'default.mhskel'));B=sk['bones'];J=sk['joints']
FACEB=['oris05','oris03.L','oris03.R','oris04.L','oris04.R','oris01','oris07.L','oris07.R','oris06.L','oris06.R','risorius03.L','risorius03.R','risorius02.L','risorius02.R','levator05.L','levator05.R','levator03.L','levator03.R','levator02.L','levator02.R','levator06.L','levator06.R','oculi01.L','oculi01.R','oculi02.L','oculi02.R','orbicularis03.L','orbicularis03.R','orbicularis04.L','orbicularis04.R']
FING=[f'finger{f}-{j}.{s}' for s in 'LR' for f in range(1,6) for j in((2,3) if f==1 else (1,2))]
KEEP=['root','spine04','spine02','neck01','head','jaw','orbicularis03.L','orbicularis03.R','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','upperleg01.R','lowerleg01.R','foot.R']+FING+[b for b in FACEB if not b.startswith('orbicularis03')]
LOWER={'oris01','oris02','oris06.L','oris06.R','oris07.L','oris07.R'}
def anc(b,s=KEEP):
    while b not in s:b=B[b]['parent']
    return KEEP.index(b)
PAR=[-1 if B[k]['parent'] is None else (KEEP.index('jaw') if k in LOWER else KEEP.index('head') if k in FACEB else anc(B[k]['parent'])) for k in KEEP]
raw=json.load(open(M+'default_weights.mhw'))['weights']
W=np.zeros((19158,len(KEEP)));Wf={}
for b,l in raw.items():
    a=np.array(l);i=a[:,0].astype(int);np.add.at(W,(i,anc(b)),a[:,1])
    if b.startswith('finger'):
        w=np.zeros(19158);w[i]=a[:,1];Wf[b]=w
s=W.sum(1,keepdims=True);W=np.where(s>0,W/np.maximum(s,1e-9),0);W[s[:,0]==0,0]=1
UN='expression/units/caucasian/'
# eyebrows: our own soft weights, taken from how the eyebrow shapes move
for sd,nm in(('L','left'),('R','right')):
    a=[np.linalg.norm(tgt(UN+f'eyebrows-{nm}-{q}'),axis=1) for q in('inner-up','extern-up','up')];a=[q/q.max() for q in a]
    side=np.clip((v0[:,0]*(1 if sd=='L' else -1)+.12)/.24,0,1);bi=np.clip(a[0]*1.15,0,1)*side;bo=np.clip(a[1]*1.15,0,1)*side
    ic,oc=KEEP.index('oculi02.'+sd),KEEP.index('oculi01.'+sd);h=KEEP.index('head');W[:,h]+=W[:,ic]+W[:,oc];W[:,ic]=0;W[:,oc]=0
    t=bi+bo;k=np.where(t>.96,.96/np.maximum(t,1e-9),1);bi*=k;bo*=k;W*=(1-bi-bo)[:,None];W[:,ic]+=bi;W[:,oc]+=bo
UNITS={'smile':[('mouth-corner-puller',1)],'open':[('mouth-open',1)],'round':[('mouth-pursing',1)],'pout':[('mouth-protusion',1)],'wide':[('mouth-retraction',1)],'press':[('mouth-compression',1)],'sad':[('mouth-depression',1)],'part':[('mouth-parling',1)],
 'browUpL':[('eyebrows-left-up',1)],'browUpR':[('eyebrows-right-up',1)],'browDn':[('eyebrows-left-down',1),('eyebrows-right-down',1)],'browIn':[('eyebrows-left-inner-up',1),('eyebrows-right-inner-up',1)],'browOutL':[('eyebrows-left-extern-up',1)],'browOutR':[('eyebrows-right-extern-up',1)],
 'closeL':[('eye-left-closure',1)],'closeR':[('eye-right-closure',1)],'wideE':[('eye-left-opened-up',1),('eye-right-opened-up',1)],'slit':[('eye-left-slit',1),('eye-right-slit',1)],'nose':[('nose-left-elevation',1),('nose-right-elevation',1)]}
if __name__=='__main__':
    body=np.arange(19158)<13380
    w=v0;jt=lambda b:w[J[B[b]['head']]].mean(0)
    fb=[b for b in KEEP if b in FACEB or b=='jaw']
    # top 4 weights only
    ti=np.argsort(-W,1)[:,:4];W4=np.zeros_like(W);np.put_along_axis(W4,ti,np.take_along_axis(W,ti,1),1);W4/=W4.sum(1,keepdims=True)
    face=body&(W4[:,[KEEP.index(b) for b in fb]].sum(1)>.01);ix=np.where(face)[0];print('face points',len(ix))
    out={}
    for u,l in UNITS.items():
        Dl=sum(tgt(UN+n)*q for n,q in l)[ix];cols=[]
        for b in fb:
            wt=W4[ix,KEEP.index(b)].copy()
            if b=='jaw':wt=wt+W4[ix][:,[KEEP.index(x) for x in LOWER if x in KEEP]].sum(1)
            r=w[ix]-jt(b)
            for a in range(3):
                e=np.zeros(3);e[a]=1;cols.append((wt[:,None]*e).ravel())
            for a in range(3):
                e=np.zeros(3);e[a]=1;cols.append((wt[:,None]*np.cross(e,r)).ravel()*.5)
        Am=np.stack(cols,1);y=Dl.ravel();lam=.35;x=np.linalg.solve(Am.T@Am+lam*np.eye(Am.shape[1]),Am.T@y);e=y-Am@x
        print(u,'max move',np.abs(Dl).max().round(3),'explained',round(1-(e@e)/(y@y+1e-12),3))
        x=x.reshape(-1,6)*np.array([1,1,1,.5,.5,.5]);out[u]={b:np.round(q,3).tolist() for b,q in zip(fb,x) if np.abs(q[:3]).max()>.004 or np.abs(q[3:]).max()>.01}
    json.dump(out,open('units.json','w'));print(len(json.dumps(out)))
