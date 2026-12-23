import { prepareArticles } from './articles.js';
import { renderAudioControls } from './audio-controls.js';
import { loadArticles, loadEar, loadExpressions, loadSection, loadUnits } from './data.js';
import { h } from './dom.js';
import { closeTip } from './expression-tip.js';
import { prepareExplanations } from './explanations.js';
import { prepareExpressions } from './french-sentence.js';
import { stop } from './player.js';
import { hasStarted, savePlace } from './progress.js';
import { cancelRecording } from './recorder.js';
import { slug } from './slug.js';
import { renderArticle, renderArticleList } from './views/articles.js';
import { renderCourse } from './views/course.js';
import { renderDialogue } from './views/dialogue.js';
import { renderEar } from './views/ear.js';
import { renderExpression, renderExpressionList } from './views/expressions.js';
import { renderGrammar } from './views/grammar.js';
import { renderLab } from './views/lab.js';
import { renderLanding } from './views/landing.js';
import { renderPractice } from './views/practice.js';
import { renderReview } from './views/review.js';
import { renderNextStep, renderUnitHeader } from './views/unit-header.js';
import { renderVocabulary } from './views/vocabulary.js';

// The six steps of a unit. The keys are file names and addresses, so they stay as they are.
const SECTIONS = {
  dialogue: { title: 'Listen', about: 'The dialogue', render: renderDialogue },
  vocabulary: { title: 'Words', about: 'Vocabulary, out loud', render: renderVocabulary },
  grammar: { title: 'Grammar', about: 'Rules and expressions', render: renderGrammar },
  practice: { title: 'Speak', about: 'Repeat, listen, fill in', render: renderPractice },
  writing: { title: 'Write', about: 'Copy and rewrite', render: renderPractice },
  memory: { title: 'Remember', about: 'Cards and tables', render: renderPractice },
};

const view = document.querySelector('#view');
const bar = document.querySelector('#audio-bar');
const barSlot = document.querySelector('#audio-slot');
const siteLinks = [...document.querySelectorAll('#site-links a')];
const ready = Promise.all([prepareExpressions(), prepareExplanations(), prepareArticles()]);
let navigation = 0;

const NOT_FOUND = { title: 'Not found', content: [h('p', {}, 'That page does not exist yet.')] };
const titled = (title) => `${title} | ParleOps`;

// #/articles lists the articles and #/articles/chez opens one.
async function buildArticlePage(name) {
  const [{ articles }] = await Promise.all([loadArticles(), ready]);
  if (!name) return { title: titled('Articles'), content: renderArticleList(articles) };
  const article = articles.find((item) => item.slug === name);
  if (!article) return NOT_FOUND;
  return { title: titled(article.title), content: renderArticle(article, articles), hasAudio: true };
}

// The word list has the pronunciation of an expression. Some lessons link to a note instead.
async function findForm({ fr, lesson = '' }) {
  const [unitId, section] = lesson.split('/');
  if (section !== 'vocabulary') return undefined;
  const { categories } = await loadSection(unitId, section);
  return categories
    .flatMap(({ words }) => words)
    .flatMap(({ forms }) => forms)
    .find((form) => slug(form.fr) === slug(fr));
}

// #/expressions lists the expressions and #/expressions/etre-aux-anges opens one.
async function buildExpressionPage(name) {
  const [{ expressions }] = await Promise.all([loadExpressions(), ready]);
  if (!name) return { title: titled('Expressions'), content: renderExpressionList(expressions) };
  const expression = expressions.find(({ fr }) => slug(fr) === name);
  if (!expression) return NOT_FOUND;
  const form = await findForm(expression);
  return { title: titled(expression.fr), content: [renderExpression(expression, form)], hasAudio: true };
}

async function buildReviewPage(units) {
  const files = units.filter((unit) => unit.ready).map(({ id }) => loadSection(id, 'memory'));
  return { title: titled('Review'), content: renderReview(await Promise.all(files)), hasAudio: true };
}

// Routes look like #/unit-01/dialogue, or #/unit-02/vocabulary/avoir-faim for one word.
async function buildUnitPage(units, unitId, sectionId = 'dialogue', item) {
  const unit = units.find(({ id }) => id === unitId);
  const section = Object.hasOwn(SECTIONS, sectionId) ? SECTIONS[sectionId] : null;
  if (!unit?.ready || !section) return NOT_FOUND;
  const [data] = await Promise.all([loadSection(unitId, sectionId), ready]);
  const targetId = item && `item-${item}`;
  const nextUnit = units.find(({ number, ready: open }) => open && number === unit.number + 1);
  const rendered = section.render(data, targetId);
  const { content, bar: barContent } = Array.isArray(rendered) ? { content: rendered } : rendered;
  return {
    title: titled(`${section.title}, Unit ${unit.number}`),
    content: [
      renderUnitHeader(unit, SECTIONS, sectionId),
      ...content,
      renderNextStep(unit, SECTIONS, sectionId, nextUnit),
    ],
    bar: barContent,
    hasAudio: true,
    targetId,
    // A link to one word opens in a new tab, so it does not move the learner's place.
    place: item ? null : [unitId, sectionId],
  };
}

// The front page is for new visitors. Once a lesson has been opened, home is the course.
// #/welcome always shows the front page.
async function buildPage(hash) {
  const [page, ...rest] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'articles') return buildArticlePage(rest[0]);
  if (page === 'expressions') return buildExpressionPage(rest[0]);
  if (page === 'ear') {
    return { title: titled('Tu or tout?'), content: renderEar(await loadEar()), hasAudio: true, nav: 'course' };
  }
  if (page === 'lab') return { title: titled('Scorer test'), content: renderLab(await loadEar()) };
  if (page === 'welcome' || (!page && !hasStarted())) {
    return { title: 'ParleOps: a French course you do out loud', content: renderLanding(), layout: 'landing' };
  }
  const { units } = await loadUnits();
  if (!page || page === 'course') {
    return { title: titled('Course'), content: renderCourse(units, SECTIONS), nav: 'course' };
  }
  if (page === 'review') return buildReviewPage(units);
  return { nav: 'course', ...(await buildUnitPage(units, page, ...rest)) };
}

function showNavigation(name) {
  for (const link of siteLinks) {
    if (link.hash === `#/${name}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

async function navigate() {
  stop();
  cancelRecording();
  closeTip();
  navigation += 1;
  const mine = navigation;
  const { hash } = window.location;
  let page;
  try {
    page = await buildPage(hash);
  } catch (error) {
    page = { title: 'ParleOps', content: [h('p', { role: 'alert' }, error.message)] };
  }
  if (mine !== navigation) return;
  document.title = page.title;
  if (page.place) savePlace(...page.place);
  showNavigation(page.nav ?? hash.split('/')[1]);
  bar.hidden = !page.hasAudio;
  barSlot.replaceChildren(...[page.bar].filter(Boolean));
  view.className = page.layout ?? '';
  view.replaceChildren(...page.content);
  const target = page.targetId && document.getElementById(page.targetId);
  target?.classList.add('is-target');
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

renderAudioControls(document.querySelector('#audio-controls'));
window.addEventListener('hashchange', navigate);
navigate();
