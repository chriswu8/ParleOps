import { splitLiaisons } from './liaison.js';

// Creates an element. Text is always set as text, never as HTML.
export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined));
  return node;
}

export function french(text, className) {
  return h('span', { lang: 'fr', class: className }, text);
}

// French with a curve under the letters that join two words.
export function tiedFrench(text, ipa) {
  return splitLiaisons(text, ipa).map((part) =>
    part.tied ? h('span', { class: 'tie' }, part.text) : part.text,
  );
}

// Explanations mark French words with asterisks: "Say *aux*, not *à les*."
export function withFrench(text) {
  return text
    .split('*')
    .map((part, index) => (index % 2 === 1 ? h('i', { lang: 'fr', class: 'mark-fr' }, part) : part));
}
