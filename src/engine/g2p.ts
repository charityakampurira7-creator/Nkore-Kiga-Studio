import { DialectMode, G2PToken, G2PWordAnalysis } from '../types';

/**
 * Formant target frequencies (Hz) for the 5 Runyankore-Rukiga pure vowels.
 * Tuned to a warm, natural Bantu vocal tract space (distinct from English diphthongs).
 */
export const VOWEL_FORMANTS: Record<string, [number, number, number]> = {
  a: [780, 1320, 2550],
  e: [510, 1880, 2580],
  i: [310, 2240, 2950],
  o: [490, 920, 2480],
  u: [330, 820, 2320],
};

/**
 * Words where 'k' before 'i' stays hard [k] rather than softening to [tʃ] (e.g., enkaito).
 */
const HARD_KI_EXCEPTIONS = new Set([
  'enkaito',
  'enkito',
  'ekikopo',
  'enkiko',
  'okukira',
  'ekicweka', // first k is soft [tʃ], handled per-position via word overrides below
]);

const WORD_OVERRIDE_GUIDES: Record<string, { guide: string; ipa: string; note: string }> = {
  oraire: {
    guide: 'o-rai-re',
    ipa: 'oɾaiɾe',
    note: 'Tap r [ɾ] between vowels; ai diphthong like height',
  },
  orairegye: {
    guide: 'o-rai-re-je',
    ipa: 'oɾaiɾeɟe',
    note: 'gy pronounced like soft English j',
  },
  osiibire: {
    guide: 'o-sii-bi-re',
    ipa: 'osiːβiɾe',
    note: 'Long ii [iː]; soft intervocalic b [β]',
  },
  enkaito: {
    guide: 'en-kai-to',
    ipa: 'eŋkaito',
    note: 'Documented hard-k exception: k stays [k], ai diphthong',
  },
  enkito: {
    guide: 'en-ki-to',
    ipa: 'eŋkito',
    note: 'Variant spelling of shoes; hard k [k]',
  },
  agandi: {
    guide: 'a-ga-ndi',
    ipa: 'agaⁿdi',
    note: 'd occurs natively after n',
  },
  nimarungi: {
    guide: 'ni-ma-ru-ngi',
    ipa: 'nimaɾuŋgi',
    note: 'Standard response: it is good / news is good',
  },
  webare: {
    guide: 'we-ba-re',
    ipa: 'weβaɾe',
    note: 'Soft intervocalic b [β] and tap r [ɾ]',
  },
  yebare: {
    guide: 'ye-ba-re',
    ipa: 'jeβaɾe',
    note: 'Rukiga greeting/thanks variant with soft b [β]',
  },
  ekitabo: {
    guide: 'e-chi-ta-bo',
    ipa: 'etʃitaβo',
    note: 'ki softens to [tʃi]; b softens to [β]',
  },
  akacumu: {
    guide: 'a-ka-chu-mu',
    ipa: 'akatʃumu',
    note: 'c is always pronounced ch [tʃ]',
  },
  ekyanzi: {
    guide: 'e-chya-nzi',
    ipa: 'etʃjaⁿzi',
    note: 'Traditional wooden milk pot; ky softens to [tʃj]',
  },
  enyanya: {
    guide: 'e-nya-nya',
    ipa: 'eɲaɲa',
    note: 'ny is palatal nasal [ɲ] as in French baigner',
  },
  enyaanya: {
    guide: 'e-nyaa-nya',
    ipa: 'eɲaːɲa',
    note: 'Long aa vowel [aː] distinguishes meaning and rhythm',
  },
  kare: {
    guide: 'ka-re',
    ipa: 'kaɾe',
    note: 'r is a tap between English r and l (no written L in Runyankore-Rukiga)',
  },
  pikipiki: {
    guide: 'pi-chi-pi-chi',
    ipa: 'pitʃipitʃi',
    note: 'ki softens toward ch [tʃi] in casual speech',
  },
  kyayi: {
    guide: 'cha-yi',
    ipa: 'tʃaji',
    note: 'ky pronounced ch [tʃ]',
  },
  kwetomboita: {
    guide: 'kwe-to-mboi-ta',
    ipa: 'kwetoᵐboita',
    note: 'oi diphthong as in quoit; b is hard after m',
  },
  eizooba: {
    guide: 'ei-zoo-ba',
    ipa: 'eizoːβa',
    note: 'ei diphthong; long oo [oː]; soft b [β]',
  },
  baitu: {
    guide: 'bai-tu',
    ipa: 'βaitu',
    note: 'ai diphthong; soft initial b [β]',
  },
  omushaija: {
    guide: 'o-mu-shai-ja',
    ipa: 'omuʃaiʒa',
    note: 'sh as in shop; ai diphthong; j as in French je',
  },
  omukazi: {
    guide: 'o-mu-ka-zi',
    ipa: 'omukazi',
    note: 'k is hard before a',
  },
  omutwaro: {
    guide: 'o-mu-twa-ro',
    ipa: 'omutwaɾo',
    note: 'Ten thousand (10,000); plural emitwaro',
  },
  ekicweka: {
    guide: 'e-chi-chwe-ka',
    ipa: 'etʃitʃweka',
    note: 'ki softens to [tʃi]; c is always [tʃ]; final ka stays hard [k]',
  },
};

function isVowel(ch: string): boolean {
  return ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u';
}

function normalizeWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/^[^a-z']+|[^a-z']+$/g, '')
    .trim();
}

function splitSyllables(word: string): string[] {
  const clean = word.replace(/'/g, '');
  if (!clean) return [];
  const syllables: string[] = [];
  let buf = '';
  let i = 0;

  while (i < clean.length) {
    const ch = clean[i];
    const next = clean[i + 1] ?? '';

    // Prenasalized cluster kept at syllable onset when not at word start if buffer has a vowel
    if (isVowel(ch)) {
      buf += ch;
      if (isVowel(next)) {
        const pair = ch + next;
        if (
          ch === next ||
          pair === 'ai' ||
          pair === 'ei' ||
          pair === 'oi'
        ) {
          buf += next;
          i += 2;
          syllables.push(buf);
          buf = '';
          continue;
        }
      }
      syllables.push(buf);
      buf = '';
      i += 1;
    } else {
      buf += ch;
      i += 1;
    }
  }

  if (buf) {
    if (syllables.length > 0) {
      syllables[syllables.length - 1] += buf;
    } else {
      syllables.push(buf);
    }
  }

  // Merge single leading nasals inside word onto following syllable onset: e.g. e-n-te -> e-nte
  const merged: string[] = [];
  for (let s = 0; s < syllables.length; s++) {
    const cur = syllables[s];
    if (
      (cur === 'n' || cur === 'm') &&
      s < syllables.length - 1 &&
      !isVowel(cur[0])
    ) {
      syllables[s + 1] = cur + syllables[s + 1];
    } else {
      merged.push(cur);
    }
  }
  return merged;
}

/**
 * Deterministic Runyankore-Rukiga Grapheme-to-Phoneme analyzer.
 * Strictly implements the documented sound system from the Peace Corps Manual
 * (Henry Kabwayo), Learn Runyankole (Muhoozi Denis), and Rukiga Lessons.
 */
export function analyzeWord(
  rawWord: string,
  dialect: DialectMode = 'unified'
): G2PWordAnalysis {
  const normalized = normalizeWord(rawWord);
  const tokens: G2PToken[] = [];
  const appliedRules = new Set<string>();

  if (!normalized) {
    return {
      word: rawWord,
      normalized: '',
      syllables: [],
      ipa: '',
      pronunciationGuide: '',
      tokens: [],
      appliedRules: [],
    };
  }

  const plainForLookup = normalized.replace(/'/g, '');
  const isHardKiWord = HARD_KI_EXCEPTIONS.has(plainForLookup) && plainForLookup !== 'ekicweka';

  let i = 0;
  let guideParts: string[] = [];

  while (i < normalized.length) {
    const ch = normalized[i];
    const next = normalized[i + 1] ?? '';
    const next2 = normalized[i + 2] ?? '';
    const prev = i > 0 ? normalized[i - 1] : '';

    // Apostrophe elision (lengthens remaining vowel)
    if (ch === "'") {
      appliedRules.add("Elision (') deletes preceding vowel and subtly lengthens next");
      tokens.push({
        grapheme: "'",
        ipa: '',
        kind: 'boundary',
        durationFactor: 0.25,
        ruleNote: 'Vowel elision boundary',
      });
      i += 1;
      continue;
    }

    // Long vowels: aa, ee, ii, oo, uu
    if (isVowel(ch) && next === ch) {
      const [f1, f2, f3] = VOWEL_FORMANTS[ch];
      const pair = ch + ch;
      tokens.push({
        grapheme: pair,
        ipa: `${ch}ː`,
        kind: 'vowel-long',
        durationFactor: 2.15,
        ruleNote: `Long vowel ${pair} (~2x short vowel length)`,
        f1,
        f2,
        f3,
      });
      appliedRules.add(`Long vowel '${pair}' held roughly twice as long as '${ch}'`);
      guideParts.push(pair);
      i += 2;
      continue;
    }

    // Documented diphthongs: ai, ei, oi
    if ((ch === 'a' || ch === 'e' || ch === 'o') && next === 'i') {
      const pair = ch + next;
      const [f1, f2, f3] = VOWEL_FORMANTS[ch];
      const isRukigaAiEi = dialect === 'rukiga' && (pair === 'ai' || pair === 'ei');
      tokens.push({
        grapheme: pair,
        ipa: isRukigaAiEi ? 'iː' : pair,
        kind: 'diphthong',
        durationFactor: 1.65,
        ruleNote: isRukigaAiEi
          ? `Rukiga dialect: '${pair}' often approaches long [iː]`
          : pair === 'ai'
            ? "Diphthong 'ai' as in 'height'"
            : pair === 'ei'
              ? "Diphthong 'ei' as in 'reign'"
              : "Diphthong 'oi' as in 'quoit' (sometimes [wi])",
        f1: isRukigaAiEi ? VOWEL_FORMANTS.i[0] : f1,
        f2: isRukigaAiEi ? VOWEL_FORMANTS.i[1] : f2,
        f3: isRukigaAiEi ? VOWEL_FORMANTS.i[2] : f3,
      });
      appliedRules.add(
        isRukigaAiEi
          ? `Rukiga shift: '${pair}' glides toward long 'ii'`
          : `Diphthong '${pair}'`
      );
      guideParts.push(isRukigaAiEi ? 'ii' : pair);
      i += 2;
      continue;
    }

    // Single pure vowel
    if (isVowel(ch)) {
      const [f1, f2, f3] = VOWEL_FORMANTS[ch];
      tokens.push({
        grapheme: ch,
        ipa: ch,
        kind: 'vowel-short',
        durationFactor: 1.0,
        ruleNote:
          ch === 'a'
            ? 'Short pure a [a]'
            : ch === 'e'
              ? 'Short pure e as in berry'
              : ch === 'i'
                ? 'Short pure i as in lit'
                : ch === 'o'
                  ? 'Short pure o as in doll'
                  : 'Short pure u as in courier',
        f1,
        f2,
        f3,
      });
      guideParts.push(ch);
      i += 1;
      continue;
    }

    // Trigraph: tsy
    if (ch === 't' && next === 's' && next2 === 'y') {
      const isRukiga = dialect === 'rukiga';
      tokens.push({
        grapheme: 'tsy',
        ipa: isRukiga ? 'sj' : 'tsj',
        kind: 'consonant',
        durationFactor: 1.15,
        ruleNote: isRukiga
          ? "Rukiga lacks 'ts'; softens toward [s]/[sj]"
          : "Affricate 'tsy' like 'its' + 'y'",
      });
      appliedRules.add(
        isRukiga
          ? "Rukiga dialect: 'ts' does not occur natively (softens toward 's')"
          : "Compound 'tsy' (Runyankore dental affricate + palatal glide)"
      );
      guideParts.push(isRukiga ? 'sy' : 'tsy');
      i += 3;
      continue;
    }

    // Digraphs: ts, sh, ny, ky, gy, kw, bw, mw, rw, tw, zw, sw, nyw
    if (ch === 't' && next === 's') {
      const isRukiga = dialect === 'rukiga';
      tokens.push({
        grapheme: 'ts',
        ipa: isRukiga ? 's' : 'ts',
        kind: 'consonant',
        durationFactor: 1.05,
        ruleNote: isRukiga
          ? "Rukiga omits 'ts' (realized closer to 's')"
          : "Digraph 'ts' as in 'its'",
      });
      appliedRules.add(
        isRukiga ? "Rukiga dialect: 'ts' realized as [s]" : "Digraph 'ts' as in 'its'"
      );
      guideParts.push(isRukiga ? 's' : 'ts');
      i += 2;
      continue;
    }

    if (ch === 's' && next === 'h') {
      tokens.push({
        grapheme: 'sh',
        ipa: 'ʃ',
        kind: 'consonant',
        durationFactor: 1.1,
        ruleNote: "Digraph 'sh' as in 'shop'",
      });
      appliedRules.add("Digraph 'sh' pronounced [ʃ]");
      guideParts.push('sh');
      i += 2;
      continue;
    }

    if (ch === 'n' && next === 'y') {
      tokens.push({
        grapheme: 'ny',
        ipa: 'ɲ',
        kind: 'consonant',
        durationFactor: 1.0,
        ruleNote: "Palatal nasal 'ny' as in French 'baigner'",
      });
      appliedRules.add("Digraph 'ny' is palatal nasal [ɲ]");
      guideParts.push('ny');
      i += 2;
      continue;
    }

    if (ch === 'k' && next === 'y') {
      tokens.push({
        grapheme: 'ky',
        ipa: 'tʃj',
        kind: 'consonant',
        durationFactor: 1.05,
        ruleNote: "Soft 'ky' pronounced like 'ch' [tʃ]",
      });
      appliedRules.add("'k' before 'y' softens to [tʃ]");
      guideParts.push('ch');
      i += 2;
      continue;
    }

    if (ch === 'g' && next === 'y') {
      tokens.push({
        grapheme: 'gy',
        ipa: 'ɟ',
        kind: 'consonant',
        durationFactor: 1.05,
        ruleNote: "Soft 'gy' pronounced like soft English 'j'",
      });
      appliedRules.add("'g' before 'y' softens toward [j/ɟ]");
      guideParts.push('j');
      i += 2;
      continue;
    }

    // Contextual single consonants
    if (ch === 'b') {
      const hard = prev === 'm';
      tokens.push({
        grapheme: 'b',
        ipa: hard ? 'b' : 'β',
        kind: 'consonant',
        durationFactor: 0.78,
        ruleNote: hard
          ? "Hard plosive 'b' after 'm'"
          : "Soft bilabial 'b' [β] (not after 'm')",
      });
      appliedRules.add(
        hard ? "Hard 'b' after nasal 'm'" : "Soft bilabial 'b' [β] when not after 'm'"
      );
      guideParts.push(hard ? 'b' : 'bh');
      i += 1;
      continue;
    }

    if (ch === 'c') {
      tokens.push({
        grapheme: 'c',
        ipa: 'tʃ',
        kind: 'consonant',
        durationFactor: 1.0,
        ruleNote: "'c' is ALWAYS pronounced 'ch' [tʃ]",
      });
      appliedRules.add("'c' is always [tʃ] (ch), never [s] or [k]");
      guideParts.push('ch');
      i += 1;
      continue;
    }

    if (ch === 'g') {
      const soft = (next === 'i' || next === 'y') && prev !== 'n';
      tokens.push({
        grapheme: 'g',
        ipa: soft && dialect !== 'rukiga' ? 'ɟ' : 'g',
        kind: 'consonant',
        durationFactor: 0.85,
        ruleNote:
          dialect === 'rukiga' && next === 'i'
            ? "Rukiga note: 'gi' stays closer to hard [g]"
            : soft
              ? "Soft 'g' before i/y"
              : "Hard 'g' before a, e, o, u, w or after n",
      });
      if (soft) {
        appliedRules.add(
          dialect === 'rukiga'
            ? "Rukiga preserves harder 'g' in 'gi'"
            : "'g' softens before 'i' or 'y'"
        );
      }
      guideParts.push(soft && dialect !== 'rukiga' ? 'j' : 'g');
      i += 1;
      continue;
    }

    if (ch === 'k') {
      const soft = next === 'i' && !isHardKiWord && prev !== 'n';
      tokens.push({
        grapheme: 'k',
        ipa: soft ? 'tʃ' : 'k',
        kind: 'consonant',
        durationFactor: 0.88,
        ruleNote: soft
          ? "Soft 'k' before 'i' → 'ch' [tʃ]"
          : isHardKiWord && next === 'i'
            ? "Exception: hard 'k' retained before 'i'"
            : "Hard 'k' before a, e, o, u, w",
      });
      if (soft) {
        appliedRules.add("'k' before 'i' softens to [tʃ] (ch) — except words like enkaito");
      } else if (isHardKiWord && next === 'i') {
        appliedRules.add("Hard-k exception before 'i' (e.g., enkaito)");
      }
      guideParts.push(soft ? 'ch' : 'k');
      i += 1;
      continue;
    }

    if (ch === 'j') {
      tokens.push({
        grapheme: 'j',
        ipa: 'ʒ',
        kind: 'consonant',
        durationFactor: 0.92,
        ruleNote: "Soft 'j' like French 'je' / measure [ʒ]",
      });
      appliedRules.add("'j' pronounced like French 'je' [ʒ]");
      guideParts.push('zh');
      i += 1;
      continue;
    }

    if (ch === 'r') {
      tokens.push({
        grapheme: 'r',
        ipa: 'ɾ',
        kind: 'consonant',
        durationFactor: 0.55,
        ruleNote: "Tap 'r' [ɾ] midway between r and l (no written L)",
      });
      appliedRules.add("Tap 'r' [ɾ] replaces written 'L' completely");
      guideParts.push('r');
      i += 1;
      continue;
    }

    if (ch === 'l') {
      tokens.push({
        grapheme: 'l',
        ipa: 'ɾ',
        kind: 'consonant',
        durationFactor: 0.55,
        ruleNote: "Non-native 'l' (loanword): native orthography uses 'r'",
      });
      appliedRules.add("Orthography warning: native Runyankore-Rukiga has no L, Q, or X");
      guideParts.push('r');
      i += 1;
      continue;
    }

    if (ch === 't') {
      tokens.push({
        grapheme: 't',
        ipa: 't̪',
        kind: 'consonant',
        durationFactor: 0.78,
        ruleNote: "Dental 't' (tongue lightly behind upper teeth)",
      });
      guideParts.push('t');
      i += 1;
      continue;
    }

    if (ch === 'd') {
      if (prev === 'n') {
        appliedRules.add("Nasal rule: 'n + r' surfaces as 'nd'");
      }
      tokens.push({
        grapheme: 'd',
        ipa: 'd',
        kind: 'consonant',
        durationFactor: 0.75,
        ruleNote:
          prev === 'n'
            ? "Native 'd' following 'n' (often from n + r)"
            : "'d' without preceding 'n' usually marks a loanword",
      });
      guideParts.push('d');
      i += 1;
      continue;
    }

    if (ch === 'p') {
      if (prev === 'm') {
        appliedRules.add("Nasal rule: 'n + h' surfaces as 'mp'");
      }
      tokens.push({
        grapheme: 'p',
        ipa: 'p',
        kind: 'consonant',
        durationFactor: 0.8,
        ruleNote:
          prev === 'm'
            ? "Native 'p' after 'm' (often from n + h)"
            : "'p' without 'm' usually marks a loanword",
      });
      guideParts.push('p');
      i += 1;
      continue;
    }

    if (ch === 'f') {
      tokens.push({
        grapheme: 'f',
        ipa: 'f',
        kind: 'consonant',
        durationFactor: 0.9,
        ruleNote: "Fricative 'f' (sometimes slightly labialized [fw])",
      });
      guideParts.push('f');
      i += 1;
      continue;
    }

    // Default consonant: m, n, s, z, h, v, w, y, etc.
    const ipaMap: Record<string, string> = {
      y: 'j',
      w: 'w',
      h: 'h',
      m: 'm',
      n: 'n',
      s: 's',
      z: 'z',
      v: 'v',
      q: 'k',
      x: 'ks',
    };
    tokens.push({
      grapheme: ch,
      ipa: ipaMap[ch] ?? ch,
      kind: 'consonant',
      durationFactor: ch === 'm' || ch === 'n' ? 0.65 : ch === 'w' || ch === 'y' ? 0.55 : 0.85,
      ruleNote:
        ch === 'q' || ch === 'x'
          ? `Non-native letter '${ch}' (absent from Runyankore-Rukiga alphabet)`
          : `Standard consonant '${ch}'`,
    });
    if (ch === 'q' || ch === 'x') {
      appliedRules.add(`Orthography note: '${ch.toUpperCase()}' does not exist in native Runyankore-Rukiga`);
    }
    guideParts.push(ch);
    i += 1;
  }

  const override = WORD_OVERRIDE_GUIDES[plainForLookup];
  if (override) {
    appliedRules.add(override.note);
  }

  const syllables = splitSyllables(normalized);
  const ipa = override ? override.ipa : tokens.map((t) => t.ipa).join('');
  const pronunciationGuide = override
    ? override.guide
    : splitSyllables(guideParts.join('')).join('-');

  if (normalized.startsWith('u')) {
    appliedRules.add("Orthography check: native Runyankore-Rukiga words do not begin with 'u'");
  }

  return {
    word: rawWord,
    normalized,
    syllables,
    ipa,
    pronunciationGuide,
    tokens,
    appliedRules: Array.from(appliedRules),
  };
}

export function analyzeText(
  text: string,
  dialect: DialectMode = 'unified'
): G2PWordAnalysis[] {
  const words = text
    .split(/[\s,.;:!?()"/]+/)
    .map((w) => w.trim())
    .filter(Boolean);
  return words.map((word) => analyzeWord(word, dialect));
}
