// Draws the loudness of a recording as a row of bars.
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

async function decode(buffer) {
  const context = new AudioContext();
  try {
    const sound = await context.decodeAudioData(buffer);
    return sound.getChannelData(0);
  } finally {
    context.close();
  }
}

// source is a Blob or the address of a recording. Resolves null when it cannot be read.
export async function waveform(source) {
  try {
    const response = source instanceof Blob ? source : await fetch(source);
    if (response.ok === false) return null;
    const bars = peaks(await decode(await response.arrayBuffer()));
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${BARS * 7 - 3} 60`);
    svg.setAttribute('class', 'wave');
    svg.setAttribute('aria-hidden', 'true');
    bars.forEach((peak, index) => {
      const height = Math.max(3, peak * 56);
      const bar = document.createElementNS(SVG, 'rect');
      const box = { x: index * 7, y: 30 - height / 2, width: 4, height, rx: 2 };
      for (const [name, value] of Object.entries(box)) bar.setAttribute(name, value);
      svg.append(bar);
    });
    return svg;
  } catch {
    return null;
  }
}
