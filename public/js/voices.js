// Browsers do not say whether a voice is male or female, so this goes by name.
// Names come from https://github.com/readium/speech (json/fr.json).
const MALE = ['antoine', 'claude', 'fabrice', 'gerard', 'henri', 'jean', 'nicolas', 'paul', 'remy', 'thierry', 'thomas'];
const FEMALE = ['amelie', 'ariane', 'aude', 'audrey', 'aurelie', 'caroline', 'chantal', 'charline', 'denise', 'eloise', 'hortense', 'julie', 'marie', 'sylvie', 'vivienne'];
const MALE_IDS = /google francais [35]\b|fr-ca-x-ca[bd]/;
const FEMALE_IDS = /google francais/;

// Lowercase without accents, so "Rémy" and "remy" are the same.
function normalize(name) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function voiceGender({ name }) {
  const plain = normalize(name);
  const words = plain.replaceAll('multilingual', '').split(/[^a-z]+/);
  if (MALE_IDS.test(plain) || words.some((word) => MALE.includes(word))) return 'male';
  if (FEMALE_IDS.test(plain) || words.some((word) => FEMALE.includes(word))) return 'female';
  return 'unknown';
}

// The best French voice: the right gender first, then the chosen accent.
export function pickVoice(voices, lang, gender) {
  const language = (voice) => voice.lang.replace('_', '-').toLowerCase();
  const score = (voice) => {
    const accent = language(voice) === lang.toLowerCase() ? 1 : 0;
    if (!gender) return accent;
    const found = voiceGender(voice);
    if (found === gender) return accent + 4;
    return found === 'unknown' ? accent + 2 : accent;
  };
  return voices
    .filter((voice) => language(voice).startsWith('fr'))
    .reduce((best, voice) => (best && score(best) >= score(voice) ? best : voice), undefined);
}
