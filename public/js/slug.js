// Turns a title or word into the id used in links: "1. Être à l’heure" gives "etre-a-l-heure".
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
