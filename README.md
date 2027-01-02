# Dragonspell
Spelling practice for iPad. Plain HTML, CSS and JavaScript with no build step.

- `npm start` serves it at localhost:8080, `npm test` checks the logic and word lists.
- `www/js/engine.js`: spelling and scheduling logic. `www/words.json`: word lists.
- Score: `engine.js` gives each word in the player's grade up to one point of credit, and 100 means `GOAL` (300) of them are mastered, so new words can be added without lowering a score. `shared` words in `words.json` count for both grades, and `twins` are the sound-alike groups.
- Game rounds: `mixRound` in `engine.js` fills at least 60% of each round with words the player has never tried, while any are left.
- `www/js/wardrobe.js`: hats, clothes and skins, one for each boss beaten. Add more at the end of the list.
- Super boss: wakes when 40 words in a week (from Monday) have raised the score. `WEEK_GOAL` in `tower.js`, art in `superBoss` in `tower-art.js`.
- Swag Shop: items, prices and costumes are in `www/js/swag.js`, suits that dress the whole dragon (`slot: 'suit'`, with `see` for how visible she is in the invisibility cloak) too, the tent and shopkeeper in `shop-art.js`. Gems are recalculated from floors, bosses, words and purchases when devices sync.
- `www/js/dragon.js`: dragon art and growth stages.
- `www/js/tower.js`: Dragon Tower rules and physics. `www/js/tower-art.js`: how it is drawn, and the bosses.
- `www/js/dive.js`, `www/js/dive-art.js`: the second of every four stages is a dive down to the boss.
- `www/js/guard.js`, `www/js/guard-art.js`: the bridge battles, the third of every four stages.
- `www/js/dash.js`, `www/js/dash-art.js`: the runs, the last of every four stages. Jump over what is on the ground, duck under bats. Stages go climb, dive, bridge, run (`course` in `tower.js`).
- `www/js/platform.js`: speech and storage. The only device-specific code.

## Voice
`www/audio` holds a recording of every built-in word and sentence, made with the open-source Kokoro voice `af_heart`.
After changing `words.json`, run `tools/record_voice.py` (`--missing www/audio` for new words, `--only word,word` for a few). School words use the iPad's voice.

## How it fits together
![Diagram of publishing, the app and Firebase](docs/architecture.png)

## Website
Each push to `main` runs the tests and publishes `www` with GitHub Pages. Players sign in with Google (`cloud.js`), and Firestore rules in the Firebase console decide which accounts may save.
Each account has one document, `players/{uid}`. `sync.js` merges copies from different devices, and the app keeps working offline.
Sign-in is the only way in. To add someone, add their Google address to the list in the Firestore rules. The app checks it each time it opens.

## Going native
`capacitor.config.json` points Capacitor at `www`. On a Mac with Xcode: install `@capacitor/core`, `@capacitor/cli`
and `@capacitor/ios`, set a real `appId`, then run `npx cap add ios` and `npx cap open ios`.
Move `store` in `platform.js` to native storage, and bundle the Lexend and Grenze Gotisch fonts. Signing in carries progress over.
