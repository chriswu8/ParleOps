// Compares a typed sentence with the accepted answers. Punctuation does not count.
import { checkAnswer } from './check-answer.js';

const toWords = (text) =>
  text.replace(/[.,;:!?…«»“”"()]/g, ' ').trim().split(/\s+/).filter(Boolean);

// How many words are right before the first mistake.
function wordsRight(typed, answer) {
  const wrong = answer.findIndex((word, index) => checkAnswer(typed[index] ?? '', word) === 'wrong');
  return wrong === -1 ? answer.length : wrong;
}

export function checkSentence(typed, answers) {
  const given = toWords(typed);
  const results = answers.map((answer) => {
    const expected = toWords(answer);
    return {
      answer,
      outcome: checkAnswer(given.join(' '), expected.join(' ')),
      right: given.slice(0, wordsRight(given, expected)).join(' '),
    };
  });
  return (
    results.find(({ outcome }) => outcome === 'correct') ??
    results.find(({ outcome }) => outcome === 'accent') ??
    results.reduce((best, result) => (result.right.length > best.right.length ? result : best))
  );
}
