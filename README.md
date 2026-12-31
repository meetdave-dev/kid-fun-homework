# Dragonspell
Spelling practice for iPad. Plain HTML, CSS and JavaScript with no build step.

- `npm start` serves it at localhost:8080, `npm test` checks the logic and word lists.
- `www/js/engine.js`: spelling and scheduling logic. `www/words.json`: word lists.
- `www/js/dragon.js`: dragon art and growth stages.
- `www/js/platform.js`: speech, storage, clipboard. The only device-specific code.

## Going native
`capacitor.config.json` points Capacitor at `www`. On a Mac with Xcode: install `@capacitor/core`, `@capacitor/cli`
and `@capacitor/ios`, set a real `appId`, then run `npx cap add ios` and `npx cap open ios`.
Move `store` in `platform.js` to native storage, and bundle the Lexend and Grenze Gotisch fonts. Use the in-app backup to carry progress over.
