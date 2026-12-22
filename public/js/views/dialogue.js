import { french, h } from '../dom.js';
import { frenchSentence } from '../french-sentence.js';
import { playButton, readAloud } from '../read-aloud.js';

function guideEntry({ word, ipa, say }) {
  return h(
    'span',
    { class: 'guide-entry' },
    french(word, 'guide-word'),
    h('span', { class: 'ipa' }, `/${ipa}/`),
    h('span', { class: 'say' }, say),
  );
}

function renderLine(line) {
  const translation = h('p', { class: 'en', hidden: true }, line.en);
  const toggle = h(
    'button',
    {
      type: 'button',
      class: 'text-button',
      'aria-expanded': 'false',
      onclick: () => setTranslation(row, translation.hidden),
    },
    'English',
  );
  const row = h(
    'li',
    { class: 'line' },
    readAloud(line),
    h(
      'div',
      { class: 'line-body' },
      h('span', { class: 'speaker' }, line.speaker),
      h('p', { lang: 'fr', class: 'fr' }, frenchSentence(line.fr)),
      line.guide ? h('p', { class: 'guide' }, line.guide.map(guideEntry)) : null,
      translation,
    ),
    toggle,
  );
  return row;
}

function setTranslation(row, visible) {
  row.querySelector('.en').hidden = !visible;
  row.querySelector('.text-button').setAttribute('aria-expanded', String(visible));
}

export function renderDialogue({ setting, speakers = {}, lines: script }) {
  const lines = script.map((line) => ({ ...line, voice: speakers[line.speaker] }));
  const rows = lines.map(renderLine);
  const highlight = (active) =>
    rows.forEach((row, index) => row.classList.toggle('is-active', index === active));

  let allVisible = false;
  const toggleAll = h(
    'button',
    {
      type: 'button',
      class: 'button',
      onclick: () => {
        allVisible = !allVisible;
        rows.forEach((row) => setTranslation(row, allVisible));
        toggleAll.textContent = allVisible ? 'Hide all English' : 'Show all English';
      },
    },
    'Show all English',
  );

  return [
    h('p', { class: 'setting' }, setting),
    h(
      'div',
      { class: 'actions' },
      playButton({
        label: 'Read the full dialogue aloud',
        text: 'Full dialogue',
        items: lines,
        className: 'button',
        onItem: highlight,
        onDone: () => highlight(-1),
      }),
      toggleAll,
    ),
    h('ol', { class: 'dialogue' }, rows),
  ];
}
