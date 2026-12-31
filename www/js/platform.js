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
// The secret word screen. This keeps casual visitors out; it is not real security,
// because everything a web page contains can be read by someone determined.
const WORD = 'aba4cc9b8af82df5d4efaade764d6a77466453f3e4156bb0b4e489710516b1c3'; // SHA-256 of the word, in lower case
const GATE = 'spelling-press-open';
let opened = false;
export const gate = {
  isOpen() { try { return opened || localStorage.getItem(GATE) === WORD; } catch { return opened; } },
  async tryWord(text) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim().toLowerCase()));
    if ([...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('') !== WORD) return false;
    opened = true;
    try { localStorage.setItem(GATE, WORD); } catch { }
    return true;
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
