# MATHSPHERE

A 3D maths world for classes 9 to 12, by Anupam Nigam.

**Play it: https://pinomenal1729.github.io/mathsphere-game/**

![The opening](screenshots/start.jpg)

- 9 islands and 8 puzzles. Each island wakes up when you solve its puzzle.
- 21 maths wonders that you can touch and change.
- 11 great mathematicians, each with 3 questions and a card to win.
- 3 more worlds: Night City (trigonometry), Space (vectors) and Carnival (probability).
- 8 small experiments beside the mathematicians, such as Newton's prism and Euler's seven bridges.
- An equation garden: type `cos(4θ)` and a flower with 8 petals grows.
- Pi, a guide who gives hints. Voices in English and Hindi.

It works in a browser on a phone or a laptop. There is nothing to install and no account.

## Files

- `index.html` and the `.js` files beside it are the game. `voice/` holds the spoken lines.
- `toys.js` holds the small experiments. `CHANGELOG.md` lists what changed, what was tested and the known limits.
- `intro.js` is the opening: the film, the 3D title, choosing a player and the name blocks.
- Change `game.js` directly. The scripts in `source/make-people` built its first versions and are kept only for history.
- `source/old-versions/` holds earlier versions. `v3-race/` is the two-player race.

When you change a `.js` file, raise its `?v=` number in `index.html`, so that players get the new file at once.

To run it on your computer: `python3 -m http.server`, then open http://localhost:8000

## Credits

- 3D engine: three.js r128 (MIT)
- Photo textures: ambientCG (CC0)
- Trees: EZ-Tree by Daniel Greenheck (MIT)
- Fox: model by PixelMannen (CC0), rig and animation by tomkranis (CC BY 4.0), glTF by AsoboStudio and scurest (CC BY 4.0), from the Khronos glTF samples
- Body shapes: MakeHuman base mesh (CC0)
- Title letters: Baloo 2 (SIL Open Font License 1.1)
- Computer voices: Kokoro (Apache 2.0)

The people are artistic reconstructions: the mathematicians' faces are guesses, and their speeches were written for this game.
