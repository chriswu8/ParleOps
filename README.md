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

## Liaison clips

Text to speech guesses the liaisons and gets some wrong. One of them was the t in
*Comment allez-vous*, which the course recording leaves out too. So every line that
needs a liaison plays a clip from `public/clips` instead, and git keeps those.

`tools/liaison-rules.mjs` finds the liaisons a line needs. `tools/make-clips.py` writes
the sounds of the line with every one of them, gives the sounds to a voice, and measures
the result, because a voice can swallow a consonant it was given. `tools/clips.json`
lists each clip with its sounds. `npm test` fails when a line needs a clip and has none.

After adding or changing French text, run:

```
pip install "piper-tts[alignment]"
python tools/make-clips.py <folder of Piper voices>
node tools/link-clips.mjs
```

You also need ffmpeg and two [Piper](https://github.com/OHF-Voice/piper1-gpl) voices,
`fr_FR-siwis-medium` for women and `fr_FR-upmc-medium` (Pierre) for men. They speak
European French, so the Canada setting does not change the clips. The voices were made
from the [SIWIS database](https://datashare.is.ed.ac.uk/handle/10283/2353) (CC BY 4.0) and
the [UPMC Pierre data](https://github.com/marytts/upmc-pierre-data) (CC BY-SA 4.0).

## Ear drill

`#/ear` plays a word and asks which of two it was, such as *tu* or *tout*. The voice
changes with every word, because hearing many voices is what trains the ear. The pairs
are in `public/data/ear.json` and the sounds in `public/ear`.

`tools/make-ear.py` makes the sounds. It has each voice say each word 60 times, and keeps
a take only if two separate measurements agree on the vowel. After changing a pair, run:

```
pip install "piper-tts[alignment]" scipy
python tools/make-ear.py <folder of Piper voices>
```

It uses the two voices above, Jessica from the same UPMC set, and `fr_FR-gilles-low` (CC0).

## Scorer test page

`#/lab` tries to tell from a recording whether you said *tu* or *tout*. **Nothing links to
it, and it must stay out of the lessons until it has been tested on real people.** It runs
in the browser and sends nothing. So far it has only been tried on computer voices.

To test it, record words on that page and save the files. Have someone who speaks French
well remove the ones that were not said right. Then run
`node tools/score-vowels.mjs <folder>` to see how often the scorer agrees.

## Voices

Each dialogue lists its `speakers` as `male` or `female`. The recordings all sound
like women, so men's lines without a clip use the browser's male French voice instead.
Microsoft Edge comes with male and female French voices. If a browser only has a
female one, the app lowers its pitch for men.

An example can also set `"voice": "male"` when the sentence is said by a man.

## Record and compare

The recorder uses the browser's microphone, which only works on `localhost` or an
`https` address. A recording stays in the page. It is never sent or saved, and it is
gone when you leave the page.

It asks the browser to leave out its call filters (echo, noise and automatic volume), and
keeps every sample without compression, because filters and compression change the sounds
a learner wants to compare. It says so when a take is too quiet, too loud, too noisy or
too short. The example and the learner's voice are drawn on one time scale.

## Pages

| Address | Page |
| --- | --- |
| `#/` | Goes to the lesson: Unit 1 for a new learner, and otherwise the exact place where they stopped |
| `#/ear` | The ear drill: *tu* or *tout*? |
| `#/lab` | The scorer test page, which nothing links to |
| `#/course` | Where to continue, cards to review and all the units |
| `#/review` | Memory cards that are due, from every unit |
| `#/expressions` | Every fixed expression, with a page for each |
| `#/articles` | The supporting articles |
| `#/unit-01/dialogue` | One step of a unit |

The six steps of a unit are called Listen, Words, Grammar, Speak, Write and Remember.
Their files and addresses are `dialogue`, `vocabulary`, `grammar`, `practice`,
`writing` and `memory`.

There is no front page and no promotional text. The app opens on a lesson.

## Design

The colours, fonts and sizes are at the top of `public/css/base.css`. Each colour is
named for its job: `--sound` is for anything you hear or say, `--main` for the one
filled button on a page, `--panel` for feature panels and `--warn` for "Watch out".
The fonts are Spectral, Schibsted Grotesk and Noto Sans. They are in `public/fonts`
with their open licences, so no page asks another site for anything.

The logo is `public/logo.svg`. `public/favicon.svg` has wider bars, so they stay clear
at 32 px and below, and it turns light when the computer is in dark mode.

## Layout

| Path | Contents |
| --- | --- |
| `public/data/units.json` | The list of units |
| `public/data/unit-01/` | One JSON file for each section of the unit |
| `public/data/expressions.json` | Fixed expressions that open a tip when clicked |
| `public/data/explanations.json` | What words and expressions really mean |
| `public/data/articles.json` | The supporting articles |
| `public/clips/` | Sound files for the lines that need a liaison |
| `public/js/player.js` | Plays a clip or a recording, or falls back to text to speech |
| `public/js/recorder.js`, `say-it.js` | Record a line and compare it |
| `public/js/progress.js` | Remembers finished steps and the step you were on |
| `public/js/spots.js` | Remembers the line or exercise you were at inside a step |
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
5. Make the liaison clips, as described under Liaison clips.
6. Run `npm test`.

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
