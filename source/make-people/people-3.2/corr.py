import sys;sys.path.insert(0,'/tmp/por')
from lm import *
N=np.load('/tmp/mk2/neu.npz');out={}
fs=[]
for l in open('/tmp/mh/base.obj'):
    if l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ' and g=='body':fs.append([int(t.split('/')[0])-1 for t in l.split()[1:]])
P=[]
for k in('male','female'):
    im,L=lm(f'/tmp/st/neu-{k}.png');w=N[k]*.1;f=450/np.tan(np.radians(10));z=1.3-w[:,2];x=450+w[:,0]*f/z;y=450-(w[:,1]-.725)*f/z
    nz=np.zeros(len(w));cnt=set()
    for q in fs:
        a,b,c=w[q[0]],w[q[1]],w[q[2]];n=np.cross(b-a,c-a);n/=np.linalg.norm(n)+1e-12
        for i in q:nz[i]+=n[2];cnt.add(i)
    ok=np.array([i for i in cnt if nz[i]>.25*1 and w[i,1]>.55 and w[i,2]>.02])
    lid=np.array([i for i in cnt if w[i,1]>.55 and w[i,2]>.02])
    # visible only: drop points behind others on the same pixel cell
    out[k]=[int(ok[np.argmin((x[ok]-p[0])**2+(y[ok]-p[1])**2+ (300*(w[ok,2].max()-w[ok,2]))**2*0)]) for p in L[:468]]
    e=np.array([np.hypot(x[i]-p[0],y[i]-p[1]) for i,p in zip(out[k],L)]);print(k,'mean px err',e.mean(),e.max(),'face width px',np.ptp(L[:,0]))
    for p in L:cv2.circle(im,(int(p[0]),int(p[1])),2,(0,255,0),-1)
    for i in out[k]:cv2.circle(im,(int(x[i]),int(y[i])),1,(0,0,255),-1)
    P.append(im)
json.dump(out,open('/tmp/mk2/corr.json','w'));cv2.imwrite('/tmp/mk2/corr.jpg',np.hstack(P))
