# sectioned-game-levels-with-statistics

A story-driven hidden object game for phones: feudal Japan, held in the dark ages by an
alien machine choir. Five chapters of eight levels, several search styles, detailed
statistics, and lighting that follows the player's own clock.

**Status:** first look. Level one is open for feedback on the art. The other 39 levels, the practice mode and the statistics run, but are held back by `PREVIEW` in `game/game.js`.

- `game/`: the files the game serves. `story.js` is the story and levels, `scenes.js` paints the backdrops, `game.js` is the engine and screens. `items.js` lists 225 objects with their riddles and tap masks; `sprites-*.webp` holds the art.
- `tools/`: `custom.js` (hand-drawn objects), `items.txt` (the other objects) and `sprites.js`, which draws everything in one woodblock-print palette. Run `npm install`, then `npm run sprites`.

Part of the art is adapted from Microsoft's Fluent Emoji (MIT licence), through `@iconify-json/fluent-emoji`.
