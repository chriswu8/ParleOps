// Plays one French item at a time. A `clip` comes first: it was made for a line that needs
// a liaison, so the liaison is certain. Then comes its recording if there is one, and
// last text to speech. An item can ask for a "male" or "female" voice, or be the
// learner's own `recording`. Starting something new always stops what was playing.
import { settings } from './settings.js';
import { hasFrenchVoice, speakText, stopSpeech } from './speech.js';

let session = 0;
let stopCurrent = null;
let beforePlay = () => {};

export const onPlay = (listener) => {
  beforePlay = listener;
};

export function stop() {
  session += 1;
  stopCurrent?.();
  stopCurrent = null;
  stopSpeech();
}

// Resolves true when the recording finished, false when it could not be played.
function playRecording(path, rate = settings.rate) {
  return new Promise((resolve) => {
    const audio = new Audio(path);
    audio.preservesPitch = true;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    stopCurrent = () => {
      audio.pause();
      resolve(true);
    };
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.play().catch(() => resolve(false));
  });
}

function wait(ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    stopCurrent = () => {
      clearTimeout(timer);
      resolve();
    };
  });
}

// The course recordings are all women, so men's lines use text to speech.
async function playItem(item, isCancelled) {
  if (item.recording) {
    if (!(await playRecording(item.recording, 1))) throw new Error('Your recording could not be played.');
    return;
  }
  if (item.clip && (await playRecording(item.clip))) return;
  if (isCancelled()) return;
  const useRecording = item.audio && !(item.voice === 'male' && (await hasFrenchVoice()));
  if (isCancelled()) return;
  if (useRecording && (await playRecording(item.audio))) return;
  if (isCancelled()) return;
  await speakText(item.fr, isCancelled, item.voice);
}

// Plays items in order. onItem(index) runs before each one starts.
// Resolves true if it reached the end, false if it was stopped.
export async function play(items, { gap = 350, onItem } = {}) {
  beforePlay();
  stop();
  const mine = session;
  const isCancelled = () => mine !== session;
  for (const [index, item] of items.entries()) {
    if (index > 0) await wait(gap);
    if (isCancelled()) return false;
    onItem?.(index);
    await playItem(item, isCancelled);
    if (isCancelled()) return false;
  }
  return true;
}
