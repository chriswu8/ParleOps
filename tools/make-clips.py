"""Makes a sound file for every French line that needs a liaison.

Ordinary text to speech guesses the liaisons and gets some wrong, such as the t in
"Comment allez-vous". This works out the sounds of the line, puts in every required
liaison from tools/liaison-rules.mjs, takes out the ones nobody would make, and only
then gives the sounds to the voice.

Needs ffmpeg, and Python with: pip install "piper-tts[alignment]"
Usage: python tools/make-clips.py <folder of voices>
The folder holds the Piper voices fr_FR-siwis-medium and fr_FR-upmc-medium.
"""

import hashlib
import json
import re
import subprocess
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "public" / "clips"
LIST = ROOT / "tools" / "clips.json"
VERSION = "2"  # Change this to make every clip again.

VOICES = {
    "female": ("fr_FR-siwis-medium", None, 1.1),
    "male": ("fr_FR-upmc-medium", 1, 1.25),
}

TILDE = "\u0303"
TIE = "‿"
TRIES = [False, False, True, True, True, False, True, True]
NOT_SOUNDS = set("ˈˌ- .,!?;:—«»\"()'…") | {TILDE}
SOUND = {"N": "n", "r": "ʁ"}
# Optional liaisons that are natural here, so they stay when the voice makes them.
KEEP = {"est", "c’est", "n’est", "s’est", "qu’est", "sont", "dont", "quand", "vingt", "après", "puis"}
LIAISON_SOUNDS = {"z", "t", "n"}
# Words that the phonetic converter reads wrongly.
RESPELL = {"allons-y": "allons-zi", "allez-y": "allez-zi", "vas-y": "vas-zi", "le dos": "le dau", "jouent-ils": "joute-ils", "méfie-toi": "méfi toi", "roy": "roi"}


def respell(text):
    for wrong, right in RESPELL.items():
        text = re.sub(rf"\b{wrong}\b", lambda m: right.capitalize() if m[0][0].isupper() else right, text, flags=re.I)
    return text


class Phonetics:
    def __init__(self, voice):
        self.voice = voice
        self.known = {}

    def of(self, text):
        if text not in self.known:
            self.known[text] = "".join("".join(sentence) for sentence in self.voice.phonemize(text))
        return self.known[text]


def sounds_in(phonemes):
    return [(i, c) for i, c in enumerate(phonemes) if c not in NOT_SOUNDS]


def owners(phonemes, words, phonetics):
    """Which word each sound of the line belongs to, or None for an added sound."""
    line = sounds_in(phonemes)
    alone = [(k, c) for k, word in enumerate(words) for _, c in sounds_in(phonetics.of(word["full"]))]
    n, m = len(alone), len(line)
    cost = np.zeros((n + 1, m + 1))
    cost[:, 0], cost[0, :] = np.arange(n + 1), np.arange(m + 1)
    differ = lambda i, j: 0 if alone[i - 1][1] == line[j - 1][1] else 1.1
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            cost[i, j] = min(cost[i - 1, j - 1] + differ(i, j), cost[i - 1, j] + 1, cost[i, j - 1] + 1)
    owner, i, j = [None] * m, n, m
    while i or j:
        if i and j and abs(cost[i, j] - cost[i - 1, j - 1] - differ(i, j)) < 1e-6:
            owner[j - 1] = alone[i - 1][0]
            i, j = i - 1, j - 1
        elif j and abs(cost[i, j] - cost[i, j - 1] - 1) < 1e-6:
            j -= 1
        else:
            i -= 1
    return line, owner


def with_liaisons(line, phonetics):
    """The sounds of a line with exactly the liaisons it should have, each marked by a tie.

    The tie stands after the linking consonant, as in the lessons: kɔmɑ̃t‿alevu.
    """
    text, words = respell(line["fr"]), line["words"]
    phonemes = phonetics.of(text)
    sounds, owner = owners(phonemes, words, phonetics)
    required = {liaison["left"]: liaison["sound"] for liaison in line["liaisons"]}
    edits = []
    for k in range(len(words) - 1):
        left = [j for j, o in enumerate(owner) if o == k]
        right = [j for j, o in enumerate(owner) if o == k + 1]
        if k not in required:
            if left and right and words[k]["full"] not in KEEP:
                added = range(left[-1] + 1, right[0])
                edits += [(sounds[j][0], sounds[j][0] + 1, "") for j in added if sounds[j][1] in LIAISON_SOUNDS]
            continue
        if not left or not right:
            raise ValueError(f"Cannot place the liaison after {words[k]['text']}: {line['fr']} {phonemes}")
        sound = SOUND.get(required[k], required[k])
        made = [j for j in range(left[-1], right[0]) if sounds[j][1] == sound]
        # The end of the first word, its linking consonant and any space become one tie.
        start = sounds[made[-1] if made else right[0] - 1][0]
        if not made:
            start += 1
            while phonemes[start : start + 1] == TILDE:
                start += 1
        end = start + len(made[-1:])
        while phonemes[end : end + 1] in ("-", " "):
            end += 1
        if required[k] == "N" and phonemes[start - 1] == TILDE:  # bon ami: no longer nasal
            start -= 1
        edits.append((start, end, f"{sound}{TIE}"))
        if required[k] == "r" and phonemes[start - 1] == "e":  # premier étage opens its e
            edits.append((start - 1, start, "ɛ"))
    for start, end, new in sorted(edits, reverse=True):
        phonemes = phonemes[:start] + new + phonemes[end:]
    # Habitent à comes out with two t sounds in a row.
    return re.sub(r"([tz])\1", r"\1", phonemes)


def loudness(audio, rate, start, end):
    """Total, high and middle loudness in dB for each 12 ms of a stretch of sound."""
    size, step = int(rate * 0.012), int(rate * 0.004)
    pitch = np.fft.rfftfreq(size, 1 / rate)
    rows = []
    for at in range(max(0, int(start)), min(len(audio), int(end)) - size, step):
        power = np.abs(np.fft.rfft(audio[at : at + size] * np.hanning(size))) ** 2
        rows.append((power.sum(), power[pitch > 3500].sum(), power[(pitch > 600) & (pitch < 3500)].sum()))
    return 10 * np.log10(np.array(rows or [(0, 0, 0)]) + 1e-7)


def strength(audio, rate, start, end, sound):
    """How clearly a linking consonant is heard, where 1 is clear enough.

    A t stops the sound, a z hisses, and an n is duller than the vowels around it.
    """
    near, edge = rate * 0.08, rate * 0.02
    vowels = np.concatenate([loudness(audio, rate, start - near, start), loudness(audio, rate, end, end + near)])
    link = loudness(audio, rate, start - edge, end + edge)
    if sound in "tk":
        return (np.percentile(vowels[:, 0], 75) - link[:, 0].min()) / 15
    if sound == "z":
        return ((link[:, 1] - link[:, 0]).max() - np.median(vowels[:, 1] - vowels[:, 0])) / 12
    return (np.median(vowels[:, 2]) - link[:, 2].min()) / 6


def say(sentence, voice, settings, onset):
    """Speaks one sentence. Returns the audio and the strength of its weakest liaison."""
    # With onset, the consonant starts the next word, which is how French syllables fall.
    plain = re.sub(rf"(.){TIE}", r" \1" if onset else r"\1 ", sentence)
    # Replacing two characters by two keeps every position the same.
    links = [match.start() - (0 if onset else 1) for match in re.finditer(TIE, sentence)]
    phonemes = list(unicodedata.normalize("NFD", plain))
    ids = voice.phonemes_to_ids(phonemes)
    if len(ids) != 2 * len(phonemes) + 3:
        raise ValueError(f"The voice does not know a sound in {plain}")
    audio, lengths = voice.phoneme_ids_to_audio(ids, settings, include_alignments=True)
    audio = np.asarray(audio, dtype=np.float32).squeeze()
    ends = np.concatenate([[0], np.cumsum(lengths)])
    scores = []
    for index in links:
        first = 2 + 2 * index  # A start mark comes first, and every sound has a gap after it.
        scores.append(strength(audio, voice.config.sample_rate, ends[first - 1], ends[first + 2], plain[index]))
    return audio, min(scores, default=9)


def to_mp3(samples, rate, path):
    speech = samples[np.abs(samples) > 0.02]
    level = np.sqrt(np.mean(speech**2)) if len(speech) else 1
    samples = np.clip(samples * min(0.1 / level, 0.95 / np.abs(samples).max()), -1, 1)
    quiet = np.zeros(int(rate * 0.08), dtype=np.float32)
    data = np.concatenate([quiet, samples, quiet]).astype("<f4").tobytes()
    command = f"ffmpeg -v error -y -f f32le -ar {rate} -ac 1 -i - -ar 22050 -c:a libmp3lame -b:a 40k -map_metadata -1"
    subprocess.run([*command.split(), str(path)], input=data, check=True)


def make(line, voice, speaker, pace):
    """Makes one clip and returns the strength of its weakest liaison."""
    settings = SynthesisConfig(speaker_id=speaker, length_scale=pace, noise_scale=0.5, noise_w_scale=0.5)
    pause = np.zeros(int(voice.config.sample_rate * 0.25), np.float32)
    parts, weakest = [], 9
    for sentence in re.findall(r"[^.!?]+[.!?]*", line["sounds"]):
        # The voice can swallow a consonant, so listen to each try and keep the clearest.
        best = None
        for onset in TRIES:
            audio, score = say(sentence.strip(), voice, settings, onset)
            if best is None or score > best[1]:
                best = (audio, score)
            if score >= 1:
                break
        parts += [best[0], pause]
        weakest = min(weakest, best[1])
    to_mp3(np.concatenate(parts[:-1]), voice.config.sample_rate, CLIPS / line["file"])
    return weakest


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    folder = Path(sys.argv[1])
    found = subprocess.run(["node", str(ROOT / "tools" / "liaison-lines.mjs")], capture_output=True, check=True)
    lines = json.loads(found.stdout)
    voices = {}
    for name, (model, speaker, pace) in VOICES.items():
        voices[name] = (PiperVoice.load(next(folder.rglob(f"{model}.onnx")), include_alignments=True), speaker, pace)
    phonetics = Phonetics(voices["female"][0])
    CLIPS.mkdir(parents=True, exist_ok=True)
    for line in lines:
        line["sounds"] = with_liaisons(line, phonetics)
        key = "|".join([VERSION, line["voice"], line["fr"], line["sounds"]])
        line["file"] = f"{hashlib.sha256(key.encode()).hexdigest()[:12]}.mp3"
    missing = [line for line in lines if not (CLIPS / line["file"]).exists()]
    print(f"{len(lines)} lines need a liaison, {len(missing)} clips to make")
    with ThreadPoolExecutor(4) as pool:
        scores = list(pool.map(lambda line: make(line, *voices[line["voice"]]), missing))
    for score, line in sorted(zip(scores, missing), key=lambda pair: pair[0]):
        if score < 1:
            print(f"Weak liaison ({score:.2f}): {line['fr']}  {line['sounds']}")
    used = {line["file"] for line in lines}
    for old in CLIPS.glob("*.mp3"):
        if old.name not in used:
            old.unlink()
    clips = [{key: line[key] for key in ("fr", "voice", "sounds", "file")} for line in lines]
    clips.sort(key=lambda clip: (clip["fr"], clip["voice"]))
    body = ",\n".join("  " + json.dumps(clip, ensure_ascii=False) for clip in clips)
    LIST.write_text(f"[\n{body}\n]\n", encoding="utf-8")


if __name__ == "__main__":
    main()
