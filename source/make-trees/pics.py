# Packs the photo textures into pics.js. ambientCG (CC0): Ground037, Rock023. EZ-Tree by Daniel Greenheck (MIT): bark, leaves, grass.
import base64,io,json,numpy as np
from PIL import Image,ImageFilter
P='/tmp/as/x_dgreenheck-ez-tree-1.1.0/package/src/lib/assets/';T='/tmp/as/t3/project/demo/assets/textures/'
out={}
def put(n,i,fmt,q):
    b=io.BytesIO();i.save(b,fmt,quality=q,**({'method':6} if fmt=='WEBP' else {'optimize':True}));out[n]='data:image/%s;base64,'%fmt.lower()+base64.b64encode(b.getvalue()).decode();print(n,i.size,len(b.getvalue())//1024,'KB')
put('ground',Image.open(T+'ground037_alb_ht.png').convert('RGB').resize((768,768),3),'JPEG',82)
put('groundN',Image.open(T+'ground037_nrm_rgh.png').convert('RGB').resize((512,512),3),'JPEG',84)
put('rock',Image.open(T+'rock023_alb_ht.png').convert('RGB').resize((768,768),3),'JPEG',82)
put('rockN',Image.open(T+'rock023_nrm_rgh.png').convert('RGB').resize((512,512),3),'JPEG',84)
put('bark',Image.open(P+'bark/willow_color_1k.jpg').resize((512,512),3),'JPEG',82)
put('barkN',Image.open(P+'bark/willow_normal_1k.jpg').resize((512,512),3),'JPEG',82)
put('barkP',Image.open(P+'bark/pine_color_1k.jpg').resize((512,512),3),'JPEG',80)
def cut(i,s=512):
    i=i.convert('RGBA').resize((s,s),3);a=np.asarray(i).astype('float32');m=a[...,3:]/255
    rgb=Image.fromarray((a[...,:3]*m).astype('uint8'));w=Image.fromarray((m[...,0]*255).astype('uint8'))
    r=np.asarray(rgb.filter(ImageFilter.GaussianBlur(12))).astype('float32');k=np.asarray(w.filter(ImageFilter.GaussianBlur(12))).astype('float32')[...,None]/255
    avg=(a[...,:3]*m).sum((0,1))/m.sum();fill=np.where(k>.02,r/np.maximum(k,.02),avg);c=np.where(m>.5,a[...,:3],fill)
    return Image.fromarray(np.dstack([np.clip(c,0,255),a[...,3]]).astype('uint8'),'RGBA')
for n,f in(('oak','oak'),('ash','ash'),('aspen','aspen'),('pine','pine')):put(n,cut(Image.open(P+f'leaves/{f}_color.png')),'WEBP',86)
put('grass',cut(Image.open('/tmp/as/grass.png'),512),'WEBP',84)
open('/tmp/pp/pics.js','w').write('/* Photo textures, packed so that the game can use them at once. Ground037 and Rock023: ambientCG, CC0. Bark, leaves and grass: EZ-Tree by Daniel Greenheck, MIT licence. */\nconst PICS={\n'+',\n'.join(f"{k}:'{v}'" for k,v in out.items())+'\n};\n')
t=json.load(open('/tmp/as/trees.json'))
open('/tmp/pp/trees.js','w').write('/* Tree shapes grown with EZ-Tree by Daniel Greenheck (MIT licence). For wood and leaves: size, uv size, positions, normals, uvs, corners. */\nconst TREES={\n'+',\n'.join(f"{k}:{json.dumps(v)}" for k,v in t.items())+'\n};\n')
