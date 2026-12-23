# Makes the app icons from a picture of Pi: python3 make-icons.py pi.png ../app
import sys,math
from PIL import Image,ImageDraw,ImageFilter
pi=Image.open(sys.argv[1]).convert('RGBA');pi=pi.crop(pi.getbbox());out=sys.argv[2]
def back(n):
    s=n//2;im=Image.new('RGB',(s,s))
    for y in range(s):
        for x in range(s):
            d=min(1,math.hypot(x/s-.5,y/s-.42)/.78);a=math.atan2(y/s-.42,x/s-.5);r=.035*(math.sin(a*14)>0)*(1-d)
            c=[(255,222,110),(255,176,38)];t=max(0,min(1,d-r*2));im.putpixel((x,y),tuple(int(c[0][k]*(1-t)+c[1][k]*t) for k in range(3)))
    return im.resize((n,n),Image.LANCZOS).convert('RGBA')
B=back(1024)
def make(size,part,bg=True,round_=0):
    n=1024;im=B.copy() if bg else Image.new('RGBA',(n,n),(0,0,0,0));k=n*part/max(pi.size);q=pi.resize((int(pi.width*k),int(pi.height*k)),Image.LANCZOS);x,y=(n-q.width)//2,(n-q.height)//2
    sh=Image.new('RGBA',(n,n),(0,0,0,0));sh.paste((90,30,10,90),(x+10,y+18),q);sh=sh.filter(ImageFilter.GaussianBlur(16));im.alpha_composite(sh);im.alpha_composite(q,(x,y))
    if round_:
        m=Image.new('L',(n*2,n*2),0);ImageDraw.Draw(m).rounded_rectangle((0,0,n*2-1,n*2-1),int(n*2*round_),fill=255);im.putalpha(m.resize((n,n),Image.LANCZOS))
    return im.resize((size,size),Image.LANCZOS)
make(192,.84,round_=.22).save(out+'/icon-192.png');make(512,.84,round_=.22).save(out+'/icon-512.png');make(512,.62).convert('RGB').save(out+'/icon-full-512.png');make(180,.8).convert('RGB').save(out+'/icon-apple.png')
A=out+'/../android/res/drawable-nodpi';make(432,.55,bg=False).save(A+'/front.png');B.resize((432,432),Image.LANCZOS).convert('RGB').save(A+'/back.png')
