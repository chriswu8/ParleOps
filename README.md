# ParleOps

A French course you do out loud. Every French line, word and example has a Read
Aloud button, with two slower speeds for shadowing. You can record yourself saying
a line and compare the two.

The app is plain HTML, CSS and JavaScript in `public/`. There is no build step,
no database and no package to install, so any static file server can host it.

## Run it

You need Node 20 or later.

```
npm start
```

Open http://localhost:8080. Set `PORT` to use another port.

## Add the recordings

The course recordings are copyrighted, so git ignores them. Copy the ones the
lessons use into `public/audio`:

```
node tools/sync-audio.mjs "C:\path\to\Voice Recordings"
```

Without them, the app reads everything with the browser's French voice.

## Voices

Each dialogue lists its `speakers` as `male` or `female`. The recordings all sound
like women, so men's lines use the browser's male French voice instead.
Microsoft Edge comes with male and female French voices. If a browser only has a
female one, the app lowers its pitch for men.

An example can also set `"voice": "male"` when the sentence is said by a man.

## Record and compare

The recorder uses the browser's microphone, which only works on `localhost` or an
`https` address. A recording stays in the page. It is never sent or saved, and it is
gone when you leave the page.

## Pages

| Address | Page |
| --- | --- |
| `#/` | The front page, or the course once a lesson has been opened |
| `#/welcome` | Always the front page |
| `#/course` | Where to continue, cards to review and all the units |
| `#/review` | Memory cards that are due, from every unit |
| `#/expressions` | Every fixed expression, with a page for each |
| `#/articles` | The supporting articles |
| `#/unit-01/dialogue` | One step of a unit |

The six steps of a unit are called Listen, Words, Grammar, Speak, Write and Remember.
Their files and addresses are `dialogue`, `vocabulary`, `grammar`, `practice`,
`writing` and `memory`.

## Design

The colours, fonts and sizes are at the top of `public/css/base.css`. Each colour is
named for its job: `--sound` is for anything you hear or say, `--main` for the one
filled button on a page, `--panel` for feature panels and `--warn` for "Watch out".
The fonts are Spectral, Schibsted Grotesk and Noto Sans. They are in `public/fonts`
with their open licences, so no page asks another site for anything.

## Layout

| Path | Contents |
| --- | --- |
| `public/data/units.json` | The list of units |
| `public/data/unit-01/` | One JSON file for each section of the unit |
| `public/data/expressions.json` | Fixed expressions that open a tip when clicked |
| `public/data/explanations.json` | What words and expressions really mean |
| `public/data/articles.json` | The supporting articles |
| `public/js/player.js` | Plays a recording, or falls back to text to speech |
| `public/js/recorder.js`, `say-it.js` | Record a line and compare it |
| `public/js/progress.js` | Remembers finished steps and where you stopped |
| `public/js/liaison.js` | Finds the letters that join two words |
| `public/js/voices.js` | Picks a French voice by gender and accent |
| `public/js/views/` | One file for each page |
| `public/js/exercises/` | One file for each type of exercise |
| `tools/` | Development server and audio scripts |

## Add a unit

1. Create `public/data/unit-NN/` with `dialogue.json`, `vocabulary.json`,
   `grammar.json`, `practice.json`, `writing.json` and `memory.json`. Use Unit 1 as
   the model.
   Set `"extra": true` on a vocabulary group to put it under "More words", where
   it stays closed until someone opens it.
2. Link sentences to recordings with
   `node tools/link-audio.mjs "C:\path\to\Voice Recordings"`. It matches on the
   exact sentence in `Transcript.txt`.
3. Run `sync-audio.mjs` again to copy the new recordings.
4. Set `"ready": true` for the unit in `units.json`.
5. Run `npm test`.

## Add writing and memory exercises

`practice.json`, `writing.json` and `memory.json` share one format: a list of
exercises with a `type`, a `title`, `instructions` and `items`. Any type works on
any of the three steps. Keep the sentences different from the dialogue.

| Type | Step | An item has |
| --- | --- | --- |
| `copy` | Write | `fr` to copy, then to write again from `en` |
| `gaps` | Write | A `prompt` with several `___`, and one `answers` and one `hints` entry for each |
| `rewrite` | Write | The sentence `from`, the `change` to make, and the answer in `fr` |
| `cards` | Remember | `fr` and `en`. Set `ask` on the exercise to `gender` (`fr` starts with un or une) or `phrase` |
| `table` | Remember | A `title`, `en`, and `rows` of a label and its answer |
| `fill` | Remember | One `___` in the `prompt`, its `answer` and a `hint` |

- `accept` on a rewrite lists other right answers, such as a feminine form.
- `"accents": true` makes a missing accent count as a mistake. Without it, the
  answer is accepted and the correct spelling is shown.
- Cards you know come back after 1, 3, 7, 14 and 30 days. The dates stay in the
  browser, and a card used in two units is only learned once.

## Add a fixed expression

Add an entry to `public/data/expressions.json`. The app then underlines it in every
dialogue, example and speaking drill.

- `match` lists the patterns to look for. `{avoir}` stands for any form of that
  verb, as listed under `verbs`, and `{refl}` stands for me, te, se and so on.
- `lesson` is optional. `unit-02/vocabulary/avoir-faim` links to that word, and the
  last part is the word or title in lowercase with hyphens. `npm test` checks that
  the link works.
- If two expressions start at the same word, the one listed first wins.

## Explain a word or expression

Add an entry to `public/data/explanations.json`. The key is the headword in
lowercase with hyphens. The word list and the expression tip both read it, so write
it once. Only `headword` and `meaning` are required, and the app shows only the
fields an entry has. Use `etre-aux-anges` as the model.

| Field | Contents |
| --- | --- |
| `literal` | What the words say. Leave it out when it matches the translation |
| `picture` | Emoji for the `literal` side and the `meaning` side |
| `meaning` | The real meaning in simple English |
| `words` | Each French word with its English |
| `usage`, `register` | When to use it, and `casual` when it is only for friends |
| `scene` | A `situation`, a few `lines`, and `why` the expression fits |
| `example` | One more sentence besides those in the lesson |
| `mistake` | What learners often get wrong |
| `articles` | Up to two article slugs |

Put asterisks around French words inside an English text: `Say *aux*, not *à les*.`

## Add an article

Add it to `public/data/articles.json`. Its page is `#/articles/<slug>`. Each block of
`body` has one key: `text`, `heading`, `list`, `table`, `examples` or `picture`.
To link to it, add the slug to `articles` on an explanation, a grammar point or a
vocabulary group.
