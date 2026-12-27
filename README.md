# Project Diction

A free English dictionary site. For each word it shows the meaning, IPA, audio, word formation process (morphology), semantics, variations, an example sentence and references. There's also an idioms page, pronunciation practice and a 5 question quiz.

Plain HTML, CSS and JS with no build step. Everything the site needs is in `public/`.

## Data

None of these need an API key.

- Free Dictionary API: meaning, IPA, recorded audio, examples
- Wiktionary: IPA and etymology (used to get the word formation process)
- Datamuse: synonyms, antonyms, broader terms, rhymes, related forms, autocomplete and "did you mean"
- `public/data.js`: 12 featured words and 8 idioms, add more there

## Running locally

Serve the `public` folder with any static server, for example:

```
python3 -m http.server -d public
```

## Deploy

The site is on Netlify and publishes the `public/` folder. Every push to `main` deploys.

## Gemini (turned off)

`AI_ENABLED` is set to `false` in `public/app.js`. To turn it back on, set it to `true`, restore `netlify/functions/ai.mjs` from git history and add `GEMINI_API_KEY` in Netlify.
