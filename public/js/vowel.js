// Measures the vowel at the end of a short word, to tell the u in tu from the ou in tout.
// Both have rounded lips. The tongue makes the difference: far forward, the second
// resonance of the mouth is near 1800 Hz or higher. Far back, it is below about 1100 Hz.
const FRAME = 0.032; // seconds
const HOP = 0.008;
const SIZE = 2048;

// Loudness at each frequency, by a fast Fourier transform. The input has SIZE values or fewer.
function power(samples) {
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  const last = samples.length - 1;
  for (let i = 0; i <= last; i += 1) {
    let j = 0;
    for (let bit = 1, k = i; bit < SIZE; bit <<= 1, k >>= 1) j = (j << 1) | (k & 1);
    re[j] = samples[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / last));
  }
  for (let half = 1; half < SIZE; half *= 2) {
    for (let k = 0; k < half; k += 1) {
      const angle = (-Math.PI * k) / half;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      for (let a = k; a < SIZE; a += half * 2) {
        const b = a + half;
        const [x, y] = [re[b] * c - im[b] * s, re[b] * s + im[b] * c];
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
    }
  }
  return re.slice(0, SIZE / 2).map((value, i) => value * value + im[i] * im[i]);
}

const decibels = (value) => 10 * Math.log10(value + 1e-12);

function bandPower(spectrum, rate, low, high) {
  const step = rate / SIZE;
  let sum = 0;
  for (let i = Math.ceil(low / step); i * step < high && i < spectrum.length; i += 1) sum += spectrum[i];
  return sum * step;
}

// The last stretch of voiced, loud sound. Returns its frames, or none.
function lastVowel(frames) {
  const loudest = Math.max(...frames.map(({ level }) => level));
  const isVowel = ({ level, voiced }) => voiced && level > loudest - 16;
  let end = frames.length - 1;
  while (end >= 0) {
    while (end >= 0 && !isVowel(frames[end])) end -= 1;
    let start = end;
    while (start > 0 && isVowel(frames[start - 1])) start -= 1;
    if ((end - start + 1) * HOP >= 0.05) return frames.slice(start, end + 1);
    end = start - 1;
  }
  return [];
}

// How far forward the tongue is, in dB: energy where a front vowel resonates against
// energy where a back one does. Returns null when no vowel is clear enough.
export function measureVowel(samples, rate) {
  const size = Math.min(SIZE, Math.round(FRAME * rate));
  const hop = Math.round(HOP * rate);
  const frames = [];
  for (let at = 0; at + size <= samples.length; at += hop) {
    const spectrum = power(samples.subarray(at, at + size));
    const low = bandPower(spectrum, rate, 100, 1000);
    const high = bandPower(spectrum, rate, 3000, 7500);
    frames.push({ spectrum, level: decibels(low), voiced: low > high * 2 });
  }
  const vowel = lastVowel(frames);
  if (vowel.length === 0) return null;
  // The start still carries the consonant and the end fades, so use what is between.
  const middle = vowel.slice(Math.floor(vowel.length * 0.4), Math.max(1, Math.ceil(vowel.length * 0.85)));
  const total = new Float64Array(SIZE / 2);
  for (const { spectrum } of middle) spectrum.forEach((value, i) => (total[i] += value));
  const front = decibels(bandPower(total, rate, 1500, 2700) / 1200);
  const back = decibels(bandPower(total, rate, 700, 1300) / 600);
  return { front: front - back, seconds: vowel.length * HOP };
}

// Which of the two vowels it is. English "oo" often falls between them, and so does a
// poor recording, so there is a wide gap where the answer is only "unclear".
export function nameVowel(measured) {
  if (!measured) return 'unclear';
  if (measured.front >= 3) return 'front';
  return measured.front <= -7 ? 'back' : 'unclear';
}
