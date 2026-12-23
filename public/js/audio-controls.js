// The speed and voice menus in the bar at the bottom.
import { h } from './dom.js';
import { saveSetting, settings } from './settings.js';

function pick(label, name, choices) {
  const options = choices.map(([value, text]) =>
    h('option', { value, selected: settings[name] === value }, text),
  );
  const onchange = (event) => saveSetting(name, choices[event.target.selectedIndex][0]);
  return h('label', { class: 'pick' }, h('span', {}, label), h('select', { onchange }, options));
}

export function renderAudioControls(container) {
  container.replaceChildren(
    pick('Speed', 'rate', [
      [1, '1.0x'],
      [0.75, '0.75x'],
      [0.5, '0.5x'],
    ]),
    pick('Voice', 'lang', [
      ['fr-FR', 'France'],
      ['fr-CA', 'Canada'],
    ]),
  );
}
