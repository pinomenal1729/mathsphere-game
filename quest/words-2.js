/* Words added in MATHSPHERE 2.0: islands and locks, map, passport, settings. English and Hindi. */
Object.assign(WORDS.en,{
 locked:i=>`This island is still closed. First master island ${i}, “${LESSONS[i-1].name[0]}”, and cross its bridge.`,
 notes:n=>'Notebook',starG:'Climb to the star',starNow:'The last gate is awake. Climb the giant sundial to the star!',
 hallUp:'A new island is rising out of the sea: the Hall of Mathematics!',cards:'Passport',free:'Everything is done. Walk anywhere you like.',
 passSpot:['Passport house','Your journey so far','Look at your cards, badges and points here.','Open my passport']});
Object.assign(WORDS.hi,{
 locked:i=>`यह टापू अभी बंद है। पहले टापू ${i}, “${LESSONS[i-1].name[1]}”, में महारत पाओ और उसका पुल पार करो।`,
 notes:n=>'कॉपी',starG:'तारे तक चढ़ो',starNow:'आख़िरी द्वार जाग गया। बड़ी धूपघड़ी पर चढ़कर तारे तक पहुँचो!',
 hallUp:'समुद्र से एक नया टापू उठ रहा है: गणित भवन!',cards:'पासपोर्ट',free:'सब पूरा हो गया। जहाँ चाहो घूमो।',
 passSpot:['पासपोर्ट घर','अब तक का सफ़र','अपने कार्ड, बैज और अंक यहाँ देखो।','मेरा पासपोर्ट खोलो']});

const MAPW={
en:{t:'Map of MATHSPHERE',here:'You are here',st:['Locked','Open','Working here now','Mastered'],leg:'What the signs mean',l:{who:'Mathematician',card:'Card won',lab:'Experiment',num:'Hidden number',gate:'Challenge gate',bridge:'Bridge built',nobridge:'Bridge to build'},
 aim:'You will learn to',prog:'Your progress',xp:'MathXP earned here',acts:'What is here',visit:'Visit this island',stay:'You are on this island',lesson:'Open the lesson',again:'Play the gate again',how:'How to open it',in:'Bigger',out:'Smaller',fit:'Whole map',
 hall:'Hall of Mathematics',hallA:'One long story, one maths idea from every island.',hallH:'Master all 9 islands and win the cards of their 9 teachers. Then this island rises out of the sea.',hint:'Tap an island. Drag to move the map.',garden:'Equation garden',best:(a,b)=>`Best gate score: ${a} of ${b}`,island:n=>'Island '+n,meet:'Meet',next:'Now:'},
hi:{t:'MATHSPHERE का नक्शा',here:'तुम यहाँ हो',st:['बंद','खुला','अभी यहाँ काम करो','महारत मिली'],leg:'निशानों का मतलब',l:{who:'गणितज्ञ',card:'कार्ड जीता',lab:'प्रयोग',num:'छिपी संख्या',gate:'चुनौती का द्वार',bridge:'पुल बन गया',nobridge:'पुल बनाना है'},
 aim:'तुम सीखोगे',prog:'तुम्हारी प्रगति',xp:'यहाँ मिला MathXP',acts:'यहाँ क्या है',visit:'इस टापू पर चलो',stay:'तुम इसी टापू पर हो',lesson:'पाठ खोलो',again:'द्वार फिर खेलो',how:'कैसे खुलेगा',in:'बड़ा',out:'छोटा',fit:'पूरा नक्शा',
 hall:'गणित भवन',hallA:'एक लंबी कहानी, हर टापू का एक गणित।',hallH:'सभी 9 टापुओं में महारत पाओ और उनके 9 गुरुओं के कार्ड जीतो। तब यह टापू समुद्र से उठेगा।',hint:'किसी टापू को छुओ। नक्शा खिसकाने के लिए खींचो।',garden:'समीकरण का बगीचा',best:(a,b)=>`द्वार पर सबसे अच्छा: ${b} में से ${a}`,island:n=>'टापू '+n,meet:'मिलो',next:'अभी:'}};

const PASSW={
en:{t:'Mathematical Passport',tabs:{learn:'My learning',me:'Me',book:'Mathematicians',topics:'Topics',badges:'Badges',cert:'Hall'},noname:'My journey',next:(n,r)=>`${n} more points to ${r}`,top:'You have the highest rank.',
 isl:'Islands mastered',open:'Islands open',labs:'Experiments done',cards:'Cards won',nums:'Hidden numbers',adv:'Advanced challenges',done:'done',
 hist:'The person',disc:'What to explore',idea:'The big idea',solved:'Questions right',card:'Your card',mastery:'Island',notyet:'not yet',won:'won',go:'Go and meet',back:'All pages',lockP:'Reach island $ to open this page.',advB:'Try the advanced challenge',advA:'Advanced challenge again',advL:'Win the card first. Then an advanced challenge opens here.',advOk:'Advanced challenge solved',
 steps:'steps',cT:'The way to the Hall',c1:'Master all 9 islands',c2:'Win the cards of the 9 island teachers',c3:'Light the great lamp in the Hall',cert:'Certificate',save:'Save as a picture',can:'What you can do now',
 note:'We do not know the real faces of many old mathematicians, so these faces and clothes are a guess. Their words are written for this game.',
 paper:{no:'a young mathematician',h:'CERTIFICATE',a:'This is to say that',b:'has crossed all nine islands of MATHSPHERE, mastered nine ideas,',c:'and lit the great lamp in the Hall of Mathematics.',r:'Rank',by:'Anupam Nigam',mk:'Creator of MATHSPHERE'}},
hi:{t:'गणित पासपोर्ट',tabs:{learn:'मेरी पढ़ाई',me:'मैं',book:'गणितज्ञ',topics:'विषय',badges:'बैज',cert:'भवन'},noname:'मेरा सफ़र',next:(n,r)=>`${r} बनने के लिए ${n} अंक और`,top:'तुम्हारा पद सबसे ऊँचा है।',
 isl:'महारत वाले टापू',open:'खुले टापू',labs:'पूरे किए प्रयोग',cards:'जीते हुए कार्ड',nums:'छिपी संख्याएँ',adv:'कठिन चुनौतियाँ',done:'पूरा',
 hist:'व्यक्ति',disc:'क्या देखना है',idea:'बड़ा विचार',solved:'सही सवाल',card:'तुम्हारा कार्ड',mastery:'टापू',notyet:'अभी नहीं',won:'जीत लिया',go:'जाकर मिलो',back:'सभी पन्ने',lockP:'यह पन्ना खोलने के लिए टापू $ तक पहुँचो।',advB:'कठिन चुनौती करो',advA:'कठिन चुनौती फिर से',advL:'पहले कार्ड जीतो। फिर यहाँ एक कठिन चुनौती खुलेगी।',advOk:'कठिन चुनौती हल हो गई',
 steps:'चरण',cT:'गणित भवन का रास्ता',c1:'सभी 9 टापुओं में महारत पाओ',c2:'टापुओं के 9 गुरुओं के कार्ड जीतो',c3:'भवन का महादीप जलाओ',cert:'प्रमाणपत्र',save:'चित्र के रूप में रखो',can:'अब तुम यह कर सकते हो',
 note:'कई पुराने गणितज्ञों का असली चेहरा हमें नहीं पता, इसलिए चेहरे और कपड़े अंदाज़ से बनाए गए हैं। उनकी बातें इस खेल के लिए लिखी गई हैं।',
 paper:{no:'एक युवा गणितज्ञ',h:'प्रमाणपत्र',a:'यह प्रमाणित करता है कि',b:'ने MATHSPHERE के सभी नौ टापू पार किए, नौ विचारों में महारत पाई,',c:'और गणित भवन का महादीप जलाया।',r:'पद',by:'अनुपम निगम',mk:'MATHSPHERE के निर्माता'}}};

/* My learning (3.0) */
PASSW.en.ln={next:'Your next step',goNow:'Take me there',dmWait:'Opens after your first practice.',dmDone:'Done for today. Well done!',due:n=>n===1?'1 question is due today.':n+' questions are due today.',dmFree:'Nothing is due. A mix is still good training.',more:'One more mix',start5:'Start (5 questions)',
 fx0:'No mistakes on the list.',fx:n=>n===1?'1 mistake to fix.':n+' mistakes to fix.',fxWait:n=>`Right once. Come back tomorrow for the second time (${n}).`,fxGo:'Fix them',isl:'How well you know each island',lvN:'“Remembered” needs a right answer 7 or more days later. Points and speed do not count here.',lv:['Not started','Learning','Can do','Remembered'],
 weak:'Needs practice',weakN:'Tap one to practise it now.',good:'You can do this',bk:'Keep a copy of my progress',bkN:'Your progress lives only on this device. This code keeps a copy. Save it in a note, or use it on another phone. Your name is not in it.',bkP:'Your code, or paste a code here',bkMake:'Make my code',bkUse:'Use this code',bkCopied:'Copied. Keep it in a safe place.',bkHand:'Copy the text by hand.',bkBad:'This code is not complete. Copy all of it.',bkSure:'This replaces the progress on this device. Tap again to do it.'};
PASSW.hi.ln={next:'तुम्हारा अगला कदम',goNow:'मुझे वहाँ ले चलो',dmWait:'पहले अभ्यास के बाद खुलेगा।',dmDone:'आज का काम पूरा। शाबाश!',due:n=>`आज ${n} सवाल लौटे हैं।`,dmFree:'आज कुछ बाकी नहीं। फिर भी अभ्यास अच्छा है।',more:'एक और मिश्रण',start5:'शुरू करो (5 सवाल)',
 fx0:'सूची में कोई गलती नहीं।',fx:n=>`${n} गलतियाँ सुधारनी हैं।`,fxWait:n=>`एक बार सही हो गया। दूसरी बार के लिए कल आओ (${n})।`,fxGo:'सुधारो',isl:'हर टापू तुम्हें कितना आता है',lvN:'“याद है” के लिए 7 या ज़्यादा दिन बाद सही जवाब चाहिए। अंक और तेज़ी यहाँ नहीं गिने जाते।',lv:['शुरू नहीं','सीख रहे हो','आता है','याद है'],
 weak:'इनका अभ्यास चाहिए',weakN:'अभी अभ्यास के लिए किसी को छुओ।',good:'यह तुम्हें आता है',bk:'मेरी प्रगति की नकल रखो',bkN:'तुम्हारी प्रगति सिर्फ़ इसी फ़ोन या कंप्यूटर में है। यह कोड उसकी नकल है। इसे कहीं लिख लो, या दूसरे फ़ोन पर लगाओ। इसमें तुम्हारा नाम नहीं है।',bkP:'तुम्हारा कोड, या यहाँ कोड चिपकाओ',bkMake:'मेरा कोड बनाओ',bkUse:'यह कोड लगाओ',bkCopied:'नकल हो गई। इसे सुरक्षित रखो।',bkHand:'इसे हाथ से नकल करो।',bkBad:'कोड पूरा नहीं है। पूरा नकल करो।',bkSure:'इससे इस फ़ोन की प्रगति बदल जाएगी। करने के लिए फिर दबाओ।'};
/* first steps, the step line, title cards, new settings */
const NEWW={
en:{coach:[['Walk','Use the arrow keys, or the four arrows on the screen.'],['Look around','Drag the picture to the left or right.'],['Meet your teacher','Tap Euclid or his name. You walk there by yourself.']],coachT:'First steps',coachSkip:'Skip',coachEnd:'You know how to move. Follow the yellow light for the next step!',
 step:(n,s)=>`Step ${n} of 7: ${s}`,bridge:'Build the bridge',star:'To the star',isle:n=>'ISLAND '+n,hallC:n=>`Hall of Mathematics: ${n}`,hallI:a=>`${a} of 9 islands mastered`,hallK:b=>`${b} of 9 teacher cards won`,left:'Still to do',missI:n=>`Island: ${n}`,missK:n=>`Card: ${n}`,hallGo:'Open the Hall now',big:'Larger text',hc:'Strong contrast',day:n=>n?`Daily Mix (${n})`:'Daily Mix',mark:'Look closer'},
hi:{coach:[['चलो','तीर वाली कुंजियाँ, या स्क्रीन के चार तीर दबाओ।'],['चारों ओर देखो','चित्र को बाएँ या दाएँ खींचो।'],['अपने गुरु से मिलो','यूक्लिड या उनके नाम को छुओ। तुम खुद वहाँ चलोगे।']],coachT:'पहले कदम',coachSkip:'छोड़ो',coachEnd:'अब तुम्हें चलना आता है। अगले कदम के लिए पीली रोशनी के पीछे चलो!',
 step:(n,s)=>`7 में से चरण ${n}: ${s}`,bridge:'पुल बनाओ',star:'तारे तक',isle:n=>'टापू '+n,hallC:n=>`गणित भवन: ${n}`,hallI:a=>`9 में से ${a} टापुओं में महारत`,hallK:b=>`गुरुओं के 9 में से ${b} कार्ड जीते`,left:'यह बाकी है',missI:n=>`टापू: ${n}`,missK:n=>`कार्ड: ${n}`,hallGo:'गणित भवन अभी खोलो',big:'बड़े अक्षर',hc:'गहरा अंतर',day:n=>n?`रोज़ का मिश्रण (${n})`:'रोज़ का मिश्रण',mark:'पास से देखो'}};
