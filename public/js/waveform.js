// Draws the loudness of a recording as a row of bars. Sounds that are compared share one
// time scale, so the one that took longer to say is wider.
import { speechPart } from './take.js';

const BARS = 44;
const SVG = 'http://www.w3.org/2000/svg';

// The loudest point in each of `count` equal slices, from 0 to 1.
export function peaks(samples, count = BARS) {
  const size = Math.max(1, samples.length / count);
  const found = Array.from({ length: count }, (_, index) => {
    let top = 0;
    const end = Math.min(samples.length, Math.floor((index + 1) * size));
    for (let i = Math.floor(index * size); i < end; i += 1) top = Math.max(top, Math.abs(samples[i]));
    return top;
  });
  const loudest = Math.max(...found);
  return loudest > 0 ? found.map((peak) => peak / loudest) : found;
}

// Reads a sound file. Resolves {samples, rate}, or null when it cannot be read.
export async function readSound(address) {
  const context = new AudioContext();
  try {
    const response = await fetch(address);
    if (!response.ok) return null;
    const sound = await context.decodeAudioData(await response.arrayBuffer());
    return { samples: sound.getChannelData(0), rate: sound.sampleRate };
  } catch {
    return null;
  } finally {
    context.close();
  }
}

// How long the line takes to say, in seconds, without the silence around it.
export function speechSeconds(sound) {
  const { start, end } = speechPart(sound);
  return (end - start) / sound.rate;
}

// The full width of the drawing stands for `seconds`.
export function drawWave(sound, seconds) {
  const { start, end } = speechPart(sound);
  const count = Math.max(1, Math.round((BARS * speechSeconds(sound)) / seconds));
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${BARS * 7 - 3} 60`);
  svg.setAttribute('class', 'wave');
  svg.setAttribute('aria-hidden', 'true');
  peaks(sound.samples.subarray(start, end), count).forEach((peak, index) => {
    const height = Math.max(3, peak * 56);
    const bar = document.createElementNS(SVG, 'rect');
    const box = { x: index * 7, y: 30 - height / 2, width: 4, height, rx: 2 };
    for (const [name, value] of Object.entries(box)) bar.setAttribute(name, value);
    svg.append(bar);
  });
  return svg;
}
