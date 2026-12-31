// For browser checks only: opens a page as a signed-in player, by swapping cloud.js for a pretend one in the test browser.
const CLOUD = `let saved = null; export const cloud = { user: async () => 'test', signIn: async () => 'test', signOut: async () => {}, sync: async (uid, merge) => (saved = JSON.parse(JSON.stringify(merge(saved)))) };`;
exports.signedIn = async (browser, options, seed) => { // seed: { player, lists }, or nothing for a brand new account
  const c = await browser.newContext({ serviceWorkers: 'block', ...options }), p = await c.newPage(); p.setDefaultTimeout(6000);
  await c.route('**/js/cloud.js', r => r.fulfill({ contentType: 'text/javascript', body: CLOUD }));
  if (seed) await c.addInitScript(s => { localStorage['dragonspell-account-test'] ||= JSON.stringify({ lists: [], deleted: {}, asked: true, ...s }); }, seed);
  return p;
};
