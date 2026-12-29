from gal import W,F,vt,tr   # noqa
import json,numpy as np
from PIL import Image
o={}
Image.open('/tmp/npmx/ara3d-data/package/assets/textures/skin_young_caucasian_male.jpg').save('/tmp/st/gal/skin.jpg',quality=95)
Image.open('/tmp/npmx/ara3d-data/package/assets/textures/skin_young_african_female.jpg').save('/tmp/st/gal/skinf.jpg',quality=95)
for g in W:
    p=[];u=[]
    for f in F['body']:
        c=W[g][[a[0] for a in f]].mean(0)
        if c[1]<5:continue
        for t in([0,1,2],[0,2,3]):
            for k in t:p+=[*np.round(W[g][f[k][0]]*.1,5)];u+=[*vt[f[k][1]]]
    e=[]
    for a,b in((14598,14670),(14670,14742)):
        q=W[g][a:b];c=(q.min(0)+q.max(0))/2;e+=[*(c*.1),(q.max(0)-q.min(0))[0]/2*.1]
    o[g]=dict(p=p,u=u,e=e)
json.dump(o,open('/tmp/st/gal/neu.json','w'))
np.savez('/tmp/mk2/neu.npz',male=W['male'],female=W['female'])
