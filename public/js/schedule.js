// Spaced repetition. A card moves up one box each time you know it, and waits longer.
// A card you miss goes back to the start.
const DAYS_TO_WAIT = [0, 1, 3, 7, 14, 30];

// Days are counted in local time, so a card is due from midnight.
export const dayNumber = (date = new Date()) =>
  Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);

export const isDue = (card, today) => !card || card.due <= today;

export function nextReview(card, knewIt, today) {
  const box = knewIt ? Math.min((card?.box ?? 0) + 1, DAYS_TO_WAIT.length - 1) : 0;
  return { box, due: today + DAYS_TO_WAIT[box] };
}
