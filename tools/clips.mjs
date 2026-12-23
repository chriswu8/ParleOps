// Helpers for the clips: sound files made for the lines that need a liaison.
import { readFile } from 'node:fs/promises';

const LIST = new URL('./clips.json', import.meta.url);

// Men's lines get the male voice. Everything else gets the female one.
export const clipVoice = (voice) => (voice === 'male' ? 'male' : 'female');

// Like frenchItems, but each item comes with its voice. A dialogue lists voices by speaker.
export function* withVoices(node, speakers = {}) {
  if (Array.isArray(node)) {
    for (const child of node) yield* withVoices(child, speakers);
  } else if (node && typeof node === 'object') {
    const known = node.speakers ?? speakers;
    if (typeof node.fr === 'string') yield { item: node, voice: node.voice ?? known[node.speaker] };
    for (const child of Object.values(node)) yield* withVoices(child, known);
  }
}

// The list of clips that make-clips.py wrote: { fr, voice, sounds, file }.
export const readClips = async () => JSON.parse(await readFile(LIST, 'utf8'));
export const clipKey = ({ fr, voice }) => `${clipVoice(voice)}|${fr}`;
