# Puts quest/*.mp3 into voice/<name>.js, their times into voices.js and Pi's mouth levels into pi-voice.js. python3 build-quest.py game-folder
import json,glob,os,re,sys,base64,numpy as np,soundfile as sf
D=sys.argv[1];v=open(f'{D}/voices.js').read();p=open(f'{D}/pi-voice.js').read();tot=0
for f in sorted(glob.glob('quest/*.mp3')):
    n=os.path.basename(f)[:-4];b=base64.b64encode(open(f,'rb').read()).decode();tot+=len(b);open(f'{D}/voice/{n}.js','w').write(f"Voice.got('{n}','{b}');\n")
    if '-pi-' in n:
        a,sr=sf.read(f'quest/{n}.wav');h=sr//20;r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a),h)]);r=np.clip(r/np.percentile(r,92)*9,0,9).round().astype(int);line=f"'{n}':'{''.join(map(str,r))}'"
        p=re.sub(rf"'{n}':'\d*'",line,p) if f"'{n}':" in p else p.replace('\n});',',\n'+line+'\n});')
    else:
        line=f"'{n}':"+json.dumps(json.load(open(f'quest/{n}.json')),separators=(',',':'))
        v=re.sub(rf"'{n}':\[\[.*?\]\]",line,v) if f"'{n}':" in v else v.replace("const VOICES={\n","const VOICES={\n"+line+",\n",1)
for l in('en','hi'):
    for n in [f'{l}-anupam-{i}' for i in(6,7,8)]:
        v=re.sub(rf"'{n}':\[\[.*?\]\],?\n",'',v)
    p=re.sub(rf"'{l}-pi-idea[123]\d':'\d*',?\n",'',p)
open(f'{D}/voices.js','w').write(v);open(f'{D}/pi-voice.js','w').write(p);print(tot)
