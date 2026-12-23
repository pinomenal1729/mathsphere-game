# Makes voice/*.mp3 and voices.js from lines.json. Voice model: Kokoro-82M (Apache 2.0). python3 make-voices.py [part/parts]
import json,re,sys,os,subprocess,numpy as np,soundfile as sf,onnxruntime as ort
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
so=ort.SessionOptions();so.intra_op_num_threads=1
K=Kokoro.from_session(ort.InferenceSession('kokoro-v1.0.onnx',so,providers=['CPUExecutionProvider']),'voices-v1.0.bin');T=Tokenizer();S=K.get_voice_style
def B(**k):return sum(S(n)*w for n,w in k.items())
# who: (English voice, Hindi voice, speed, pitch)
V={'euclid':(B(bm_george=1),B(hm_omega=.7,bm_george=.3),.9,.95),'pythagoras':(B(bm_lewis=1),B(hm_psi=.7,bm_lewis=.3),.95,.98),
'archimedes':(B(bm_fable=1),B(hm_omega=.65,bm_fable=.35),1.03,1),'brahmagupta':(B(hm_omega=1),B(hm_omega=1),.93,.95),'aryabhata':(B(hm_psi=1),B(hm_psi=1),1,1.04),
'khwarizmi':(B(am_onyx=.7,hm_omega=.3),B(hm_omega=.6,am_onyx=.4),.93,.97),'noether':(B(bf_emma=1),B(hf_alpha=.7,hf_beta=.3),1,1),'gauss':(B(bm_daniel=1),B(hm_psi=.65,bm_daniel=.35),.95,.96),
'euler':(B(am_michael=1),B(hm_omega=.6,am_michael=.4),1,1),'newton':(B(bm_daniel=.4,bm_george=.6),B(hm_psi=.6,bm_george=.4),.97,1.02),
'ramanujan':(B(hm_omega=.5,hm_psi=.5),B(hm_omega=.5,hm_psi=.5),.98,1.05),'anupam':(B(hm_psi=.55,am_fenrir=.45),B(hm_psi=.75,am_fenrir=.25),1.03,1)}
# names in the sounds of the model
P={'Al-Khwarizmi':'ˌælkwˈɑːɹɪzmi','Namaste':'nˌʌməstˈeɪ','Aryabhatiya':'ˌɑːɹjəbətˈiːjə','Aryabhata':'ˌɑːɹjəbˈʌtə','Brahmagupta':'bɹˌɑːməɡˈʊptə','Bhinmal':'bˈiːnmɑːl','Rajasthan':'ɹˈɑːdʒəstˌɑːn','Baudhayana':'bˌaʊdˈɑːjənə',
'Ramanujan':'ɹɑːmˈɑːnʊdʒən','Vanakkam':'vˈʌnəkəm','Anupam Nigam':'ˈʌnʊpəm nˈɪɡəm','Ganit':'ɡˈʌnɪt','MATHSPHERE':'mˈæθsfˌɪə','Leibniz':'lˈaɪbnɪts','Noether':'nˈɜːtə','Emmy':'ˈɛmi','Samos':'sˈeɪmɒs','oiler':'ˈɔɪlə','Euler':'ˈɔɪlə','cosine':'kˈəʊsaɪn','Syracuse':'sˈaɪɹəkjuːz'}
EN=[('3 10⁄71','three and ten over seventy-one'),('3 1⁄7','three and one seventh'),('π','pie'),('3.1416','three point one four one six'),('f(x), e and i','f of x, ee, and eye,'),('2,300','two thousand three hundred'),('2,000','two thousand'),('year 628','year six hundred and twenty-eight'),('1913','nineteen thirteen'),('1729','seventeen twenty-nine'),('5050','five thousand and fifty')]
HI=[('MATHSPHERE','मैथ्सफ़ियर'),('3 10⁄71','तीन पूर्णांक दस बटा इकहत्तर'),('3 1⁄7','तीन पूर्णांक एक बटा सात'),('3.1416','तीन दशमलव एक चार एक छह'),('π','पाई'),('f(x), e और i','एफ़ ऑफ़ एक्स, ई और आई'),('2,300','दो हज़ार तीन सौ'),('2,000','दो हज़ार'),('628','छह सौ अट्ठाईस'),('1913','उन्नीस सौ तेरह'),('1729','सत्रह सौ उनतीस'),('5050','पाँच हज़ार पचास'),('1 से 100','एक से सौ'),('1 और 100, 2 और 99, 3 और 98','एक और सौ, दो और निन्यानवे, तीन और अट्ठानवे'),('101','एक सौ एक'),('50','पचास'),('96','छियानवे'),('23','तेईस'),('11','ग्यारह')]
def ph(x,l):
    for a,b in(EN if l=='en' else HI):x=x.replace(a,b)
    x=re.sub('[“”"]','',x)
    if l=='hi':return T.phonemize(x.replace('।','.'),'hi')
    x=x.replace('book, the Aryabhatiya','book the Aryabhatiya')
    out=[]
    for w in re.split('('+'|'.join(map(re.escape,sorted(P,key=len,reverse=True)))+')',x):
        if w in P:out.append((' ' if out and not out[-1].endswith(' ') else '')+P[w])
        elif w:
            q=T.phonemize(w,'en-gb') if re.search(r'\w',w) else w
            out.append((' ' if w[0]==' ' else '')+q.strip()+(' ' if w[-1]==' ' else ''))
    return re.sub(' +',' ',''.join(out)).strip()
def trim(a):
    e=np.abs(a);i=np.where(e>.012)[0];return a[max(0,i[0]-480):i[-1]+1200]
if __name__=='__main__':
    L=json.load(open('lines.json'));k,n=map(int,(sys.argv[1] if len(sys.argv)>1 else '0/1').split('/'));only=sys.argv[2].split(',') if len(sys.argv)>2 else None
    os.makedirs('voice',exist_ok=True);os.makedirs('meta',exist_ok=True)
    J=[(l,w,i,s) for l in L for w in L[l] for i,s in enumerate(L[l][w])];J.sort(key=lambda j:-len(''.join(j[3])))
    for l,w,i,s in J[k::n]:
        f=f'{l}-{w}'+(f'-{i}' if w=='anupam' else '')
        if only and f not in only:continue
        if not only and os.path.exists(f'meta/{f}.json'):continue
        en,hi,sp,pi=V[w];o=[];t=[];pos=0
        for x in s:
            a,sr=K.create(ph(x,l),voice=en if l=='en' else hi,speed=sp/pi,lang='en-gb',is_phonemes=True)
            a=trim(a);d=len(a)/sr/pi;t.append([round(pos,2),round(pos+d,2)]);g=np.zeros(int(.26*pi*sr),'float32');o+=[a.astype('float32'),g];pos+=d+.26
        a=np.concatenate(o);a*=.89/np.abs(a).max();sf.write(f'meta/{f}.wav',a,int(sr*pi))
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'meta/{f}.wav','-ar','24000','-ac','1','-af','loudnorm=I=-17:TP=-1.5','-ar','24000','-b:a','48k',f'voice/{f}.mp3'],check=True)
        json.dump(t,open(f'meta/{f}.json','w'))
    print('done',k)
