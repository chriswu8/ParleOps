// An example sentence whose fixed expressions can be clicked.
import { frenchSentence } from './french-sentence.js';
import { exampleRow } from './read-aloud.js';

export const exampleLine = (item) => exampleRow(item, frenchSentence(item.fr));
