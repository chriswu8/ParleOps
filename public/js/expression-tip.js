// The box that explains a fixed expression. One box is shared by the whole page.
import { articleLinks } from './articles.js';
import { h } from './dom.js';
import { explain, explanationFor, howItWorks, meaning } from './explanations.js';
import { lessonLink } from './lesson-link.js';
import { exampleRow } from './read-aloud.js';

const GAP = 6;
const tip = h('div', { class: 'tip-box', popover: 'auto', role: 'dialog' });
document.body.append(tip);
let owner = null;

export const isTipOpen = (button) => owner === button && tip.matches(':popover-open');

export function closeTip() {
  if (tip.matches(':popover-open')) tip.hidePopover();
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
  const explanation = explanationFor(fr);
  const sentences = explanation.example ? [...examples, explanation.example] : examples;
  tip.replaceChildren(
    ...[
      h('p', { lang: 'fr', class: 'tip-title' }, fr),
      meaning(en, explanation),
      explain(explanation),
      howItWorks(explanation),
      h('ul', { class: 'examples' }, sentences.map((item) => exampleRow(item))),
      lesson ? lessonLink(lesson) : null,
      articleLinks(explanation.articles),
    ]
      .flat()
      .filter(Boolean),
  );
  tip.scrollTop = 0;
  tip.showPopover({ source: button });
  place(button);
}
