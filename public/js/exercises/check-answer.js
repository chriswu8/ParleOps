// Compares a typed answer. Returns "correct", "accent" or "wrong".
const tidy = (text) =>
  text.normalize('NFC').trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');

// Many keyboards have no œ, so oe is treated like a missing accent.
const withoutAccents = (text) =>
  text.replaceAll('œ', 'oe').normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function checkAnswer(typed, answer) {
  const given = tidy(typed);
  const expected = tidy(answer);
  if (given === expected) return 'correct';
  return withoutAccents(given) === withoutAccents(expected) ? 'accent' : 'wrong';
}
