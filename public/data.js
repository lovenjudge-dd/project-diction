// Featured words and idioms. The word list, word of the day, quiz and
// listening practice all use these, so they work without any API.
// To add a word, copy an entry and change the fields.

const YULE =
  "Yule, G. (2020). The Study of Language (7th ed.). Cambridge University Press — Ch. 5: Word Formation.";
const mw = (w) => ({
  label: `Merriam-Webster: "${w}"`,
  url: `https://www.merriam-webster.com/dictionary/${encodeURIComponent(w)}`,
});

window.WORDS = [
  {
    word: "backburner",
    pos: "noun",
    ipa: "/ˈbækˌbɜːrnər/",
    meaning:
      'A state of low priority; something temporarily set aside to be dealt with later. Often used in the phrase "on the back burner."',
    short: "a state of low priority; set aside for later",
    morphology: {
      process: "Compounding",
      breakdown: "back + burner — two free morphemes joined into one word",
    },
    semantics:
      'Figurative (metaphorical) extension from cooking: a pot on the back burner of a stove simmers while attention goes to the front. Connotes delay and secondary importance; opposite of "front burner".',
    variations: [
      "back burner (open compound)",
      "back-burner (adjective / verb)",
      "put on the back burner (idiom)",
    ],
    example: "We put the expansion plans on the backburner while we focused on funding.",
    misspellings: ["backburnner", "bakburner", "backbruner"],
    refs: [mw("back burner"), YULE],
  },
  {
    word: "serendipity",
    pos: "noun",
    ipa: "/ˌsɛrənˈdɪpɪti/",
    meaning: "The occurrence of fortunate events or discoveries by chance.",
    short: "finding something good by lucky chance",
    morphology: {
      process: "Coinage",
      breakdown:
        'Invented by writer Horace Walpole (1754), from the Persian fairy tale "The Three Princes of Serendip" + the suffix -ity',
    },
    semantics:
      "Positive connotation; associated with luck, accident, and pleasant surprise. Implies the discovery was not planned.",
    variations: ["serendipitous (adjective)", "serendipitously (adverb)"],
    example: "Meeting my business partner on a delayed flight was pure serendipity.",
    misspellings: ["serendipidy", "serendepity", "serindipity"],
    refs: [mw("serendipity"), YULE],
  },
  {
    word: "brunch",
    pos: "noun",
    ipa: "/brʌntʃ/",
    meaning: "A late-morning meal eaten instead of breakfast and lunch.",
    short: "a late-morning meal replacing breakfast and lunch",
    morphology: {
      process: "Blending",
      breakdown: "br(eakfast) + (l)unch — the beginning of one word joined to the end of another",
    },
    semantics: "Combines the meanings of both source words; associated with weekends and leisure.",
    variations: ["brunches (plural)", "to brunch (verb, informal)"],
    example: "We usually have brunch with my cousins on Sundays.",
    misspellings: ["brunsh", "bruntch", "brunche"],
    refs: [mw("brunch"), YULE],
  },
  {
    word: "smog",
    pos: "noun",
    ipa: "/smɑːɡ/",
    meaning: "Air pollution: a mixture of smoke, fog, and chemical fumes.",
    short: "polluted air made of smoke and fog",
    morphology: { process: "Blending", breakdown: "sm(oke) + (f)og" },
    semantics: "Negative connotation; associated with cities, traffic, and industry.",
    variations: ["smoggy (adjective)", "smogs (plural)"],
    example: "The city was covered in thick smog during rush hour.",
    misspellings: ["smogg", "smaug", "smock"],
    refs: [mw("smog"), YULE],
  },
  {
    word: "lab",
    pos: "noun",
    ipa: "/læb/",
    meaning: "A room or building equipped for scientific experiments or research.",
    short: "a room for scientific experiments",
    morphology: {
      process: "Clipping",
      breakdown: "lab(oratory) — a longer word shortened to its first syllable",
    },
    semantics: 'Same meaning as "laboratory" but more informal.',
    variations: ["laboratory (full form)", "labs (plural)", "lab coat, computer lab"],
    example: "Our chemistry class meets in the lab every Thursday.",
    misspellings: ["labb", "lob", "leb"],
    refs: [mw("lab"), YULE],
  },
  {
    word: "NASA",
    pos: "noun (proper)",
    ipa: "/ˈnæsə/",
    meaning:
      "The National Aeronautics and Space Administration, the U.S. government agency for space exploration.",
    short: "the U.S. space agency",
    morphology: {
      process: "Acronym",
      breakdown:
        "N(ational) A(eronautics and) S(pace) A(dministration) — initial letters pronounced as a single word",
    },
    semantics: "Proper noun; associated with space, rockets, astronauts, and science.",
    variations: ["NASA's (possessive)"],
    example: "NASA plans to send astronauts back to the Moon.",
    misspellings: [],
    refs: [{ label: "NASA official website", url: "https://www.nasa.gov" }, YULE],
  },
  {
    word: "FBI",
    pos: "noun (proper)",
    ipa: "/ˌɛf biː ˈaɪ/",
    meaning:
      "The Federal Bureau of Investigation, the main federal law-enforcement agency of the United States.",
    short: "the U.S. federal investigation agency",
    morphology: {
      process: "Initialism",
      breakdown:
        "F(ederal) B(ureau of) I(nvestigation) — each letter is pronounced separately (unlike an acronym)",
    },
    semantics: "Proper noun; associated with crime, investigation, and law enforcement.",
    variations: ["FBI agent", "the Bureau (informal)"],
    example: "The FBI opened an investigation into the case.",
    misspellings: [],
    refs: [{ label: "FBI official website", url: "https://www.fbi.gov" }, YULE],
  },
  {
    word: "unhappiness",
    pos: "noun",
    ipa: "/ʌnˈhæpinəs/",
    meaning: "The state of not being happy; sadness.",
    short: "the state of not being happy",
    morphology: {
      process: "Affixation (Derivation)",
      breakdown: "un- (prefix) + happy (root) + -ness (suffix)",
    },
    semantics:
      'Negative feeling; "un-" reverses the meaning of "happy", and "-ness" turns the adjective into a noun.',
    variations: ["unhappy (adjective)", "unhappily (adverb)", "happiness (antonym)"],
    example: "Her unhappiness at work made her look for a new job.",
    misspellings: ["unhapiness", "unhappyness", "unhappines"],
    refs: [mw("unhappiness"), YULE],
  },
  {
    word: "edit",
    pos: "verb",
    ipa: "/ˈɛdɪt/",
    meaning: "To prepare written or recorded material by correcting, shortening, or changing it.",
    short: "to correct or change written material",
    morphology: {
      process: "Back-formation",
      breakdown: 'Formed from the noun "editor" by removing what looked like the suffix -or',
    },
    semantics: "Action verb; associated with writing, video, and publishing.",
    variations: ["editor (source word)", "edited, editing", "edition"],
    example: "Please edit your essay before submitting it.",
    misspellings: ["eddit", "edet", "editt"],
    refs: [mw("edit"), YULE],
  },
  {
    word: "google",
    pos: "verb",
    ipa: "/ˈɡuːɡəl/",
    meaning:
      "To search for information on the internet, especially using the Google search engine.",
    short: "to search for something online",
    morphology: {
      process: "Conversion",
      breakdown: "The brand name Google (noun) used as a verb without adding any affix",
    },
    semantics: "Informal; brand name that became a general action word.",
    variations: ["googled, googling", "Google (brand name)"],
    example: "I googled the meaning of the word before class.",
    misspellings: ["gogle", "googel", "guugle"],
    refs: [mw("google"), YULE],
  },
  {
    word: "karaoke",
    pos: "noun",
    ipa: "/ˌkæriˈoʊki/",
    meaning:
      "Entertainment in which people sing along to recorded music, usually following lyrics on a screen.",
    short: "singing along to recorded music",
    morphology: {
      process: "Borrowing",
      breakdown: 'Borrowed from Japanese: kara ("empty") + ōke (short for ōkesutora, "orchestra")',
    },
    semantics: "Associated with parties, fun, and bars; very popular in the Philippines and Asia.",
    variations: ["karaoke bar", "karaoke machine", "videoke (Philippine English)"],
    example: "We sang karaoke all night at my tita's birthday party.",
    misspellings: ["karioke", "carioke", "karaokie"],
    refs: [mw("karaoke"), YULE],
  },
  {
    word: "sandwich",
    pos: "noun",
    ipa: "/ˈsænwɪtʃ/",
    meaning: "Two pieces of bread with food such as meat, cheese, or vegetables between them.",
    short: "food between two slices of bread",
    morphology: { process: "Eponym", breakdown: "Named after John Montagu, 4th Earl of Sandwich" },
    semantics:
      'Concrete noun; also used figuratively for anything placed between two things ("sandwiched").',
    variations: ["sandwiches (plural)", "sandwiched (verb, figurative)"],
    example: "I packed a ham sandwich for lunch.",
    misspellings: ["sandwhich", "sanwich", "sandwitch"],
    refs: [mw("sandwich"), YULE],
  },
];

window.IDIOMS = [
  {
    idiom: "on the back burner",
    ipa: "/ɑːn ðə ˈbæk ˌbɜːrnər/",
    meaning: "Set aside as low priority, to be dealt with later.",
    examples: [
      "My plan to learn guitar is on the back burner until finals are over.",
      "The company put the new app on the back burner to fix old bugs.",
      "Don't put your health on the back burner just because you're busy.",
    ],
  },
  {
    idiom: "break the ice",
    ipa: "/breɪk ði aɪs/",
    meaning:
      "To say or do something that makes people feel more relaxed, especially when meeting for the first time.",
    examples: [
      "Our teacher played a game to break the ice on the first day.",
      "He told a joke to break the ice at the meeting.",
      "Asking about her favorite music helped break the ice.",
    ],
  },
  {
    idiom: "piece of cake",
    ipa: "/piːs əv keɪk/",
    meaning: "Something very easy to do.",
    examples: [
      "The quiz was a piece of cake.",
      "For her, fixing computers is a piece of cake.",
      "Don't worry, the test will be a piece of cake if you review.",
    ],
  },
  {
    idiom: "hit the books",
    ipa: "/hɪt ðə bʊks/",
    meaning: "To study hard.",
    examples: [
      "I need to hit the books tonight because of tomorrow's exam.",
      "She hit the books all weekend and passed with high marks.",
      "Finals are coming, so it's time to hit the books.",
    ],
  },
  {
    idiom: "spill the beans",
    ipa: "/spɪl ðə biːnz/",
    meaning: "To reveal a secret.",
    examples: [
      "Who spilled the beans about the surprise party?",
      "Don't spill the beans about the ending of the movie!",
      "He finally spilled the beans about his new job.",
    ],
  },
  {
    idiom: "under the weather",
    ipa: "/ˈʌndər ðə ˈwɛðər/",
    meaning: "Feeling slightly sick.",
    examples: [
      "I'm feeling a bit under the weather today.",
      "She stayed home because she was under the weather.",
      "He looked under the weather after the long trip.",
    ],
  },
  {
    idiom: "cost an arm and a leg",
    ipa: "/kɔːst ən ɑːrm ənd ə lɛɡ/",
    meaning: "To be very expensive.",
    examples: [
      "That new phone costs an arm and a leg.",
      "Fixing the car cost us an arm and a leg.",
      "Concert tickets cost an arm and a leg these days.",
    ],
  },
  {
    idiom: "once in a blue moon",
    ipa: "/wʌns ɪn ə bluː muːn/",
    meaning: "Very rarely.",
    examples: [
      "I only eat fast food once in a blue moon.",
      "My brother calls me once in a blue moon.",
      "We go to the beach once in a blue moon.",
    ],
  },
];

window.PROCESSES = [
  "Compounding",
  "Blending",
  "Clipping",
  "Acronym",
  "Initialism",
  "Affixation (Derivation)",
  "Back-formation",
  "Conversion",
  "Borrowing",
  "Coinage",
  "Eponym",
];
