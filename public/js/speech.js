// Text to speech through the browser's Web Speech API.
import { showNotice } from './notice.js';
import { settings } from './settings.js';
import { pickVoice, voiceGender } from './voices.js';

const synth = window.speechSynthesis;
const LOW_PITCH = 0.7;
let warned = false;
let current = null; // Chrome drops the end event if the utterance is collected.

// Voices load late in some browsers, so wait briefly for the first list.
function voicesReady() {
  if (synth.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    synth.addEventListener('voiceschanged', resolve, { once: true });
    setTimeout(resolve, 1000);
  });
}

function warnNoMaleVoice() {
  if (warned) return;
  warned = true;
  showNotice('This browser has no male French voice, so men get a deeper version of its usual one. Microsoft Edge has male French voices.');
}

export async function speakText(text, isCancelled, gender) {
  if (!synth) throw new Error('This browser has no text to speech.');
  await voicesReady();
  if (isCancelled()) return;
  const voice = pickVoice(synth.getVoices(), settings.lang, gender);
  if (!voice) {
    throw new Error(
      'This browser has no French voice. Open the app in Microsoft Edge, or add French in your system speech settings.',
    );
  }
  const lowered = gender === 'male' && voiceGender(voice) !== 'male';
  if (lowered) warnNoMaleVoice();
  await new Promise((resolve, reject) => {
    current = new SpeechSynthesisUtterance(text);
    current.voice = voice;
    current.lang = voice.lang;
    current.rate = settings.rate;
    if (lowered) current.pitch = LOW_PITCH;
    current.onend = resolve;
    current.onerror = ({ error }) => {
      if (error === 'canceled' || error === 'interrupted') resolve();
      else reject(new Error(`Text to speech failed (${error}).`));
    };
    synth.speak(current);
  });
}

export async function hasFrenchVoice() {
  if (!synth) return false;
  await voicesReady();
  return pickVoice(synth.getVoices(), settings.lang) !== undefined;
}

export function stopSpeech() {
  synth?.cancel();
}
