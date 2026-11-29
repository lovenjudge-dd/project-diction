# Project Diction (draft)

AI-powered English dictionary: meaning, IPA, audio, morphology, semantics, variations, reference, example sentence, plus idioms, pronunciation practice and a 5-question quiz.

## Files
- `public/` – the website (index.html, style.css, app.js, data.js)
- `public/data.js` – the 12 verified words and 8 idioms (edit here to add more)
- `netlify/functions/ai.mjs` – calls Google Gemini (keeps the API key hidden)
- `netlify.toml` – tells Netlify what to publish

## Deploy (GitHub + Netlify)
1. Create a GitHub repo (e.g. `project-diction`) → **Add file → Upload files** → upload everything in this folder (keep the folder structure).
2. Netlify → **Add new project → Import an existing project → GitHub** → pick the repo → **Deploy**.
3. Get a free key at **aistudio.google.com** → *Get API key*.
4. Netlify → **Project configuration → Environment variables → Add variable**
   - Key: `GEMINI_API_KEY`  Value: *(your key)*
5. **Deploys → Trigger deploy** so the key takes effect.

Never put the key in the code or share it in chat.

## How it works
- Featured words/idioms → shown instantly from `data.js` (labelled **Verified**).
- Any other word → Free Dictionary API (IPA, audio, meaning, example) + Gemini (morphology, semantics, variations). AI fields are labelled **AI**.
- If AI is down or the limit is reached, the site still works with dictionary data and the featured words.
- Optional env var `GEMINI_MODEL` to change the model (default `gemini-flash-latest`).
