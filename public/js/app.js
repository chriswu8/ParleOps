import { prepareArticles } from './articles.js';
import { renderAudioControls } from './audio-controls.js';
import { loadArticles, loadSection, loadUnits } from './data.js';
import { h } from './dom.js';
import { closeTip } from './expression-tip.js';
import { prepareExplanations } from './explanations.js';
import { prepareExpressions } from './french-sentence.js';
import { stop } from './player.js';
import { renderArticle, renderArticleList } from './views/articles.js';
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
  writing: { title: 'Writing', render: renderPractice },
  memory: { title: 'Memory', render: renderPractice },
};

const view = document.querySelector('#view');
const back = document.querySelector('#back');
const ready = Promise.all([prepareExpressions(), prepareExplanations(), prepareArticles()]);
let navigation = 0;

const NOT_FOUND = { title: 'Not found', content: [h('p', {}, 'That page does not exist yet.')] };

// #/articles lists the articles and #/articles/chez opens one.
async function buildArticlePage(slug) {
  const [{ articles }] = await Promise.all([loadArticles(), ready]);
  if (!slug) return { title: 'Articles | ParleOps', content: renderArticleList(articles) };
  const article = articles.find((item) => item.slug === slug);
  if (!article) return NOT_FOUND;
  return { title: `${article.title} | ParleOps`, content: renderArticle(article, articles) };
}

// Routes look like #/unit-01/dialogue, or #/unit-02/vocabulary/avoir-faim for one word.
async function buildPage(hash) {
  const [unitId, sectionId = 'dialogue', item] = hash.replace(/^#\/?/, '').split('/');
  if (unitId === 'articles') return buildArticlePage(hash.split('/')[2]);
  const { units } = await loadUnits();
  if (!unitId) return { title: 'ParleOps', content: renderHome(units) };

  const unit = units.find(({ id }) => id === unitId);
  const section = Object.hasOwn(SECTIONS, sectionId) ? SECTIONS[sectionId] : null;
  if (!unit?.ready || !section) return NOT_FOUND;
  const [data] = await Promise.all([loadSection(unitId, sectionId), ready]);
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
