// Finds where two written words are said as one. In the phonetic spelling, ‿ joins them.

// "Comment allez-vous" with "kɔmɑ̃t‿alevu" gives
// [{ text: 'Commen' }, { text: 't a', tied: true }, { text: 'llez-vous' }].
// The text comes back whole when the words and the sounds cannot be matched up.
export function splitLiaisons(text, ipa) {
  const whole = [{ text }];
  if (!ipa?.includes('‿')) return whole;
  const sounds = ipa.split(/[ ‿]/);
  // The space before ? or ! is not a gap between words.
  const gaps = [/[ \u00a0](?![?!:;»])/g, /[ \u00a0-](?![?!:;»])/g]
    .map((pattern) => [...text.matchAll(pattern)].map(({ index }) => index))
    .find((found) => found.length === sounds.length - 1);
  if (!gaps) return whole;

  const joints = [...ipa.matchAll(/[ ‿]/g)].map(([mark]) => mark === '‿');
  const parts = [];
  let end = 0;
  gaps.forEach((gap, index) => {
    // A one-letter word between two joints can only belong to the first of them.
    if (!joints[index] || gap - 1 < end) return;
    if (gap - 1 > end) parts.push({ text: text.slice(end, gap - 1) });
    parts.push({ text: text.slice(gap - 1, gap + 2), tied: true });
    end = gap + 2;
  });
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}
