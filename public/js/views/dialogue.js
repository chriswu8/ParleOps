import { h, tiedFrench } from '../dom.js';
import { frenchSentence } from '../french-sentence.js';
import { playButton, readAloud } from '../read-aloud.js';
import { cancelRecording } from '../recorder.js';
import { sayIt } from '../say-it.js';

const WIDE = window.matchMedia('(min-width: 60rem)');

function guideEntry({ word, ipa, say }) {
  return h(
    'div',
    { class: 'guide-entry' },
    h('span', { lang: 'fr', class: 'guide-word' }, tiedFrench(word, ipa)),
    h('span', { class: 'ipa' }, `/${ipa}/`),
    h('span', { class: 'say' }, say),
  );
}

// How to say the chosen line, what it means, and a place to try it.
function linePanel(line) {
  return [
    line.guide
      ? h(
          'div',
          { class: 'guide' },
          h('p', { class: 'panel-title' }, 'Listen closely'),
          line.guide.map(guideEntry),
        )
      : null,
    h('div', {}, h('p', { class: 'panel-title' }, 'In English'), h('p', {}, line.en)),
    h('div', {}, sayIt(line, { name: line.speaker })),
  ].filter(Boolean);
}

export function renderDialogue({ setting, speakers = {}, lines: script }, targetId, spot) {
  const lines = script.map((line) => ({ ...line, voice: speakers[line.speaker] }));
  const panel = h('aside', { class: 'line-panel card', 'aria-label': 'About this line' });
  const position = h('span', { class: 'count' }, `${lines.length} lines`);
  let chosen = -1;

  // Beside the lines on a wide screen, under the chosen line on a narrow one.
  const placePanel = () => (WIDE.matches ? layout : rows[chosen]).append(panel);

  function choose(index) {
    if (index === chosen) return;
    // The panel leaves the line above, so hold this line where the learner pressed it.
    const before = rows[index].getBoundingClientRect().top;
    rows[chosen]?.classList.remove('is-chosen');
    rows[index].classList.add('is-chosen');
    chosen = index;
    cancelRecording();
    panel.replaceChildren(...linePanel(lines[index]));
    placePanel();
    if (rows[index].isConnected) {
      window.scrollBy(0, rows[index].getBoundingClientRect().top - before);
    }
  }

  const rows = lines.map((line, index) =>
    h(
      'li',
      { class: 'line' },
      h(
        'div',
        {
          class: 'line-row',
          // An expression opens its own box, so it leaves the panel where it is.
          onclick: (event) => {
            if (!event.target.closest('.expression')) choose(index);
          },
        },
        readAloud(line),
        h(
          'div',
          { class: 'line-body' },
          h('span', { class: 'speaker' }, line.speaker),
          h('p', { lang: 'fr', class: 'fr' }, frenchSentence(line.fr)),
          h('p', { class: 'en', hidden: true }, line.en),
        ),
      ),
    ),
  );

  // While the whole dialogue plays, the panel follows it only where it cannot move the text.
  const highlight = (active) => {
    rows.forEach((row, index) => row.classList.toggle('is-active', index === active));
    position.textContent = active < 0 ? `${lines.length} lines` : `Line ${active + 1} of ${lines.length}`;
    if (active >= 0 && WIDE.matches) choose(active);
  };

  let english = false;
  const toggleEnglish = h(
    'button',
    {
      type: 'button',
      class: 'button',
      'aria-pressed': 'false',
      onclick: () => {
        english = !english;
        for (const row of rows) row.querySelector('.en').hidden = !english;
        toggleEnglish.setAttribute('aria-pressed', String(english));
      },
    },
    'Show English',
  );

  const layout = h('div', { class: 'dialogue-layout' }, h('ol', { class: 'dialogue' }, rows));
  choose(rows[spot?.line] ? spot.line : 0);
  const onResize = () => {
    if (panel.isConnected) placePanel();
    else WIDE.removeEventListener('change', onResize);
  };
  WIDE.addEventListener('change', onResize);

  return {
    content: [
      h('p', { class: 'setting' }, setting),
      h('p', {}, 'Choose a line to see how it sounds, then record yourself saying it.'),
      h('div', { class: 'actions' }, toggleEnglish),
      layout,
    ],
    bar: h(
      'div',
      { class: 'whole-dialogue' },
      playButton({
        label: 'Read the full dialogue aloud',
        items: lines,
        className: 'is-strong',
        onItem: highlight,
        onDone: () => highlight(-1),
      }),
      h('div', {}, h('span', { class: 'bar-title' }, 'Full dialogue'), position),
    ),
  };
}
