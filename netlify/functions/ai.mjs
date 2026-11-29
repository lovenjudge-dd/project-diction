// Project Diction — AI helper (Netlify Function)
// The Gemini API key lives ONLY in Netlify: Project configuration → Environment variables → GEMINI_API_KEY
// Optional: GEMINI_MODEL (default: gemini-flash-latest)

// Tried in order until one works (model names change over time)
const MODELS = [process.env.GEMINI_MODEL, "gemini-flash-latest", "gemini-flash-lite-latest", "gemini-2.5-flash"].filter(Boolean);
const ENDPOINT = (m) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;

const PROCESSES =
  "compounding, blending, clipping, acronym, initialism, affixation (derivation), back-formation, conversion, borrowing, coinage, eponym, reduplication, or multiple processes";

function wordPrompt(word) {
  return `You are a linguistics assistant for a student English dictionary.
Analyze the English word or term: "${word}".
If it is not a real English word or term, return {"found": false}.
Otherwise return JSON with exactly these keys:
{
  "found": true,
  "word": "the word, correctly spelled",
  "partOfSpeech": "noun / verb / adjective ...",
  "ipa": "IPA in slashes, General American",
  "meaning": "clear meaning in 1-2 sentences",
  "morphology": {
    "process": "main word formation process — one of: ${PROCESSES}",
    "breakdown": "short explanation, e.g. 'back + burner' or 'un- (prefix) + happy + -ness (suffix)'"
  },
  "semantics": "1-2 sentences: semantic features, connotation, literal vs figurative use, related/opposite words",
  "variations": ["other forms, derived words, spellings, or related phrases (max 5)"],
  "example": "one natural example sentence using the word"
}
Be accurate. Do not invent sources or URLs.`;
}

function idiomPrompt(idiom) {
  return `You are an English teacher. Explain the English idiom or expression: "${idiom}".
If it is not a known English idiom or expression, return {"found": false}.
Otherwise return JSON with exactly these keys:
{
  "found": true,
  "idiom": "the idiom in its standard form",
  "ipa": "IPA in slashes, General American",
  "meaning": "clear meaning in 1-2 sentences",
  "origin": "one short sentence about its origin if reasonably known, otherwise empty string",
  "examples": ["three different natural example sentences"]
}
Be accurate. Do not invent sources or URLs.`;
}

function quizPrompt(topic) {
  return `Create a 5-question multiple-choice quiz for college students studying English vocabulary and morphology.
${topic ? `Focus on: ${topic}.` : "Use a variety of common and interesting English words."}
Mix these question types: "meaning", "spelling" (which spelling is correct), "pronunciation" (which IPA is correct), "process" (which word formation process formed the word), and "listen" (student hears a word and picks it).
Return JSON:
{
  "questions": [
    {
      "type": "meaning | spelling | pronunciation | process | listen",
      "question": "question text (for 'listen', write: 'Listen. Which word did you hear?')",
      "speak": "the word to read aloud (required for 'listen' and 'pronunciation', otherwise empty string)",
      "choices": ["four", "answer", "choices", "here"],
      "answer": 0,
      "explanation": "one short sentence explaining the correct answer"
    }
  ]
}
"answer" is the index (0-3) of the correct choice. Exactly 5 questions, exactly 4 choices each, exactly one correct choice. Vary the position of the correct answer.`;
}

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

function clean(text) {
  return String(text || "")
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
}

async function callGemini(key, prompt, temperature) {
  let last = { status: 0, message: "No model tried" };
  for (const model of MODELS) {
    const res = await fetch(ENDPOINT(model), {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      return { ok: true, model, text };
    }
    const err = await res.json().catch(() => ({}));
    last = { status: res.status, model, message: err?.error?.message || res.statusText };
    // Only try the next model if this one doesn't exist / isn't allowed
    if (![400, 403, 404].includes(res.status)) break;
  }
  return { ok: false, ...last };
}

export default async (req) => {
  const key = (process.env.GEMINI_API_KEY || "").trim();

  // Health check: open /.netlify/functions/ai in the browser
  if (req.method === "GET") {
    if (!key) return json(200, { ok: false, problem: "GEMINI_API_KEY is not set for Functions. Add it, then redeploy." });
    const r = await callGemini(key, 'Return JSON: {"hello":"world"}', 0).catch((e) => ({ ok: false, message: String(e) }));
    return json(200, {
      ok: r.ok,
      keyPrefix: key.slice(0, 3) + "…",
      keyLength: key.length,
      modelsTried: MODELS,
      model: r.model,
      ...(r.ok ? { reply: r.text.slice(0, 80) } : { status: r.status, problem: r.message }),
    });
  }

  if (req.method !== "POST") return json(405, { error: "Use POST" });
  if (!key) return json(503, { error: "AI is not set up yet (missing GEMINI_API_KEY)." });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid request" });
  }

  const type = String(body.type || "");
  const query = String(body.query || "").trim().slice(0, 80);
  const safe = /^[\p{L}\p{N}\s'.,\-!?]*$/u;

  if (!["word", "idiom", "quiz"].includes(type)) return json(400, { error: "Unknown type" });
  if (type !== "quiz" && !query) return json(400, { error: "Missing query" });
  if (!safe.test(query)) return json(400, { error: "Please use letters only." });

  const prompt =
    type === "word" ? wordPrompt(query) : type === "idiom" ? idiomPrompt(query) : quizPrompt(query);

  try {
    const r = await callGemini(key, prompt, type === "quiz" ? 0.9 : 0.3);
    if (!r.ok) {
      console.error("Gemini error", r.status, r.model, r.message);
      return json(r.status === 429 ? 429 : 502, { error: r.status === 429 ? "AI limit reached. Try again later." : `AI error (${r.status}): ${r.message}` });
    }
    return json(200, JSON.parse(clean(r.text)));
  } catch (err) {
    console.error("AI request failed", err);
    return json(502, { error: "AI request failed" });
  }
};
