// Say a line and compare it with the example.
import { h } from './dom.js';
import { showNotice } from './notice.js';
import { playButton, readAloud } from './read-aloud.js';
import { finishRecording, record } from './recorder.js';
import { adviceFor, gainFor, toWav } from './take.js';
import { drawWave, readSound, speechSeconds } from './waveform.js';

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
  let exampleSound;
  async function readExample() {
    const path = line.clip ?? (line.voice === 'male' ? null : line.audio);
    exampleSound ??= path ? await readSound(path) : null;
    return exampleSound;
  }

  async function showRecording(take) {
    if (address) URL.revokeObjectURL(address);
    address = URL.createObjectURL(new Blob([toWav(take, gainFor(take))], { type: 'audio/wav' }));
    const mine = { recording: address };
    const sound = await readExample();
    const seconds = Math.max(speechSeconds(take), sound ? speechSeconds(sound) : 0);
    example.querySelector('.wave')?.remove();
    if (sound) example.lastChild.append(drawWave(sound, seconds));
    you.replaceChildren(
      row(playButton({ label: 'Play your recording', items: [mine] }), 'You', drawWave(take, seconds)),
    );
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
    status.textContent =
      adviceFor(take) ??
      `Now listen to the two, one after the other.${sound ? ' The wider picture took longer to say.' : ''}`;
  }

  async function start() {
    if (button.disabled) return;
    const before = label.textContent;
    button.disabled = true;
    status.textContent = '';
    let take = null;
    try {
      take = await record({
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
    if (take) await showRecording(take);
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
