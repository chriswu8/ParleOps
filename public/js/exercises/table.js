// A table to fill in from memory, such as the forms of a verb.
import { h } from '../dom.js';
import { blankActions, createBlank } from './blanks.js';

export function renderTableDrill({ title, en, rows, accents }) {
  const blanks = rows.map(([label, answer]) => createBlank(answer, `${title}, ${label}`));
  const { actions, feedback, submit } = blankActions(blanks, { accents });
  return h(
    'li',
    { class: 'drill' },
    h('h3', {}, title),
    h('p', { class: 'en' }, en),
    h(
      'form',
      { onsubmit: submit },
      h(
        'table',
        { class: 'blank-table' },
        h(
          'tbody',
          {},
          rows.map(([label], index) =>
            h('tr', {}, h('th', { scope: 'row' }, label), h('td', {}, blanks[index].input)),
          ),
        ),
      ),
      actions,
    ),
    feedback,
  );
}
