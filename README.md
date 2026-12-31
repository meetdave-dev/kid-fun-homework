# Dragonspell
Spelling practice for iPad. Plain HTML, CSS and JavaScript with no build step.

- `npm start` serves it at localhost:8080, `npm test` checks the logic and word lists.
- `www/js/engine.js`: spelling and scheduling logic. `www/words.json`: word lists.
- `www/js/dragon.js`: dragon art and growth stages.
- `www/js/tower.js`: Dragon Tower rules and physics. `www/js/tower-art.js`: how it is drawn, and the bosses.
- `www/js/platform.js`: speech, storage, clipboard. The only device-specific code.

## Voice
`www/audio` holds a recording of every built-in word and sentence, made with the open-source Kokoro voice `am_michael`.
After changing `words.json`, run `tools/record_voice.py` (`--only word,word` for a few). School words use the iPad's voice.

## How it fits together
![Diagram of publishing, the app and Firebase](docs/architecture.png)

## Website
Each push to `main` runs the tests and publishes `www` with GitHub Pages. Players sign in with Google (`cloud.js`), and Firestore rules in the Firebase console decide which accounts may save.
Each account has one document, `players/{uid}`. `sync.js` merges copies from different devices, and the app keeps working offline.
"Play on this device only" skips sign-in and asks for a secret word. That word is not real security.

## Going native
`capacitor.config.json` points Capacitor at `www`. On a Mac with Xcode: install `@capacitor/core`, `@capacitor/cli`
and `@capacitor/ios`, set a real `appId`, then run `npx cap add ios` and `npx cap open ios`.
Move `store` in `platform.js` to native storage, and bundle the Lexend and Grenze Gotisch fonts. Use the in-app backup to carry progress over.
