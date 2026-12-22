// The supporting articles, and links to them.
import { loadArticles } from './data.js';
import { h } from './dom.js';

let titles = new Map();

// Pages still work without the articles, so a failed load is only logged.
export async function prepareArticles() {
  try {
    const { articles } = await loadArticles();
    titles = new Map(articles.map(({ slug, title }) => [slug, title]));
  } catch (error) {
    console.error(error);
  }
}

// One link for each article, in a new tab so the lesson stays where it is.
export function articleLinks(slugs = []) {
  const known = slugs.filter((slug) => titles.has(slug));
  if (known.length === 0) return null;
  return h(
    'ul',
    { class: 'article-links' },
    known.map((slug) =>
      h(
        'li',
        {},
        h(
          'a',
          { href: `#/articles/${slug}`, target: '_blank', rel: 'noopener' },
          `Read: ${titles.get(slug)} (new tab)`,
        ),
      ),
    ),
  );
}
