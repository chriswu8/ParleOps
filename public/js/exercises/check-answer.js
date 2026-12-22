// Compares a typed answer. Returns "correct", "accent" or "wrong".
const tidy = (text) =>
  text.normalize('NFC').trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');

const withoutAccents = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function checkAnswer(typed, answer) {
  const given = tidy(typed);
  const expected = tidy(answer);
  if (given === expected) return 'correct';
  return withoutAccents(given) === withoutAccents(expected) ? 'accent' : 'wrong';
}
