// Bundled into www/js/firebase.js, so the app works offline and loads nothing from elsewhere. To rebuild:
// npm i --no-save firebase@13.5.1 esbuild && npx esbuild tools/firebase-entry.js --bundle --format=esm --minify --legal-comments=eof --outfile=www/js/firebase.js
export { initializeApp } from 'firebase/app';
export { initializeAuth, connectAuthEmulator, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut } from 'firebase/auth';
export { getFirestore, connectFirestoreEmulator, doc, runTransaction, serverTimestamp } from 'firebase/firestore/lite';
