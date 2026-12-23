// Finds the places in a French sentence where a liaison has to be made.
// It covers the liaisons that every careful speaker makes, plus "c’est" before a vowel,
// which the lessons always teach with its t. Optional ones are left out.

const words = (list) => new Set(list.trim().split(/\s+/));

// An h or a vowel letter that blocks liaison and elision.
const NO_LINK = words(`
  hall halte hamac hamburger hamburgers hamster handicap handicapé hanche hanches hareng haricot haricots
  hasard hasards hâte hausse haut haute hautes hauts hauteur hein hérisson hernie héros heurter
  hibou hiboux hic hip hockey hollandais hollandaise hollande homard homards hongrie hongrois honte
  honteux hop hors hot-dog hot-dogs houle housse huit huitaine huitième hurler hurlement hurle hutte
  onze onzième oui ouh ouah ouf ouistiti ouistitis euh eh ah oh hé ho hum un-huitième uhlan
`);
// Y starts a consonant sound, as in yoga, except in these.
const Y_LINKS = words('y yeux yves yvonne yvette ypres');

// Words that never belong to the group that the word before them opens.
const NEW_GROUP = words('et ou où à au aux avec avant après aussi alors ensemble ici aujourd’hui hier est était étaient ont a ai as avait entre afin or');
const NOT_VERBS = words('et ou où à au aux un une avec avant après aussi alors ensemble ici aujourd’hui hier entre afin or autres');

const Z_BEFORE_NOUN = words(`
  les des ces mes tes ses nos vos leurs aux quels quelles certains certaines plusieurs quelques divers diverses
  deux trois six dix cents vingts différents différentes
  petits petites grands grandes gros grosses bons bonnes mauvais mauvaises vieux vieilles beaux belles nouveaux
  nouvelles jeunes autres premiers premières derniers dernières longs longues jolis jolies anciens anciennes
  meilleurs meilleures nombreux nombreuses prochains prochaines faux
`);
const N_BEFORE_NOUN = words('un mon ton son aucun');
const T_BEFORE_NOUN = words('petit grand second vingt cent');
// The vowel stops being nasal here: bon ami sounds like bonne amie.
const OPEN_N_BEFORE_NOUN = words('bon ancien prochain certain moyen plein vilain');
const R_BEFORE_NOUN = words('premier dernier');
const NOUN_AFTER_MIEN = words('le la les du un ce');

const SUBJECTS_Z = words('nous vous ils elles');
const STRONG_PRONOUN_AFTER = words('chez avec pour de à sans entre sur sous par selon devant derrière contre envers chacun');
const PREPOSITIONS_Z = words('dans chez sans sous très');
const INVERTED = words('il ils elle elles on');
const AFTER_BIEN = words('entendu aimé aimée aimés élevé élevée organisé organisée habillé habillée équipé équipée installé installée');
const AFTER_TOUT_A = words('fait coup');
const QUAND_LINKS = words('il ils elle elles on un une est-ce');

// Pairs that are always linked, whatever the rules above say.
const FIXED = new Map(Object.entries({
  'comment allez': 't', 'accent aigu': 't', 'avant hier': 't', 'peut être': 't', 'petit à': 't', 'mot à': 't',
  'pot au': 't', 'pied à': 't', 'états unis': 'z', 'champs élysées': 'z', 'temps en': 'z', 'plus en': 'z',
  'moins en': 'z', 'dix huit': 'z', 'vingt huit': 't', 'nations unies': 'z', 'moyen âge': 'N', 'arc en': 'k',
  'bien être': 'n', 'pas à': 'z', 'tout autour': 't', 'tout attaché': 't', 'tout entier': 't', 'tout autre': 't',
  'neuf heures': 'v', 'neuf ans': 'v', 'jeux olympiques': 'z', 'tout un': 't',
  // Optional, but the lessons write these with the liaison, so the voice makes it too.
  'pas encore': 'z', 'pas un': 'z', 'mais agréable': 'z', 'est entré': 't', 'est égal': 't', 'ont été': 't', 'sommes allés': 'z',
}));

// "J’en ai un" gives J’en, ai, un. Each word knows what stands between it and the next.
export function splitWords(text) {
  const found = [...text.matchAll(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu)];
  return found.map((match, index) => {
    const end = match.index + match[0].length;
    const full = match[0].toLowerCase().replaceAll("'", '’').normalize('NFC');
    const whole = full.startsWith('aujourd’') || full.startsWith('quelqu’') || full.startsWith('presqu’');
    return {
      text: match[0],
      full,
      // The word without its elided front: en in J’en.
      word: whole ? full : full.slice(full.lastIndexOf('’') + 1),
      start: match.index,
      end,
      gap: index + 1 < found.length ? text.slice(end, found[index + 1].index) : null,
    };
  });
}

function startsWithVowel({ full }) {
  if (NO_LINK.has(full)) return false;
  if (full.startsWith('y')) return Y_LINKS.has(full);
  return /^[aeiouhœæ]/.test(full.normalize('NFD'));
}

// The consonant that has to link words[i] to words[i + 1], or '' for none.
function consonant(list, i) {
  const [before, left, right, after] = [list[i - 1], list[i], list[i + 1], list[i + 2]];
  if (!right || !/^[ \u00a0-]$/.test(left.gap)) return '';
  const { word } = left;
  const next = right.full;
  const pair = `${word} ${next}`;
  const hyphen = left.gap === '-';
  const afterHyphen = before?.gap === '-';
  if (FIXED.has(pair)) {
    if (pair === 'pas à' && after?.word !== 'pas') return '';
    if (pair === 'mot à' && after?.word !== 'mot') return '';
    if (pair === 'petit à' && after?.word !== 'petit') return '';
    if (pair === 'temps en' && after?.word !== 'temps') return '';
    if (pair === 'peut être' && !hyphen) return '';
    if (pair === 'comment allez' && after?.word !== 'vous') return '';
    if (/^(plus|moins) en$/.test(pair) && after?.word !== word) return '';
    return FIXED.get(pair);
  }
  if (!startsWithVowel(right)) return '';

  if (hyphen) {
    if (INVERTED.has(next)) return /[td]$/.test(word) && word !== 't' ? 't' : '';
    if (next === 'y' || next === 'en') return /[sz]$/.test(word) ? 'z' : '';
    if (word === 'est' && next === 'à') return 't';
    if (word === 'à') return '';
    return ['les', 'des', 'sous', 'sans'].includes(word) ? 'z' : '';
  }

  const newGroup = NEW_GROUP.has(next);
  const noun = !newGroup && !['en', 'il', 'elle', 'on', 'ils', 'elles', 'y'].includes(next);
  if (SUBJECTS_Z.has(word)) {
    // Pour vous aider links, avec vous en ville does not.
    const strong = afterHyphen || (STRONG_PRONOUN_AFTER.has(before?.word) && !/(er|ir|re)$/.test(next));
    return strong || NOT_VERBS.has(next) ? '' : 'z';
  }
  if (word === 'on') return afterHyphen || NOT_VERBS.has(next) ? '' : 'n';
  if (word === 'en') return afterHyphen || ['et', 'ou'].includes(next) ? '' : 'n';
  if (word === 'les') return afterHyphen || (NEW_GROUP.has(next) && !['ai', 'as', 'a', 'ont', 'avait'].includes(next)) ? '' : 'z';
  if (PREPOSITIONS_Z.has(word)) return ['et', 'ou'].includes(next) ? '' : 'z';
  if (left.full === 'c’est') return ['et', 'ou'].includes(next) ? '' : 't';
  if (word === 'quant') return 't';
  if (word === 'quand') return QUAND_LINKS.has(right.word) || next === 'est' && right.gap === '-' ? 't' : '';
  if (word === 'plus') return noun && !list.slice(0, i).some(({ full }) => /^(ne$|n’)/.test(full)) ? 'z' : '';
  if (word === 'bien') return AFTER_BIEN.has(next) ? 'n' : '';
  if (word === 'tout') {
    if (next === 'à') return AFTER_TOUT_A.has(after?.word) || after?.full === 'l’heure' ? 't' : '';
    return next === 'au' && ['long', 'bout', 'fond', 'plus', 'moins', 'début'].includes(after?.word) ? 't' : '';
  }
  if (!noun) return '';
  if (Z_BEFORE_NOUN.has(word)) return 'z';
  if (N_BEFORE_NOUN.has(word)) {
    const isNoun = word !== 'un' && before && NOUN_AFTER_MIEN.has(before.word);
    return isNoun || left.full === 'l’un' ? '' : 'n';
  }
  if (T_BEFORE_NOUN.has(word)) return ['un', 'une'].includes(next) ? '' : 't';
  if (OPEN_N_BEFORE_NOUN.has(word)) return 'N';
  if (R_BEFORE_NOUN.has(word)) return 'r';
  return '';
}

// [{ left, right, sound }] with the positions of the two words in splitWords(text).
// sound is z, n, t, v, k, or N and r when the vowel changes too, as in bon ami and premier étage.
export function requiredLiaisons(text) {
  const list = splitWords(text);
  return list.flatMap((_, i) => {
    const sound = consonant(list, i);
    return sound ? [{ left: i, right: i + 1, sound }] : [];
  });
}
