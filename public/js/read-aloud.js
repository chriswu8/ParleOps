// Read Aloud buttons. Pressing a button that is playing stops it.
import { h } from './dom.js';
import { showNotice } from './notice.js';
import { play, stop } from './player.js';

export function playButton({ label, text, items, className = '', ...options }) {
  const button = h(
    'button',
    { type: 'button', class: `play ${className}`, 'aria-label': label, title: label },
    h('span', { class: 'play-icon', 'aria-hidden': 'true' }),
    text,
  );
  button.addEventListener('click', async () => {
    if (button.classList.contains('is-playing')) {
      stop();
      return;
    }
    const playing = play(items, options);
    button.classList.add('is-playing');
    try {
      await playing;
    } catch (error) {
      showNotice(error.message);
    } finally {
      button.classList.remove('is-playing');
      options.onDone?.();
    }
  });
  return button;
}

export function readAloud(item) {
  return playButton({
    label: `Read aloud: ${item.fr}`,
    items: [item],
    className: item.audio ? 'has-recording' : '',
  });
}

// A French sentence with its button and English translation.
export function exampleLine(item) {
  return h(
    'li',
    { class: 'example' },
    readAloud(item),
    h(
      'div',
      {},
      h('span', { lang: 'fr', class: 'fr' }, item.fr),
      h('span', { class: 'en' }, item.en),
    ),
  );
}
