# Makes voice/<lang>-pi-<name>.mp3 and pi/meta/*.json for Pi, the guide. Run next to make-voices.py: python3 make-pi-voices.py part/parts
import importlib.util,json,sys,os,subprocess,re,numpy as np,soundfile as sf
sp=importlib.util.spec_from_file_location('mv','make-voices.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
m.EN[:0]=[('3.14159','three point one four one five nine'),('3.1416','three point one four one six'),('3/14','three, fourteen'),('22 over 7','twenty-two over seven'),('1500','fifteen hundred'),('360','three hundred and sixty'),('14th','fourteenth'),('at x.','at ex.'),('at x','at ex'),('find x','find ex'),('each 1 step','each one step'),('Pi','Pie')]
m.HI[:0]=[('3.14159','तीन दशमलव एक चार एक पाँच नौ'),('3.1416','तीन दशमलव एक चार एक छह'),('3/14','तीन, चौदह'),('22 बटा 7','बाईस बटा सात'),('1500','पंद्रह सौ'),('360','तीन सौ साठ'),('14 मार्च','चौदह मार्च'),('हर 1 कदम','हर एक कदम'),('x','एक्स')]
VO={'en':(m.B(am_puck=.6,af_heart=.4),1.0,1.16),'hi':(m.B(hm_psi=.6,hf_alpha=.4),1.0,1.12)} # voice, speed, pitch
L=json.load(open('pi/lines.json'));k,n=map(int,sys.argv[1].split('/'));os.makedirs('pi/meta',exist_ok=True);os.makedirs('pi/voice',exist_ok=True)
J=sorted([(l,a,s) for l in L for a,s in L[l]],key=lambda j:-len(''.join(j[2])))
for l,a,s in J[k::n]:
    f=f'{l}-pi-{a}'
    if os.path.exists(f'pi/meta/{f}.json'):continue
    v,spd,pi=VO[l];o=[];t=[];pos=0
    for x in s:
        w,sr=m.K.create(m.ph(x,l),voice=v,speed=spd/pi,lang='en-gb',is_phonemes=True);w=m.trim(w);d=len(w)/sr/pi;t.append([round(pos,2),round(pos+d,2)]);o+=[w.astype('float32'),np.zeros(int(.22*pi*sr),'float32')];pos+=d+.22
    w=np.concatenate(o);w*=.89/np.abs(w).max();p=f'pi/meta/{f}.wav';sf.write(p,w,int(sr*pi))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',p,'-ac','1','-af','loudnorm=I=-17:TP=-1.5','-ar','24000','-b:a','40k',f'pi/voice/{f}.mp3'],check=True);json.dump(t,open(f'pi/meta/{f}.json','w'))
print('done',k)
