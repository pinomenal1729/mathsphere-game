# MATHSPHERE

A 3D maths adventure for classes 9 to 12, by Anupam Nigam.

**Play it: https://pinomenal1729.github.io/mathsphere-game/**

**Android app: [MathSphere.apk](https://pinomenal1729.github.io/mathsphere-game/download/MathSphere.apk)** (23 MB, Android 7 or newer, plays without internet)

![The opening](screenshots/start.jpg)

One world, nine islands. Each island teaches one idea and ends with a gate you open by using it.

| Island | Idea | Teachers |
|---|---|---|
| 1 | Slope | Euclid, Brahmagupta |
| 2 | Pythagoras | Pythagoras |
| 3 | Arithmetic progression | Gauss |
| 4 | Trigonometry | Al-Khwarizmi |
| 5 | Parabola | Archimedes |
| 6 | Sine waves | Aryabhata, Emmy Noether |
| 7 | Vectors | Euler |
| 8 | Calculus | Newton |
| 9 | Probability | Ramanujan |

After the ninth island the Hall of Mathematics rises from the sea. Light its lamp with nine short questions, one from each island, and you get a certificate with your name.

![The map](screenshots/map.jpg)

## How an island works

Goal, Predict, Move it, Explain, Practise, Gate, Remember.

- **Goal** starts with 3 quick questions on what you need first, with a short reminder if one is missing.
- **Practise** has no clock, takes no points, gives hints for the mistake you made, and ends with a real task at the island's landmark.
- **The gate** has 5 questions. You need 4 of 5. The clock is off unless you turn it on. A new try brings new questions.
- **Remember**: old questions come back after 1, 7, 21 and 60 days in the Daily Mix, and 3 of them before each new island. Wrong ones go to Fix My Mistake. The passport page "My learning" shows Learning, Can do or Remembered for each island.
- MathXP: +100 for a right answer at the first try, up to +50 for speed, -10 and a hint for a wrong one. Points never go below zero, and the same question never pays twice. Mastering an island gives +250 and a badge.
- Mastery is separate from points. You cannot buy or skip a gate in the adventure.

## Free roam

The **Free roam** button (start page, game screen, Settings) opens everything at once: all bridges, all nine islands and the Hall, with no puzzles, gates or quizzes. People, experiments, lessons, hidden numbers, the garden and the balloon stay. The **Puzzles** button brings the adventure back.

Free roam plays on a copy (`Save.play` in `quest/save.js`, `setRoam` in `game.js`). It gives no points and writes nothing, so the adventure is always just as the player left it. The bridges follow the maths of their place: a low parabola on island 5, and on island 8 a curve and then its tangent.

There are also 29 maths objects to change with your hands, 11 mathematicians with questions and cards, small things to touch beside them, 9 hidden numbers with a fox, an equation garden, a balloon ride, and Pi, the guide. Everything is in English and Hindi. The sky can be day, sunset, night or rain (Settings); it changes only the look.

It works in a browser on a phone or a laptop. There is no account, and nothing has to be installed. Progress is saved only in that browser. No personal information is sent anywhere.

## Install it

- **From the page:** open the play link in Chrome and press **Install app** at the top left. On an iPhone use Safari, Share, Add to Home Screen. The page also opens without internet after the first visit. It updates by itself.
- **The Android app file:** open `MathSphere.apk` on the phone. Android asks once to allow apps from this source, and Play Protect may say that it does not know the maker, because the app is not from a store. It does not update by itself: install a newer file over the old one, and the progress stays.

## Light picture for phones

Phones always use a light picture (`light.js`): the same world with cheaper light and fewer leaves far away. Laptops with a slow graphics chip use it too. On a phone the setting only changes how sharp it is: Low, Medium, High, or Auto, which watches the speed. A phone that cannot hold 60 pictures a second gets a steady 30 before any sharpness is taken away. On a laptop, High is the full picture.

## Walking

The round, see-through joystick walks the way you push it, as you see it on the screen. A little push is a slow walk, a full push is a fast one, and letting go stops. The camera comes round only slowly while you walk; drag the picture to turn it yourself. On a keyboard, the up and down arrows walk and the left and right arrows turn. You can also tap the ground to walk there, and drag the picture to look around.

## Files

- `index.html` and the `.js` files beside it are the 3D world. `voice/` holds the spoken lines.
- `quest/` holds the learning part. Data is separate from drawing:
  - `rules.js`: points, ranks, times, which question belongs to which island. Change numbers here.
  - `bank-1.js`, `bank-2.js`: 118 recipes that make questions. `lessons.js`: the text of the nine lessons.
  - Boss battles: `boss-bank.js` (54 stories that do not name their topic, each with a clue; 16 of them come from the big bank), `boss.js` (the three battles, words, which question and which cards come), `knot.js` (the Tangle: a (2, n) torus knot with n crossings). The pages are in `quest.js` (`boss`), the places in `game.js` (`bossAt`).
  - `pool-1.js`, `pool-2.js`, `pool-3.js`: the big question bank, 221 kinds (easy, tricky, puzzle, logic, olympiad type); how to write one stands at the top of `pool-1.js`. `pool.js` decides which question comes next: always one that was shown the fewest times.
  - `save.js`: saving, and moving old saves to the new form. `quest.js`: the lesson and challenge card.
  - `map.js`, `passport.js`, `weather.js`, `figures.js`, `island-labs.js` (new experiments), `words-2.js` (English and Hindi), `quest.css`.
- `intro.js` is the opening. `toys.js` holds the small things beside the mathematicians.
- `light.js` is the light picture. `install.js` is the Install button, `sw.js` keeps the game for playing without internet, `manifest.webmanifest` and `app/` are the name, icons and pictures for installing. `lib/` holds the 3D engine and the fonts.
- `quest/plus.js` holds the start checks, own-sentence texts, real tasks and mistake feedback; `quest/review.js` the memory plan and the backup code; `themes.js` the nine landmarks; `quest/v3.css` the panel and the new screens.
- `quest/calm.css` is the look since 3.1, `quest/exhibits.js` the texts of the exhibits, `quest/checkup.js` the check-up questions and the puzzles, `quest/tour.js` the film window. `video/` holds the film; `source/make-video/` makes it (voice, pictures from the game, mix).
- `android/` is the Android app: `Main.java` shows the game files that are packed inside the app. `android/build.sh` builds it and says what it needs. Raise `versionCode` in `AndroidManifest.xml` for every new file. The signing key is not here. **Keep it safe and private: without it phones refuse every later update.**
- `source/make-voices` makes the voices. `source/make-people/people-3.2` makes `people.js`, `human.js` and the pictures in `people/` (`sh bp.sh`, then `sh mk.sh`); the other scripts there are history.
- `source/old-versions/` holds earlier versions: `v3-race/` is the two-player race, `worlds/` the old Night City, Space and Carnival.
- `CHANGELOG.md` lists what changed, what was tested and the known limits.

When you change a `.js` file, raise its `?v=` number in `index.html`, so that players get the new file at once.

## Tests

- `tests/check-bank.py` works out the answers a second way. `tests/check-lessons.js` checks the lessons, `tests/check-checkup.js` the check-ups and puzzles. `tests/check-pool.js` checks the big question bank, `tests/play/bank.js` that questions do not repeat. `tests/check-boss.js` checks the battle stories (no topic named, every answer worked out a second way), `tests/play/boss.js` plays the battles.
- `tests/play/run.js` opens the game in a test browser and runs a plan: `node run.js 390 844 name play.js hi`. `play.js` plays all islands, `rules.js` checks points, locks, clock and saves, `hall.js` the ending, `touch.js` touch, `hall-unlock.js` the last requirement of the Hall in any order, `target.js` that a prompt opens what it says (`ISLES=0,1`), `learn31.js` garden, check-ups and puzzles, `tour.js` the film, `old-save.js` a save from 3.0.

To run it on your computer: `python3 -m http.server`, then open http://localhost:8000

## Credits

- 3D engine: three.js r128 (MIT)
- Photo textures: ambientCG (CC0)
- Trees: EZ-Tree by Daniel Greenheck (MIT)
- Fox: model by PixelMannen (CC0), rig and animation by tomkranis (CC BY 4.0), glTF by AsoboStudio and scurest (CC BY 4.0), from the Khronos glTF samples
- Body shapes: MakeHuman base mesh (CC0). Skin, hair and clothes: MakeHuman community files (CC0) from the ara3d-data package, by Data Collection AB, Joel Palmius, Jonas Hauquier, Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront and wdg
- Letters: Baloo 2 and Mukta by Ek Type (SIL Open Font License 1.1)
- Computer voices: Kokoro (Apache 2.0)

The people are artistic reconstructions, and their speeches were written for this game. The faces follow these pictures:

| Person | Picture | True likeness? |
|---|---|---|
| Ramanujan | his photographs | yes, real photos |
| Emmy Noether | photograph, about 1900 | yes, real photo |
| Gauss | painting by C. A. Jensen, 1840 | painted from life |
| Euler | pastel by Handmann, 1753 | painted from life |
| Newton | painting by Godfrey Kneller, 1689 | painted from life |
| Al-Khwarizmi | Soviet stamp, 1983 | no, imagined later |
| Aryabhata | statue at IUCAA, Pune | no, imagined later |
| Brahmagupta | 19th century engraving of a Hindu astronomer | no, imagined later |
| Archimedes | painting by Domenico Fetti, 1620, and an old bust | no, imagined later |
| Pythagoras | marble bust, Capitoline Museums, Rome | no, imagined later |
| Euclid | old print after André Thevet | no, imagined later |
