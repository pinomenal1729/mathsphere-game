# Changelog

## 2 January 2027: 3.4.1, the buttons stay

ANUPAM's screenshot: Map, Passport and Settings were not visible while playing. Closing any learning panel (teacher, practice, gate, check-up, question bank, puzzle, boss battle) did not show the buttons, the joystick and the goal again; they came back only after another panel. Now they come back at once, and the game also checks this all the time. `tests/play/hud.js` opens and closes 19 panels; 10 of them failed before the fix.

## 2 January 2027: 3.4, mixed boss battles

ANUPAM chose this as the next step: big battles that mix topics, so students must choose the method.

1. **The Tangle**, a living knot, floats over the sea beside islands 3, 6 and 9. It has 5, 7 and 9 crossings (a real (2, n) torus knot). Each solved question opens one crossing; at the end two free golden rings are left and the face smiles.
2. **Three battles.** They open when islands 1 to 3, 1 to 6 and 1 to 9 are mastered. Nothing is blocked without them. A battle uses only topics the student has mastered, never the same topic twice in a row.
3. **First the method, then the answer.** The question does not name its topic. The student chooses one of 3 or 4 method cards. After a wrong card the game says when that method helps; a button gives a clue; after the second wrong card it shows the method. Another method that also works is never counted as wrong. Then the student solves the question, with hints.
4. **Three lamps.** A lamp goes out when a question is not solved in two tries or its solution is shown, and the topic comes back later with another question. With no lamp left the knot pulls tight again. No clock, no points lost.
5. **Last page:** right methods at the first try, questions solved without help, which topics were mixed up and the sign that tells them apart, and a button to read that lesson again. 150 MathXP for the first win of each battle, 10 for each kind of question solved alone, a badge for all three.
6. **Where to start:** the stone with three lamps on the island, the last page of gates 3, 6 and 9, and Passport > Puzzles.

Tested: `tests/check-boss.js` makes 10,800 questions: no story or clue names its topic, and the answers of the 38 new stories are worked out a second way (the other 16 are checked by `tests/check-pool.js`). `tests/play/boss.js`: 24 checks at laptop size in English, 22 at phone size in Hindi, among them 36 whole battles with mistakes, lost lamps, free roam, reload and a save from before 3.4. All older play tests passed again.

Not tested: a real phone, Safari. The Android app file is still 3.1. No teacher has read the new stories and the Hindi, and no students have tried the battles.

## 2 January 2027: 3.3, a big question bank, and questions that change

ANUPAM's words: the same questions come every time. The reason: each mathematician had only three fixed questions in a fixed order, a gate had 10 or 11 kinds of question for each island, and the check-up had four fixed ones.

1. **Question bank.** 221 new kinds of question in English and Hindi: 61 easy, 47 tricky, 36 puzzles, 26 logic, 51 olympiad type. Most of them make new numbers each time; 24 always have the same words. They come on top of the 118 recipes and 33 fixed questions from before.
2. **Nothing comes back early.** The game remembers in the browser how often each kind was shown, and takes the one shown the fewest times. This works for the mathematicians, practice, gates and check-ups.
3. **Mathematicians** ask three questions each time: an easy one, a tricky or logical one, then a puzzle or an olympiad type one, and the answers stand in a new order. A new player gets the three classic ones first. Stars and cards stay as they are.
4. **Gates and practice** take at most two of their questions from the bank, all about that island.
5. **Passport, page Puzzles:** the question bank with Mix, Easy, Tricky, Puzzle, Logic and Olympiad type. Five new questions each time, no clock, hints, the reason after each answer, and "seen" counters. The 12 long puzzles are below.

Tested: `tests/check-pool.js` makes 66,300 questions; 188 of the 221 kinds are worked out a second way (mostly by counting or trying), the other 33 have no number to compute and were read. In the test browser (laptop size English, phone size Hindi): five talks with each of the 11 mathematicians give 15 different questions, a gate played four times never repeats a question from the time before, everything is seen once before anything is seen twice. All older tests ran again on this version.

Not tested: a real phone, Safari. The Android app file is still 3.1. No teacher has read the new maths and the Hindi, and no students have tried it. The advanced challenges, the nine lamps of the Hall and the 12 long puzzles are still fixed questions.

## 29 December 2026: 3.2, real faces and a round joystick

1. **New people.** All 14 are made again: the 11 mathematicians, the boy, the girl and Anupam Nigam. Each mathematician follows the best known picture (list in README). New skin, hair, beards, turbans, caps, robes, shawls, suit, shirts and jeans. For the ancient ones no true picture exists, so the most accepted one is used. The boy and the girl look like Indian students of classes 9 to 12.
2. **Living faces.** Blinking, small eye movements, eyes on the player, eyebrows that move with the words, a smile and a nod for a right answer, a kind look for a wrong one, a thinking face while the student solves, joy when an island is finished. The lips follow the letters of the English or Hindi text: round for o and u, wide for e and i, closed for m, b and p.
3. **Old faults gone.** Empty eyes, red lips on the beard, dark patches in the mouth, plastic skin, wig line, painted shawl, finger inside the shawl, stiff dress.
4. **Round joystick** in place of the four arrows: push any way, as seen on the screen, a little for slow and fully for fast, let go to stop. In the first joystick (2.1) the camera swung round while you pushed sideways, so people walked in circles, and a resting finger already moved the player. Now the camera comes round only slowly, a resting finger does nothing, nearly straight counts as straight, and the finger may leave the ring. Tapping the ground, dragging the picture and the arrow keys work as before.
5. **First steps and the film** show the joystick and the new people.

Tested in a test browser on the final version: all 9 islands from start to end with right answers (laptop size: islands 1-4 and 7-9 English; phone size: 4-7 Hindi), the joystick (19 checks on each of two phone sizes: direction, slow and fast, resting finger, finger outside the ring, let go, menus), touch, keyboard, the first steps and the film in both languages, the Hall in different orders, target and exhibits, lessons, check-ups, puzzles, reviews, points rules, Free roam, hidden numbers, all talks and quizzes, an old save, back button. The faces were looked at in the studio and in the game. Speed on the test computer without a graphics card, compared with 3.1: phone size about 443, 345 and 244 ms a picture on islands 1, 5 and 9 (3.1: 494, 371, 267), laptop size on High about 2698, 2550 and 2533 ms (3.1: 2818, 2658, 2701).

Not tested: a real phone, Safari. The Android app file is still 3.1. The likeness was judged by eye next to the pictures. A teacher has not read the maths and the Hindi, and no students have tried it.

## 28 December 2026: 3.1, clearer and calmer (nine playtest points)

1. **Hall of Mathematics.** It opened only when the player stood at stage 9, so old saves with 9/9 islands and 9/9 cards stayed locked. Now 9 islands and 9 cards are enough, in any order, also after a reload. The map lists what is missing and has an "Open the Hall now" button. No progress is reset.
2. **One target.** Prompt, E key and tap use the same choice, with a gold ring around it. People win over things close by, and the choice does not flicker while you move.
3. **Exhibits** have a panel with a question, what to see, why, Replay and Close. It stays open until you close it (button, Escape, Android back, or going to another island).
4. **Calm view.** One goal card, gold dots on the way, one label for the goal and at most two quiet ones. Extra things appear when the lesson of the island is done. Leaves fade near the camera. Fainter light beam, fewer flowers and bushes, one colour theme (`quest/calm.css`).
5. **A film "How to play"** (41 s English, 53 s Hindi), offered once to a new player, always in Settings: Skip, Pause, Watch again, words on or off. Then three first steps in the game. Without internet its words are shown as a list.
6. **Explanations** made complete: HCF of 48 and 36, endless primes, convex polyhedron, f(f(1)), angle of elevation, and "at least one bridge must remain uncrossed".
7. **Equation garden** starts with a guess (cos 3θ has 3 petals, how many has cos 4θ?), then a plain circle. No example button shows the shape of the task. Sliders are as before.
8. **Learning.** Aim on arrival and on the map, "What you can do here" for every idea, help in three steps with the answer covered. Fix My Mistake, Daily Mix and My learning are from 3.0.
9. **Check-up** after each gate, by choice: 6 questions (idea, using the rule, new place), a hint and a second try, a list of what to look at again. **12 puzzles** with three hints; the solution needs two taps.

Tested in a test browser: all 9 islands from start to end with right and wrong answers (laptop: islands 1-3 and 7-9 English, 4-6 Hindi; phone size: 1-3 and 7-9 Hindi, 4-6 English), the Hall in both orders and after reload, 120 presses of prompts on all 9 islands, all panels, the film, garden, check-ups, puzzles, touch, keyboard, points, cards, reviews, backup, a save from 3.0, bridges in 15 puzzle versions, hidden numbers. A picture takes as long as in 3.0 or less.

Not tested: a real phone, the film inside the Android app (app file 3.1, versionCode 5), Safari. A teacher has not read the maths and the Hindi, and no students have tried it. We do not know yet if students learn more with it.

## 28 December 2026: 3.0, a complete way to learn

**Three playtest problems**

- **People and signs can be tapped.** Tap a teacher, an experiment, a notebook or a gate, also its name label: you walk there and it opens.
- **Clear progress.** The game counts mastered islands ("2 of 9 islands mastered. Next: ...") and never bridges. Each lesson is "Step 3 of 7", and a tap on the goal bar takes you to the next step.
- **Fly off the curve.** The slide now ends at the x you choose and the flight follows the tangent there. At x = 4 you see the take-off, the tangent line and the straight flight.

**The learning loop, on all nine islands**

- Goal with a 3 question start check, Predict (and how sure you are), Move it, Explain in your own sentence, Practise from easy to hard, a real task at the landmark, the Gate, Remember.
- A wrong answer gets a hint for that mistake where the mistake is known, then one more question of the same kind with new numbers.
- Later islands start and end at a higher level (`climb` in `quest/rules.js`).
- **Remember Gate** (3 old questions before a new island), **Daily Mix** (5 due questions, after 1, 7, 21 and 60 days), **Fix My Mistake** (a mistake leaves the list after right answers on 2 days).
- **My learning** in the passport: Not started, Learning, Can do, Remembered. "Remembered" needs a right answer 7 or more days later. Points and speed do not count. A backup code moves progress to another device; it does not contain the name.

**The look and feel**

- Questions, experiments and puzzles have their own panel beside the picture (below it on a phone held upright). Nothing covers the 3D any more.
- Nine landmarks: mountain road with ramps, truss bridge and building site, open-air theatre, survey tower, water garden, music hall, harbour, coaster track, school fair. A short film view shows each one when you arrive.
- People greet with joined hands, a hand on the heart or a wave, point, show sizes, nod, lean in, and look around when alone.
- First steps guide, island titles, larger text, strong contrast, keyboard use. The gate clock is off unless you turn it on.

Tested in a test browser: all 9 islands from start to end with right and wrong answers (laptop in English and Hindi, phone size in English), the opening, touch, keyboard, points rules, cards, Hall, hidden numbers, Free roam, reviews after 1 and 8 days, backup code. One picture takes as long as in 2.3 (laptop about 720 ms, phone size about 370 ms on the test computer without a graphics card). About 37,000 generated texts checked for wrong or double answers. Not tested on a real phone, not read by a teacher, not tried with students.

## 23 December 2026: 2.3, Free roam

- **Free roam**: explore all nine islands and the Hall without solving anything. Every bridge is built, also at the five places that were only rides before. The button is on the start page, on the game screen and in Settings; one tap brings the puzzles back.
- Points, cards, finds and open islands of the adventure do not change in Free roam. It gives no points.
- The bar at the top shows the island and its topic. The map lets you jump to any island.

Tested in a test browser: walking from island 1 to the Hall and back; the crossings in all 15 puzzle versions; the save is the same before, during and after; lessons, experiments and the map in Free roam; the adventure from island 1 to 9 again, English and Hindi. Not tested on a real phone.

## 23 December 2026: 2.2, four arrows and a sharp picture on phones

- **Four arrow buttons** in the round pad, in place of the white circle. Left and right turn you on the spot, up walks where you look. The view stays where you turned it.
- **Sharp picture on phones.** Auto now draws 2.5 times as many pixels as before, as many as the old High. It never goes under 1.2 pixels for each point (before: 0.64, which looked blurred).
- **High no longer lags like before.** It used the heavy laptop picture on phones. Now every setting on a phone uses the light picture; High is the sharpest one. Changing the setting on a phone no longer opens the page again.
- **Steady speed.** A phone that cannot hold 60 pictures a second gets a steady 30 instead of losing sharpness.
- Laptops: Low and Medium use the light picture, High the full one. Slow graphics chips start with the light one.

One picture at the same size, 624 x 1350, on the test computer without a graphics card: old High about 1900 ms, new Auto about 470 ms on island 1 and 360 ms on island 5.

Tested in a test browser: the pad with one and two fingers, mouse and keys, all 9 islands, points, Hall, touch, settings, experiments, no internet. Not tested on a real phone.

## 23 December 2026: 2.1, smooth on phones, and an app

**What is new**

- **A light picture for phones.** The same islands, people and weather with much cheaper light. Auto uses it on every phone and tablet. The game lowers or raises the picture by itself, step by step.
- **No stops at a new island.** Everything is made ready behind the loading page, so the first load takes a little longer.
- **An Install app button** on the opening, a Pi icon, and playing without internet after the first visit.
- **An Android app** (`download/MathSphere.apk`): full screen, the whole game and all voices inside, the Back button works, the certificate goes to Pictures / MathSphere. It asks for no permission except internet.
- The 3D engine and the fonts now come with the game, not from other sites.

**Numbers** (test computer without a graphics card, so only the comparison counts)

| | before | now |
|---|---|---|
| Work for one picture, island 1 | about 1000 ms | about 300 ms |
| Work for one picture, island 5 | 775 ms | 169 ms, 115 ms at the lowest step |
| Triangles, islands 1 and 5 | 655,000 and 643,000 | 327,000 and 274,000 |
| Longest stop at a new island | 0.7 to 5 s | none seen |

**Tested in a test browser:** all 9 islands on phone sizes, English and Hindi, 2 on a laptop size; points and clock rules, the Hall, touch, 29 experiments, card questions, hidden numbers, settings, opening, no internet. The Android part ran in Robolectric (a test copy of Android 14): start, files, leaving and coming back, Back, saving the certificate.

**Known limits**

- Not tried on a real phone yet, neither the page nor the app. How smooth it is there is not proven.
- The app file does not update by itself. The page does.
- Medium and High use the full picture and can be slow on phones.

## 23 December 2026: MathSphere 2.0, The Mathematical Adventure

**What is new**

- **One connected world.** The nine islands stay. Night City, Space and Carnival are no longer separate worlds: their activities are now on the islands for trigonometry, vectors and probability. Day, sunset, night and rain are a setting.
- **A full lesson on every island**: discover, predict, experiment, understand, practise, challenge, reward. 118 recipes make the questions: choose, type a number, match, put in order, move a slider.
- **Challenge gates** with a clock that can be paused or switched off. 4 of 5 opens the gate. After it you see which ideas to look at again.
- **MathXP** with a bar, ranks and badges. No points twice for the same question.
- **An illustrated map** with paths, locks, how to unlock, progress and a Visit button for open islands.
- **The Mathematical Passport** in place of the album: you, the mathematicians, topics, badges, and one advanced challenge for each mathematician.
- **The Hall of Mathematics** and a certificate you can keep as a picture.
- **8 new experiments**, 32 new voice clips, context hints from Pi.
- **Lighter on phones.** Phones start with fewer pixels, smaller shadows and simpler far islands, chosen before the first picture. Settings: Auto, Low, Medium, High.
- Old saves are kept: opened islands, cards, finds and name.

**Fixed**

- The styles of the quiz, the experiment sliders and the garden were lost in an earlier update. They are back.
- After a bridge was built, the camera could turn round and send you back the way you came.

### Tested (in a test browser, not on a real phone)

- 65,409 generated questions worked out a second way: no wrong answers.
- All 9 islands from first talk to mastery with the real buttons, English and Hindi, at 390 x 844, 844 x 390, 360 x 640 and laptop sizes, with right and wrong answers.
- Time out, fail, new questions on a new try, no points twice after reload, never below zero, clock off, pause, hidden page, language change in the middle of a question, keyboard, touch joystick and buttons, locked islands and cards, old saves, reset with a question first, a file that does not arrive.
- 29 of 29 experiments, 33 of 33 card questions, 9 of 9 hidden numbers, the Hall and certificate.
- Phone start: 429 x 928 pixels drawn instead of 624 x 1350. Island 1: 653,000 triangles instead of 842,000. Island 5: 642,000 instead of 773,000. First load 7.2 MB, as before.

### Known limits

- Not tested on a real phone. The 30 pictures a second goal for a mid-range phone is therefore not proven. If it is slow, choose Low.
- On a laptop the busiest islands need about 13% more drawing calls than before.
- iPhones do not let a web page change the volume of the voices.
- Lesson text and Hindi were checked by a computer, not yet by a teacher.
- When you tap a far place, the player walks round small things but can stop at a large one. Tap again or use the joystick.
- Progress stays in one browser. Clearing browser data removes it.

## 23 December 2026: the first 30 seconds

- The 3D title is about 20% smaller, so more of the island shows. Same look, same animation.
- Name step: a clear "Enter your name" box that glows when it is active, and a blinking cursor on the 3D block where the next letter lands. On a computer you can just start typing. On a phone, the box stays above the keyboard.
- A tagline below Play: "Your mathematical adventure begins here." (also in Hindi). A returning player sees "Go to level ..." and "Change player" there instead.
- The picture makes room for the buttons on every screen shape, and the film glides into the start page.

Tested on simulated screens from 320 to 1366 pixels wide, English and Hindi: no overlaps, typing, Hindi letters, phone keyboard open, the film, saving and continuing. Not yet tested on a real phone.

## 23 December 2026: a living world (stages 2 to 8 of the student's suggestions)

- **Opening film**, about 11 seconds: sunrise over the sea, the islands in the mist, the name flying in, and Pi says welcome. It plays on the first visit after you press Begin. There is a Skip button, and a Film button to see it again. It does not play when the device asks for less movement.
- **Sounds of the place**: waves near the shore, waterfalls from their own side, wind when you are high, more birds on islands that are awake, and different steps on sand, grass, path and wood. Music and nature get quieter while somebody speaks. A mathematician's voice gets softer when you walk away.
- **8 things to touch** beside the mathematicians: Euclid's compass, Brahmagupta's coins, Pythagoras' string, Archimedes' lever, Aryabhata's Earth, Euler's seven bridges, Newton's prism and Ramanujan's slate.
- **Settings and pause** (the gear): graphics Auto, Low or High, volume, music, voices, both languages together, less movement, start page.
- **Clean view**: hides the boxes and names. A small button says "Talk to Euclid" when you are near, and an arrow shows the way. Map and settings stay.
- Keys: E opens, M map, V clean view, P pause.
- If a file does not arrive, the loading page says so and has a Try again button.

### Tested

On simulated screens, English and Hindi: all 8 puzzles and the 3 other worlds, 21 of 21 experiments, 33 of 33 questions, 9 of 9 hidden numbers, the 8 new things, the film (play, skip, second visit), settings and keys, the phone keyboard on the name page, saving and continuing, voices with real sound, and a missing file.

### Known limits

- Not yet tested on a real phone. Speed there is unknown; choose Low graphics if it is slow.
- iPhones do not let a web page change the volume of the voices, so the volume slider and distance change only the other sounds there.
- Gauss, al-Khwarizmi and Noether do not have a new thing to touch yet.
- Close up, clothes can still look a little stiff, and fingers can pass through cloth.

## 23 December 2026: people who feel alive (stage 1 of the student's suggestions)

- Real hands: five fingers with joints, and different hand shapes for waving, explaining, pointing and resting.
- Softer skin, drawn eyebrows, fine wrinkles, and hair and beards made of thin strands.
- Euclid's cloak has folds and his tunic has short Greek sleeves. Newton has a curled wig. Ramanujan has a jacket.
- People turn with small steps, look at you, wave, fold their hands, think, clap when you are right and raise a finger when you are not.
- People who are far away use fewer hairs and fewer steps of movement, to keep phones fast.

Tested on simulated screens (not on a real phone): close-ups of all 11 mathematicians, all 33 quiz questions, all 8 puzzles on the first path (4 in English on a laptop size, 4 in Hindi on a phone size) and the Night City puzzles.
