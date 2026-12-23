"""Makes the sounds for the ear drill: pairs such as tu and tout, in several voices.

A voice that says one short word on its own often blurs the vowel. So each word is
said many times, and a take is only used if two separate measurements agree on the
vowel. A pair leaves out a voice that has no good take for one of its two words.

Needs ffmpeg, Node, and Python with: pip install "piper-tts[alignment]" scipy
Usage: python tools/make-ear.py <folder of voices>
The folder holds the Piper voices fr_FR-siwis-medium, fr_FR-upmc-medium and fr_FR-gilles-low.
"""

import json
import subprocess
import sys
import tempfile
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from importlib import import_module
from pathlib import Path

import numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
from scipy.signal import lfilter, resample_poly

to_mp3 = import_module("make-clips").to_mp3

ROOT = Path(__file__).resolve().parent.parent
SOUNDS = ROOT / "public" / "ear"
LIST = ROOT / "public" / "data" / "ear.json"
TAKES = 60
VOICES = {
    "siwis": ("fr_FR-siwis-medium", None, 1.25),
    "jessica": ("fr_FR-upmc-medium", 0, 1.45),
    "pierre": ("fr_FR-upmc-medium", 1, 1.45),
    "gilles": ("fr_FR-gilles-low", None, 1.25),
}
LEAD_INS = ["", "a, "]  # A sound first can settle the voice. It is cut off again.


def letters(text):
    return list(unicodedata.normalize("NFD", text))


def say(voice, speaker, pace, ipa, take):
    """Says a word once. Returns the audio and how long it lasts before its vowel."""
    lead = LEAD_INS[take % 2]
    sounds = letters(f"{lead}{ipa[:-1].replace('ə', 'ə-')}ˈ{ipa[-1]}.")
    settings = SynthesisConfig(
        speaker_id=speaker, length_scale=pace * (1 + 0.15 * (take % 3)), noise_scale=0.45, noise_w_scale=0.5
    )
    audio, lengths = voice.phoneme_ids_to_audio(voice.phonemes_to_ids(sounds), settings, include_alignments=True)
    # A start mark comes first, and every sound has a gap after it.
    ends = np.concatenate([[0], np.cumsum(lengths)])
    start = int(ends[1 + 2 * len(letters(lead))]) if lead else 0
    first = ends[1 + 2 * len(letters(lead))]
    vowel = ends[1 + 2 * (len(sounds) - 2)]
    audio = np.asarray(audio, dtype=np.float32).squeeze()[start:]
    return audio, (vowel - first) / voice.config.sample_rate


def second_resonance(audio, rate):
    """The second resonance of the last vowel in Hz, by linear prediction.

    The app compares loudness in two bands instead, so this is a separate check.
    """
    size, step, order = 330, 110, 12
    x = resample_poly(audio, 11025, rate)
    frames = [x[at : at + size] for at in range(0, len(x) - size, step)]
    energy = np.array([frame @ frame for frame in frames])
    loud = energy > energy.max() * 0.05
    end = start = np.flatnonzero(loud)[-1]
    while start > 0 and loud[start - 1]:
        start -= 1
    length = end - start + 1
    found = []
    for frame in frames[start + int(length * 0.45) : start + int(length * 0.85) + 1]:
        shaped = lfilter([1, -0.95], 1, frame) * np.hamming(size)
        r = np.correlate(shaped, shaped, "full")[size - 1 : size + order]
        matrix = np.array([[r[abs(i - j)] for j in range(order)] for i in range(order)])
        weights = np.linalg.solve(matrix + np.eye(order) * (r[0] * 1e-6 + 1e-12), r[1:])
        roots = np.roots(np.r_[1, -weights])
        roots = roots[roots.imag > 0]
        pitch = np.angle(roots) * 11025 / (2 * np.pi)
        width = -np.log(np.abs(roots)) * 11025 / np.pi
        above = sorted(pitch[(width < 500) & (pitch > 520)])
        if above:
            found.append(above[0])
    return float(np.median(found)) if found else None


def app_measure(takes):
    """Measures takes, given as (audio, rate), with the code that the app uses."""
    with tempfile.TemporaryDirectory() as folder:
        jobs = []
        for index, (audio, rate) in enumerate(takes):
            path = Path(folder) / f"{index}.f32"
            audio.astype("<f4").tofile(path)
            jobs.append({"rate": rate, "path": str(path)})
        command = ["node", str(ROOT / "tools" / "measure-vowels.mjs")]
        return json.loads(subprocess.run(command, input=json.dumps(jobs).encode(), capture_output=True, check=True).stdout)


def is_clear(ipa, measured, resonance, onset):
    if not measured or not resonance or onset < 0.05 or not 0.13 <= measured["seconds"] <= 0.45:
        return False
    if ipa[-1] == "y":
        return measured["front"] >= 3 and resonance > 1500
    return measured["front"] <= -7 and resonance < 1250


def make(voice, speaker, pace, ipa, path):
    """Writes the best take of a word. Returns its measurement, or None without a clear take."""
    rate = voice.config.sample_rate
    takes = [say(voice, speaker, pace, ipa, take) for take in range(TAKES)]
    measured = app_measure([(audio, rate) for audio, _ in takes])
    clear = [
        (abs(found["seconds"] - 0.25), audio, found["front"])
        for (audio, onset), found in zip(takes, measured)
        if is_clear(ipa, found, second_resonance(audio, rate), onset)
    ]
    if not clear:
        return None
    # Among clear takes, the best is the one with the most ordinary length.
    _, audio, front = min(clear, key=lambda take: take[0])
    to_mp3(audio, rate, path)
    return front


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1])
    data = json.loads(LIST.read_text(encoding="utf-8"))
    SOUNDS.mkdir(parents=True, exist_ok=True)
    for old in SOUNDS.glob("*.mp3"):
        old.unlink()
    loaded = {
        name: (PiperVoice.load(next(folder.rglob(f"{model}.onnx")), include_alignments=True), speaker, pace)
        for name, (model, speaker, pace) in VOICES.items()
    }

    def make_pair(job):
        pair, name = job
        words = [pair["front"], pair["back"]]
        paths = [SOUNDS / f"{name}-{word['fr']}.mp3" for word in words]
        fronts = [make(*loaded[name], word["ipa"], path) for word, path in zip(words, paths)]
        if None in fronts:
            for path in paths:
                path.unlink(missing_ok=True)
        print(name, [word["fr"] for word in words], fronts, flush=True)
        return None not in fronts

    jobs = [(pair, name) for pair in data["pairs"] for name in VOICES]
    with ThreadPoolExecutor(4) as pool:
        works = list(pool.map(make_pair, jobs))
    for pair in data["pairs"]:
        pair["voices"] = [name for (owner, name), good in zip(jobs, works) if owner is pair and good]
    LIST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
