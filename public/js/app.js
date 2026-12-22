import { renderAudioControls } from './audio-controls.js';
import { loadSection, loadUnits } from './data.js';
import { h } from './dom.js';
import { closeTip } from './expression-tip.js';
import { prepareExpressions } from './french-sentence.js';
import { stop } from './player.js';
import { renderDialogue } from './views/dialogue.js';
import { renderGrammar } from './views/grammar.js';
import { renderHome } from './views/home.js';
import { renderPractice } from './views/practice.js';
import { renderUnitHeader } from './views/unit-header.js';
import { renderVocabulary } from './views/vocabulary.js';

const SECTIONS = {
  dialogue: { title: 'Dialogue', render: renderDialogue },
  vocabulary: { title: 'Vocabulary', render: renderVocabulary },
  grammar: { title: 'Grammar', render: renderGrammar },
  practice: { title: 'Practice', render: renderPractice },
};

const view = document.querySelector('#view');
const back = document.querySelector('#back');
const expressionsReady = prepareExpressions();
let navigation = 0;

// Routes look like #/unit-01/dialogue, or #/unit-02/vocabulary/avoir-faim for one word.
async function buildPage(hash) {
  const [unitId, sectionId = 'dialogue', item] = hash.replace(/^#\/?/, '').split('/');
  const { units } = await loadUnits();
  if (!unitId) return { title: 'ParleOps', content: renderHome(units) };

  const unit = units.find(({ id }) => id === unitId);
  const section = Object.hasOwn(SECTIONS, sectionId) ? SECTIONS[sectionId] : null;
  if (!unit?.ready || !section) {
    return { title: 'Not found', content: [h('p', {}, 'That page does not exist yet.')] };
  }
  const [data] = await Promise.all([loadSection(unitId, sectionId), expressionsReady]);
  const targetId = item && `item-${item}`;
  return {
    title: `${section.title}, Unit ${unit.number} | ParleOps`,
    content: [renderUnitHeader(unit, SECTIONS, sectionId), ...section.render(data, targetId)],
    targetId,
  };
}

async function navigate() {
  stop();
  closeTip();
  navigation += 1;
  const mine = navigation;
  let page;
  try {
    page = await buildPage(location.hash);
  } catch (error) {
    page = { title: 'ParleOps', content: [h('p', { role: 'alert' }, error.message)] };
  }
  if (mine !== navigation) return;
  document.title = page.title;
  back.hidden = /^#?\/?$/.test(location.hash);
  view.replaceChildren(...page.content);
  const target = page.targetId && document.getElementById(page.targetId);
  target?.classList.add('is-target');
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

renderAudioControls(document.querySelector('#audio-controls'));
window.addEventListener('hashchange', navigate);
navigate();
