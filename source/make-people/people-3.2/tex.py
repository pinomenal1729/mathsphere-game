# pictures of clothes and hair: smaller, with soft light and dark from their own fold pictures
import numpy as np,json,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
A='/tmp/npmx/ara3d-data/package/assets/textures/';O='/tmp/mk2/out/people/'
def L(n,s):return np.asarray(Image.open(A+n).convert('RGB').resize((s,s),Image.LANCZOS),float)/255
def fold(n,s,k):
    if not n:return 1
    a=L(n,s)*2-1;e=np.abs(a.sum(2)+1)<.05;q=a[...,0]*.35+a[...,1]*.55+(a[...,2]-1)*.6;q[a.min(2)<-.95]=0;return np.clip(1+k*q,.45,1.4)[...,None]
def save(a,n,q=78):Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+n+'.webp',quality=q,method=6)
g=lambda a:a.mean(2,keepdims=True)
# plain T-shirt cloth: the old print and piping are taken out, only cloth and folds stay
def plain(nr,s,k):
    'plain cloth: only the folds and the weave stay, no old print'
    rng=np.random.default_rng(2);w=gaussian_filter(rng.normal(size=(s,s)),.8);w/=w.std();b=gaussian_filter(rng.normal(size=(s,s)),14);b/=b.std();return np.clip(.86*fold(nr,s,k)*(1+.018*w+.02*b)[...,None],0,1)
def main():
    s=768
    a=plain('outfit_male_casualsuit04_normal.jpg',s,.9);save(np.repeat(a,3,2),'tee',72)
    a=L('outfit_male_casualsuit04.jpg',s)*fold('outfit_male_casualsuit04_normal.jpg',s,.9);save(a,'jeans',72)
    a=plain('outfit_female_casualsuit01_normal.jpg',s,.9);save(np.repeat(a,3,2),'fshirt',72)
    a=L('outfit_female_casualsuit01.jpg',s)*fold('outfit_female_casualsuit01_normal.jpg',s,.9);save(a,'fjeans',72)
    save(L('outfit_shoes05.jpg',512),'shoe5',72)
    save(L('outfit_shoes04.jpg',512)*1.6+.02,'shoe4',72)
    d=g(L('outfit_mindfront_kimono_dye.jpg',s))*fold('outfit_mindfront_kimono_normal.jpg',s,.8);save(np.repeat(np.clip(d*.92,0,1),3,2),'robe',70)
    # the shirt of Anupam: a light blue and white check, with the wrinkles of the real cloth
    s2=1024;a=L('outfit_male_casualsuit01.jpg',s2);f=fold('outfit_male_casualsuit01_normal.jpg',s2,1.);dy=g(L('outfit_male_casualsuit01_dye.jpg',s2));save(a*f*1.12,'shirt01',74)
    Image.fromarray((np.clip(L('outfit_male_casualsuit01_normal.jpg',s2),0,1)*255).astype(np.uint8)).save(O+'shirt01n.webp',quality=72,method=6)
    b=L('outfit_female_elegantsuit01_dye.jpg',s);save(np.clip(.30+.75*b,0,1)*fold('outfit_female_elegantsuit01_normal.jpg',s,.9),'blouse',74)
    save(np.clip(L('outfit_male_elegantsuit01.jpg',s2)*1.35+.02,0,1),'suit',76)
    for n,o in(('culturalibre_hair_02','hair02'),('ponytail01','hairpony'),('short02','hairs02'),('culturalibre_hair_01','hair01'),('long01','hairlong'),('rehmanpolanski_hair_bun_brown','hairbun'),('short04','hair04'),('short01','hairs01')):
        im=Image.open(A+f'hair_{n}_dye.png').convert('RGBA').resize((512,512),Image.LANCZOS);z=np.asarray(im).copy();z[z[...,3]<8]=0;Image.fromarray(z).save(O+o+'.webp',quality=72,method=6,alpha_quality=70)
    im=Image.open(A+'hair_culturalibre_hair_05.jpg').convert('RGB').resize((256,256));im.save('/tmp/ph/h05.jpg')
    im=Image.open(A+'eyelashes_eyelashes01.png').convert('RGBA').resize((256,256),Image.LANCZOS);z=np.asarray(im).copy();z[...,:3]=8;Image.fromarray(z).save(O+'lash.webp',quality=60,method=6,alpha_quality=90)
main()
