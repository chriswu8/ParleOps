import { articleLinks } from '../articles.js';
import { h, tiedFrench, withFrench } from '../dom.js';
import { exampleLine } from '../example-line.js';
import { explanationFor, meaning, mistake, scene, wordByWord } from '../explanations.js';
import { lessonLink } from '../lesson-link.js';
import { readAloud } from '../read-aloud.js';
import { sayIt } from '../say-it.js';
import { slug } from '../slug.js';

const byName = (a, b) => a.fr.localeCompare(b.fr, 'fr');

export function renderExpressionList(expressions) {
  const rows = [...expressions].sort(byName).map(({ fr, en }) => ({
    key: slug(`${fr} ${en}`),
    node: h(
      'li',
      {},
      h(
        'a',
        { class: 'expression-row', href: `#/expressions/${slug(fr)}` },
        h('span', { lang: 'fr', class: 'fr' }, fr),
        h('span', { class: 'en' }, en),
      ),
    ),
  }));
  const count = h('p', { class: 'count', role: 'status' }, `${rows.length} expressions`);
  // Comparing slugs means nobody needs to type the accents.
  const search = (event) => {
    const wanted = slug(event.target.value);
    let shown = 0;
    for (const { key, node } of rows) {
      node.hidden = !key.includes(wanted);
      if (!node.hidden) shown += 1;
    }
    count.textContent = shown === 1 ? '1 expression' : `${shown} expressions`;
  };
  return [
    h('h1', {}, 'Expressions'),
    h('p', { class: 'lead' }, 'What the words say, what people really mean, and when to say it.'),
    h(
      'label',
      { class: 'search' },
      'Search in French or English',
      h('input', { type: 'search', autocomplete: 'off', oninput: search }),
    ),
    count,
    h('ul', { class: 'expression-list' }, rows.map(({ node }) => node)),
  ];
}

const part = (title, ...content) => h('section', {}, h('h2', {}, title), content);

// form is the entry in the word list, when there is one. It has the pronunciation.
export function renderExpression({ fr, en, clip, audio, examples, lesson }, form) {
  const about = explanationFor(fr);
  const line = { fr, clip: clip ?? form?.clip, audio: audio ?? form?.audio };
  const play = readAloud(line);
  play.classList.add('is-strong', 'is-large');
  const sentences = about.example ? [...examples, about.example] : examples;
  const links = articleLinks(about.articles);
  return h(
    'article',
    { class: 'expression-page' },
    h('p', { class: 'unit-label' }, h('a', { href: '#/expressions' }, '← All expressions')),
    h(
      'div',
      { class: 'expression-head' },
      h(
        'div',
        {},
        h('h1', { lang: 'fr' }, tiedFrench(fr, form?.ipa)),
        form
          ? h(
              'p',
              {},
              h('span', { class: 'ipa' }, `/${form.ipa}/`),
              h('span', { class: 'say' }, form.say),
            )
          : null,
      ),
      play,
    ),
    meaning(en, about),
    h(
      'div',
      { class: 'expression-layout' },
      h(
        'div',
        {},
        part('Say it', sayIt(line)),
        about.meaning || about.words
          ? part(
              'What it means',
              about.meaning ? h('p', {}, withFrench(about.meaning)) : null,
              about.words ? wordByWord(about.words) : null,
            )
          : null,
        about.scene ? part('In real life', scene(about.scene)) : null,
        about.usage ? part('When to use it', h('p', {}, withFrench(about.usage))) : null,
        part('Examples', h('ul', { class: 'examples' }, sentences.map(exampleLine))),
      ),
      h(
        'aside',
        {},
        about.mistake ? mistake(about.mistake) : null,
        links ? part('Understand it better', links) : null,
        lesson ? part('Learn it in the course', lessonLink(lesson)) : null,
      ),
    ),
  );
}
