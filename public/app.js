(() => {
  const app = document.getElementById("app");
  const WORDS = window.WORDS || [];
  const IDIOMS = window.IDIOMS || [];
  const PROCESSES = window.PROCESSES || [];

  // Routing uses #/page/arg links. The embedded preview can't change the hash,
  // so there we keep the current path in a variable instead.
  const MEMORY_NAV = !!window.PD_AI;
  let memoryPath = "#/";
  const currentPath = () => (MEMORY_NAV ? memoryPath : location.hash || "#/");
  function go(path) {
    if (MEMORY_NAV) {
      memoryPath = path;
      route();
    } else location.hash = path;
  }

  // helpers
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const norm = (s) =>
    String(s || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const findWord = (q) => WORDS.find((w) => norm(w.word) === norm(q));
  const findIdiom = (q) => IDIOMS.find((i) => norm(i.idiom) === norm(q));

  // localStorage cache so the same lookup isn't requested twice
  const cache = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem("pd:" + k));
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("pd:" + k, JSON.stringify(v));
      } catch {}
    },
  };

  // audio
  let currentAudio = null;
  function speak(text, audioUrl) {
    if (audioUrl) {
      try {
        currentAudio?.pause();
        currentAudio = new Audio(audioUrl);
        currentAudio.play().catch(() => tts(text));
        return;
      } catch {
        // ignore, use tts below
      }
    }
    tts(text);
  }
  function tts(text) {
    if (!("speechSynthesis" in window))
      return alert("Sorry, your browser doesn't support text-to-speech.");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.85;
    speechSynthesis.speak(u);
  }
  // speak buttons: data-speak (text) and optional data-audio (file url)
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-speak]");
    if (b) speak(b.dataset.speak, b.dataset.audio || "");
  });
  const ICON = {
    speaker:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    wave: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8h7M9 11.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bubble:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.5 2.8 2.8L16.5 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shuffle:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4c4 0 6 10 10 10h4M3 17h4c1.6 0 2.8-1.6 3.8-3.5M13.2 9.5C14.2 8 15.4 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const speakBtn = (text, audio, cls = "") =>
    `<button class="speak ${cls}" type="button" title="Listen" aria-label="Listen to ${esc(text)}" data-speak="${esc(text)}"${audio ? ` data-audio="${esc(audio)}"` : ""}>${ICON.speaker}</button>`;

  // APIs
  async function fetchDictionary(word) {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    );
    if (!res.ok) throw new Error("not found");
    const entries = await res.json();
    const all = entries.flatMap((e) => e.phonetics || []);
    const ipa = entries.find((e) => e.phonetic)?.phonetic || all.find((p) => p.text)?.text || "";
    const audio =
      (all.find((p) => p.audio && /-us\./.test(p.audio)) || all.find((p) => p.audio))?.audio || "";
    const meanings = entries.flatMap((e) => e.meanings || []);
    const first = meanings[0];
    const defs = meanings.flatMap((m) => m.definitions || []);
    const example = defs.find((d) => d.example)?.example || "";
    const synonyms = [
      ...new Set(
        meanings.flatMap((m) => [
          ...(m.synonyms || []),
          ...(m.definitions || []).flatMap((d) => d.synonyms || []),
        ]),
      ),
    ].slice(0, 5);
    const sourceUrls = [...new Set(entries.flatMap((e) => e.sourceUrls || []))];
    return {
      word: entries[0].word,
      ipa,
      audio,
      pos: first?.partOfSpeech || "",
      meaning: first?.definitions?.[0]?.definition || "",
      example,
      synonyms,
      sourceUrls,
    };
  }

  // Gemini is turned off for now, see README on how to enable it again
  const AI_ENABLED = false;
  async function askAI(type, query = "") {
    if (!AI_ENABLED) throw new Error("AI disabled");
    if (window.PD_AI) return window.PD_AI(type, query); // preview mode only
    const res = await fetch("/.netlify/functions/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, query }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "AI unavailable");
    return data;
  }

  // Datamuse: synonyms, antonyms, rhymes, related forms, suggestions
  const DATAMUSE = "https://api.datamuse.com";
  const dmGet = (path) =>
    fetch(DATAMUSE + path)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []);
  async function fetchDatamuse(word) {
    const w = encodeURIComponent(norm(word));
    const [syn, ant, broader, rhymes, forms] = await Promise.all([
      dmGet(`/words?rel_syn=${w}&max=8`),
      dmGet(`/words?rel_ant=${w}&max=6`),
      dmGet(`/words?rel_spc=${w}&max=6`),
      dmGet(`/words?rel_rhy=${w}&max=8`),
      dmGet(`/words?sp=${w}*&max=20`),
    ]);
    const words = (arr) => arr.map((x) => x.word);
    const base = norm(word);
    return {
      synonyms: words(syn),
      antonyms: words(ant),
      broader: words(broader),
      rhymes: words(rhymes).filter((x) => !x.includes(" ")),
      forms: words(forms)
        .filter((x) => x !== base && !/[\s-]/.test(x) && x.length <= base.length + 5)
        .slice(0, 5),
    };
  }
  async function suggestWords(q, max = 5) {
    const list = await dmGet(`/sug?s=${encodeURIComponent(q)}&max=${max}`);
    return list.map((x) => x.word).filter((w) => norm(w) !== norm(q));
  }

  // Wiktionary: IPA and etymology. The etymology templates tell us the word formation process.
  const LANGS = {
    ja: "Japanese",
    fr: "French",
    es: "Spanish",
    it: "Italian",
    de: "German",
    la: "Latin",
    grc: "Ancient Greek",
    ar: "Arabic",
    hi: "Hindi",
    zh: "Chinese",
    cmn: "Mandarin",
    nl: "Dutch",
    tl: "Tagalog",
    pt: "Portuguese",
    ru: "Russian",
    ko: "Korean",
    sa: "Sanskrit",
    fa: "Persian",
    tr: "Turkish",
    yi: "Yiddish",
    en: "English",
  };
  const TEMPLATE_PROCESS = [
    [/^(compound|com)$/, "Compounding", (p) => p.join(" + ")],
    [/^blend$/, "Blending", (p) => p.join(" + ")],
    [
      /^(clipping|clipping of|clip|clip of|clipped)$/,
      "Clipping",
      (p) => `shortened from "${p[0]}"`,
    ],
    [
      /^(back-formation|back-form|bf)$/,
      "Back-formation",
      (p) => `formed from "${p[0]}" by removing what looked like an affix`,
    ],
    [/^(acronym|acronym of)$/, "Acronym", (p) => p[0] || ""],
    [/^(initialism|initialism of|abbreviation of|abbrev of)$/, "Initialism", (p) => p[0] || ""],
    [
      /^(af|affix|prefix|pre|suffix|suf|confix|con|circumfix)$/,
      "Affixation (Derivation)",
      (p) => p.join(" + "),
    ],
    [/^(coinage|coin)$/, "Coinage", (p) => (p[0] ? `coined by ${p[0]}` : "invented word")],
    [/^(named-after|eponym)$/, "Eponym", (p) => (p[0] ? `named after ${p[0]}` : "")],
    [
      /^(bor|bor\+|borrowed|lbor|slbor)$/,
      "Borrowing",
      (p) => `borrowed from ${LANGS[p[0]] || p[0]}${p[1] ? ` "${p[1]}"` : ""}`,
    ],
  ];
  function parseTemplates(text) {
    const out = [];
    const re = /\{\{([^{}]+)\}\}/g;
    let m;
    while ((m = re.exec(text))) {
      const parts = m[1].split("|").map((s) => s.trim());
      const name = parts.shift().toLowerCase();
      const pos = parts.filter((s) => s && !s.includes("="));
      out.push({ name, args: pos });
    }
    return out;
  }
  async function fetchWiktionary(word) {
    const tryTitle = async (title) => {
      const url = `https://en.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&formatversion=2&redirects=1&origin=*`;
      const data = await fetch(url).then((r) => r.json());
      return data?.parse?.wikitext ? { title: data.parse.title, text: data.parse.wikitext } : null;
    };
    const page =
      (await tryTitle(norm(word)).catch(() => null)) ||
      (word !== norm(word) ? await tryTitle(word.trim()).catch(() => null) : null);
    if (!page) return null;
    const en = page.text.match(/(?:^|\n)==English==\n([\s\S]*?)(?=\n==[^=\n][^\n]*==\s*\n|$)/);
    if (!en) return null;
    const body = en[1];
    const ipa = body.match(/\{\{IPA\|en\|([^|}]+)/)?.[1] || "";
    const etymology = body.match(/===Etymology(?: \d+)?===\n([\s\S]*?)(?=\n===|$)/)?.[1] || "";
    let morphology = null;
    for (const t of parseTemplates(etymology)) {
      const rule = TEMPLATE_PROCESS.find(([re]) => re.test(t.name));
      if (!rule) continue;
      let args = t.args;
      if (args[0] === "en") args = args.slice(1); // drop language code
      if (/^(suffix|suf)$/.test(t.name) && args[1] && !args[1].startsWith("-"))
        args = [args[0], "-" + args[1], ...args.slice(2)];
      if (/^(prefix|pre)$/.test(t.name) && args[0] && !args[0].endsWith("-"))
        args = [args[0] + "-", ...args.slice(1)];
      const breakdown = rule[2](args.filter(Boolean));
      morphology = { process: rule[1], breakdown };
      break;
    }
    return {
      ipa,
      morphology,
      url: `https://en.wiktionary.org/wiki/${encodeURIComponent(page.title)}`,
    };
  }

  // pages
  function searchBar(
    value = "",
    placeholder = "Search a word (e.g. backburner)…",
    target = "word",
    big = false,
  ) {
    return `
      <form class="search${big ? " search-big" : ""}" data-search="${target}" role="search">
        <span class="search-icon">${ICON.search}</span>
        <input name="q" type="search" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search"${target === "word" ? ' list="suggestions"' : ""} />
        <button type="submit">Search</button>
      </form>
      ${target === "word" ? '<datalist id="suggestions"></datalist>' : ""}`;
  }
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-search]");
    if (!f) return;
    e.preventDefault();
    const q = f.q.value.trim();
    if (!q) return;
    go(`#/${f.dataset.search}/${encodeURIComponent(q)}`);
  });
  // autocomplete
  let suggestTimer = null;
  document.addEventListener("input", (e) => {
    const input = e.target;
    if (!input.matches('[data-search="word"] input')) return;
    clearTimeout(suggestTimer);
    const q = input.value.trim();
    if (q.length < 2) return;
    suggestTimer = setTimeout(async () => {
      const list = await dmGet(`/sug?s=${encodeURIComponent(q)}&max=6`);
      const datalist = document.getElementById("suggestions");
      if (datalist)
        datalist.innerHTML = list.map((x) => `<option value="${esc(x.word)}"></option>`).join("");
    }, 250);
  });

  function wordOfTheDay() {
    const day = Math.floor(Date.now() / 86400000);
    return WORDS[day % WORDS.length];
  }

  function pageHome() {
    const w = wordOfTheDay();
    const features = [
      [
        "#/pronunciation",
        ICON.wave,
        "Pronunciation",
        "Hear any word and train your ear with listening practice.",
      ],
      [
        "#/words",
        ICON.book,
        "Words",
        "Meaning, IPA, morphology and semantics for any English word.",
      ],
      [
        "#/idioms",
        ICON.bubble,
        "Idioms",
        "What common expressions mean, with three sample sentences each.",
      ],
    ];
    app.innerHTML = `
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-text">
            <h1>Welcome to Project Diction</h1>
            <p class="lede">Look up any word to see how it sounds, what it means, and how it was formed.</p>
            ${searchBar("", "Search any English word…", "word", true)}
            <p class="try">Try:
              ${["backburner", "brunch", "karaoke", "smog"].map((x) => `<a href="#/word/${x}">${x}</a>`).join("")}
            </p>
          </div>
          <a class="entry-card" href="#/word/${encodeURIComponent(w.word)}" aria-label="Word of the day: ${esc(w.word)}">
            <span class="ec-label">${ICON.sun} Word of the day</span>
            <span class="ec-word">${esc(w.word)}</span>
            <span class="ec-pron"><span class="ipa">${esc(w.ipa)}</span><span class="ec-pos">${esc(w.pos)}</span></span>
            <span class="ec-def">${esc(w.meaning)}</span>
            <span class="ec-foot"><span class="chip process">${esc(w.morphology.process)}</span><span class="ec-more">Open entry ${ICON.arrow}</span></span>
          </a>
        </div>
      </section>

      <section class="band">
        <div class="wrap">
          <div class="features">
            ${features
              .map(
                ([href, icon, title, text]) => `
              <a class="feature" href="${href}">
                <span class="feature-icon">${icon}</span>
                <span class="feature-title">${title}</span>
                <span class="feature-text">${text}</span>
              </a>`,
              )
              .join("")}
          </div>

          <h2 class="band-title">Other features</h2>
          <div class="others">
            <a class="other" href="#/quiz"><span class="other-icon">${ICON.check}</span><span><b>Quiz</b><small>5 quick questions</small></span></a>
            <button class="other" id="randomWord" type="button"><span class="other-icon">${ICON.shuffle}</span><span><b>Random word</b><small>Surprise me</small></span></button>
            <a class="other" href="#/words"><span class="other-icon">${ICON.book}</span><span><b>Word formation</b><small>${PROCESSES.length} processes, one example each</small></span></a>
          </div>
        </div>
      </section>`;
    document.getElementById("randomWord").onclick = () =>
      go(`#/word/${encodeURIComponent(pick(WORDS, 1)[0].word)}`);
  }

  function pageWords() {
    app.innerHTML = `
      ${searchBar()}
      <header class="page-head">
        <h1>Words</h1>
        <p class="lede">Search any English word, or open a featured word — one for each word formation process.</p>
      </header>
      <div class="cards">
        ${WORDS.map(
          (w) => `
          <a class="card" href="#/word/${encodeURIComponent(w.word)}">
            <span class="card-word">${esc(w.word)}</span>
            <span class="card-ipa ipa">${esc(w.ipa)}</span>
            <span class="chip process">${esc(w.morphology.process)}</span>
          </a>`,
        ).join("")}
      </div>`;
  }

  function renderEntry(e) {
    const TAGS = {
      local: ["local", "Verified"],
      wiki: ["src", "Wiktionary"],
      dict: ["src", "Dictionary"],
      dm: ["src", "Datamuse"],
    };
    const tag = (src) =>
      TAGS[src] ? `<span class="tag ${TAGS[src][0]}">${TAGS[src][1]}</span>` : "";
    const NOT_AVAILABLE = `<span class="na">Not available</span>`;
    const val = (v) => (v ? esc(v) : NOT_AVAILABLE);
    const chips = (arr, link) =>
      arr && arr.length
        ? `<div class="chips">${arr.map((v) => (link ? `<a class="chip" href="#/word/${encodeURIComponent(v)}">${esc(v)}</a>` : `<span class="chip">${esc(v)}</span>`)).join("")}</div>`
        : NOT_AVAILABLE;
    const rel = e.relations || {};
    const relRows = [
      ["Synonyms", rel.synonyms],
      ["Antonyms", rel.antonyms],
      ["Broader terms", rel.broader],
    ]
      .filter(([, a]) => a && a.length)
      .map(([k, a]) => `<div class="rel"><span class="rel-k">${k}</span>${chips(a, true)}</div>`)
      .join("");
    const refs = (e.refs || [])
      .map((r) =>
        typeof r === "string"
          ? `<li>${esc(r)}</li>`
          : `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.label)}</a></li>`,
      )
      .join("");
    const card = (title, src, body, cls = "") =>
      `<section class="dcard ${cls}"><h3>${title} ${tag(src)}</h3>${body}</section>`;

    app.innerHTML = `
      ${searchBar(e.word)}
      <article class="entry">
        <header class="entry-head">
          <h1 class="entry-word">${esc(e.word)}</h1>
          <div class="pron">
            ${speakBtn(e.word, e.audio, "big")}
            <span class="ipa">${val(e.ipa)}</span>
            ${e.pos ? `<span class="pos">${esc(e.pos)}</span>` : ""}
          </div>
          <p class="audio-note">${e.audio ? "Recorded pronunciation" : "Browser voice pronunciation"}</p>
        </header>

        <section class="meaning">
          <h2>Meaning ${tag(e.src.meaning)}</h2>
          <p>${val(e.meaning)}</p>
        </section>

        <h2 class="section-title">Morphological &amp; semantic details</h2>
        <div class="detail-grid">
          ${card(
            "Morphology <small>word formation process</small>",
            e.src.morphology,
            e.morphology
              ? `<p><span class="chip process">${esc(e.morphology.process)}</span></p>${e.morphology.breakdown ? `<p>${esc(e.morphology.breakdown)}</p>` : ""}`
              : NOT_AVAILABLE,
          )}
          ${card(
            "Semantics",
            e.src.semantics,
            `${e.semantics ? `<p>${esc(e.semantics)}</p>` : relRows ? "" : NOT_AVAILABLE}${relRows ? `<div class="rels">${relRows}</div>` : ""}`,
          )}
          ${card("Variations", e.src.variations, chips(e.variations))}
          ${rel.rhymes && rel.rhymes.length ? card("Rhymes with", "dm", chips(rel.rhymes, true)) : ""}
        </div>

        ${card("Sentence example", e.src.example, e.example ? `<blockquote>${esc(e.example)}</blockquote>` : NOT_AVAILABLE, "example")}
        ${card("Reference", "", refs ? `<ul class="refs">${refs}</ul>` : NOT_AVAILABLE, "reference")}
        ${e.notice ? `<p class="notice">${esc(e.notice)}</p>` : ""}
      </article>`;
  }

  async function pageWord(query) {
    const local = findWord(query);
    const stillHere = (w) =>
      norm(decodeURIComponent(currentPath().split("/")[2] || "")) === norm(w);

    if (local) {
      const e = {
        ...local,
        audio: "",
        relations: null,
        src: {
          meaning: "local",
          morphology: "local",
          semantics: "local",
          variations: "local",
          example: "local",
        },
      };
      renderEntry(e);
      // show the local entry first, then add audio and related words
      const [d, dm] = await Promise.all([
        fetchDictionary(local.word).catch(() => null),
        fetchDatamuse(local.word).catch(() => null),
      ]);
      if (!stillHere(local.word)) return;
      if (d?.audio) e.audio = d.audio;
      if (dm) e.relations = dm;
      if (d?.audio || dm) renderEntry(e);
      return;
    }

    app.innerHTML = `${searchBar(query)}<div class="loading"><span class="spinner"></span>Looking up “${esc(query)}”…</div>`;

    const cached = cache.get("word:" + norm(query));
    const [dictR, aiR, wikiR, dmR] = await Promise.allSettled([
      fetchDictionary(query),
      cached && AI_ENABLED ? Promise.resolve(cached) : askAI("word", query),
      fetchWiktionary(query),
      fetchDatamuse(query),
    ]);
    if (!stillHere(query)) return;
    const d = dictR.status === "fulfilled" ? dictR.value : null;
    const ai =
      aiR.status === "fulfilled" && aiR.value && aiR.value.found !== false ? aiR.value : null;
    const wk = wikiR.status === "fulfilled" ? wikiR.value : null;
    const dm = dmR.status === "fulfilled" ? dmR.value : null;
    if (ai && !cached) cache.set("word:" + norm(query), ai);

    if (!d && !ai && !wk) {
      const suggestions = await suggestWords(query).catch(() => []);
      app.innerHTML = `
        ${searchBar(query)}
        <div class="empty">
          <div class="empty-mark">?</div>
          <h2>No word found</h2>
          <p>We couldn't find <strong>“${esc(query)}”</strong>.</p>
          ${
            suggestions.length
              ? `<p>Did you mean</p><div class="chips center">${suggestions.map((s) => `<a class="chip" href="#/word/${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}</div>`
              : `<p class="muted">Check the spelling, or try a featured word:</p><div class="chips center">${pick(
                  WORDS,
                  4,
                )
                  .map(
                    (w) =>
                      `<a class="chip" href="#/word/${encodeURIComponent(w.word)}">${esc(w.word)}</a>`,
                  )
                  .join("")}</div>`
          }
        </div>`;
      return;
    }

    const w = ai?.word || d?.word || query;
    const refs = [];
    if (d)
      refs.push({
        label: `Free Dictionary API: "${w}"`,
        url: `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`,
      });
    if (wk) refs.push({ label: `Wiktionary: "${w}" (etymology & IPA)`, url: wk.url });
    else
      (d?.sourceUrls || []).forEach((u) =>
        refs.push({ label: `Wiktionary: ${decodeURIComponent(u.split("/").pop())}`, url: u }),
      );
    refs.push({
      label: `Merriam-Webster: "${w}"`,
      url: `https://www.merriam-webster.com/dictionary/${encodeURIComponent(w)}`,
    });
    if (dm && (dm.synonyms.length || dm.rhymes.length))
      refs.push({
        label: "Datamuse API (semantic relations & rhymes)",
        url: "https://www.datamuse.com/api/",
      });
    if (ai) refs.push("AI-generated analysis (Google Gemini) — verify before citing.");

    const morphology = ai?.morphology || wk?.morphology || null;
    const variations = ai?.variations?.length ? ai.variations : dm?.forms || [];

    renderEntry({
      word: w,
      pos: d?.pos || ai?.partOfSpeech || "",
      ipa: d?.ipa || wk?.ipa || ai?.ipa || "",
      audio: d?.audio || "",
      meaning: d?.meaning || ai?.meaning || "",
      morphology,
      semantics: ai?.semantics || "",
      relations: dm,
      variations,
      example: d?.example || ai?.example || "",
      refs,
      src: {
        meaning: d?.meaning ? "dict" : ai?.meaning ? "ai" : "",
        morphology: ai?.morphology ? "ai" : wk?.morphology ? "wiki" : "",
        semantics: ai?.semantics ? "ai" : "",
        variations: ai?.variations?.length ? "ai" : variations.length ? "dm" : "",
        example: d?.example ? "dict" : ai?.example ? "ai" : "",
      },
      notice:
        ai || !AI_ENABLED
          ? ""
          : "AI analysis is unavailable right now. Showing data from the free dictionary APIs only.",
    });
  }

  function pageIdioms() {
    app.innerHTML = `
      ${searchBar("", "Search an idiom (e.g. break the ice)…", "idiom")}
      <header class="page-head">
        <h1>Idioms</h1>
        <p class="lede">Search any English idiom, or pick one below.</p>
      </header>
      <div class="cards idioms">
        ${IDIOMS.map(
          (i) => `
          <a class="card" href="#/idiom/${encodeURIComponent(i.idiom)}">
            <span class="card-word">${esc(i.idiom)}</span>
            <span class="card-text">${esc(i.meaning)}</span>
          </a>`,
        ).join("")}
      </div>`;
  }

  function renderIdiom(i, isAI) {
    app.innerHTML = `
      ${searchBar(i.idiom, "Search an idiom…", "idiom")}
      <article class="entry idiom">
        <header class="entry-head center">
          <p class="eyebrow-chip">Idiom ${isAI ? "" : `<span class="tag local">Verified</span>`}</p>
          <h1 class="entry-word">${esc(i.idiom)}</h1>
          <div class="pron center">${speakBtn(i.idiom, "", "big")}<span class="ipa">${esc(i.ipa || "")}</span></div>
        </header>
        <section class="meaning center">
          <h2>Meaning</h2>
          <p>${esc(i.meaning)}</p>
          ${i.origin ? `<p class="origin">Origin: ${esc(i.origin)}</p>` : ""}
        </section>
        <h2 class="section-title center">Sample sentences</h2>
        <div class="samples">
          ${(i.examples || [])
            .slice(0, 3)
            .map(
              (x, k) => `
            <figure class="sample">
              <span class="sample-n">${k + 1}</span>
              <blockquote>${esc(x)}</blockquote>
              ${speakBtn(x)}
            </figure>`,
            )
            .join("")}
        </div>
        <p class="center"><a class="link-back" href="#/idioms">← All idioms</a></p>
      </article>`;
  }

  // used when AI is off, the dictionary API has a lot of phrases too
  async function idiomFromDictionary(q) {
    const d = await fetchDictionary(q).catch(() => null);
    if (!d || !d.meaning) throw new Error("notfound");
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(q)}`,
    )
      .then((r) => r.json())
      .catch(() => []);
    const examples = res.flatMap((e) =>
      (e.meanings || []).flatMap((m) =>
        (m.definitions || []).map((x) => x.example).filter(Boolean),
      ),
    );
    return {
      found: true,
      idiom: d.word,
      ipa: d.ipa,
      meaning: d.meaning,
      examples: examples.slice(0, 3),
    };
  }

  async function pageIdiom(query) {
    const local = findIdiom(query);
    if (local) return renderIdiom(local, false);
    app.innerHTML = `${searchBar(query, "Search an idiom…", "idiom")}<div class="loading"><span class="spinner"></span>Looking up “${esc(query)}”…</div>`;
    try {
      const cached = cache.get("idiom:" + norm(query));
      const data =
        (AI_ENABLED && cached) ||
        (AI_ENABLED ? await askAI("idiom", query) : await idiomFromDictionary(query));
      if (data.found === false) throw new Error("notfound");
      if (!cached) cache.set("idiom:" + norm(query), data);
      renderIdiom(data, true);
    } catch (err) {
      app.innerHTML = `
        ${searchBar(query, "Search an idiom…", "idiom")}
        <div class="empty"><div class="empty-mark">?</div><h2>No idiom found</h2>
        <p>We couldn't find <strong>“${esc(query)}”</strong>.</p>
        <p class="muted">${err.message === "notfound" ? "Check the wording and try again." : "We couldn't load this idiom right now — try one of the featured idioms."}</p>
        <p><a class="btn" href="#/idioms">See featured idioms</a></p></div>`;
    }
  }

  // multiple choice, used by both the quiz and listening practice
  function runQuestions(questions, { title, onDone, sourceNote }) {
    let i = 0,
      score = 0;
    const show = () => {
      const q = questions[i];
      const pct = Math.round((i / questions.length) * 100);
      app.innerHTML = `
        <div class="quiz">
          <div class="quiz-top">
            <h1>${esc(title)}</h1>
            <span class="q-count">${i + 1} / ${questions.length}</span>
          </div>
          <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          ${sourceNote ? `<p class="q-source">${esc(sourceNote)}</p>` : ""}
          <div class="question-card">
            ${q.speak && q.type === "listen" ? speakBtn(q.speak, "", "huge") : ""}
            <p class="question">${esc(q.question)}</p>
            ${q.speak && q.type !== "listen" ? `<p class="q-listen">${speakBtn(q.speak)} <span>Listen</span></p>` : ""}
          </div>
          <div class="choices">
            ${q.choices.map((c, k) => `<button class="choice${q.ipaChoices ? " ipa" : ""}" type="button" data-k="${k}"><span class="letter">${"ABCD"[k]}</span><span>${esc(c)}</span></button>`).join("")}
          </div>
          <div class="explain" id="explain" aria-live="polite"></div>
        </div>`;
      if (q.speak && q.type === "listen") setTimeout(() => speak(q.speak), 300);
      app.querySelectorAll(".choice").forEach((btn) => {
        btn.onclick = () => {
          const k = +btn.dataset.k;
          const right = k === q.answer;
          if (right) score++;
          app.querySelectorAll(".choice").forEach((b) => {
            b.disabled = true;
            if (+b.dataset.k === q.answer) b.classList.add("correct");
          });
          if (!right) btn.classList.add("wrong");
          const ex = document.getElementById("explain");
          ex.className = "explain show " + (right ? "good" : "bad");
          ex.innerHTML = `
            <p><b>${right ? "Correct!" : "Not quite."}</b> ${esc(q.explanation || "")}</p>
            <button class="btn" id="next" type="button">${i + 1 < questions.length ? "Next question" : "See my score"}</button>`;
          document.getElementById("next").onclick = () => {
            i++;
            i < questions.length ? show() : onDone(score, questions.length);
          };
        };
      });
    };
    show();
  }

  function scoreScreen(title, score, total, againLabel, onAgain) {
    const pct = Math.round((score / total) * 100);
    app.innerHTML = `
      <div class="result">
        <div class="ring" style="--p:${pct}"><span>${score}<small>/ ${total}</small></span></div>
        <h1>${esc(title)}</h1>
        <p class="lede">${score === total ? "Perfect score. Excellent work!" : score >= 3 ? "Nice work — almost there." : "Keep practicing, you'll get it."}</p>
        <div class="actions">
          <button class="btn" id="again" type="button">${esc(againLabel)}</button>
          <a class="btn ghost" href="#/">Home</a>
        </div>
      </div>`;
    document.getElementById("again").onclick = onAgain;
  }

  function makeChoices(correct, wrongPool) {
    const wrong = pick(
      wrongPool.filter((w) => w && w !== correct),
      3,
    );
    const choices = shuffle([correct, ...wrong]);
    return { choices, answer: choices.indexOf(correct) };
  }

  function localQuestion(type, w) {
    const others = WORDS.filter((x) => x !== w);
    if (type === "meaning") {
      return {
        type,
        question: `What does “${w.word}” mean?`,
        ...makeChoices(
          w.short,
          others.map((o) => o.short),
        ),
        explanation: `${w.word}: ${w.meaning}`,
      };
    }
    if (type === "spelling") {
      return {
        type,
        question: "Which is the correct spelling?",
        speak: w.word,
        ...makeChoices(w.word, w.misspellings),
        explanation: `The correct spelling is “${w.word}”.`,
      };
    }
    if (type === "pronunciation") {
      return {
        type,
        question: `Which is the correct IPA for “${w.word}”?`,
        speak: w.word,
        ipaChoices: true,
        ...makeChoices(
          w.ipa,
          others.map((o) => o.ipa),
        ),
        explanation: `“${w.word}” is pronounced ${w.ipa}.`,
      };
    }
    if (type === "process") {
      return {
        type,
        question: `What word formation process formed “${w.word}”?`,
        ...makeChoices(w.morphology.process, PROCESSES),
        explanation: w.morphology.breakdown,
      };
    }
    // listen
    return {
      type: "listen",
      question: "Listen. Which word did you hear?",
      speak: w.word,
      ...makeChoices(
        w.word,
        others.map((o) => o.word),
      ),
      explanation: `The word was “${w.word}” ${w.ipa}.`,
    };
  }

  function localQuiz() {
    const types = shuffle(["meaning", "spelling", "pronunciation", "process", "listen"]);
    return pick(WORDS, 5).map((w, k) => {
      let t = types[k];
      if (t === "spelling" && !w.misspellings?.length) t = "meaning";
      return localQuestion(t, w);
    });
  }

  function validAIQuiz(data) {
    const qs = data?.questions;
    if (!Array.isArray(qs) || qs.length < 5) return null;
    const ok = qs
      .slice(0, 5)
      .every(
        (q) =>
          q &&
          typeof q.question === "string" &&
          Array.isArray(q.choices) &&
          q.choices.length === 4 &&
          Number.isInteger(q.answer) &&
          q.answer >= 0 &&
          q.answer < 4,
      );
    if (!ok) return null;
    return qs.slice(0, 5).map((q) => ({
      type: q.type,
      question: q.question,
      speak: q.type === "listen" || q.type === "pronunciation" ? q.speak || "" : "",
      choices: q.choices.map(String),
      answer: q.answer,
      explanation: q.explanation || "",
      ipaChoices: q.type === "pronunciation",
    }));
  }

  async function pageQuiz() {
    app.innerHTML = `
      <header class="page-head">
        <h1>Quiz</h1>
        <p class="lede">Five multiple-choice questions on meaning, spelling, pronunciation and word formation.</p>
      </header>
      <div class="start-grid">
        ${
          AI_ENABLED
            ? `<button class="start" id="startAI" type="button">
          <span class="feature-icon">${ICON.check}</span>
          <b>AI quiz</b><small>New questions every time</small>
        </button>`
            : ""
        }
        <button class="start" id="startLocal" type="button">
          <span class="feature-icon">${ICON.book}</span>
          <b>Start quiz</b><small>5 random questions from the featured words</small>
        </button>
      </div>`;
    const done = (score, total) => scoreScreen("Your score", score, total, "Try again", pageQuiz);
    document.getElementById("startLocal").onclick = () =>
      runQuestions(localQuiz(), { title: "Quiz", onDone: done, sourceNote: "Featured words" });
    if (AI_ENABLED)
      document.getElementById("startAI").onclick = async () => {
        app.innerHTML = `<div class="loading"><span class="spinner"></span>Generating your quiz…</div>`;
        let qs = null;
        try {
          qs = validAIQuiz(await askAI("quiz"));
        } catch {}
        if (qs)
          runQuestions(qs, { title: "Quiz", onDone: done, sourceNote: "AI-generated questions" });
        else
          runQuestions(localQuiz(), {
            title: "Quiz",
            onDone: done,
            sourceNote: "AI unavailable — using featured words",
          });
      };
  }

  function pagePronunciation() {
    app.innerHTML = `
      <header class="page-head">
        <h1>Pronunciation</h1>
        <p class="lede">Type any word or phrase to hear it, or test your ear with a short listening drill.</p>
      </header>
      <section class="say-card">
        <form class="search search-big" id="sayForm">
          <span class="search-icon">${ICON.wave}</span>
          <input name="t" placeholder="Type a word or phrase…" autocomplete="off" aria-label="Word to pronounce" />
          <button type="submit">Say it</button>
        </form>
        <div class="chips">${pick(WORDS, 5)
          .map(
            (w) =>
              `<button class="chip" type="button" data-speak="${esc(w.word)}">${ICON.speaker}${esc(w.word)}</button>`,
          )
          .join("")}</div>
      </section>
      <section class="drill">
        <span class="feature-icon">${ICON.wave}</span>
        <div>
          <h2>Listening practice</h2>
          <p>Listen to a word, then pick the correct spelling. Five rounds.</p>
        </div>
        <button class="btn" id="startPractice" type="button">Start practice</button>
      </section>`;
    document.getElementById("sayForm").onsubmit = (e) => {
      e.preventDefault();
      const t = e.target.t.value.trim();
      if (t) speak(t);
    };
    document.getElementById("startPractice").onclick = () => {
      const pool = WORDS.filter((w) => w.misspellings?.length);
      const qs = pick(pool, 5).map((w) => ({
        type: "listen",
        question: "Which spelling did you hear?",
        speak: w.word,
        ...makeChoices(w.word, w.misspellings),
        explanation: `“${w.word}” — ${w.ipa}`,
      }));
      runQuestions(qs, {
        title: "Listening practice",
        onDone: (sc, t) => scoreScreen("Practice done", sc, t, "Practice again", pagePronunciation),
      });
    };
  }

  // router
  function route() {
    window.speechSynthesis?.cancel();
    const [, page = "", arg = ""] = (currentPath() || "#/").split("/");
    const q = decodeURIComponent(arg || "");
    window.scrollTo(0, 0);
    app.className = page ? "page" : "home";
    const active = { word: "words", idiom: "idioms" }[page] || page;
    document
      .querySelectorAll(".topbar nav a")
      .forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#/${active}`));
    switch (page) {
      case "words":
        return pageWords();
      case "word":
        return q ? pageWord(q) : pageWords();
      case "idioms":
        return pageIdioms();
      case "idiom":
        return q ? pageIdiom(q) : pageIdioms();
      case "quiz":
        return pageQuiz();
      case "pronunciation":
        return pagePronunciation();
      default:
        return pageHome();
    }
  }
  if (MEMORY_NAV) {
    // preview mode: handle the links ourselves
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#/"]');
      if (!a) return;
      e.preventDefault();
      go(a.getAttribute("href"));
    });
  } else {
    window.addEventListener("hashchange", route);
  }
  route();
})();
