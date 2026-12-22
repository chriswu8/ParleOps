// Playback settings, remembered between visits.
const KEY = 'parleops.settings';
const DEFAULTS = { rate: 1, lang: 'fr-FR' };

function read() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...DEFAULTS };
  }
}

export const settings = read();

export function saveSetting(name, value) {
  settings[name] = value;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Private windows can refuse storage. The setting still works until reload.
  }
}
