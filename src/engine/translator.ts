import { DialectMode, DictionaryEntry } from '../types';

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

const PHRASEBOOK: Array<{ rk: string; en: string; dialect?: 'runyankore' | 'rukiga' }> = [
  { rk: 'oraire ota', en: 'good morning, how did you sleep?' },
  { rk: 'oraire gye', en: 'did you sleep well?' },
  { rk: 'ndaire gye', en: 'i slept well' },
  { rk: 'ndaire kurungi', en: 'i slept well', dialect: 'rukiga' },
  { rk: 'osiibire ota', en: 'good afternoon, how has your day been?' },
  { rk: 'osiibire gye', en: 'have a good day / did you spend the day well?' },
  { rk: 'nsiibire gye', en: 'i spent the day well' },
  { rk: 'agandi', en: 'how are you? (what is the news?)' },
  { rk: 'nimarungi', en: 'i am fine / the news is good' },
  { rk: 'ndyaho', en: 'i am fine / i am around' },
  { rk: 'turyaho', en: 'we are fine' },
  { rk: 'webare munonga', en: 'thank you very much', dialect: 'runyankore' },
  { rk: 'yebare munonga', en: 'thank you very much', dialect: 'rukiga' },
  { rk: 'mwebare munonga', en: 'thank you all very much' },
  { rk: 'eiziina ryawe noha', en: 'what is your name?' },
  { rk: 'eiziina ryangye ninye', en: 'my name is' },
  { rk: 'nibakweta oha', en: 'what do they call you? (what is your name?)' },
  { rk: 'nooza nkahi', en: 'where are you going?' },
  { rk: 'nooruga nkahi', en: 'where are you coming from?' },
  { rk: 'nyine enjara', en: 'i am hungry' },
  { rk: 'nyine eiriho', en: 'i am thirsty' },
  { rk: 'naruha munonga', en: 'i am very tired' },
  { rk: 'tinkumanya', en: 'i do not know' },
  { rk: 'gamba mpora mpora', en: 'speak slowly' },
  { rk: 'nyamba', en: 'help me' },
  { rk: 'noguza ota', en: 'how much does it cost?' },
  { rk: 'ni shiringi zingahi', en: 'how many shillings is it?' },
  { rk: 'ninyenda kurya', en: 'i want to eat' },
  { rk: 'ninyenda kunywa', en: 'i want to drink' },
  { rk: 'ninkunda runyankore', en: 'i love runyankore' },
  { rk: 'ninkunda rukiga', en: 'i love rukiga' },
  { rk: 'ninkukunda munonga', en: 'i love you very much' },
  { rk: 'ogumeho', en: 'stay well (goodbye)' },
  { rk: 'ogyendegye', en: 'have a safe journey' },
  { rk: 'tureebane nyencakare', en: 'see you tomorrow' },
  { rk: 'nashemererwa kukureeba', en: 'nice to see you' },
  { rk: 'ni kirungi', en: 'it is good' },
  { rk: 'tikiine nshonga', en: 'no problem' },
  { rk: 'tinyine nshonga', en: 'i have no problem' },
  { rk: 'shana iwe', en: 'and how about you?' },
  { rk: 'kodi kodi', en: 'knock knock (may i come in?)' },
  { rk: 'taahamu', en: 'come in' },
  { rk: 'shutama aha', en: 'sit here' },
  { rk: 'omuka baraire bata', en: 'how did those at home sleep?' },
  { rk: 'omuka baraire gye', en: 'at home they slept well' },
  { rk: 'ni shaaha zingahi', en: 'what time is it?' },
  { rk: 'kureeba', en: 'to see' },
  { rk: 'kugyenda', en: 'to go' },
];

const FUNCTION_WORDS_RK_EN: Record<string, string> = {
  na: 'and/with',
  kandi: 'and/also',
  kwonka: 'but',
  ninga: 'or',
  ni: 'is/are',
  ti: 'is not',
  omu: 'in/into',
  omuri: 'in (name/pronoun)',
  aha: 'on/at/to',
  ahari: 'at/concerning',
  buri: 'every',
  munonga: 'very much',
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
  kare: 'okay/goodbye',
  oha: 'who',
  ki: 'what',
  nkahi: 'where',
  hi: 'where',
  ryari: 'when',
  ahabwenki: 'why',
  ahanki: 'why',
  ota: 'how',
  nyowe: 'I/me',
  iwe: 'you (sg.)',
  itwe: 'we/us',
  imwe: 'you (pl.)',
  bo: 'they/them',
  wangye: 'my',
  waawe: 'your',
  ryangye: 'my (ri-class)',
  ryawe: 'your (ri-class)',
  kyangye: 'my (ki-class)',
  kyawe: 'your (ki-class)',
  yangye: 'my (n-class)',
  yaawe: 'your (n-class)',
};

const FUNCTION_WORDS_EN_RK: Record<string, string> = {
  i: 'nyowe',
  me: 'nyowe',
  you: 'iwe',
  we: 'itwe',
  they: 'bo',
  and: 'na / kandi',
  with: 'na',
  but: 'kwonka',
  or: 'ninga',
  is: 'ni',
  are: 'ni',
  in: 'omu',
  on: 'aha',
  at: 'aha',
  to: 'ku-/aha',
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
  why: 'ahabw’enki',
  how: 'ota',
  sir: 'sebo',
  madam: 'nyabo',
  my: 'wangye / yangye',
  your: 'waawe / yaawe',
  good: '-rungi',
  bad: '-bi',
  big: '-hango',
  small: '-kye',
  every: 'buri',
};

function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[?!.,;:()"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function analyzeRkMorphology(
  token: string,
  headwordMap: Map<string, DictionaryEntry>
): GlossToken | null {
  // Check exact match or stripped apostrophe elision
  if (token.includes("'")) {
    const [left, right] = token.split("'", 2);
    if (left === 'n') {
      const rightMatch = headwordMap.get(right);
      if (rightMatch) {
        return {
          source: token,
          target: `and ${rightMatch.english.split(/[;,]/)[0]}`,
          morphology: "n' (elided 'na' = and) + " + right,
          matched: true,
        };
      }
    }
    if (left === 'w' || left === 'ky' || left === 'by' || left === 'y' || left === 'ry' || left === 'gw' || left === 'rw' || left === 'k') {
      const rightMatch = headwordMap.get(right);
      if (rightMatch) {
        return {
          source: token,
          target: `of ${rightMatch.english.split(/[;,]/)[0]}`,
          morphology: `${left}' (possessive 'of') + ${right}`,
          matched: true,
        };
      }
    }
  }

  // Strip common Runyankore-Rukiga verbal prefixes to match ku-/kw- stem in dictionary
  const prefixRules: Array<{ prefix: string; label: string }> = [
    { prefix: 'tinkukw', label: 'ti- (neg) + n- (I) + ku- + obj' },
    { prefix: 'tinku', label: 'ti- (neg) + n- (I) + ku- (pres. cont.)' },
    { prefix: 'tito', label: 'neg + 2sg' },
    { prefix: 'tiba', label: 'ti- (neg) + ba- (they)' },
    { prefix: 'titu', label: 'ti- (neg) + tu- (we)' },
    { prefix: 'timu', label: 'ti- (neg) + mu- (you pl.)' },
    { prefix: 'nin', label: 'ni- (pres.) + n- (I)' },
    { prefix: 'noo', label: 'ni- (pres.) + o- (you sg.)' },
    { prefix: 'naa', label: 'n-/a- (today past / pres. 3sg)' },
    { prefix: 'nitu', label: 'ni- (pres.) + tu- (we)' },
    { prefix: 'nimu', label: 'ni- (pres.) + mu- (you pl.)' },
    { prefix: 'niba', label: 'ni- (pres.) + ba- (they)' },
    { prefix: 'twa', label: 'tu- (we) + -aa- (today past)' },
    { prefix: 'mwa', label: 'mu- (you pl.) + -aa- (today past)' },
    { prefix: 'baa', label: 'ba- (they) + -aa- (today past)' },
    { prefix: 'nka', label: 'n- (I) + -ka- (far past)' },
    { prefix: 'aka', label: 'a- (he/she) + -ka- (far past)' },
    { prefix: 'tuka', label: 'tu- (we) + -ka- (far past)' },
    { prefix: 'baka', label: 'ba- (they) + -ka- (far past)' },
    { prefix: 'oku', label: 'o- (IV) + ku- (infinitive)' },
    { prefix: 'okw', label: 'o- (IV) + kw- (infinitive)' },
    { prefix: 'oku', label: 'o- + ku- (to ...)' },
  ];

  for (const rule of prefixRules) {
    if (token.startsWith(rule.prefix) && token.length > rule.prefix.length + 2) {
      const stem = token.slice(rule.prefix.length);
      const candidates = [`ku${stem}`, `kw${stem}`, `k${stem}`, stem];
      for (const cand of candidates) {
        const match = headwordMap.get(cand);
        if (match) {
          const shortEn = match.english.split(/[;,]/)[0].trim();
          return {
            source: token,
            target: shortEn,
            morphology: `${rule.label} → ${match.headword}`,
            matched: true,
          };
        }
      }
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
  const raw = input.trim();
  if (!raw) {
    return { translated: '', confidence: 'exact', gloss: [], notes: [] };
  }

  const normalized = clean(raw);
  const notes: string[] = [];

  // 1. Exact phrasebook lookup
  for (const phrase of PHRASEBOOK) {
    if (direction === 'rk-en' && clean(phrase.rk) === normalized) {
      return {
        translated: phrase.en.charAt(0).toUpperCase() + phrase.en.slice(1),
        confidence: 'exact',
        gloss: [{ source: raw, target: phrase.en, morphology: 'Phrasebook match', matched: true }],
        notes: phrase.dialect
          ? [`Commonly used in ${phrase.dialect === 'rukiga' ? 'Rukiga' : 'Runyankore'}.`]
          : ['Verified Runyankore–Rukiga expression.'],
      };
    }
    if (direction === 'en-rk' && clean(phrase.en) === normalized) {
      return {
        translated: phrase.rk.charAt(0).toUpperCase() + phrase.rk.slice(1),
        confidence: 'exact',
        gloss: [{ source: raw, target: phrase.rk, morphology: 'Phrasebook match', matched: true }],
        notes: ['Matched from verified Runyankore–Rukiga manual phrases.'],
      };
    }
  }

  // Build lookup indexes
  const headwordMap = new Map<string, DictionaryEntry>();
  const englishWordIndex = new Map<string, DictionaryEntry[]>();

  for (const entry of entries) {
    const hwKey = clean(entry.headword);
    if (!headwordMap.has(hwKey)) headwordMap.set(hwKey, entry);
    // Also index hyphenless / plural / without leading o/e/a IV
    if (entry.plural) {
      const plKey = clean(entry.plural);
      if (!headwordMap.has(plKey)) headwordMap.set(plKey, entry);
    }

    const enParts = clean(entry.english)
      .replace(/^to\s+/, '')
      .split(/[/;,]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    for (const part of enParts) {
      const list = englishWordIndex.get(part) ?? [];
      list.push(entry);
      englishWordIndex.set(part, list);
    }
  }

  const words = raw
    .split(/\s+/)
    .map((w) => w.replace(/[?!.,;:()"]/g, '').trim())
    .filter(Boolean);
  const gloss: GlossToken[] = [];
  let matchedCount = 0;

  if (direction === 'rk-en') {
    for (const w of words) {
      const key = clean(w);
      const exactEntry = headwordMap.get(key);
      if (exactEntry) {
        const short = exactEntry.english.split(/[;,]/)[0].trim();
        gloss.push({
          source: w,
          target: short,
          morphology: `${exactEntry.pos}${exactEntry.nounClass ? ` · ${exactEntry.nounClass}` : ''}`,
          matched: true,
        });
        matchedCount += 1;
        continue;
      }

      if (FUNCTION_WORDS_RK_EN[key]) {
        gloss.push({
          source: w,
          target: FUNCTION_WORDS_RK_EN[key],
          morphology: 'Function word',
          matched: true,
        });
        matchedCount += 1;
        continue;
      }

      const morph = analyzeRkMorphology(key, headwordMap);
      if (morph) {
        gloss.push(morph);
        matchedCount += 1;
        continue;
      }

      // Check initial-vowel dropped noun (e.g., musiri -> omusiri, bitabo -> ebitabo)
      let foundIv = false;
      for (const iv of ['o', 'e', 'a']) {
        const ivMatch = headwordMap.get(iv + key);
        if (ivMatch) {
          gloss.push({
            source: w,
            target: ivMatch.english.split(/[;,]/)[0].trim(),
            morphology: `IV dropped after preposition/neg (${ivMatch.headword})`,
            matched: true,
          });
          matchedCount += 1;
          foundIv = true;
          break;
        }
      }
      if (!foundIv) {
        gloss.push({ source: w, target: w, matched: false });
      }
    }
  } else {
    // English -> Runyankore-Rukiga
    for (const w of words) {
      const key = clean(w);
      const directList = englishWordIndex.get(key);
      if (directList && directList.length > 0) {
        const picked =
          directList.find(
            (e) =>
              dialect === 'unified' || e.dialect === 'both' || e.dialect === dialect
          ) ?? directList[0];
        gloss.push({
          source: w,
          target: picked.headword,
          morphology: `${picked.pos}${picked.nounClass ? ` · ${picked.nounClass}` : ''}`,
          matched: true,
        });
        matchedCount += 1;
        continue;
      }

      if (FUNCTION_WORDS_EN_RK[key]) {
        gloss.push({
          source: w,
          target: FUNCTION_WORDS_EN_RK[key],
          morphology: 'Grammar particle',
          matched: true,
        });
        matchedCount += 1;
        continue;
      }

      // Partial substring fallback for English verbs/plurals (e.g. "books" -> "book")
      const singular = key.endsWith('s') ? key.slice(0, -1) : key;
      const singList = englishWordIndex.get(singular);
      if (singList && singList.length > 0) {
        const picked = singList[0];
        gloss.push({
          source: w,
          target: picked.plural && key !== singular ? picked.plural : picked.headword,
          morphology: picked.plural && key !== singular ? 'Plural noun' : picked.pos,
          matched: true,
        });
        matchedCount += 1;
        continue;
      }

      gloss.push({ source: w, target: w, matched: false });
    }
  }

  const ratio = words.length > 0 ? matchedCount / words.length : 0;
  if (ratio < 1 && words.length > 0) {
    notes.push(
      'Unmatched words are preserved verbatim. Add missing terms in Dictionary → Add Entry to teach the offline translator.'
    );
  }
  if (direction === 'rk-en' && gloss.some((g) => g.morphology?.includes('IV dropped'))) {
    notes.push(
      'Detected initial-vowel drop (common after omu, aha, buri, or negative verbs).'
    );
  }

  const translated = gloss.map((g) => g.target).join(' ');
  const confidence =
    ratio === 1 ? 'word-by-word' : ratio >= 0.5 ? 'partial' : 'phrase';

  return {
    translated: translated.charAt(0).toUpperCase() + translated.slice(1),
    confidence,
    gloss,
    notes,
  };
}

export const TRANSLATOR_EXAMPLES = [
  { rk: 'Oraire ota sebo?', en: 'Good morning, how did you sleep sir?' },
  { rk: 'Agandi? Nimarungi munonga.', en: 'How are you? Very good news.' },
  { rk: 'Ninyenda kugura ebitabo bibiri.', en: 'I want to buy two books.' },
  { rk: 'Tinkumanya, gamba mpora mpora.', en: 'I do not know, speak slowly.' },
  { rk: 'Omwana ari omu nju.', en: 'The child is in the house.' },
  { rk: 'Ni shaaha zingahi?', en: 'What time is it?' },
];
