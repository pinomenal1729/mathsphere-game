# The voice of the short intro video, in English and Hindi. Run in the folder of make-voices.py with the Kokoro model:
#   python3 voice.py lines.json out/      -> out/en.wav, out/hi.wav, out/times.json (one [scene, from, to, text] for each caption)
import importlib.util,json,sys,os,numpy as np,soundfile as sf
sp=importlib.util.spec_from_file_location('mv','make-voices.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
VO={'en':(m.B(am_puck=.6,af_heart=.4),.98,1.1),'hi':(m.B(hm_psi=.6,hf_alpha=.4),1.0,1.08)}
L=json.load(open(sys.argv[1]));O=sys.argv[2];os.makedirs(O,exist_ok=True);R={}
for l in L:
    v,s,pi=VO[l];o=[];t=[];sr=24000;pos=.7;o.append(np.zeros(int(pos*sr*pi),'float32'))
    for n,sc in enumerate(L[l]):
        for x in sc:
            w,sr=m.K.create(m.ph(x,l),voice=v,speed=s/pi,lang='en-gb',is_phonemes=True);w=m.trim(w);d=len(w)/sr/pi;t.append([n,round(pos,2),round(pos+d,2),x]);o+=[w.astype('float32'),np.zeros(int(.22*sr*pi),'float32')];pos+=d+.22
        o.append(np.zeros(int(.45*sr*pi),'float32'));pos+=.45
    w=np.concatenate(o);w*=.89/np.abs(w).max();sf.write(f'{O}/{l}.wav',w,int(sr*pi));R[l]={'len':round(pos+.6,2),'lines':t}
json.dump(R,open(f'{O}/times.json','w'),ensure_ascii=False,indent=0);print({l:R[l]['len'] for l in R})
