/* MATHSPHERE 2.0: the numbers behind the adventure. Change scores, times, ranks and island order here; no other file needs to change. */
const RULES={
  xp:{
    right:100,        // first correct answer to a challenge question
    speed:50,         // most you can add for a fast answer (shrinks with the clock)
    hard:50,          // extra for a level 3 question
    why:40,           // extra for explaining or ordering an idea
    wrong:-10,        // a wrong first answer in a challenge; the total never goes below 0
    retry:30,         // right on the second try, after the teaching note
    island:250,       // island mastered
    predict:10,experiment:20,understand:10,practice:10,explain:20,task:60,daily:30,remember:20,checkup:40,puzzle:40, // first time only
    meet:5,lab:20,number:10,card:50,advanced:150,boss:150,hall:500
  },
  challenge:{questions:5,pass:4,plan:[1,1,2,2,3]}, // how many, how many right to pass, their levels (this plan is for playing an open gate again)
  practice:{questions:4,need:3,plan:[1,1,2,3]},
  /* the first islands are easy, the last ones are hard: levels for practice and for the gate, island 1 to 9 */
  climb:[[[1,1,1,2],[1,1,1,1,2]],[[1,1,1,2],[1,1,1,2,2]],[[1,1,2,2],[1,1,2,2,2]],[[1,1,2,2],[1,1,2,2,2]],[[1,1,2,3],[1,1,2,2,3]],[[1,1,2,3],[1,1,2,2,3]],[[1,2,2,3],[1,2,2,2,3]],[[1,2,2,3],[1,2,2,3,3]],[[1,2,2,3],[1,2,2,3,3]]],
  time:{1:30,2:60,3:120},                          // seconds for each level; a question can set its own time
  ranks:[[0,'Explorer','खोजी'],[800,'Pattern Hunter','पैटर्न खोजी'],[2500,'Problem Solver','समस्या समाधानकर्ता'],[5000,'Math Architect','गणित वास्तुकार'],[8500,'Math Master','गणित महारथी']],
  /* one row for each island, in walking order. who: the teacher. lab: the experiment (labs.js, more.js, island-labs.js). */
  islands:[
    {id:'slope',who:'euclid',lab:'ramp',icon:'slope'},
    {id:'pyth',who:'pythagoras',lab:'squares',icon:'tri'},
    {id:'ap',who:'gauss',lab:'stairs',icon:'stairs'},
    {id:'trig',who:'khwarizmi',lab:'lighthouse',icon:'light'},
    {id:'parab',who:'archimedes',lab:'fountain',icon:'arc'},
    {id:'sine',who:'aryabhata',lab:'wave',icon:'wave'},
    {id:'vec',who:'euler',lab:'boat',icon:'arrow'},
    {id:'calc',who:'newton',lab:'tangent',icon:'tangent'},
    {id:'prob',who:'ramanujan',lab:'spinner',icon:'dice'}
  ],
  /* badges: id, English, Hindi, what you did (English, Hindi) */
  badges:[
    ['firststep','First mystery','पहला रहस्य','Finish your first experiment','पहला प्रयोग पूरा करो'],
    ['nohint','Own thinking','अपनी सोच','Pass a challenge without a wrong answer','बिना गलती चुनौती पास करो'],
    ['why','Explainer','समझाने वाला','Put a proof in the right order','किसी प्रमाण को सही क्रम में लगाओ'],
    ['calm','Take your time','आराम से','Pass a challenge with the clock off','घड़ी बंद करके चुनौती पास करो'],
    ['again','Never give up','हार नहीं मानी','Fail a challenge, then pass it','चुनौती में चूको, फिर उसे पास करो'],
    ['trigwave','Two ideas, one circle','दो विचार, एक वृत्त','Master both trigonometry and the sine wave','त्रिकोणमिति और साइन तरंग दोनों में महारत'],
    ['slopecalc','From line to curve','रेखा से वक्र तक','Master both slope and calculus','ढाल और कैलकुलस दोनों में महारत'],
    ['collector','All the great minds','सभी महान दिमाग','Win all 11 cards','सभी 11 कार्ड जीतो'],
    ['deep','Deep diver','गहरा गोताखोर','Solve 3 advanced challenges','3 कठिन चुनौतियाँ हल करो'],
    ['numbers','Friend of the fox','लोमड़ी का दोस्त','Find all 9 hidden numbers','छिपी हुई सभी 9 संख्याएँ ढूँढो'],
    ['tangle','Knot master','गाँठ खोलने वाला','Free the Tangle in all three boss battles','तीनों महामुकाबलों में उलझन सुलझाओ'],
    ['hall','Hall of Mathematics','गणित भवन','Light the great lamp','महादीप जलाओ']
  ]
};
if(typeof module!=='undefined')module.exports=RULES;
