// A test page for the tu and tout scorer. No page links here, because the scorer has not
// been tested on real learners yet. It runs in the browser and sends nothing.
import { french, h } from '../dom.js';
import { showNotice } from '../notice.js';
import { finishRecording, record } from '../recorder.js';
import { adviceFor, toWav } from '../take.js';
import { measureVowel, nameVowel } from '../vowel.js';

const HEARD = { front: 'tongue forward, as in tu', back: 'tongue back, as in tout', unclear: 'unclear' };

export function renderLab({ pairs }) {
  const words = pairs.flatMap(({ front, back }) => [front, back]);
  const counts = {};
  const pick = h('select', {}, words.map(({ fr }) => h('option', { value: fr }, fr)));
  const rows = h('tbody');
  const status = h('p', { role: 'status' });
  const table = h(
    'table',
    { class: 'lab-table', hidden: true },
    h('thead', {}, h('tr', {}, ['Word', 'Heard', 'Measure', 'Notes', 'File'].map((name) => h('th', { scope: 'col' }, name)))),
    rows,
  );
  let recording = false;

  function show(word, take) {
    counts[word] = (counts[word] ?? 0) + 1;
    const name = `${word}-${counts[word]}.wav`;
    const measured = measureVowel(take.samples, take.rate);
    const advice = adviceFor(take);
    const notes = [advice, take.filters.length > 0 ? `The browser kept these on: ${take.filters.join(', ')}` : null];
    const file = URL.createObjectURL(new Blob([toWav(take)], { type: 'audio/wav' }));
    rows.prepend(
      h(
        'tr',
        {},
        h('td', {}, french(word)),
        // A bad recording gets no score, because the number would mean nothing.
        h('td', {}, advice ? 'no score' : HEARD[nameVowel(measured)]),
        h('td', {}, measured ? `${measured.front.toFixed(1)} dB` : 'no vowel found'),
        h('td', {}, notes.filter(Boolean).join(' ')),
        h('td', {}, h('a', { href: file, download: name }, 'Save')),
      ),
    );
    table.hidden = false;
  }

  const button = h('button', { type: 'button', class: 'button', onclick: toggle }, 'Record');
  async function toggle() {
    if (recording) return finishRecording();
    button.disabled = true;
    try {
      const take = await record({
        onStart: () => {
          recording = true;
          button.disabled = false;
          button.textContent = 'Stop';
          status.textContent = 'Recording. Say the word once, then press Stop.';
        },
      });
      if (take) show(pick.value, take);
    } catch (error) {
      showNotice(error.message);
    }
    recording = false;
    button.disabled = false;
    button.textContent = 'Record';
    status.textContent = '';
  }

  return [
    h('h1', {}, 'Scorer test'),
    h(
      'p',
      { class: 'lead' },
      'This page is not part of the course. The score can be wrong. It has only been tried on computer voices. Your voice stays on this device unless you save a file yourself.',
    ),
    h('div', { class: 'choices' }, h('label', { class: 'pick' }, 'Word', pick), button),
    status,
    table,
  ];
}
