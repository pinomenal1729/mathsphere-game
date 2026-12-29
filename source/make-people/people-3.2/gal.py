import sys;sys.path.insert(0,'/tmp/mk2')
from core import *;from px import *;import glob,os,json,shutil
v0,vt,F=load()
def mac(g,race='caucasian',ag='young'):
    return v0+tgt(f'macrodetails/{race}-{g}-{ag}')+tgt(f'macrodetails/universal-{g}-{ag}-averagemuscle-averageweight')
os.makedirs('/tmp/st/gal',exist_ok=True);out=[]
bodyf=[f for f in F['body']]
def tr(fs):
    o=[]
    for f in fs:
        i=[a[0] for a in f];o+=[i[0],i[1],i[2]]
        if len(i)==4 and i[3]!=i[0]:o+=[i[0],i[2],i[3]]
    return o
W={g:mac(g) for g in('male','female')}
B={g:(np.round(W[g]*100)/1000).ravel().tolist() for g in W}
cat=json.load(open(A+'catalog.json'))
for k in('hair','outfits','shoes'):
    for c in cat[k]:
        g='female' if 'Female' in c['tags'] or 'female' in c['id'] or 'dress' in c['id'] or 'bob' in c['id'] or 'braid' in c['id'] or 'pony' in c['id'] or 'bun' in c['id'] or 'long' in c['id'] else 'male'
        m,P,T,uv,_,_,dl=fit(c['file'],W[g]);
        pos=P[[t[0] for t in T]];u=uv[[t[1] for t in T]]
        im=c['material'].get('diffuse')
        if im and not os.path.exists('/tmp/st/gal/'+im):
            from PIL import Image;I=Image.open(A+'textures/'+im);I.thumbnail((1024,1024));I.save('/tmp/st/gal/'+im)
        out.append(dict(id=c['id'],k=k,g=g,p=np.round(pos*.1,4).ravel().tolist(),u=np.round(u,4).ravel().tolist(),t=im,n=len(T)//3,dl=dl.tolist() if dl is not None else []))
        print(k,c['id'],len(T)//3,g)
json.dump(dict(B={g:[round(x,4) for x in (W[g]*.1).ravel()] for g in W},f=tr(bodyf),o=out),open('/tmp/st/gal/g.json','w'))
