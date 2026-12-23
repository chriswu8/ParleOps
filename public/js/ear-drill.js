// Chooses what to play in the ear drill, and keeps count.
export const ROUND = 12;

function shuffle(list, random) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

// Half the questions have each vowel, every pair comes up, and the voice changes each time.
export function makeRound(pairs, random = Math.random) {
  const sides = shuffle(Array.from({ length: ROUND }, (_, i) => (i % 2 ? 'front' : 'back')), random);
  const order = [];
  while (order.length < ROUND) {
    const next = shuffle(pairs, random);
    if (next[0] === order.at(-1)) next.reverse();
    order.push(...next);
  }
  let last = null;
  return sides.map((side, index) => {
    const pair = order[index];
    const voices = pair.voices.filter((voice) => voice !== last);
    last = voices[Math.floor(random() * voices.length)];
    return { pair, side, voice: last };
  });
}

export const earSound = (voice, word) => `ear/${voice}-${word.fr}.mp3`;

// The pair that was missed most, or null. Answers are {question, correct}.
export function hardestPair(answers) {
  const missed = new Map();
  for (const { question, correct } of answers) {
    if (!correct) missed.set(question.pair, (missed.get(question.pair) ?? 0) + 1);
  }
  return [...missed].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
