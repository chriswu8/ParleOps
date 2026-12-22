# ParleOps

A small French pronunciation course. Every French line, word and example has a
Read Aloud button, with two slower speeds for shadowing.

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

## Layout

| Path | Contents |
| --- | --- |
| `public/data/units.json` | The list of units |
| `public/data/unit-01/` | One JSON file for each section of the unit |
| `public/data/expressions.json` | Fixed expressions that open a tip when clicked |
| `public/js/player.js` | Plays a recording, or falls back to text to speech |
| `public/js/voices.js` | Picks a French voice by gender and accent |
| `public/js/views/` | One file for each page |
| `public/js/exercises/` | One file for each type of exercise |
| `tools/` | Development server and audio scripts |

## Add a unit

1. Create `public/data/unit-NN/` with `dialogue.json`, `vocabulary.json`,
   `grammar.json` and `practice.json`. Use Unit 1 as the model.
   Set `"extra": true` on a vocabulary group to put it under "More words", where
   it stays closed until someone opens it.
2. Link sentences to recordings with
   `node tools/link-audio.mjs "C:\path\to\Voice Recordings"`. It matches on the
   exact sentence in `Transcript.txt`.
3. Run `sync-audio.mjs` again to copy the new recordings.
4. Set `"ready": true` for the unit in `units.json`.
5. Run `npm test`.

## Add a fixed expression

Add an entry to `public/data/expressions.json`. The app then underlines it in every
dialogue, example and speaking drill.

- `match` lists the patterns to look for. `{avoir}` stands for any form of that
  verb, as listed under `verbs`, and `{refl}` stands for me, te, se and so on.
- `lesson` is optional. `unit-02/vocabulary/avoir-faim` links to that word, and the
  last part is the word or title in lowercase with hyphens. `npm test` checks that
  the link works.
- If two expressions start at the same word, the one listed first wins.
