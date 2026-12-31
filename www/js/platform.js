// Everything that depends on the device. For a native app, replace only this file.
const KEY = 'spelling-press-v1', ACCOUNT = 'dragonspell-account-';
let memory = null;
export const store = {
  lasting: true,
  // The copy on this device of a signed-in player's data
  loadAccount(uid) { try { return JSON.parse(localStorage.getItem(ACCOUNT + uid)); } catch { return null; } },
  saveAccount(uid, data) { try { localStorage.setItem(ACCOUNT + uid, JSON.stringify(data)); this.lasting = true; } catch { this.lasting = false; } },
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
// Speech. Built-in words play recordings from audio/; anything else uses the device's own voice.
const synth = globalThis.speechSynthesis;
const player = new Audio();
// A moment of silence, played on the first tap, so iPadOS lets this player speak later.
const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
const clips = new Map(); // name -> promise of a blob address
let current, turn = 0, primed = false;
const clip = name => {
  if (!clips.has(name)) {
    const p = fetch(`audio/${encodeURIComponent(name)}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
    p.catch(() => clips.delete(name)); clips.set(name, p);
  }
  return clips.get(name);
};
export const speech = {
  available: !!synth && 'SpeechSynthesisUtterance' in globalThis,
  prepare(names) { names.forEach(n => clip(n).catch(() => {})); },
  // Call from a tap: iPadOS will not speak until the person has touched the page.
  async say(text, { rate = 1, name } = {}) {
    this.stop(); const mine = ++turn;
    if (!name) return this.device(text, rate);
    if (!primed) { primed = true; player.src = SILENCE; player.play().catch(() => {}); }
    try {
      const src = await clip(name); if (mine !== turn) return;
      player.src = src; player.preservesPitch = true; player.defaultPlaybackRate = player.playbackRate = rate;
      await player.play();
    } catch { if (mine === turn) this.device(text, rate); }
  },
  device(text, rate) {
    if (!this.available) return;
    current = new SpeechSynthesisUtterance(text);
    const v = synth.getVoices().filter(x => /^en[-_]US/i.test(x.lang));
    current.voice = v.find(x => /premium|enhanced|samantha/i.test(x.name + x.voiceURI)) || v.find(x => x.default) || v[0] || null;
    current.lang = 'en-US'; current.rate = rate * 0.85;
    synth.speak(current);
  },
  stop() { turn++; player.pause(); synth?.cancel(); }
};
// Small game sounds, made on the spot. Start, end (Hz), seconds.
const NOTES = { jump: [300, 520, .1], flap: [220, 420, .12], land: [150, 90, .06], gem: [900, 1500, .14], spring: [250, 900, .22], lift: [260, 1100, .4], fire: [420, 110, .22], pop: [700, 1300, .1], bump: [200, 90, .18], camp: [520, 1040, .35], hit: [500, 90, .3], hurt: [160, 60, .35] };
// Little tunes: notes in Hz, played one after another
const TUNES = { right: [523, 659, 784, 1047], retry: [440, 554, 659], fanfare: [523, 523, 659, 784, 659, 784, 1047, 1319] };
let audio;
export function sfx(name, lift = 0) { // lift raises the tune by that many half steps
  if (TUNES[name]) return tune(TUNES[name].map(f => f * 2 ** (lift / 12)));
  const n = NOTES[name]; if (!n) return;
  try {
    audio ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); audio.resume();
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(n[0], t); o.frequency.exponentialRampToValueAtTime(n[1], t + n[2]);
    v.gain.setValueAtTime(.09, t); v.gain.exponentialRampToValueAtTime(.001, t + n[2]);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + n[2]);
  } catch { }
}
function tune(notes) {
  try {
    audio ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); audio.resume();
    notes.forEach((f, i) => {
      const last = i === notes.length - 1, t = audio.currentTime + .02 + i * .085, len = last ? .5 : .18;
      for (const [k, loud] of [[1, .13], [2, .04]]) { // a second, softer note above gives it a bell sound
        const o = audio.createOscillator(), v = audio.createGain(); o.type = k === 1 ? 'triangle' : 'sine'; o.frequency.value = f * k;
        v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(loud, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
      }
    });
  } catch { }
}
if (speech.available) synth.getVoices();
export const copy = text => navigator.clipboard.writeText(text);
