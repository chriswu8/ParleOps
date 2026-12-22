// Text to speech through the browser's Web Speech API.
import { settings } from './settings.js';

const synth = window.speechSynthesis;
let current = null; // Chrome drops the end event if the utterance is collected.

function frenchVoice(lang) {
  const voices = synth.getVoices().map((voice) => ({
    voice,
    lang: voice.lang.replace('_', '-').toLowerCase(),
  }));
  const match =
    voices.find((entry) => entry.lang === lang.toLowerCase()) ??
    voices.find((entry) => entry.lang.startsWith('fr'));
  return match?.voice;
}

// Voices load late in some browsers, so wait briefly for the first list.
function voicesReady() {
  if (synth.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    synth.addEventListener('voiceschanged', resolve, { once: true });
    setTimeout(resolve, 1000);
  });
}

export async function speakText(text, isCancelled) {
  if (!synth) throw new Error('This browser has no text to speech.');
  await voicesReady();
  if (isCancelled()) return;
  const voice = frenchVoice(settings.lang);
  if (!voice) {
    throw new Error('No French voice is installed. Add one in your system language settings.');
  }
  await new Promise((resolve, reject) => {
    current = new SpeechSynthesisUtterance(text);
    current.voice = voice;
    current.lang = voice.lang;
    current.rate = settings.rate;
    current.onend = resolve;
    current.onerror = ({ error }) => {
      if (error === 'canceled' || error === 'interrupted') resolve();
      else reject(new Error(`Text to speech failed (${error}).`));
    };
    synth.speak(current);
  });
}

export function stopSpeech() {
  synth?.cancel();
}
