// Links to one word or note look like #/unit-02/vocabulary/avoir-faim.
// slug("1. Être à l’heure") gives "etre-a-l-heure".
export function slug(text) {
  return text
    .replace(/^\d+\. /, '')
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// The element id of a word or note on its page.
export const itemId = (text) => `item-${slug(text)}`;
