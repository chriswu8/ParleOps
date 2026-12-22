// The box that explains a fixed expression. One box is shared by the whole page.
import { h } from './dom.js';
import { exampleRow } from './read-aloud.js';

const GAP = 6;
const tip = h('div', { class: 'tip-box', popover: 'auto', role: 'dialog' });
document.body.append(tip);
let owner = null;

export const isTipOpen = (button) => owner === button && tip.matches(':popover-open');

export function closeTip() {
  if (tip.matches(':popover-open')) tip.hidePopover();
}

function lessonLink(lesson) {
  const unit = Number(lesson.match(/^unit-(\d+)/)[1]);
  return h(
    'a',
    { class: 'tip-link', href: `#/${lesson}`, target: '_blank', rel: 'noopener' },
    `See the lesson in Unit ${unit} (new tab)`,
  );
}

// Below the expression, or above it when there is no room below.
function place(button) {
  const { left, top, bottom } = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = tip;
  const page = document.documentElement;
  const fitsBelow = bottom + GAP + height <= page.clientHeight;
  const y = fitsBelow || top < height + GAP ? bottom + GAP : top - GAP - height;
  const x = Math.max(8, Math.min(left, page.clientWidth - width - 8));
  tip.style.left = `${x + window.scrollX}px`;
  tip.style.top = `${y + window.scrollY}px`;
}

export function toggleTip(button, { fr, en, examples, lesson }) {
  if (isTipOpen(button)) {
    closeTip();
    return;
  }
  closeTip();
  owner = button;
  tip.setAttribute('aria-label', `Meaning of ${fr}`);
  tip.replaceChildren(
    h('p', { lang: 'fr', class: 'tip-title' }, fr),
    h('p', {}, en),
    h('ul', { class: 'examples' }, examples.map((item) => exampleRow(item))),
    ...(lesson ? [lessonLink(lesson)] : []),
  );
  tip.showPopover({ source: button });
  place(button);
}
