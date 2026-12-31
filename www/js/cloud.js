// Google sign-in and online storage. The config is public by design: the Firestore rules decide who can read or write.
import * as F from './firebase.js';
const config = { apiKey: 'AIzaSyBvGjnP1ysyH_8wjS5pNqByVkaiGvgtm-8', authDomain: 'dragonspell-8ddd1.firebaseapp.com', projectId: 'dragonspell-8ddd1', storageBucket: 'dragonspell-8ddd1.firebasestorage.app', messagingSenderId: '164715085961', appId: '1:164715085961:web:ad644a85880b9269250658' };
const app = F.initializeApp(config);
const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
const db = F.getFirestore(app);
let testing = false;
try { testing = location.hostname === 'localhost' && !!localStorage.getItem('dragonspell-emulator'); } catch { }
if (testing) { // tests only: a pretend Google and database on this computer
  F.connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, 'localhost', 8085);
  globalThis.testSignIn = email => F.signInWithCredential(auth, F.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })));
}
export const cloud = {
  async user() { await auth.authStateReady(); return auth.currentUser?.uid || null; },
  async signIn() { // call straight from a tap, or the browser blocks the window
    if (testing) return (await globalThis.testSignIn(localStorage.getItem('dragonspell-emulator'))).user.uid;
    const g = new F.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' });
    return (await F.signInWithPopup(auth, g)).user.uid;
  },
  signOut: () => F.signOut(auth),
  // Read, merge and write as one step, so two devices never overwrite each other.
  sync(uid, merge) {
    const at = F.doc(db, 'players', uid);
    return F.runTransaction(db, async t => {
      const snap = await t.get(at), before = snap.exists() ? snap.data().json : null, after = merge(before ? JSON.parse(before) : null);
      if (after?.player) { const json = JSON.stringify(after); if (json !== before) t.set(at, { json, updated: F.serverTimestamp() }); }
      return after;
    });
  }
};
