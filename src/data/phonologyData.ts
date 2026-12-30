export interface VowelSpec {
  grapheme: string;
  ipa: string;
  type: 'short' | 'long' | 'diphthong';
  englishGuide: string;
  exampleRk: string;
  exampleEn: string;
  f1: number;
  f2: number;
  f3: number;
  durationMs: number;
  dialectNote?: string;
}

export interface ConsonantSpec {
  grapheme: string;
  ipa: string;
  description: string;
  rule: string;
  examples: { rk: string; en: string; guide?: string }[];
  dialectNote?: string;
}

export interface SoundChangeRule {
  id: string;
  pattern: string;
  result: string;
  explanation: string;
  examples: { underlying: string; surface: string; meaning: string }[];
}

export interface DialectComparison {
  feature: string;
  runyankore: string;
  rukiga: string;
  note: string;
}

export const ORTHOGRAPHY_FACTS: string[] = [
  'Runyankore–Rukiga uses 5 short vowels (a, e, i, o, u), 5 long vowels (aa, ee, ii, oo, uu), and 3 diphthongs (ai, ei, oi).',
  'The letters X, L, and Q do not exist in native Runyankore–Rukiga spelling; R represents a tap/approximant between English r and l.',
  'Native words never begin with the vowel u (only loanwords or foreign terms such as Uganda may).',
  'Only two double consonants occur in native writing: nn and mm, when the 1st person singular prefix n- meets a verb or pronoun starting with n or m (e.g., nibammanya).',
  'When a word ending in a vowel precedes a word starting with a different vowel, elision is marked with an apostrophe (e.g., omwan’ogu, n’orurimi, eby’okurya).',
  'There are 18 consonant letters in the alphabet representing 21 distinct consonant sounds (counting sh, ny, ts, and palatalized ky/gy).',
];

export const VOWEL_INVENTORY: VowelSpec[] = [
  {
    grapheme: 'a',
    ipa: '/a/',
    type: 'short',
    englishGuide: 'Short open “a” as in mat / father (short)',
    exampleRk: 'kubara',
    exampleEn: 'to count',
    f1: 730,
    f2: 1200,
    f3: 2440,
    durationMs: 115,
  },
  {
    grapheme: 'e',
    ipa: '/e/',
    type: 'short',
    englishGuide: 'Short mid-front “e” as in berry (never English “ee”)',
    exampleRk: 'kuheza',
    exampleEn: 'to finish',
    f1: 500,
    f2: 1920,
    f3: 2560,
    durationMs: 112,
  },
  {
    grapheme: 'i',
    ipa: '/i/',
    type: 'short',
    englishGuide: 'Short close-front “i” as in lit / bit',
    exampleRk: 'kurira',
    exampleEn: 'to cry',
    f1: 310,
    f2: 2280,
    f3: 2950,
    durationMs: 105,
  },
  {
    grapheme: 'o',
    ipa: '/o/',
    type: 'short',
    englishGuide: 'Short mid-back “o” as in doll / more (short)',
    exampleRk: 'kukora',
    exampleEn: 'to do / to work',
    f1: 500,
    f2: 860,
    f3: 2400,
    durationMs: 115,
  },
  {
    grapheme: 'u',
    ipa: '/u/',
    type: 'short',
    englishGuide: 'Short close-back “u” as in courier / put',
    exampleRk: 'kubura',
    exampleEn: 'to get lost',
    f1: 320,
    f2: 760,
    f3: 2250,
    durationMs: 110,
  },
  {
    grapheme: 'aa',
    ipa: '/aː/',
    type: 'long',
    englishGuide: 'Long open “aa” as in father (held twice as long)',
    exampleRk: 'kubaaga',
    exampleEn: 'to slaughter',
    f1: 740,
    f2: 1180,
    f3: 2440,
    durationMs: 240,
  },
  {
    grapheme: 'ee',
    ipa: '/eː/',
    type: 'long',
    englishGuide: 'Long mid-front “ee” (pure long “eh/ey”, never English “ei”)',
    exampleRk: 'kuteeka',
    exampleEn: 'to cook',
    f1: 480,
    f2: 1960,
    f3: 2600,
    durationMs: 235,
  },
  {
    grapheme: 'ii',
    ipa: '/iː/',
    type: 'long',
    englishGuide: 'Long close-front “ii” as in flee / see',
    exampleRk: 'kuhiiga',
    exampleEn: 'to hunt',
    f1: 295,
    f2: 2340,
    f3: 3000,
    durationMs: 230,
  },
  {
    grapheme: 'oo',
    ipa: '/oː/',
    type: 'long',
    englishGuide: 'Long mid-back “oo” as in corner / door (pure long “oh”)',
    exampleRk: 'kuroota',
    exampleEn: 'to dream',
    f1: 480,
    f2: 830,
    f3: 2380,
    durationMs: 240,
  },
  {
    grapheme: 'uu',
    ipa: '/uː/',
    type: 'long',
    englishGuide: 'Long close-back “uu” as in stoop / food',
    exampleRk: 'kubuuza',
    exampleEn: 'to ask',
    f1: 305,
    f2: 720,
    f3: 2220,
    durationMs: 235,
  },
  {
    grapheme: 'ai',
    ipa: '/ai/',
    type: 'diphthong',
    englishGuide: 'Glides from “a” to “i” as in height',
    exampleRk: 'baitu',
    exampleEn: 'but',
    f1: 700,
    f2: 1320,
    f3: 2500,
    durationMs: 215,
    dialectNote: 'In fast Rukiga speech, ai often leans closer to long [ii] (e.g., ndaire).',
  },
  {
    grapheme: 'ei',
    ipa: '/ei/',
    type: 'diphthong',
    englishGuide: 'Glides from “e” to “i” as in reign',
    exampleRk: 'eizooba',
    exampleEn: 'sun / day',
    f1: 480,
    f2: 1980,
    f3: 2660,
    durationMs: 210,
    dialectNote: 'In casual Rukiga speech, ei may also trend toward long [ii].',
  },
  {
    grapheme: 'oi',
    ipa: '/oi/',
    type: 'diphthong',
    englishGuide: 'Glides from “o” to “i” as in quoit / boy (often heard as “wi” in kwetombwita)',
    exampleRk: 'kwetomboita',
    exampleEn: 'to grumble',
    f1: 490,
    f2: 920,
    f3: 2450,
    durationMs: 215,
  },
];

export const CONSONANT_INVENTORY: ConsonantSpec[] = [
  {
    grapheme: 'b',
    ipa: '/β/ ~ /b/',
    description: 'Bilabial fricative (soft) between vowels; hard stop after m',
    rule: 'Pronounce soft [β] (lips almost touching, light v/w quality) except after m where it becomes hard [b].',
    examples: [
      { rk: 'ebara', en: 'spot / mark', guide: 'e-βa-ra' },
      { rk: 'ebihimba', en: 'beans', guide: 'e-βi-hi-mba' },
      { rk: 'embogo', en: 'buffalo', guide: 'e-mbo-go (hard b)' },
    ],
  },
  {
    grapheme: 'c',
    ipa: '/tʃ/',
    description: 'Voiceless palatal affricate',
    rule: 'Always pronounced “ch” as in church — never like English s (ceiling) or k (curious).',
    examples: [
      { rk: 'ecupa', en: 'bottle', guide: 'e-chu-pa' },
      { rk: 'empoca', en: 'soya bean', guide: 'e-mpo-cha' },
      { rk: 'ekicweka', en: 'half / part', guide: 'e-chi-chwe-ka' },
    ],
  },
  {
    grapheme: 'd',
    ipa: '/d/',
    description: 'Voiced alveolar stop',
    rule: 'In native words occurs only after n (nd). Standalone d appears in borrowed words.',
    examples: [
      { rk: 'enda', en: 'stomach', guide: 'e-nda' },
      { rk: 'esande', en: 'week / Sunday', guide: 'e-sa-nde' },
      { rk: 'ediini', en: 'religion (loan)', guide: 'e-dii-ni' },
    ],
  },
  {
    grapheme: 'f',
    ipa: '/f/ ~ /fw/',
    description: 'Voiceless labiodental fricative',
    rule: 'Pronounced like English f, sometimes slightly rounded (fw) before rounded vowels.',
    examples: [
      { rk: 'kufa', en: 'to die', guide: 'ku-fa' },
      { rk: 'esafuriya', en: 'saucepan', guide: 'e-sa-fu-ri-ya' },
    ],
  },
  {
    grapheme: 'g',
    ipa: '/ɡ/ ~ /ɟ/',
    description: 'Hard velar stop or soft palatal before i/y',
    rule: 'Hard [ɡ] before a, e, o, u, w (kugwa, omugati). Softened/palatalized [ɟ / dʒ] before y or i (tugyende, omugyenyi).',
    examples: [
      { rk: 'kugwa', en: 'to fall', guide: 'ku-gwa' },
      { rk: 'tugyende', en: 'let us go', guide: 'tu-je-nde' },
      { rk: 'omugongo', en: 'back', guide: 'o-mu-go-ngo' },
    ],
  },
  {
    grapheme: 'h',
    ipa: '/h/',
    description: 'Voiceless glottal fricative',
    rule: 'Always clearly articulated [h] even between vowels.',
    examples: [
      { rk: 'ngaaha', en: 'no', guide: 'ngaa-ha' },
      { rk: 'eihuri', en: 'egg', guide: 'ei-hu-ri' },
      { rk: 'omuhingi', en: 'farmer', guide: 'o-mu-hi-ngi' },
    ],
  },
  {
    grapheme: 'j',
    ipa: '/dʒ/ ~ /ʒ/',
    description: 'Voiced palatal affricate / fricative',
    rule: 'Always voiced hard “j” as in jam or soft “zh” as in French “je t’aime”.',
    examples: [
      { rk: 'enjangu', en: 'cat', guide: 'e-nja-ngu' },
      { rk: 'enjojo', en: 'elephant', guide: 'e-njo-jo' },
      { rk: 'ija', en: 'come!', guide: 'i-ja' },
    ],
  },
  {
    grapheme: 'k',
    ipa: '/k/ ~ /tʃ/',
    description: 'Hard velar stop or palatalized affricate',
    rule: 'Hard [k] before a, e, o, u, w. Soft/palatalized [tʃ] (“ch”) before i or y (ekitabo, kyamushana). Exception: enkaito keeps hard [k].',
    examples: [
      { rk: 'kureeba', en: 'to see', guide: 'ku-ree-ba (hard k)' },
      { rk: 'ekitabo', en: 'book', guide: 'e-chi-ta-bo (soft ch)' },
      { rk: 'kyamushana', en: 'lunch', guide: 'cha-mu-sha-na' },
      { rk: 'enkaito', en: 'shoe (exception)', guide: 'e-nkai-to (hard k)' },
    ],
  },
  {
    grapheme: 'm',
    ipa: '/m/',
    description: 'Bilabial nasal',
    rule: 'As in English “many”. Participates in prenasalized clusters (mb, mp, mm).',
    examples: [
      { rk: 'amate', en: 'milk', guide: 'a-ma-te' },
      { rk: 'emiti', en: 'trees', guide: 'e-mi-ti' },
    ],
  },
  {
    grapheme: 'n',
    ipa: '/n/',
    description: 'Alveolar nasal',
    rule: 'As in English “no”. Triggers sound changes before b, p, h, r, m.',
    examples: [
      { rk: 'kunaga', en: 'to throw away', guide: 'ku-na-ga' },
      { rk: 'omwana', en: 'child', guide: 'o-mwa-na' },
    ],
  },
  {
    grapheme: 'ny',
    ipa: '/ɲ/',
    description: 'Palatal nasal digraph',
    rule: 'Pronounced like French “gn” in baigner or Spanish “ñ” in niño.',
    examples: [
      { rk: 'enyaanya', en: 'tomatoes', guide: 'e-ɲaa-ɲa' },
      { rk: 'enyama', en: 'meat', guide: 'e-ɲa-ma' },
      { rk: 'omugyenyi', en: 'visitor', guide: 'o-mu-je-ɲi' },
    ],
  },
  {
    grapheme: 'p',
    ipa: '/p/',
    description: 'Voiceless bilabial stop',
    rule: 'Rare in native words except after m (mp) or in loanwords (paasi, pikipiki).',
    examples: [
      { rk: 'empare', en: 'trousers', guide: 'e-mpa-re' },
      { rk: 'empunu', en: 'pig', guide: 'e-mpu-nu' },
      { rk: 'paasi', en: 'flat iron (loan)', guide: 'paa-si' },
    ],
  },
  {
    grapheme: 'r',
    ipa: '/ɾ/ ~ /ɹ/',
    description: 'Alveolar tap/approximant (between r and l)',
    rule: 'Replaces L entirely in Runyankore–Rukiga writing. Light single tap halfway between English r and l.',
    examples: [
      { rk: 'kurara', en: 'to spend the night', guide: 'ku-ɾa-ɾa' },
      { rk: 'kare', en: 'okay / goodbye', guide: 'ka-ɾe' },
      { rk: 'oburungi', en: 'beauty / goodness', guide: 'o-βu-ɾu-ngi' },
    ],
  },
  {
    grapheme: 's',
    ipa: '/s/',
    description: 'Voiceless alveolar fricative',
    rule: 'Sharp “s” as in “say”.',
    examples: [
      { rk: 'kusa', en: 'to grind', guide: 'ku-sa' },
      { rk: 'sebo', en: 'sir / Mr.', guide: 'se-βo' },
    ],
  },
  {
    grapheme: 'sh',
    ipa: '/ʃ/',
    description: 'Voiceless postalveolar fricative digraph',
    rule: 'Pronounced “sh” as in “shop”.',
    examples: [
      { rk: 'kushoma', en: 'to read / study', guide: 'ku-sho-ma' },
      { rk: 'omushaija', en: 'man', guide: 'o-mu-shai-ja' },
    ],
  },
  {
    grapheme: 't',
    ipa: '/t̪/',
    description: 'Voiceless dental stop',
    rule: 'Tongue tip rests gently against the upper front teeth (dental t).',
    examples: [
      { rk: 'taata', en: 'my father', guide: 't̪aa-t̪a' },
      { rk: 'omuntu', en: 'person', guide: 'o-mu-nt̪u' },
    ],
  },
  {
    grapheme: 'ts',
    ipa: '/ts/',
    description: 'Voiceless alveolar affricate digraph',
    rule: 'Pronounced “ts” as in “its”. Distinctly characteristic of Runyankore.',
    examples: [
      { rk: 'endamutsyo', en: 'greetings', guide: 'e-nda-mu-tsyo' },
      { rk: 'amatsiko', en: 'hope', guide: 'a-ma-tsi-ko' },
      { rk: 'kyantsya', en: 'breakfast', guide: 'cha-ntsya' },
    ],
    dialectNote: 'Standard in Runyankore; core Rukiga often omits ts (using s or t equivalents).',
  },
  {
    grapheme: 'v',
    ipa: '/v/',
    description: 'Voiced labiodental fricative',
    rule: 'As in English “very”.',
    examples: [
      { rk: 'kuvuga', en: 'to drive / steer', guide: 'ku-vu-ga' },
      { rk: 'dereva', en: 'driver (loan)', guide: 'de-re-va' },
    ],
  },
  {
    grapheme: 'w',
    ipa: '/w/',
    description: 'Labio-velar approximant / glide',
    rule: 'As in English “way”. Combines widely in bw, cw, gw, kw, mw, nw, nyw, rw, tw.',
    examples: [
      { rk: 'ebwa', en: 'dog (short form)', guide: 'e-bwa' },
      { rk: 'ebinyobwa', en: 'groundnuts', guide: 'e-βi-ɲo-bwa' },
      { rk: 'okunywa', en: 'to drink', guide: 'o-ku-ɲwa' },
    ],
  },
  {
    grapheme: 'y',
    ipa: '/j/',
    description: 'Palatal approximant / glide',
    rule: 'As in English “yes”. Combines in ky, gy, my, ny, sy, tsy, ry.',
    examples: [
      { rk: 'kuyamba', en: 'to help', guide: 'ku-ya-mba' },
      { rk: 'kuyomba', en: 'to shout', guide: 'ku-yo-mba' },
    ],
  },
  {
    grapheme: 'z',
    ipa: '/z/',
    description: 'Voiced alveolar fricative',
    rule: 'As in English “zero”.',
    examples: [
      { rk: 'kuzaana', en: 'to play', guide: 'ku-zaa-na' },
      { rk: 'amazima', en: 'truth', guide: 'a-ma-zi-ma' },
    ],
  },
];

export const SOUND_CHANGE_RULES: SoundChangeRule[] = [
  {
    id: 'n-b-p',
    pattern: 'n + b / p → mb / mp',
    result: 'Labial nasal assimilation',
    explanation: 'When nasal prefix n- precedes b or p, it becomes bilabial m.',
    examples: [
      { underlying: 'ni-n-baaga', surface: 'nimbaaga', meaning: 'I am slaughtering' },
      { underlying: 'en-hango', surface: 'mpango', meaning: 'big (N-class)' },
    ],
  },
  {
    id: 'n-h',
    pattern: 'n + h → mp',
    result: 'Hardening of h after nasal',
    explanation: 'A nasal n- meeting h strengthens h to p and assimilates n to m.',
    examples: [
      { underlying: 'ni-n-hinga', surface: 'nimpinga', meaning: 'I am cultivating' },
      { underlying: 'ni-n-handiika', surface: 'nimpandiika', meaning: 'I am writing' },
    ],
  },
  {
    id: 'n-r',
    pattern: 'n + r → nd',
    result: 'Post-nasal strengthening (exception: n + rungi → nungi)',
    explanation: 'Whenever n- precedes r, r hardens into d (except in the irregular adjective -rungi → nungi).',
    examples: [
      { underlying: 'ni-n-reeba', surface: 'nindeeba', meaning: 'I am seeing' },
      { underlying: 'n-raire', surface: 'ndaire', meaning: 'I slept / spent the night' },
      { underlying: 'n-rungi (irregular)', surface: 'nungi', meaning: 'good (N-class)' },
    ],
  },
  {
    id: 'n-m',
    pattern: 'n + m → m / mm',
    result: 'Double nasal mm',
    explanation: 'First person pronoun n- before m- yields mm or reduces to m.',
    examples: [
      { underlying: 'ni-ba-n-manya', surface: 'nibammanya', meaning: 'they know me' },
    ],
  },
  {
    id: 'u-vowel',
    pattern: 'u + V → wV',
    result: 'Glide formation',
    explanation: 'Before another vowel, the prefix vowel u turns into w to prevent awkward vowel clash.',
    examples: [
      { underlying: 'omu-ana', surface: 'omwana', meaning: 'child' },
      { underlying: 'omu-egi', surface: 'omwegi', meaning: 'student' },
      { underlying: 'ku-eta', surface: 'kweta', meaning: 'to call' },
    ],
  },
  {
    id: 'a-o-e',
    pattern: 'a + o → oo, a + e → ee',
    result: 'Vowel coalescence',
    explanation: 'The prefix vowel a yields and lengthens the root vowel.',
    examples: [
      { underlying: 'aba-ojo', surface: 'aboojo', meaning: 'boys' },
      { underlying: 'aba-egi', surface: 'abeegi', meaning: 'students' },
    ],
  },
  {
    id: 'elision',
    pattern: 'V₁ + V₂ → V₁’V₂',
    result: 'Boundary elision with apostrophe',
    explanation: 'Across word boundaries, a final vowel drops before an initial vowel, marked with an apostrophe.',
    examples: [
      { underlying: 'omwana ogu', surface: 'omwan’ogu', meaning: 'this child' },
      { underlying: 'na orurimi', surface: 'n’orurimi', meaning: 'and the tongue' },
      { underlying: 'ebya okurya', surface: 'eby’okurya', meaning: 'things for eating (food)' },
    ],
  },
];

export const DIALECT_COMPARISONS: DialectComparison[] = [
  {
    feature: 'Affricate ts',
    runyankore: 'endamutsyo, amatsiko, kyantsya',
    rukiga: 'often s/t forms; core Rukiga lacks ts',
    note: 'One of the clearest spoken markers between Runyankore and core Rukiga.',
  },
  {
    feature: 'Diphthongs ai / ei',
    runyankore: 'clear glide [ai], [ei] (ndaire, eizooba)',
    rukiga: 'often leans toward long [ii] in rapid speech',
    note: 'Standard spelling preserves ai and ei in both dialects.',
  },
  {
    feature: 'Thank you',
    runyankore: 'webare (pl. mwebare)',
    rukiga: 'yebare / webare (pl. mwebare)',
    note: 'Both are universally understood across Ankole and Kigezi.',
  },
  {
    feature: 'No / negative particle',
    runyankore: 'ngaaha',
    rukiga: 'ngaho / ngaaha',
    note: 'Avoid Swahili-loan “apaana” when practicing pure Runyankore–Rukiga.',
  },
  {
    feature: 'Regional lexical variants',
    runyankore: 'ekitakuri (sweet potato), enyonyi (plane), ekyoya (hot), enshagarizi (bridesmaids)',
    rukiga: 'ekiriibwa (sweet potato), endegye (plane), ekibiga (hot), ahaansi (below)',
    note: 'Documented directly in Kavunuuzi (UNESCO/Makerere 2009).',
  },
  {
    feature: 'Geographic heartland',
    runyankore: 'Mbarara, Bushenyi, Ntungamo, Ibanda, Kiruhura, Isingiro, Nyabushozi',
    rukiga: 'Kabale, Kanungu, Rukungiri, Rubanda, Kisoro (Bakiga areas)',
    note: 'Mutually intelligible sister varieties forming unified Runyankore–Rukiga.',
  },
];
