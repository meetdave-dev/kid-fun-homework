"""Record the built-in words and sentences with Kokoro, an open-source voice (Apache 2.0).

pip install kokoro-onnx soundfile lameenc
python tools/record_voice.py MODEL.onnx VOICES.bin OUT_DIR [--voice af_heart] [--shard 0/1] [--only word,word] [--missing www/audio]
Model files: github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
"""
import argparse, json, pathlib
import lameenc, numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro

a = argparse.ArgumentParser()
for x in ('model', 'voices', 'out'): a.add_argument(x)
a.add_argument('--voice', default='af_heart'); a.add_argument('--shard', default='0/1'); a.add_argument('--only', default=''); a.add_argument('--speed', type=float, default=.85); a.add_argument('--words-only', action='store_true'); a.add_argument('--missing', default='', help='skip words already recorded in this folder')
a = a.parse_args()
o = ort.SessionOptions(); o.intra_op_num_threads = 1
k = Kokoro.from_session(ort.InferenceSession(a.model, o, providers=['CPUExecutionProvider']), a.voices)
bank = json.loads((pathlib.Path(__file__).parent.parent / 'www/words.json').read_text())
words = [w for l in [{'lists': bank['shared']}, *bank['levels']] for x in l['lists'] for w in x['words']]
i, n = map(int, a.shard.split('/')); only = set(filter(None, a.only.split(',')))
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)

# Words the voice gets wrong on its own: how it says them, and how they should sound.
FIXES = {'sˈɛkɹətɹi': 'sˈɛkɹɪtˌɛɹi', 'nˈɛsᵻsɚɹi': 'nˈɛsᵻsˌɛɹi', 'lˈɛdʒəndɚɹi': 'lˈɛdʒəndˌɛɹi'}  # secretary, necessary, unnecessary and legendary, so the 'a' can be heard
SLOW = {'secretary': .75}
def sounds(text):
    p = k.tokenizer.phonemize(text, 'en-us')
    for wrong, right in FIXES.items(): p = p.replace(wrong, right)
    return p

def last_part(pcm, rate):
    """Keep what follows the longest pause: the word after 'Your word is'."""
    f = rate // 100
    level = np.array([np.sqrt(np.mean(pcm[j:j + f] ** 2)) for j in range(0, len(pcm) - f, f)])
    quiet = level < level.max() * .02
    voiced = np.flatnonzero(~quiet)
    best, start, run = (0, 0), None, 0
    for j in range(voiced[0], voiced[-1] + 1):
        if quiet[j]: run += 1; best = max(best, (run, j + 1))
        else: run = 0
    if best[0] < 8: return None
    return pcm[max(0, best[1] - 6) * f:]

def record(text, path, speed, lead=''):
    for slower in (0, .06, .12, .18):  # slow down until the pause is clear enough to cut at
        pcm, rate = k.create(sounds(lead + text), voice=a.voice, speed=speed - slower, is_phonemes=True, trim=False)  # trimming cuts soft first sounds, as in foreign
        pcm = np.asarray(pcm).squeeze()
        if lead: pcm = last_part(pcm, rate)
        if pcm is not None: break
    else: raise SystemExit(f'No clear pause before: {text}')
    pcm = pcm / max(1e-6, np.abs(pcm).max()) * .89
    loud = np.flatnonzero(np.abs(pcm) > .003)  # drop only true silence, with room to spare
    pcm = pcm[max(0, loud[0] - rate // 20):loud[-1] + rate // 10]
    pcm = np.concatenate([np.zeros(int(rate * .15)), pcm, np.zeros(int(rate * .2))])  # so the start is never clipped
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(rate); e.set_channels(1); e.set_quality(2); e.silence()
    path.write_bytes(bytes(e.encode((pcm * 32767).astype('<i2').tobytes()) + e.flush()))

for w, s in words[i::n]:
    if only and w not in only or a.missing and pathlib.Path(a.missing, f'{w.lower()}-s.mp3').exists(): continue
    record(w + '.', out / f'{w.lower()}.mp3', SLOW.get(w, a.speed), 'Your word is... ')  # a lone word comes out mumbled
    if not a.words_only: record(s, out / f'{w.lower()}-s.mp3', .92)
