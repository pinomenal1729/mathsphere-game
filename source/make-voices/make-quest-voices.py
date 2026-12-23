# Voices for the lessons (quest/lessons.js) and Pi's new lines. Run next to make-voices.py: python3 make-quest-voices.py part/parts
# quest.json: [language, who, file name, [sentences]]
import importlib.util,json,sys,os,subprocess,numpy as np,soundfile as sf
def load(n,f):
    s=importlib.util.spec_from_file_location(n,f);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
m=load('mv','make-voices.py');PI={'en':(m.B(am_puck=.6,af_heart=.4),1.0,1.16),'hi':(m.B(hm_psi=.6,hf_alpha=.4),1.0,1.12)}
k,n=map(int,sys.argv[1].split('/'));os.makedirs('quest',exist_ok=True)
for l,w,f,s in sorted(json.load(open('quest.json')),key=lambda j:-len(''.join(j[3])))[k::n]:
    if os.path.exists(f'quest/{f}.json'):continue
    if w=='pi':v,sp,pi=PI[l];gap=.22
    else:a,b,sp,pi=m.V[w];v=a if l=='en' else b;gap=.26
    o=[];t=[];pos=0
    for x in s:
        a,sr=m.K.create(m.ph(x,l),voice=v,speed=sp/pi,lang='en-gb',is_phonemes=True);a=m.trim(a);d=len(a)/sr/pi;t.append([round(pos,2),round(pos+d,2)]);o+=[a.astype('float32'),np.zeros(int(gap*pi*sr),'float32')];pos+=d+gap
    a=np.concatenate(o);a*=.89/np.abs(a).max();sf.write(f'quest/{f}.wav',a,int(sr*pi))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'quest/{f}.wav','-ac','1','-af','loudnorm=I=-17:TP=-1.5','-ar','24000','-b:a','40k',f'quest/{f}.mp3'],check=True)
    json.dump(t,open(f'quest/{f}.json','w'))
print('done',k)
