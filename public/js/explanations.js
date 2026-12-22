// What a word or expression means beyond its translation. The explanations are stored
// once, by slug, and shared by the vocabulary pages and the expression tips.
// Every field is optional, so each part below returns null when it has nothing to show.
import { loadExplanations } from './data.js';
import { french, h, withFrench } from './dom.js';
import { exampleRow } from './read-aloud.js';
import { slug } from './slug.js';

let explanations = {};

// Lessons still work without the explanations, so a failed load is only logged.
export async function prepareExplanations() {
  try {
    explanations = await loadExplanations();
  } catch (error) {
    console.error(error);
  }
}

const NOTHING = {};
export const explanationFor = (fr) => explanations[slug(fr)] ?? NOTHING;

function side(label, text, picture, className) {
  return h(
    'div',
    { class: `side ${className}` },
    h('span', { class: 'side-label' }, label),
    picture ? h('span', { class: 'picture', 'aria-hidden': 'true' }, picture) : null,
    h('span', { class: 'side-text' }, text),
  );
}

// The words on one side and the message on the other, so nobody mixes them up.
export function compareMeanings(literal, natural, picture = {}) {
  return h(
    'div',
    { class: 'compare' },
    side('Word for word', `“${literal}”`, picture.literal, 'is-literal'),
    side('Real meaning', natural, picture.meaning, 'is-natural'),
  );
}

// The translation alone, or next to the literal meaning when that one is different.
export function meaning(natural, { literal, picture, register }) {
  return h(
    'div',
    { class: 'meaning' },
    literal
      ? compareMeanings(literal, natural, picture)
      : h(
          'p',
          {},
          natural,
          picture
            ? h('span', { class: 'picture', 'aria-hidden': 'true' }, picture.meaning)
            : null,
        ),
    register ? h('p', {}, h('span', { class: 'register' }, register), ' Use it with friends.') : null,
  );
}

function wordByWord(words) {
  return [
    h('h4', {}, 'Each word'),
    h(
      'ul',
      { class: 'words' },
      words.map(({ word, en }) =>
        h('li', {}, french(word, 'words-fr'), h('span', { class: 'words-en' }, en)),
      ),
    ),
  ];
}

function bubble({ speaker, ...line }) {
  return h(
    'li',
    { class: `bubble is-${speaker.toLowerCase()}` },
    h('span', { class: 'bubble-speaker' }, speaker),
    h('ul', { class: 'bubble-text' }, exampleRow(line)),
  );
}

function scene({ situation, lines, why }) {
  return [
    h('h4', {}, 'In real life'),
    h('p', {}, situation),
    h('ol', { class: 'bubbles' }, lines.map(bubble)),
    why ? h('p', {}, h('strong', {}, 'Why it fits: '), withFrench(why)) : null,
  ];
}

export const mistake = (text) =>
  h('p', { class: 'mistake' }, h('strong', {}, 'Watch out: '), withFrench(text));

// What the word means in plain English, and what to be careful about.
export function explain({ meaning: text, mistake: warning }) {
  return [text ? h('p', {}, withFrench(text)) : null, warning ? mistake(warning) : null];
}

// The longer parts stay closed until the learner asks for them.
export function howItWorks({ words, usage, scene: story }, open = false) {
  if (!words && !usage && !story) return null;
  return h(
    'details',
    { class: 'how', open },
    h('summary', {}, story ? 'How it works, and a real-life scene' : 'How it works'),
    words ? wordByWord(words) : null,
    usage ? [h('h4', {}, 'When to use it'), h('p', {}, withFrench(usage))] : null,
    story ? scene(story) : null,
  );
}
