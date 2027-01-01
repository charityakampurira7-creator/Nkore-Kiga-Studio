import type { DialectMode, DictionaryEntry } from '../types';

export interface GlossToken {
  source: string;
  target: string;
  morphology?: string;
  matched: boolean;
}

export interface TranslationResult {
  translated: string;
  confidence: 'exact' | 'phrase' | 'word-by-word' | 'partial';
  gloss: GlossToken[];
  notes: string[];
}

interface PhraseEntry {
  rk: string;
  en: string;
  dialect?: 'runyankore' | 'rukiga';
}

const PHRASEBOOK: PhraseEntry[] = [
  { rk: 'oraire ota', en: 'Good morning (how did you spend the night?)' },
  { rk: 'oraire gye', en: 'Good morning / did you sleep well?' },
  { rk: 'ndaire gye', en: 'I slept well / good morning' },
  { rk: 'ndaire kurungi', en: 'I slept well', dialect: 'rukiga' },
  { rk: 'osiibire ota', en: 'Good afternoon / how was your day?' },
  { rk: 'osiibire gye', en: 'I hope you had a good day' },
  { rk: 'nsiibire gye', en: 'I have spent the day well' },
  { rk: 'agandi', en: 'How are you? (what is the news?)' },
  { rk: 'nimarungi', en: 'I am fine / the news is good' },
  { rk: 'ndyaho', en: 'I am here / I am okay' },
  { rk: 'turyaho', en: 'We are fine / we are okay' },
  { rk: 'webare munonga', en: 'Thank you very much', dialect: 'runyankore' },
  { rk: 'yebare munonga', en: 'Thank you very much', dialect: 'rukiga' },
  { rk: 'mwebare munonga', en: 'Thank you all very much' },
  { rk: 'eiziina ryawe noha', en: 'What is your name?' },
  { rk: 'eiziina ryangye ninye', en: 'My name is' },
  { rk: 'nibakweta oha', en: 'What are you called?' },
  { rk: 'nooza nkahi', en: 'Where are you going?' },
  { rk: 'nooruga nkahi', en: 'Where are you coming from?' },
  { rk: 'nyine enjara', en: 'I am hungry' },
  { rk: 'nyine eiriho', en: 'I am thirsty' },
  { rk: 'naruha munonga', en: 'I am very tired' },
  { rk: 'tinkumanya', en: 'I do not know' },
  { rk: 'gamba mpora mpora', en: 'Speak slowly please' },
  { rk: 'nyamba', en: 'Help me' },
  { rk: 'noguza ota', en: 'How much are you selling it for?' },
  { rk: 'ni shiringi zingahi', en: 'How many shillings is it?' },
  { rk: 'ninyenda kurya', en: 'I want to eat' },
  { rk: 'ninyenda kunywa', en: 'I want to drink' },
  { rk: 'ninkunda runyankore', en: 'I love Runyankore' },
  { rk: 'ninkunda rukiga', en: 'I love Rukiga' },
  { rk: 'ninkukunda munonga', en: 'I love you very much' },
  { rk: 'ogumeho', en: 'Stay well / goodbye' },
  { rk: 'ogyendegye', en: 'Safe journey / go well' },
  { rk: 'tureebane nyencakare', en: 'See you tomorrow' },
  { rk: 'nashemererwa kukureeba', en: 'I am glad to see you' },
  { rk: 'ni kirungi', en: 'It is good' },
  { rk: 'tikiine nshonga', en: 'No problem / it does not matter' },
  { rk: 'tinyine nshonga', en: 'I have no problem' },
  { rk: 'shana iwe', en: 'And how about you?' },
  { rk: 'kodi kodi', en: 'May I come in? (knock knock)' },
  { rk: 'taahamu', en: 'Come in / enter' },
  { rk: 'shutama aha', en: 'Sit here' },
  { rk: 'omuka baraire bata', en: 'How did the family spend the night?' },
  { rk: 'omuka baraire gye', en: 'At home they slept well' },
  { rk: 'ni shaaha zingahi', en: 'What time is it?' },
  { rk: 'kureeba', en: 'to see' },
  { rk: 'kugyenda', en: 'to go' },
];

const FUNCTION_WORDS_RK_EN: Record<string, string> = {
  na: 'and/with',
  kandi: 'and/again',
  kwonka: 'but/only',
  ninga: 'or',
  ni: 'is/are',
  ti: 'is not',
  omu: 'in/inside',
  omuri: 'in/within',
  aha: 'at/on/here',
  ahari: 'to/about',
  buri: 'every',
  munonga: 'very/much',
  mpora: 'slowly',
  hati: 'now',
  erizooba: 'today',
  nyencakare: 'tomorrow',
  nyenkyakare: 'tomorrow',
  nyomwabazyo: 'yesterday',
  eego: 'yes',
  ego: 'yes',
  ngaaha: 'no',
  ngaho: 'no',
  sebo: 'sir',
  nyabo: 'madam',
  kare: 'okay/long ago',
  oha: 'who',
  ki: 'what',
  nkahi: 'where',
  hi: 'where',
  ryari: 'when',
  ahabwenki: 'why',
  ahanki: 'why',
  ota: 'how',
  nyowe: 'I/me',
  iwe: 'you',
  itwe: 'we/us',
  imwe: 'you (pl)',
  bo: 'they/them',
  wangye: 'my',
  waawe: 'your',
  ryangye: 'my',
  ryawe: 'your',
  kyangye: 'my',
  kyawe: 'your',
  yangye: 'my',
  yaawe: 'your',
};

const FUNCTION_WORDS_EN_RK: Record<string, string> = {
  i: 'nyowe',
  me: 'nyowe',
  you: 'iwe',
  we: 'itwe',
  they: 'bo',
  and: 'na',
  with: 'na',
  but: 'kwonka',
  or: 'ninga',
  is: 'ni',
  are: 'ni',
  in: 'omu',
  on: 'aha',
  at: 'aha',
  to: 'omu',
  yes: 'eego',
  no: 'ngaaha',
  please: 'nyaabura',
  very: 'munonga',
  now: 'hati',
  today: 'erizooba',
  tomorrow: 'nyencakare',
  yesterday: 'nyomwabazyo',
  where: 'nkahi',
  what: 'ki',
  who: 'oha',
  when: 'ryari',
  why: 'ahabwenki',
  how: 'ota',
  sir: 'sebo',
  madam: 'nyabo',
  my: 'wangye',
  your: 'waawe',
  good: 'kirungi',
  bad: 'kibi',
  big: 'kihango',
  small: 'kikye',
  every: 'buri',
};

const EN_STOPWORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'by', 'with', 'from',
  'as', 'or', 'and', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'it', 'its', 'that', 'this', 'these', 'those', 'who', 'whom', 'which', 'what',
  'where', 'when', 'why', 'how', 'one', 'someone', 'something', 'person', 'thing',
  'used', 'type', 'kind', 'sort', 'part', 'made', 'given', 'called', 'also',
  'especially', 'usually', 'normally', 'often', 'mainly', 'very', 'more', 'most',
  'other', 'others', 'into', 'onto', 'over', 'under', 'about', 'after', 'before',
  'during', 'while', 'such', 'like', 'than', 'then', 'has', 'have', 'had', 'do',
  'does', 'did', 'not', 'no', 'lit', 'eg', 'ie', 'etc', 'var', 'see', 'pl', 'sing',
  'ref', 'usage', 'colloq', 'fig', 'arch', 'obs', 'esp', 'approx',
]);

const LEADING_QUALIFIER_RE =
  /^(?:to\s+be\s+|to\s+|a\s+|an\s+|the\s+|lit\.?\s+|e\.?g\.?\s+|i\.?e\.?\s+|used\s+for\s+|used\s+to\s+|one\s+who\s+|person\s+who\s+|type\s+of\s+|kind\s+of\s+|sort\s+of\s+|usually\s+|especially\s+|esp\.?\s+|normally\s+|often\s+|mainly\s+)/i;

function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[?!.,;:()[\]"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanNoApos(s: string): string {
  return clean(s).replace(/'/g, '').replace(/\s+/g, ' ').trim();
}

function stripLeadingHyphen(s: string): string {
  return s.replace(/^-+/, '').trim();
}

function stripQualifiers(phrase: string): string {
  let out = phrase.trim();
  for (let i = 0; i < 3; i++) {
    const next = out.replace(LEADING_QUALIFIER_RE, '').trim();
    if (next === out) break;
    out = next;
  }
  return out;
}

function extractParentheticals(raw: string): { outer: string; parens: string[] } {
  const parens: string[] = [];
  const outer = raw.replace(/\(([^)]*)\)/g, (_, inner: string) => {
    const trimmed = inner.trim();
    if (trimmed) parens.push(trimmed);
    return ' ';
  });
  return { outer: outer.replace(/\s+/g, ' ').trim(), parens };
}

function splitSenses(text: string): string[] {
  return text
    .split(/[;/,]+/)
    .map((part) => clean(stripQualifiers(part)))
    .filter((part) => part.length >= 2);
}

interface ExtractedSenses {
  primary: string[];
  secondary: string[];
  keywords: string[];
}

function extractEnglishSenses(rawEnglish: string): ExtractedSenses {
  const { outer, parens } = extractParentheticals(rawEnglish);
  const primarySet = new Set<string>();
  const secondarySet = new Set<string>();
  const keywordSet = new Set<string>();

  const rawOuterClean = clean(outer);
  if (rawOuterClean) {
    primarySet.add(rawOuterClean);
    const rawOuterNoApos = cleanNoApos(rawOuterClean);
    if (rawOuterNoApos) primarySet.add(rawOuterNoApos);
  }
  for (const rawPart of outer.split(/[;/,]+/)) {
    const rp = clean(rawPart);
    if (rp.length >= 2) {
      primarySet.add(rp);
      const rpNoApos = cleanNoApos(rp);
      if (rpNoApos) primarySet.add(rpNoApos);
    }
  }

  const cleanedOuter = clean(stripQualifiers(outer));
  if (cleanedOuter) primarySet.add(cleanedOuter);

  const outerParts = splitSenses(outer);
  for (const part of outerParts) {
    primarySet.add(part);
    const noApos = cleanNoApos(part);
    if (noApos) primarySet.add(noApos);
  }

  for (const paren of parens) {
    const cleanedParen = clean(stripQualifiers(paren));
    if (cleanedParen) secondarySet.add(cleanedParen);
    for (const part of splitSenses(paren)) {
      secondarySet.add(part);
      const noApos = cleanNoApos(part);
      if (noApos) secondarySet.add(noApos);
    }
  }

  const allText = `${outer} ${parens.join(' ')}`;
  for (const tok of clean(allText).split(' ')) {
    const word = tok.replace(/^'+|'+$/g, '');
    if (word.length < 2) continue;
    if (EN_STOPWORDS.has(word)) continue;
    if (/^\d+$/.test(word)) continue;
    keywordSet.add(word);
  }

  // Always preserve every individual word from short 1-word outer definitions even if stopword-like
  if (outerParts.length === 1 && !outerParts[0].includes(' ') && outerParts[0].length >= 1) {
    keywordSet.add(outerParts[0]);
  }

  return {
    primary: [...primarySet],
    secondary: [...secondarySet],
    keywords: [...keywordSet],
  };
}

function shortGloss(english: string): string {
  const { outer } = extractParentheticals(english);
  const base = outer || english.replace(/[()]/g, '');
  const first = base.split(/[;/]/)[0].trim();
  // Keep comma-separated concise gloss if it isn't a long sentence
  const parts = first.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 0 && parts[0].length <= 40) {
    return parts[0];
  }
  return first.trim();
}

function primaryRkForm(entry: DictionaryEntry): string {
  return entry.headword.split('/')[0].trim();
}

function pushMap<T>(map: Map<string, T[]>, key: string, value: T): void {
  if (!key) return;
  const list = map.get(key);
  if (list) {
    if (!list.includes(value)) list.push(value);
  } else {
    map.set(key, [value]);
  }
}

interface TranslationIndex {
  rkPhraseMap: Map<string, DictionaryEntry[]>;
  rkExampleMap: Map<string, string>;
  enPrimaryMap: Map<string, DictionaryEntry[]>;
  enSecondaryMap: Map<string, DictionaryEntry[]>;
  enKeywordMap: Map<string, DictionaryEntry[]>;
  enExampleMap: Map<string, string>;
  rkPhrasebookMap: Map<string, PhraseEntry>;
  enPhrasebookMap: Map<string, PhraseEntry>;
  rkPhrasebookNoApos: Map<string, PhraseEntry>;
  enPhrasebookNoApos: Map<string, PhraseEntry>;
}

const indexCache = new WeakMap<DictionaryEntry[], { length: number; index: TranslationIndex }>();

function getIndex(entries: DictionaryEntry[]): TranslationIndex {
  const cached = indexCache.get(entries);
  if (cached && cached.length === entries.length) {
    return cached.index;
  }

  const rkPhraseMap = new Map<string, DictionaryEntry[]>();
  const rkExampleMap = new Map<string, string>();
  const enPrimaryMap = new Map<string, DictionaryEntry[]>();
  const enSecondaryMap = new Map<string, DictionaryEntry[]>();
  const enKeywordMap = new Map<string, DictionaryEntry[]>();
  const enExampleMap = new Map<string, string>();
  const rkPhrasebookMap = new Map<string, PhraseEntry>();
  const enPhrasebookMap = new Map<string, PhraseEntry>();
  const rkPhrasebookNoApos = new Map<string, PhraseEntry>();
  const enPhrasebookNoApos = new Map<string, PhraseEntry>();

  for (const p of PHRASEBOOK) {
    const rkKey = clean(p.rk);
    if (rkKey && !rkPhrasebookMap.has(rkKey)) rkPhrasebookMap.set(rkKey, p);
    const rkNoApos = cleanNoApos(p.rk);
    if (rkNoApos && !rkPhrasebookNoApos.has(rkNoApos)) rkPhrasebookNoApos.set(rkNoApos, p);

    const { outer, parens } = extractParentheticals(p.en);
    const enVariants = new Set<string>();
    const outerClean = clean(outer);
    if (outerClean) enVariants.add(outerClean);
    for (const part of outer.split('/')) {
      const c = clean(part);
      if (c) enVariants.add(c);
    }
    for (const paren of parens) {
      const c = clean(paren);
      if (c) enVariants.add(c);
    }
    for (const v of enVariants) {
      if (!enPhrasebookMap.has(v)) enPhrasebookMap.set(v, p);
      const va = cleanNoApos(v);
      if (va && !enPhrasebookNoApos.has(va)) enPhrasebookNoApos.set(va, p);
    }
  }

  for (const entry of entries) {
    // 1. Index Runyankore-Rukiga headword, slash variants, hyphen-stripped stems, plural, apostrophe-stripped
    const rkCandidates = new Set<string>();
    const addRkVariant = (raw?: string) => {
      if (!raw) return;
      const cleaned = clean(raw);
      if (!cleaned) return;
      rkCandidates.add(cleaned);
      const noApos = cleanNoApos(cleaned);
      if (noApos) rkCandidates.add(noApos);
      const noHyphen = clean(stripLeadingHyphen(raw));
      if (noHyphen) {
        rkCandidates.add(noHyphen);
        const noHyphenNoApos = cleanNoApos(noHyphen);
        if (noHyphenNoApos) rkCandidates.add(noHyphenNoApos);
      }
    };

    addRkVariant(entry.headword);
    for (const part of entry.headword.split('/')) {
      addRkVariant(part);
    }
    if (entry.plural) {
      addRkVariant(entry.plural);
      for (const part of entry.plural.split('/')) {
        addRkVariant(part);
      }
    }
    for (const key of rkCandidates) {
      pushMap(rkPhraseMap, key, entry);
    }

    // 2. Index English primary senses, parenthetical secondary senses, and definition keywords
    const senses = extractEnglishSenses(entry.english);
    for (const p of senses.primary) {
      pushMap(enPrimaryMap, p, entry);
    }
    for (const s of senses.secondary) {
      pushMap(enSecondaryMap, s, entry);
    }
    for (const kw of senses.keywords) {
      pushMap(enKeywordMap, kw, entry);
    }

    // 3. Index example sentences bidirectionally
    if (entry.exampleRk && entry.exampleEn) {
      const exRk = clean(entry.exampleRk);
      const exEn = clean(entry.exampleEn);
      if (exRk && !rkExampleMap.has(exRk)) rkExampleMap.set(exRk, entry.exampleEn);
      const exRkNoApos = cleanNoApos(entry.exampleRk);
      if (exRkNoApos && !rkExampleMap.has(exRkNoApos)) rkExampleMap.set(exRkNoApos, entry.exampleEn);

      if (exEn && !enExampleMap.has(exEn)) enExampleMap.set(exEn, entry.exampleRk);
      const exEnNoApos = cleanNoApos(entry.exampleEn);
      if (exEnNoApos && !enExampleMap.has(exEnNoApos)) enExampleMap.set(exEnNoApos, entry.exampleRk);
    }
  }

  const index: TranslationIndex = {
    rkPhraseMap,
    rkExampleMap,
    enPrimaryMap,
    enSecondaryMap,
    enKeywordMap,
    enExampleMap,
    rkPhrasebookMap,
    enPhrasebookMap,
    rkPhrasebookNoApos,
    enPhrasebookNoApos,
  };
  indexCache.set(entries, { length: entries.length, index });
  return index;
}

function pickBest(
  list: DictionaryEntry[] | undefined,
  dialect: DialectMode,
  preferredKey?: string,
  preferVerb?: boolean
): DictionaryEntry | null {
  if (!list || list.length === 0) return null;
  if (list.length === 1) return list[0];

  const keyLower = preferredKey ? clean(preferredKey) : '';
  let best = list[0];
  let bestScore = -Infinity;

  for (const e of list) {
    let score = 0;
    if (dialect === 'unified' || e.dialect === 'both' || e.dialect === dialect) {
      score += 20;
    }
    if (preferVerb && e.pos.toLowerCase().startsWith('v')) {
      score += 50;
    }
    if (keyLower) {
      const rawSg = shortGloss(e.english);
      const sg = clean(preferVerb ? stripQualifiers(rawSg) : rawSg);
      if (sg === keyLower) score += 40;
      else if (sg.startsWith(`${keyLower} `) || sg.endsWith(` ${keyLower}`)) score += 15;
    }
    // Prefer shorter, more direct definitions when otherwise tied
    score -= Math.min(e.english.length, 120) / 10;

    if (score > bestScore) {
      bestScore = score;
      best = e;
    }
  }

  return best;
}

function pickPhrasebook(p: PhraseEntry | undefined, dialect: DialectMode): PhraseEntry | undefined {
  if (!p) return undefined;
  if (dialect !== 'unified' && p.dialect && p.dialect !== dialect) return p;
  return p;
}

function findRkInMap(
  key: string,
  rkPhraseMap: Map<string, DictionaryEntry[]>,
  dialect: DialectMode
): DictionaryEntry | null {
  return (
    pickBest(rkPhraseMap.get(key), dialect) ||
    pickBest(rkPhraseMap.get(cleanNoApos(key)), dialect)
  );
}

const VERB_PREFIXES: Array<{ prefix: string; label: string }> = [
  { prefix: 'tindi', label: 'ti-n- (I do not)' },
  { prefix: 'tito', label: 'ti-o- (you do not)' },
  { prefix: 'titu', label: 'ti-tu- (we do not)' },
  { prefix: 'timu', label: 'ti-mu- (you pl. do not)' },
  { prefix: 'tiba', label: 'ti-ba- (they do not)' },
  { prefix: 'tinku', label: 'ti-n-ku- (I am not)' },
  { prefix: 'toku', label: 'ti-o-ku- (you are not)' },
  { prefix: 'taku', label: 'ti-a-ku- (he/she is not)' },
  { prefix: 'niny', label: 'ni-n- (I am)' },
  { prefix: 'nin', label: 'ni-n- (I am / I)' },
  { prefix: 'nim', label: 'ni-n- (I am / I)' },
  { prefix: 'noo', label: 'ni-o- (you are)' },
  { prefix: 'naa', label: 'ni-a- (he/she is)' },
  { prefix: 'nitu', label: 'ni-tu- (we are)' },
  { prefix: 'nimu', label: 'ni-mu- (you pl. are)' },
  { prefix: 'niba', label: 'ni-ba- (they are)' },
  { prefix: 'nku', label: 'n-ku- (I ... you)' },
  { prefix: 'oku', label: 'o- + ku- (to ...)' },
  { prefix: 'okw', label: 'o- + kw- (to ...)' },
  { prefix: 'ku', label: 'ku- (infinitive)' },
  { prefix: 'kw', label: 'kw- (infinitive)' },
  { prefix: 'tu', label: 'tu- (we)' },
  { prefix: 'mu', label: 'mu- (you pl.)' },
  { prefix: 'ba', label: 'ba- (they)' },
  { prefix: 'na', label: 'n- (I / past)' },
  { prefix: 'wa', label: 'o-aa- (you past)' },
  { prefix: 'ya', label: 'a-aa- (he/she past)' },
];

const NOUN_CLASS_ALTERNATIONS: Array<[string, string[], string]> = [
  ['ebi', ['eki'], 'pl. EBI- of EKI-'],
  ['aba', ['omu', 'omw'], 'pl. ABA- of OMU-'],
  ['emi', ['omu', 'omw'], 'pl. EMI- of OMU-'],
  ['ama', ['ei', 'eri', 'oku'], 'pl. AMA- of EI-/ERI-'],
  ['obu', ['aka'], 'pl. OBU- of AKA-'],
  ['en', ['oru'], 'pl. EN- of ORU-'],
  ['em', ['oru'], 'pl. EM- of ORU-'],
];

function analyzeRkMorphology(
  token: string,
  rkPhraseMap: Map<string, DictionaryEntry[]>,
  dialect: DialectMode
): { entry: DictionaryEntry; morphology: string; isPlural?: boolean } | null {
  const normalized = clean(token);

  // Elided apostrophe forms: e.g. n'ebitabo -> ebitabo, ky'omuntu -> omuntu
  const aposIdx = normalized.indexOf("'");
  if (aposIdx > 0 && aposIdx <= 4) {
    const pre = normalized.slice(0, aposIdx);
    const rest = normalized.slice(aposIdx + 1);
    const hit = findRkInMap(rest, rkPhraseMap, dialect);
    if (hit) {
      const label = pre === 'n' ? 'and ' : 'of ';
      return { entry: hit, morphology: `elided ${pre}' + ${rest} (${label}${shortGloss(hit.english)})` };
    }
  }

  // Noun-class alternations (plural <-> singular)
  for (const [fromPrefix, toPrefixes, note] of NOUN_CLASS_ALTERNATIONS) {
    if (normalized.startsWith(fromPrefix) && normalized.length > fromPrefix.length + 2) {
      const stem = normalized.slice(fromPrefix.length);
      for (const toPrefix of toPrefixes) {
        const hit = findRkInMap(toPrefix + stem, rkPhraseMap, dialect);
        if (hit) {
          return { entry: hit, morphology: note, isPlural: true };
        }
      }
    }
  }

  // Strip verb subject/tense/negation prefixes and match infinitive (ku-/oku-) or stem
  for (const rule of VERB_PREFIXES) {
    if (normalized.startsWith(rule.prefix) && normalized.length > rule.prefix.length + 2) {
      const stem = normalized.slice(rule.prefix.length);
      const candidates = [`ku${stem}`, `oku${stem}`, `kw${stem}`, `okw${stem}`, stem];
      for (const c of candidates) {
        const hit = findRkInMap(c, rkPhraseMap, dialect);
        if (hit) {
          return { entry: hit, morphology: `${rule.label} + -${stem}` };
        }
      }
    }
  }

  // Initial vowel dropped after prepositions (omu/aha) or negatives
  for (const iv of ['o', 'e', 'a']) {
    const hit = findRkInMap(iv + normalized, rkPhraseMap, dialect);
    if (hit) {
      return { entry: hit, morphology: `IV-dropped (${iv}-)` };
    }
  }

  return null;
}

function englishInflectionCandidates(
  key: string
): Array<{ base: string; isPlural: boolean; preferVerb: boolean }> {
  const out: Array<{ base: string; isPlural: boolean; preferVerb: boolean }> = [];
  const seen = new Set<string>();
  const add = (base: string, isPlural: boolean, preferVerb: boolean) => {
    if (base.length < 2 || seen.has(base)) return;
    seen.add(base);
    out.push({ base, isPlural, preferVerb });
  };

  if (key.endsWith('ies') && key.length > 4) {
    add(key.slice(0, -3) + 'y', true, false);
  }
  if (key.endsWith('es') && key.length > 3) {
    add(key.slice(0, -2), true, false);
  }
  if (key.endsWith('s') && key.length > 2) {
    add(key.slice(0, -1), true, false);
  }
  if (key.endsWith('ing') && key.length > 5) {
    const stem = key.slice(0, -3);
    add(stem, false, true);
    add(stem + 'e', false, true);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1), false, true);
    }
  }
  if (key.endsWith('ed') && key.length > 4) {
    const stem = key.slice(0, -2);
    add(stem, false, true);
    add(stem + 'e', false, true);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1), false, true);
    }
  }

  return out;
}

function lookupEnglishTerm(
  term: string,
  index: TranslationIndex,
  dialect: DialectMode,
  allowKeyword: boolean,
  preferVerb?: boolean
): { entry: DictionaryEntry; isPlural: boolean; morphology?: string } | null {
  const keys = [term];
  const noApos = cleanNoApos(term);
  if (noApos && noApos !== term) keys.push(noApos);

  for (const k of keys) {
    const primary = pickBest(index.enPrimaryMap.get(k), dialect, k, preferVerb);
    if (primary) return { entry: primary, isPlural: false };
  }
  for (const k of keys) {
    const secondary = pickBest(index.enSecondaryMap.get(k), dialect, k, preferVerb);
    if (secondary) return { entry: secondary, isPlural: false, morphology: 'definition sense' };
  }
  if (allowKeyword) {
    for (const k of keys) {
      const kw = pickBest(index.enKeywordMap.get(k), dialect, k, preferVerb);
      if (kw) return { entry: kw, isPlural: false, morphology: 'definition match' };
    }
  }
  return null;
}

export function translateText(
  input: string,
  direction: 'rk-en' | 'en-rk',
  entries: DictionaryEntry[],
  dialect: DialectMode = 'unified'
): TranslationResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { translated: '', confidence: 'exact', gloss: [], notes: [] };
  }

  const index = getIndex(entries);
  const key = clean(trimmed);
  const keyNoApos = cleanNoApos(trimmed);
  const notes: string[] = [];

  // 1. Exact full-input matches (Phrasebook -> Example sentences -> Dictionary entry)
  if (direction === 'rk-en') {
    const phrase =
      pickPhrasebook(index.rkPhrasebookMap.get(key), dialect) ||
      pickPhrasebook(index.rkPhrasebookNoApos.get(keyNoApos), dialect);
    if (phrase) {
      return {
        translated: phrase.en,
        confidence: 'exact',
        gloss: [{ source: trimmed, target: phrase.en, matched: true, morphology: 'phrasebook' }],
        notes: phrase.dialect ? [`Preferred in ${phrase.dialect}.`] : [],
      };
    }

    const exTarget = index.rkExampleMap.get(key) || index.rkExampleMap.get(keyNoApos);
    if (exTarget) {
      return {
        translated: exTarget,
        confidence: 'exact',
        gloss: [{ source: trimmed, target: exTarget, matched: true, morphology: 'dictionary example' }],
        notes: [],
      };
    }

    const dictHit = findRkInMap(key, index.rkPhraseMap, dialect);
    if (dictHit) {
      return {
        translated: dictHit.english,
        confidence: 'exact',
        gloss: [
          {
            source: trimmed,
            target: dictHit.english,
            matched: true,
            morphology: `${dictHit.pos}${dictHit.nounClass ? ` · ${dictHit.nounClass}` : ''}`,
          },
        ],
        notes: dictHit.plural ? [`Plural: ${dictHit.plural}`] : [],
      };
    }
  } else {
    const phrase =
      pickPhrasebook(index.enPhrasebookMap.get(key), dialect) ||
      pickPhrasebook(index.enPhrasebookNoApos.get(keyNoApos), dialect);
    if (phrase) {
      return {
        translated: phrase.rk,
        confidence: 'exact',
        gloss: [{ source: trimmed, target: phrase.rk, matched: true, morphology: 'phrasebook' }],
        notes: phrase.dialect ? [`Preferred in ${phrase.dialect}.`] : [],
      };
    }

    const exTarget = index.enExampleMap.get(key) || index.enExampleMap.get(keyNoApos);
    if (exTarget) {
      return {
        translated: exTarget,
        confidence: 'exact',
        gloss: [{ source: trimmed, target: exTarget, matched: true, morphology: 'dictionary example' }],
        notes: [],
      };
    }

    const exactPrimary =
      pickBest(index.enPrimaryMap.get(key), dialect, key) ||
      pickBest(index.enPrimaryMap.get(keyNoApos), dialect, keyNoApos);
    if (exactPrimary) {
      const target = primaryRkForm(exactPrimary);
      return {
        translated: target,
        confidence: 'exact',
        gloss: [
          {
            source: trimmed,
            target,
            matched: true,
            morphology: `${exactPrimary.pos}${exactPrimary.nounClass ? ` · ${exactPrimary.nounClass}` : ''}`,
          },
        ],
        notes: exactPrimary.plural ? [`Plural: ${exactPrimary.plural}`] : [],
      };
    }

    if (!key.includes(' ')) {
      for (const candidate of englishInflectionCandidates(key)) {
        const primaryHit = pickBest(
          index.enPrimaryMap.get(candidate.base),
          dialect,
          candidate.base,
          candidate.preferVerb
        );
        if (primaryHit) {
          const target =
            candidate.isPlural && primaryHit.plural
              ? primaryHit.plural
              : primaryRkForm(primaryHit);
          return {
            translated: target,
            confidence: 'exact',
            gloss: [
              {
                source: trimmed,
                target,
                matched: true,
                morphology: candidate.isPlural
                  ? `plural of ${candidate.base}`
                  : `form of ${candidate.base}`,
              },
            ],
            notes: [primaryHit.english],
          };
        }
      }
    }

    const exactSecondary =
      pickBest(index.enSecondaryMap.get(key), dialect, key) ||
      pickBest(index.enSecondaryMap.get(keyNoApos), dialect, keyNoApos);
    if (exactSecondary) {
      const target = primaryRkForm(exactSecondary);
      return {
        translated: target,
        confidence: 'exact',
        gloss: [
          {
            source: trimmed,
            target,
            matched: true,
            morphology: `${exactSecondary.pos}${exactSecondary.nounClass ? ` · ${exactSecondary.nounClass}` : ''} · definition sense`,
          },
        ],
        notes: [exactSecondary.english],
      };
    }

    if (!key.includes(' ')) {
      for (const candidate of englishInflectionCandidates(key)) {
        const hit = lookupEnglishTerm(
          candidate.base,
          index,
          dialect,
          false,
          candidate.preferVerb
        );
        if (hit) {
          const target =
            candidate.isPlural && hit.entry.plural
              ? hit.entry.plural
              : primaryRkForm(hit.entry);
          return {
            translated: target,
            confidence: 'exact',
            gloss: [
              {
                source: trimmed,
                target,
                matched: true,
                morphology: candidate.isPlural
                  ? `plural of ${candidate.base}`
                  : `form of ${candidate.base}`,
              },
            ],
            notes: [hit.entry.english],
          };
        }
      }

      const kwHit = pickBest(index.enKeywordMap.get(key), dialect, key);
      if (kwHit) {
        const target = primaryRkForm(kwHit);
        return {
          translated: target,
          confidence: 'exact',
          gloss: [
            {
              source: trimmed,
              target,
              matched: true,
              morphology: `${kwHit.pos}${kwHit.nounClass ? ` · ${kwHit.nounClass}` : ''} · definition match`,
            },
          ],
          notes: [kwHit.english],
        };
      }
    }
  }

  // 2. Greedy longest-match n-gram scan (window 6 down to 1)
  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  const cleanTokens = rawTokens.map((t) => clean(t));
  const gloss: GlossToken[] = [];
  let matchedCount = 0;
  let totalTokens = 0;
  let i = 0;

  while (i < rawTokens.length) {
    const maxLen = Math.min(6, rawTokens.length - i);
    let matchedMulti = false;

    if (maxLen >= 2) {
      for (let len = maxLen; len >= 2; len--) {
        const spanClean = cleanTokens.slice(i, i + len).join(' ');
        if (!spanClean) continue;
        const spanNoApos = cleanNoApos(spanClean);
        const spanRaw = rawTokens.slice(i, i + len).join(' ');

        if (direction === 'rk-en') {
          const phrase =
            pickPhrasebook(index.rkPhrasebookMap.get(spanClean), dialect) ||
            pickPhrasebook(index.rkPhrasebookNoApos.get(spanNoApos), dialect);
          if (phrase) {
            gloss.push({
              source: spanRaw,
              target: shortGloss(phrase.en),
              morphology: 'phrase',
              matched: true,
            });
            matchedCount += len;
            totalTokens += len;
            i += len;
            matchedMulti = true;
            break;
          }

          const dictMulti = findRkInMap(spanClean, index.rkPhraseMap, dialect);
          if (dictMulti) {
            gloss.push({
              source: spanRaw,
              target: shortGloss(dictMulti.english),
              morphology: `${dictMulti.pos} (phrase)`,
              matched: true,
            });
            matchedCount += len;
            totalTokens += len;
            i += len;
            matchedMulti = true;
            break;
          }
        } else {
          const phrase =
            pickPhrasebook(index.enPhrasebookMap.get(spanClean), dialect) ||
            pickPhrasebook(index.enPhrasebookNoApos.get(spanNoApos), dialect);
          if (phrase) {
            gloss.push({
              source: spanRaw,
              target: phrase.rk,
              morphology: 'phrase',
              matched: true,
            });
            matchedCount += len;
            totalTokens += len;
            i += len;
            matchedMulti = true;
            break;
          }

          const dictMulti = lookupEnglishTerm(spanClean, index, dialect, false);
          if (dictMulti) {
            gloss.push({
              source: spanRaw,
              target: primaryRkForm(dictMulti.entry),
              morphology: dictMulti.morphology || `${dictMulti.entry.pos} (phrase)`,
              matched: true,
            });
            matchedCount += len;
            totalTokens += len;
            i += len;
            matchedMulti = true;
            break;
          }
        }
      }
    }

    if (matchedMulti) continue;

    // Single-token lookup
    const raw = rawTokens[i];
    const tokenKey = cleanTokens[i];
    i += 1;
    if (!tokenKey) continue;
    totalTokens += 1;

    if (direction === 'rk-en') {
      const exact = findRkInMap(tokenKey, index.rkPhraseMap, dialect);
      if (exact) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: shortGloss(exact.english),
          morphology: exact.pos,
          matched: true,
        });
        continue;
      }

      if (FUNCTION_WORDS_RK_EN[tokenKey]) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: FUNCTION_WORDS_RK_EN[tokenKey],
          morphology: 'function word',
          matched: true,
        });
        continue;
      }

      const analyzed = analyzeRkMorphology(tokenKey, index.rkPhraseMap, dialect);
      if (analyzed) {
        matchedCount += 1;
        const base = shortGloss(analyzed.entry.english);
        gloss.push({
          source: raw,
          target: analyzed.isPlural && !base.endsWith('s') ? `${base} (pl.)` : base,
          morphology: analyzed.morphology,
          matched: true,
        });
        continue;
      }

      gloss.push({ source: raw, target: raw, matched: false });
    } else {
      const primaryHit = lookupEnglishTerm(tokenKey, index, dialect, false);
      if (primaryHit && !primaryHit.morphology) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: primaryRkForm(primaryHit.entry),
          morphology: primaryHit.entry.pos,
          matched: true,
        });
        continue;
      }

      if (FUNCTION_WORDS_EN_RK[tokenKey]) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: FUNCTION_WORDS_EN_RK[tokenKey],
          morphology: 'function word',
          matched: true,
        });
        continue;
      }

      if (primaryHit) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: primaryRkForm(primaryHit.entry),
          morphology: primaryHit.morphology,
          matched: true,
        });
        continue;
      }

      // Inflected English forms (-s, -es, -ies, -ing, -ed) against primary/secondary senses first
      const inflectionCandidates = englishInflectionCandidates(tokenKey);
      let inflectedHit = false;
      for (const candidate of inflectionCandidates) {
        const hit = lookupEnglishTerm(
          candidate.base,
          index,
          dialect,
          false,
          candidate.preferVerb
        );
        if (hit) {
          matchedCount += 1;
          const usePlural = candidate.isPlural && hit.entry.plural;
          gloss.push({
            source: raw,
            target: usePlural ? hit.entry.plural! : primaryRkForm(hit.entry),
            morphology: candidate.isPlural
              ? `plural of ${candidate.base}`
              : `form of ${candidate.base}`,
            matched: true,
          });
          inflectedHit = true;
          break;
        }
      }
      if (inflectedHit) continue;

      const kwHit = lookupEnglishTerm(tokenKey, index, dialect, true);
      if (kwHit) {
        matchedCount += 1;
        gloss.push({
          source: raw,
          target: primaryRkForm(kwHit.entry),
          morphology: kwHit.morphology,
          matched: true,
        });
        continue;
      }

      // Inflected English keyword fallback
      for (const candidate of inflectionCandidates) {
        const hit = lookupEnglishTerm(
          candidate.base,
          index,
          dialect,
          true,
          candidate.preferVerb
        );
        if (hit) {
          matchedCount += 1;
          const usePlural = candidate.isPlural && hit.entry.plural;
          gloss.push({
            source: raw,
            target: usePlural ? hit.entry.plural! : primaryRkForm(hit.entry),
            morphology: candidate.isPlural
              ? `plural of ${candidate.base}`
              : `form of ${candidate.base}`,
            matched: true,
          });
          inflectedHit = true;
          break;
        }
      }
      if (inflectedHit) continue;

      gloss.push({ source: raw, target: raw, matched: false });
    }
  }

  const ratio = totalTokens > 0 ? matchedCount / totalTokens : 0;
  const translated = gloss.map((g) => g.target).join(' ').replace(/\s+/g, ' ').trim();

  if (ratio < 1) {
    notes.push(
      'Unmatched words are preserved as typed. Add them to your SQLite Dictionary to enable offline translation.'
    );
  }
  if (direction === 'rk-en' && /\b(omu|aha)\b/i.test(trimmed)) {
    notes.push('After omu/aha, Runyankore-Rukiga drops the initial vowel of the following noun.');
  }

  return {
    translated,
    confidence: ratio === 1 ? 'word-by-word' : ratio >= 0.5 ? 'partial' : 'phrase',
    gloss,
    notes,
  };
}

export const TRANSLATOR_EXAMPLES = [
  { rk: 'Oraire ota sebo?', en: 'Good morning, sir?' },
  { rk: 'Agandi? Nimarungi munonga.', en: 'How are you? Very well.' },
  { rk: 'Ninyenda kugura ebitabo bibiri.', en: 'I want to buy two books.' },
  { rk: 'Tinkumanya, gamba mpora mpora.', en: 'I do not know, speak slowly.' },
  { rk: 'Omwana ari omu nju.', en: 'The child is in the house.' },
  { rk: 'Ni shaaha zingahi?', en: 'What time is it?' },
];
