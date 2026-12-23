// Checks a recording and turns it into a sound file. A take is {samples, rate}, with
// samples from -1 to 1.
const FRAME = 0.02; // seconds

const decibels = (value) => 20 * Math.log10(value + 1e-6);

function meanLevel(samples, start, end) {
  let sum = 0;
  for (let i = start; i < end; i += 1) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, end - start));
}

// Loudness of every 20 ms, in decibels below full scale.
function levels({ samples, rate }) {
  const size = Math.round(rate * FRAME);
  return Array.from({ length: Math.floor(samples.length / size) }, (_, i) =>
    decibels(meanLevel(samples, i * size, (i + 1) * size)),
  );
}

const share = (sorted, part) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * part))];

// Too loud for the microphone cuts the top off the wave, so several samples in a row sit at the limit.
function isCutOff(samples) {
  let row = 0;
  let found = 0;
  for (const sample of samples) {
    row = Math.abs(sample) > 0.985 ? row + 1 : 0;
    if (row === 3) found += 1;
  }
  return found >= 5;
}

// What to fix before the next try, or null when the take is good.
export function adviceFor(take) {
  const sorted = levels(take).sort((a, b) => a - b);
  if (sorted.length < 10) return 'That was very short. Press Stop after you finish speaking.';
  const speech = share(sorted, 0.95);
  const room = share(sorted, 0.05);
  if (speech < -65) return 'Nothing was heard. Check that the right microphone is on.';
  if (isCutOff(take.samples)) return 'That was too loud for the microphone. Move back a little and record again.';
  if (speech < -48) return 'That was very quiet. Move closer to the microphone and record again.';
  if (speech - room < 12) return 'There is a lot of noise around you. A quieter place gives a clearer recording.';
  return null;
}

// Where the speech starts and ends, in samples. The silence around it is not part of the line.
export function speechPart(take) {
  const all = levels(take);
  const loudest = Math.max(...all);
  const sorted = [...all].sort((a, b) => a - b);
  const limit = Math.max(loudest - 32, Math.min(share(sorted, 0.05) + 6, loudest - 10));
  const first = all.findIndex((level) => level > limit);
  if (first < 0) return { start: 0, end: take.samples.length };
  const last = all.findLastIndex((level) => level > limit);
  const size = Math.round(take.rate * FRAME);
  return { start: first * size, end: Math.min(take.samples.length, (last + 1) * size) };
}

// The microphone runs without automatic volume, so a take can be quieter than the example.
// One change for the whole take makes it as loud and leaves the sound itself alone.
export function gainFor(take) {
  const { start, end } = speechPart(take);
  const peak = take.samples.reduce((top, sample) => Math.max(top, Math.abs(sample)), 0);
  if (peak === 0) return 1;
  return Math.min(0.1 / meanLevel(take.samples, start, end), 0.95 / peak, 30);
}

// An uncompressed WAV file, 16 bits, one channel.
export function toWav({ samples, rate }, gain = 1) {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const write = (at, text) => [...text].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
  write(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => {
    view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample * gain)) * 32767), true);
  });
  return view.buffer;
}
