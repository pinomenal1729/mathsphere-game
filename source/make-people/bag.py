# Builds bag.js: the picture on the player's backpack (ANUPAM's pi logo + the word MATHSPHERE).
# usage: python3 bag.py logo.png out.js
import sys,io,base64
from PIL import Image,ImageDraw,ImageFont
W,H=896,1150
o=Image.new('RGB',(W,H),'white')
l=Image.open(sys.argv[1]).convert('RGBA');bg=Image.new('RGBA',l.size,'white');bg.alpha_composite(l);l=bg.convert('RGB')
box=l.convert('L').point(lambda v:255 if v<246 else 0).getbbox();l=l.crop(box)
k=min(800/l.width,800/l.height);l=l.resize((round(l.width*k),round(l.height*k)),Image.LANCZOS)
o.paste(l,((W-l.width)//2,40+(790-l.height)//2))
band=Image.new('RGB',(W,280),'#8a1f3d')
f=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',300)
b=f.getbbox('MATHSPHERE',stroke_width=5);t=Image.new('L',(b[2]-b[0],b[3]-b[1]));ImageDraw.Draw(t).text((-b[0],-b[1]),'MATHSPHERE',255,font=f,stroke_width=5)
t=t.resize((W-64,176),Image.LANCZOS);band.paste('white',(32,52),t)
o.paste(band,(0,H-280))
o=o.resize((1024,1024),Image.LANCZOS);s=io.BytesIO();o.save(s,'JPEG',quality=88)
open(sys.argv[2],'w').write("/* Picture on the player's bag: ANUPAM's logo and MATHSPHERE. Made by make-people/bag.py */\nconst BAGPIC='data:image/jpeg;base64,"+base64.b64encode(s.getvalue()).decode()+"';\n")
o.save('/tmp/pp/bagpic.jpg')
