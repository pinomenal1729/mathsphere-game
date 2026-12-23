# MATHSPHERE

A 3D maths world for classes 9 to 12, by Anupam Nigam.

**Play it: https://pinomenal1729.github.io/mathsphere-game/**

![The first island](screenshots/start.jpg)

- 9 islands and 8 puzzles. Each island wakes up when you solve its puzzle.
- 21 maths wonders that you can touch and change.
- 11 great mathematicians, each with 3 questions and a card to win.
- 3 more worlds: Night City (trigonometry), Space (vectors) and Carnival (probability).
- An equation garden: type `cos(4θ)` and a flower with 8 petals grows.
- Pi, a guide who gives hints. Voices in English and Hindi.

It works in a browser on a phone or a laptop. There is nothing to install and no account.

## Files

- `index.html` and the `.js` files beside it are the game. `voice/` holds the spoken lines.
- `source/` holds the scripts that build parts of the game. `game.js` and `nature.js` are built, so change `source/make-people/make6.py`, `part-garden.js` and `nat5.py`, not the built files.
- `source/old-versions/` holds earlier versions. `v3-race/` is the two-player race.

To run it on your computer: `python3 -m http.server`, then open http://localhost:8000

## Credits

- 3D engine: three.js r128 (MIT)
- Photo textures: ambientCG (CC0)
- Trees: EZ-Tree by Daniel Greenheck (MIT)
- Fox: model by PixelMannen (CC0), rig and animation by tomkranis (CC BY 4.0), glTF by AsoboStudio and scurest (CC BY 4.0), from the Khronos glTF samples
- Body shapes: MakeHuman base mesh (CC0)
- Computer voices: Kokoro (Apache 2.0)

The mathematicians' faces are guesses, and their speeches were written for this game.
