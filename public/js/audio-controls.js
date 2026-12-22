// The speed and accent toggles in the header.
import { h } from './dom.js';
import { saveSetting, settings } from './settings.js';

function toggleGroup(label, name, choices) {
  const buttons = choices.map(([value, text]) =>
    h(
      'button',
      {
        type: 'button',
        'aria-pressed': String(settings[name] === value),
        onclick: (event) => {
          saveSetting(name, value);
          for (const button of buttons) button.setAttribute('aria-pressed', 'false');
          event.currentTarget.setAttribute('aria-pressed', 'true');
        },
      },
      text,
    ),
  );
  return h('div', { class: 'toggle', role: 'group', 'aria-label': label }, buttons);
}

export function renderAudioControls(container) {
  container.replaceChildren(
    toggleGroup('Speed', 'rate', [
      [1, '1.0x'],
      [0.75, '0.75x'],
      [0.5, '0.5x'],
    ]),
    toggleGroup('Text to speech accent', 'lang', [
      ['fr-FR', 'France'],
      ['fr-CA', 'Canada'],
    ]),
  );
}
