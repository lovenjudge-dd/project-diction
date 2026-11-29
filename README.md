# Project Diction

A free English dictionary: meaning, IPA, audio, morphology (word formation process), semantics, variations, reference and example sentence, plus idioms, pronunciation practice and a 5-question quiz.

## Data sources (free, no API key)
- **Free Dictionary API** – meaning, IPA, recorded audio, examples
- **Wiktionary** – IPA and etymology → word formation process
- **Datamuse** – synonyms, antonyms, broader terms, rhymes, related forms, autocomplete, "Did you mean"
- **public/data.js** – 12 verified featured words and 8 idioms (edit to add more)

## Deploy
Connected to Netlify: every push to `main` deploys automatically. Netlify publishes the `public/` folder.

## AI (optional, currently off)
`AI_ENABLED = false` in `public/app.js`. To bring Gemini back, set it to `true`, restore `netlify/functions/ai.mjs` from git history, and add `GEMINI_API_KEY` in Netlify.
