// Everything that depends on the device. For a native app, replace only this file.
const KEY = 'spelling-press-v1';
let memory = null;
export const store = {
  lasting: true,
  async load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { this.lasting = false; return memory; }
  },
  async save(data) {
    memory = data;
    try { localStorage.setItem(KEY, JSON.stringify(data)); this.lasting = true; } catch { this.lasting = false; }
  }
};
const synth = globalThis.speechSynthesis;
let current;
export const speech = {
  available: !!synth && 'SpeechSynthesisUtterance' in globalThis,
  // Call from a tap: iPadOS will not speak until the person has touched the page.
  say(text, rate = 0.85) {
    if (!this.available) return;
    synth.cancel();
    current = new SpeechSynthesisUtterance(text);
    const v = synth.getVoices().filter(x => /^en[-_]US/i.test(x.lang));
    current.voice = v.find(x => /premium|enhanced|samantha/i.test(x.name + x.voiceURI)) || v.find(x => x.default) || v[0] || null;
    current.lang = 'en-US'; current.rate = rate;
    synth.speak(current);
  },
  stop() { synth?.cancel(); }
};
if (speech.available) synth.getVoices();
export const copy = text => navigator.clipboard.writeText(text);
