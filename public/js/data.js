const cache = new Map();

// French puts a space before ? ! : ; and inside « ». Making it a no-break space
// keeps the mark from landing alone on the next line.
function keepTogether(key, value) {
  if (typeof value !== 'string') return value;
  return value.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0');
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
  return JSON.parse(await response.text(), keepTogether);
}

function load(path) {
  if (!cache.has(path)) {
    const request = fetchJson(path);
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return cache.get(path);
}

export const loadUnits = () => load('data/units.json');
export const loadExpressions = () => load('data/expressions.json');
export const loadExplanations = () => load('data/explanations.json');
export const loadArticles = () => load('data/articles.json');
export const loadEar = () => load('data/ear.json');
export const loadSection = (unitId, section) => load(`data/${unitId}/${section}.json`);
