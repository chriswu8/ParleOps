// Finds fixed expressions inside French sentences.
// In a match pattern, {avoir} stands for any form of that verb and {refl} for
// me, te, se and so on. The rest is a normal regular expression.
const REFLEXIVE = '(?:(?:me|te|se|nous|vous) |[mts]’)(?:(?:suis|es|est|sommes|êtes|sont) )?';
const PRONOUN = '(?:-(?:je|tu|il|elle|on|nous|vous|ils|elles|moi|toi|lui|leur|le|la|les))?';
const ADVERBS =
  '(?: (?:pas|plus|jamais|très|trop|si|vraiment|toujours|souvent|encore|déjà|bien|un peu|aussi|tous))*';

function expand(pattern, verbs) {
  return pattern.replace(/\{([^\d}][^}]*)\}/g, (whole, name) => {
    if (name === 'refl') return REFLEXIVE;
    if (!Object.hasOwn(verbs, name)) return whole; // \p{L} is not a verb.
    return `(?:${verbs[name].replaceAll(' ', '|')})${PRONOUN}${ADVERBS}`;
  });
}

// Returns a function that splits a sentence into { text, expression } parts.
// When two expressions start at the same word, the one listed first wins.
export function createMatcher({ verbs, expressions }) {
  const groups = expressions.map(
    ({ match }) => `(${match.map((pattern) => expand(pattern, verbs)).join('|')})`,
  );
  // Whole words only. A match may also end in an apostrophe, as in bien qu’il.
  const finder = new RegExp(
    `(?<![\\p{L}-])(?:${groups.join('|')})(?:(?<=’)|(?!\\p{L}))`,
    'gu',
  );

  return (sentence) => {
    const parts = [];
    let end = 0;
    for (const found of sentence.toLowerCase().matchAll(finder)) {
      if (found.index > end) parts.push({ text: sentence.slice(end, found.index) });
      const index = found.findIndex((group, position) => position > 0 && group !== undefined);
      const next = found.index + found[0].length;
      parts.push({ text: sentence.slice(found.index, next), expression: expressions[index - 1] });
      end = next;
    }
    if (end < sentence.length) parts.push({ text: sentence.slice(end) });
    return parts;
  };
}
