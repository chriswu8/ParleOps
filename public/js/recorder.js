// Records the learner's voice. The sound stays in the page and is never sent anywhere.
import { onPlay, stop as stopPlaying } from './player.js';

const LIMIT = 20000;
let finishCurrent = null;
let attempt = 0;

const PROBLEMS = {
  NotAllowedError: 'The browser blocked the microphone. Allow it in the address bar, then try again.',
  NotFoundError: 'No microphone was found. Plug one in, then try again.',
  NotReadableError: 'Another program is using the microphone. Close it, then try again.',
};

async function openMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    throw new Error('This browser cannot record here. Recording needs a recent browser and a secure (https) address.');
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    throw new Error(PROBLEMS[error.name] ?? `The microphone did not start (${error.name}).`);
  }
}

// Resolves with the recording, or null if the learner left before it was ready.
// onStart runs when the microphone is really on.
export async function record({ onStart } = {}) {
  cancelRecording();
  stopPlaying();
  attempt += 1;
  const mine = attempt;
  const microphone = await openMicrophone();
  const release = () => microphone.getTracks().forEach((track) => track.stop());
  if (mine !== attempt) {
    release();
    return null;
  }
  return new Promise((resolve) => {
    const recorder = new MediaRecorder(microphone);
    const parts = [];
    let keep = true;
    const finish = (keepIt) => {
      keep = keepIt;
      if (recorder.state !== 'inactive') recorder.stop();
    };
    const timer = setTimeout(() => finish(true), LIMIT);
    recorder.ondataavailable = ({ data }) => parts.push(data);
    recorder.onstop = () => {
      clearTimeout(timer);
      release();
      if (finishCurrent === finish) finishCurrent = null;
      resolve(keep ? new Blob(parts, { type: recorder.mimeType }) : null);
    };
    finishCurrent = finish;
    recorder.start();
    onStart?.();
  });
}

export const finishRecording = () => finishCurrent?.(true);

export function cancelRecording() {
  attempt += 1;
  finishCurrent?.(false);
}

// Otherwise the microphone would record the line that is playing.
onPlay(finishRecording);
