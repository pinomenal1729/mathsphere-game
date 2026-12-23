# Puts Pi's sounds into voice/<name>.js and writes pi-voice.js (mouth levels). python3 build-pi.py page-folder
import json,glob,os,sys,base64,numpy as np,soundfile as sf
D=sys.argv[1];o=[];tot=0
for f in sorted(glob.glob('pi/voice/*.mp3')):
    n=os.path.basename(f)[:-4];a,sr=sf.read(f'pi/meta/{n}.wav');h=sr//20;r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a),h)]);r=np.clip(r/np.percentile(r,92)*9,0,9).round().astype(int)
    o.append(f"'{n}':'{''.join(map(str,r))}'");b=base64.b64encode(open(f,'rb').read()).decode();tot+=len(b);open(f'{D}/voice/{n}.js','w').write(f"Voice.got('{n}','{b}');\n")
open(f'{D}/pi-voice.js','w').write("/* How loud Pi is, 20 numbers a second. The voices are computer voices (Kokoro, Apache 2.0). */\nObject.assign(MOUTH,{\n"+',\n'.join(o)+"\n});\n");print(len(o),tot)
