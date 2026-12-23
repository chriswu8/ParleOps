// Records the learner's voice. The sound stays in the page and is never sent anywhere.
// It is kept as the microphone heard it: no compression, and none of the filters that calls
// use, because those change the very sounds a learner wants to compare.
import { onPlay, stop as stopPlaying } from './player.js';

const LIMIT = 20000;
const NO_FILTERS = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
let finishCurrent = null;
let attempt = 0;

const PROBLEMS = {
  NotAllowedError: 'The browser blocked the microphone. Allow it in the address bar, then try again.',
  NotFoundError: 'No microphone was found. Plug one in, then try again.',
  NotReadableError: 'Another program is using the microphone. Close it, then try again.',
};

async function openMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
    throw new Error('This browser cannot record here. Recording needs a recent browser and a secure (https) address.');
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { ...NO_FILTERS, channelCount: 1 } });
  } catch (error) {
    throw new Error(PROBLEMS[error.name] ?? `The microphone did not start (${error.name}).`);
  }
}

// The filters that stayed on. Some phones and browsers do not let a page turn them off.
function filtersOn(microphone) {
  const used = microphone.getAudioTracks()[0].getSettings();
  return Object.keys(NO_FILTERS).filter((name) => used[name]);
}

function join(parts) {
  const samples = new Float32Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    samples.set(part, at);
    at += part.length;
  }
  return samples;
}

// Resolves with {samples, rate, filters}, or null if the learner left before it was ready.
// onStart runs when the first sound has really arrived.
export async function record({ onStart } = {}) {
  cancelRecording();
  stopPlaying();
  attempt += 1;
  const mine = attempt;
  const microphone = await openMicrophone();
  const context = new AudioContext();
  const release = () => {
    microphone.getTracks().forEach((track) => track.stop());
    context.close();
  };
  try {
    await Promise.all([context.resume(), context.audioWorklet.addModule(new URL('./capture-worklet.js', import.meta.url))]);
  } catch {
    release();
    throw new Error('The recorder did not start. Reload the page, then try again.');
  }
  if (mine !== attempt) {
    release();
    return null;
  }
  return new Promise((resolve) => {
    const capture = new AudioWorkletNode(context, 'capture', { numberOfOutputs: 0 });
    const parts = [];
    const finish = (keep) => {
      if (finishCurrent !== finish) return;
      finishCurrent = null;
      clearTimeout(timer);
      capture.port.onmessage = null;
      const take = { samples: join(parts), rate: context.sampleRate, filters: filtersOn(microphone) };
      release();
      resolve(keep && parts.length > 0 ? take : null);
    };
    const timer = setTimeout(() => finish(true), LIMIT);
    capture.port.onmessage = ({ data }) => {
      parts.push(data);
      if (parts.length === 1) onStart?.();
    };
    finishCurrent = finish;
    context.createMediaStreamSource(microphone).connect(capture);
  });
}

export const finishRecording = () => finishCurrent?.(true);

export function cancelRecording() {
  attempt += 1;
  finishCurrent?.(false);
}

// Otherwise the microphone would record the line that is playing.
onPlay(finishRecording);
