# sectioned-game-levels-with-statistics

A story-driven hidden object game for phones: feudal Japan, held in the dark ages by an
alien machine choir. Five chapters of eight levels, several search styles, detailed
statistics, and lighting that follows the player's own clock.

**Status:** complete first version: prologue, 40 levels in 29 places, five Keepers, ending, practice, daily watch, relics and records.

- `game/`: the files the game serves. `story.js` is the story and levels, `scenes.js` and `places.js` paint the backdrops, `game.js` is the engine and screens. `items.js` lists 225 objects with their riddles and tap masks; `art-*.webp` holds the art.
- `tools/`: `custom.js` (hand-drawn objects), `items.txt` (the other objects) and `sprites.js`, which draws everything in one woodblock-print palette. Run `npm install`, then `npm run sprites`.
- `app/`: what turns the game into a home-screen app (icon, offline copy, phone voice). `npm run app` writes the finished site to `dist/` (not committed), which GitHub Pages serves through `.github/workflows/pages.yml` on every push to `main`. `npm run icons` redraws the icon files.

Part of the art is adapted from Microsoft's Fluent Emoji (MIT licence), through `@iconify-json/fluent-emoji`.
