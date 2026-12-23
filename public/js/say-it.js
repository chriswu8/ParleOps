// Say a line and compare it with the example.
import { h } from './dom.js';
import { showNotice } from './notice.js';
import { playButton, readAloud } from './read-aloud.js';
import { finishRecording, record } from './recorder.js';
import { waveform } from './waveform.js';

const PRIVATE = 'Your voice stays on this device. The recording is gone when you leave the page.';

const row = (button, name, detail) =>
  h('div', { class: 'voice-row' }, button, h('div', {}, h('span', { class: 'voice-name' }, name), detail));

// The two voices show once there is something to compare, or from the start with `open`.
export function sayIt(line, { name = 'Example', open = false, note = true } = {}) {
  let address = null;
  let recording = false;
  const example = row(readAloud(line), name, null);
  const you = h('div', { class: 'voice-you' });
  const rows = h('div', { class: 'voice-rows', hidden: !open }, example, you);
  const status = h('p', { class: 'voice-status', role: 'status' });
  const label = h('span', {}, 'Record yourself');
  const button = h(
    'button',
    { type: 'button', class: 'button record', onclick: () => (recording ? finishRecording() : start()) },
    h('span', { class: 'record-icon', 'aria-hidden': 'true' }),
    label,
  );
  const actions = h('div', { class: 'voice-actions' }, button);

  you.append(
    row(h('span', { class: 'voice-empty', 'aria-hidden': 'true' }), 'You', h('span', { class: 'count' }, 'Your voice goes here')),
  );

  // Only a sound file has a shape to draw. Text to speech gives the page no sound to read.
  async function drawExample() {
    const sound = line.clip ?? (line.voice === 'male' ? null : line.audio);
    if (!sound || example.querySelector('.wave')) return;
    const wave = await waveform(sound);
    if (wave && !example.querySelector('.wave')) example.lastChild.append(wave);
  }

  async function showRecording(sound) {
    if (address) URL.revokeObjectURL(address);
    address = URL.createObjectURL(sound);
    const mine = { recording: address };
    const [wave] = await Promise.all([waveform(sound), drawExample()]);
    you.replaceChildren(row(playButton({ label: 'Play your recording', items: [mine] }), 'You', wave));
    actions.replaceChildren(
      playButton({
        label: 'Play the example, then your recording',
        text: 'Play both',
        items: [line, mine],
        className: 'button',
      }),
      button,
    );
    rows.hidden = false;
    label.textContent = 'Record again';
    status.textContent = 'Now listen to the two, one after the other.';
  }

  async function start() {
    if (button.disabled) return;
    const before = label.textContent;
    button.disabled = true;
    status.textContent = '';
    let sound = null;
    try {
      sound = await record({
        onStart: () => {
          recording = true;
          button.disabled = false;
          button.classList.add('is-recording');
          label.textContent = 'Stop';
          status.textContent = 'Recording. Say the line, then press Stop.';
        },
      });
    } catch (error) {
      showNotice(error.message);
    }
    recording = false;
    button.disabled = false;
    button.classList.remove('is-recording');
    label.textContent = before;
    status.textContent = '';
    if (sound) await showRecording(sound);
  }

  return h(
    'div',
    { class: 'say-it' },
    rows,
    actions,
    status,
    note ? h('p', { class: 'voice-note' }, PRIVATE) : null,
  );
}
