import { DictionaryEntry } from '../../types';
import { KAV_A } from './a';
import { KAV_B_D } from './b_d';
import { KAV_E1 } from './e1';
import { KAV_E2 } from './e2';
import { KAV_F_K } from './f_k';
import { KAV_L_O1 } from './l_o1';
import { KAV_OKU1A } from './oku1a';
import { KAV_OKU1B } from './oku1b';
import { KAV_OKU1C } from './oku1c';
import { KAV_OKU1D } from './oku1d';
import { KAV_OKU2A } from './oku2a';
import { KAV_OKU2B } from './oku2b';
import { KAV_OKU2C } from './oku2c';
import { KAV_OKW1 } from './okw1';
import { KAV_OKW2 } from './okw2';
import { KAV_OMU1 } from './omu1';
import { KAV_OMU2 } from './omu2';
import { KAV_OMU3 } from './omu3';
import { KAV_ORU_ADD } from './oru_add';
import { KAV_P_Z } from './p_z';
import { KavRow } from './types';

const SRC_K = 'Kavunuuzi (UNESCO/Makerere 2009)';

export function normalizeHeadword(s: string): string {
  return s
    .replace(/[₀-₉]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function looseKey(s: string): string {
  return normalizeHeadword(s)
    .replace(/[-'’ʼ.,;:!?()[\]/]+/g, '')
    .replace(/\s+/g, '');
}

const RAW_KAV_ROWS: KavRow[] = [
  ...KAV_A,
  ...KAV_B_D,
  ...KAV_E1,
  ...KAV_E2,
  ...KAV_F_K,
  ...KAV_L_O1,
  ...KAV_OKU1A,
  ...KAV_OKU1B,
  ...KAV_OKU1C,
  ...KAV_OKU1D,
  ...KAV_OKU2A,
  ...KAV_OKU2B,
  ...KAV_OKU2C,
  ...KAV_OKW1,
  ...KAV_OKW2,
  ...KAV_OMU1,
  ...KAV_OMU2,
  ...KAV_OMU3,
  ...KAV_ORU_ADD,
  ...KAV_P_Z,
];

const byExact = new Map<string, KavRow[]>();
const byLoose = new Map<string, KavRow[]>();

for (const row of RAW_KAV_ROWS) {
  const rk = row[0];
  if (!rk || !rk.trim()) continue;
  const k = normalizeHeadword(rk);
  const lk = looseKey(rk);
  if (!byExact.has(k)) byExact.set(k, []);
  byExact.get(k)!.push(row);
  if (lk && !byLoose.has(lk)) byLoose.set(lk, []);
  if (lk) byLoose.get(lk)!.push(row);
}

const SEE_PREFIX_RE = /^(?:see|ref|var|cf)(?:\s*[:.]\s*|\s+)/i;

function isSeeOnly(en: string): boolean {
  const t = en.trim();
  if (!t) return true;
  if (SEE_PREFIX_RE.test(t)) return true;
  if (/^→\s*/.test(t)) return true;
  return false;
}

function cleanTargetToken(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, '')
    .replace(/[₀-₉]/g, '')
    .replace(/\.+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRefTargets(en: string, ref?: string): string[] {
  const targets: string[] = [];
  if (ref && ref.trim()) {
    for (const part of ref.split(/[,;/]+/)) {
      const cleaned = cleanTargetToken(part);
      if (cleaned) targets.push(cleaned);
    }
  }
  const t = en.trim();
  if (SEE_PREFIX_RE.test(t)) {
    const after = t.replace(SEE_PREFIX_RE, '');
    for (const part of after.split(/[,;/]+/)) {
      const cleaned = cleanTargetToken(part);
      if (cleaned) targets.push(cleaned);
    }
  } else if (/^→\s*/.test(t)) {
    const after = t.replace(/^→\s*/, '');
    for (const part of after.split(/[,;/]+/)) {
      const cleaned = cleanTargetToken(part);
      if (cleaned) targets.push(cleaned);
    }
  }
  return targets;
}

function resolveGlosses(row: KavRow, visited: Set<string>): string[] {
  const rkNorm = normalizeHeadword(row[0]);
  const en = (row[2] ?? '').trim();
  const ref = row[5];

  if (!isSeeOnly(en)) {
    return [en];
  }

  const targets = extractRefTargets(en, ref);
  if (targets.length === 0) return [];

  const nextVisited = new Set(visited);
  nextVisited.add(rkNorm);

  const out: string[] = [];
  for (const target of targets) {
    const tk = normalizeHeadword(target);
    const tlk = looseKey(target);
    if (!tk || nextVisited.has(tk)) continue;

    let candidates = byExact.get(tk);
    if (!candidates || candidates.length === 0) {
      candidates = byLoose.get(tlk);
    }
    if (!candidates || candidates.length === 0) {
      // Try stripping trailing digit(s) or common prefix variation (oku-/ku-)
      const alt = tk.startsWith('ku') && !tk.startsWith('kug')
        ? `o${tk}`
        : tk.startsWith('oku')
          ? tk.slice(1)
          : '';
      if (alt) {
        candidates = byExact.get(alt) ?? byLoose.get(looseKey(alt));
      }
    }
    if (!candidates || candidates.length === 0) continue;

    nextVisited.add(tk);
    for (const cand of candidates) {
      const found = resolveGlosses(cand, nextVisited);
      for (const g of found) {
        if (g && !isSeeOnly(g)) out.push(g);
      }
    }
  }
  return out;
}

function dedupeGlosses(glosses: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const g of glosses) {
    const parts = g
      .split(/\s*;\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    for (const p of parts) {
      const key = p.toLowerCase().replace(/[.;,\s]+$/g, '');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      result.push(p.replace(/\s+/g, ' '));
    }
  }
  return result;
}

function normalizePos(pos: string, rk: string): string {
  const p = pos.trim().toLowerCase().replace(/\.$/, '');
  if (!p) {
    const k = normalizeHeadword(rk);
    if (k.startsWith('oku') || k.startsWith('okw')) return 'v.';
    return 'n.';
  }
  const map: Record<string, string> = {
    n: 'n.',
    v: 'v.',
    adj: 'adj.',
    adv: 'adv.',
    pron: 'pron.',
    pro: 'pron.',
    conj: 'conj.',
    prep: 'prep.',
    int: 'int.',
    interj: 'int.',
    phr: 'phr.',
    idiom: 'idiom',
    suf: 'suffix',
    suffix: 'suffix',
    pfx: 'prefix',
    prefix: 'prefix',
    num: 'num.',
    aff: 'affix',
    'v.tr': 'v.',
    'v.i': 'v.',
  };
  return map[p] ?? (p.endsWith('.') ? p : `${p}.`);
}

function inferNounClass(rk: string, pos: string, plural?: string): string | undefined {
  if (!/^n\b/i.test(pos)) return undefined;
  const k = normalizeHeadword(rk);
  const pl = plural ? normalizeHeadword(plural) : '';

  if (k.startsWith('omu') || k.startsWith('omw')) {
    if (pl.startsWith('aba') || pl.startsWith('abe') || pl.startsWith('abo')) return 'Mu-ba';
    if (pl.startsWith('emi') || pl.startsWith('emy')) return 'Mu-mi';
    return 'Mu-ba';
  }
  if (k.startsWith('aba') || k.startsWith('abe')) return 'Mu-ba';
  if (k.startsWith('eki') || k.startsWith('eky')) return 'Ki-bi';
  if (k.startsWith('ebi') || k.startsWith('eby')) return 'Ki-bi';
  if (k.startsWith('eri') || k.startsWith('ei')) return 'Ri-ma';
  if (k.startsWith('ama')) return 'Ri-ma';
  if (k.startsWith('oru') || k.startsWith('orw')) return 'Ru-n';
  if (k.startsWith('aka') || (k.startsWith('ak') && pl.startsWith('obu'))) return 'Ka-bu';
  if (k.startsWith('obu') || k.startsWith('obw')) return 'Bu-ma';
  if (k.startsWith('oku') || k.startsWith('okw')) return 'Ku-ma';
  if (k.startsWith('en') || k.startsWith('em') || k.startsWith('e')) return 'N-n';
  return undefined;
}

type Category =
  | 'greetings'
  | 'people'
  | 'professions'
  | 'food'
  | 'nature'
  | 'culture'
  | 'home'
  | 'body'
  | 'verbs'
  | 'values'
  | 'time'
  | 'numbers'
  | 'grammar';

function inferCategory(rk: string, pos: string, en: string): Category {
  const k = normalizeHeadword(rk);
  const e = en.toLowerCase();
  const p = pos.toLowerCase();

  if (p.startsWith('v') || (k.startsWith('oku') && e.startsWith('to ')) || (k.startsWith('okw') && e.startsWith('to '))) {
    return 'verbs';
  }
  if (/^(conj|prep|pron|adj|adv|suffix|prefix|affix|int)/.test(p) || /\b(prefix|suffix|vowel|consonant|letter of|punctuation|hyphen|tense|grammar|pronoun|adjective|noun|verb|plural|singular|question mark|full stop)\b/.test(e)) {
    return 'grammar';
  }
  if (/\b(greeting|farewell|goodbye|good morning|good afternoon|good evening|good night|welcome|salutation|thank you|how are you|hello|exclamation)\b/.test(e)) {
    return 'greetings';
  }
  if (/\b(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|night|dawn|dusk|noon|midnight|yesterday|tomorrow|today|week|month|year|season|century|hour|minute|calendar|holiday|festival|easter|christmas|advent|lent|sabbath|day of|time of|period of time|former|nowadays|afterwards)\b/.test(e)) {
    return 'time';
  }
  if (/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|numeral|number|first|second|third|twice|thrice|double|count|half)\b/.test(e)) {
    return 'numbers';
  }
  if (/\b(head|hair|face|eye|ear|nose|mouth|lip|tooth|teeth|tongue|cheek|chin|jaw|neck|throat|shoulder|arm|hand|finger|thumb|palm|nail|chest|breast|rib|back|stomach|belly|navel|waist|hip|buttock|leg|thigh|knee|calf|ankle|foot|heel|toe|bone|skin|blood|heart|lung|liver|kidney|spleen|intestine|brain|nerve|vein|muscle|saliva|mucus|sweat|tear|urine|faeces|feces|dung|pus|scar|wound|boil|rash|cough|fever|malaria|disease|illness|infection|syphilis|gonorrhoea|leprosy|cholera|measles|asthma|epilepsy|diabetes|cancer|ulcer|hernia|blister|bruise|ache|pain|sore|nausea|diarrhoea|diarrhea|constipation|mumps|trachoma|meningitis|kwashiorkor|tetanus|polio|aids|hiv|corpse|clitoris|penis|vagina|testicle|uterus|womb|placenta|semen|hymen|armpit|eyebrow|eyelash|eyelid|nostril|palate|nape|forehead|lap|anus|body|health|pregnancy|pregnant|birth|miscarriage|menopause|hiccup|sneeze|yawn|snore)\b/.test(e)) {
    return 'body';
  }
  if (/\b(food|dish|meal|breakfast|lunch|supper|dinner|bread|cake|porridge|soup|sauce|stew|meat|beef|pork|mutton|chicken|fish|egg|milk|ghee|butter|cheese|cream|yoghurt|yogurt|honey|sugar|salt|pepper|spice|curry|flour|grain|millet|sorghum|maize|corn|rice|wheat|bean|pea|groundnut|simsim|potato|yam|cassava|banana|matoke|matooke|plantain|mango|orange|lemon|lime|pineapple|papaya|pawpaw|guava|avocado|jackfruit|pumpkin|gourd|onion|tomato|cabbage|carrot|spinach|vegetable|fruit|berry|nut|seed|beer|wine|alcohol|brew|liquor|tea|coffee|juice|drink|beverage|oil|fat|biscuit|samosa|chapati|pancake|sweet|popcorn|khat|tobacco)\b/.test(e)) {
    return 'food';
  }
  if (/\b(teacher|doctor|nurse|farmer|cultivator|herdsman|shepherd|hunter|fisherman|fisher|carpenter|blacksmith|potter|builder|tailor|weaver|butcher|barber|cook|baker|driver|mechanic|engineer|lawyer|judge|magistrate|chief|king|queen|prince|princess|minister|president|governor|bishop|priest|pastor|reverend|monk|nun|deacon|clerk|secretary|officer|soldier|police|policeman|guard|watchman|messenger|trader|merchant|hawker|vendor|shopkeeper|accountant|banker|tax|inspector|researcher|journalist|writer|author|singer|musician|drummer|dancer|actor|athlete|player|referee|coach|midwife|healer|diviner|herbalist|witchdoctor|magician|sorcerer|undertaker|porter|servant|maid|worker|labourer|laborer|builder|mason|painter|plumber|electrician|pilot|sailor|boatman|cyclist|student|pupil|scholar|linguist|delegate|spokesperson|chairman|chairperson|leader|headteacher|headmaster|ombudsman|guide|interpreter|translator|commentator|advertiser|dealer|broker|money|profession|occupation|job)\b/.test(e)) {
    return 'professions';
  }
  if (/\b(person|people|man|woman|boy|girl|child|baby|infant|toddler|youth|teenager|adult|elder|old man|old woman|father|mother|parent|son|daughter|brother|sister|sibling|uncle|aunt|nephew|niece|cousin|grandfather|grandmother|grandchild|ancestor|relative|kin|family|tribe|clan|husband|wife|spouse|bride|groom|bridegroom|widow|widower|orphan|twin|neighbour|neighbor|friend|companion|lover|enemy|stranger|visitor|guest|host|member|citizen|native|refugee|exile|migrant|outcast|slave|prisoner|captive|thief|robber|liar|fool|idiot|coward|beggar|drunkard|witch|virgin|bachelor|mistress|concubine|prostitute|adulterer|murderer|killer|dwarf|giant|albino|cripple|lame|blind|deaf|dumb|mut|in-law|co-wife|stepmother|stepfather|namesake|godparent|firstborn|lastborn|he|she|someone who|one who)\b/.test(e)) {
    return 'people';
  }
  if (/\b(house|hut|home|room|bedroom|kitchen|bathroom|toilet|latrine|ceiling|roof|wall|floor|door|window|gate|fence|compound|courtyard|veranda|granary|kraal|shed|barn|shelf|cupboard|table|chair|stool|bench|bed|mattress|pillow|blanket|sheet|mat|carpet|curtain|lamp|lantern|candle|torch|stove|oven|fireplace|hearth|charcoal|firewood|ash|smoke|pot|kettle|saucepan|pan|plate|bowl|cup|mug|glass|bottle|jar|jug|jerrycan|bucket|pail|basin|basket|tray|sieve|spoon|teaspoon|fork|knife|machete|axe|hoe|spade|shovel|rake|sickle|broom|brush|comb|needle|thread|rope|string|wire|nail|hammer|pliers|mirror|clock|watch|radio|television|phone|telephone|camera|bicycle|car|bus|truck|lorry|motorcycle|train|boat|ship|canoe|ferry|aeroplane|airplane|shirt|trouser|shorts|dress|skirt|coat|jacket|sweater|blouse|shoe|sandal|boot|hat|cap|tie|belt|scarf|shawl|cloth|garment|gown|uniform|towel|soap|umbrella|bag|sack|suitcase|box|tin|can|drum|container|lid|cover|key|padlock|lock|pen|pencil|book|paper|letter|envelope|newspaper|flag|ring|bead|bracelet|necklace|anklet|ornament)\b/.test(e)) {
    return 'home';
  }
  if (/\b(cow|bull|calf|heifer|cattle|goat|sheep|lamb|ram|pig|dog|puppy|cat|rabbit|hare|rat|mouse|mole|shrew|squirrel|monkey|baboon|gorilla|chimpanzee|ape|lion|leopard|hyena|jackal|fox|wolf|bear|elephant|hippopotamus|hippo|rhinoceros|rhino|giraffe|zebra|buffalo|antelope|eland|kob|bushbuck|waterbuck|reedbuck|duiker|warthog|camel|horse|donkey|civet|bat|porcupine|hedgehog|otter|bird|eagle|hawk|falcon|vulture|owl|crow|pigeon|dove|parrot|crane|heron|ibis|stork|egret|flamingo|duck|goose|turkey|hen|cock|rooster|chicken|quail|sparrow|starling|weaver|robin|kingfisher|woodpecker|hornbill|wagtail|lourie|cuckoo|swallow|sunbird|cormorant|snake|cobra|python|viper|mamba|lizard|gecko|chameleon|crocodile|tortoise|turtle|frog|toad|tadpole|snail|slug|worm|earthworm|maggot|tapeworm|hookworm|insect|ant|termite|bee|wasp|hornet|fly|housefly|tsetse|mosquito|grasshopper|locust|cricket|beetle|butterfly|moth|caterpillar|flea|louse|lice|tick|bedbug|cockroach|spider|mantis|centipede|millipede|crab|tree|plant|shrub|bush|grass|reed|papyrus|weed|herb|flower|leaf|branch|twig|root|stem|bark|thorn|seed|pod|moss|fern|algae|fungus|mushroom|forest|jungle|swamp|marsh|bog|lake|sea|ocean|river|stream|spring|well|pond|pool|waterfall|dam|hill|mountain|valley|gorge|plain|plateau|desert|island|rock|stone|soil|clay|sand|mud|dust|earth|land|ground|water|rain|drizzle|storm|hail|snow|ice|mist|fog|haze|cloud|wind|breeze|sun|sunshine|moon|star|sky|heaven|rainbow|thunder|lightning|fire|flame|spark|drought|famine|flood|earthquake|weather|gold|silver|iron|metal|copper|mineral|mine|quarry)\b/.test(e)) {
    return 'nature';
  }
  if (/\b(love|hate|hatred|anger|fear|courage|bravery|brave|pride|proud|humility|humble|shame|guilt|sorrow|sadness|grief|joy|happy|happiness|peace|calm|serenity|hope|trust|faith|honour|honor|respect|kindness|mercy|grace|compassion|charity|forgiveness|justice|truth|honest|dishonest|deceit|lie|greed|greedy|envy|jealousy|jealous|malice|spite|cruel|lazy|laziness|hardworking|diligent|patience|patient|perseverance|wisdom|wise|knowledge|intelligence|stupidity|stupid|madness|insanity|confusion|anxiety|worry|disgrace|insolence|rudeness|stubborn|disobedience|obedience|loyalty|betrayal|revenge|selfish|generous|hospitality|unity|freedom|liberty|goodness|badness|evil|sin|virtue|moral|behaviour|behavior|habit|temper|passion|desire|luck|fortune|misfortune|omen|curse|blessing|sympathy|pity|comfort|consolation)\b/.test(e)) {
    return 'values';
  }
  return 'culture';
}

function mapDialect(d?: 'b' | 'r' | 'k'): 'runyankore' | 'rukiga' | 'both' {
  if (d === 'r') return 'runyankore';
  if (d === 'k') return 'rukiga';
  return 'both';
}

interface AggregatedEntry {
  headword: string;
  pos: string;
  glosses: string[];
  plural?: string;
  dialect: 'runyankore' | 'rukiga' | 'both';
}

const aggregated = new Map<string, AggregatedEntry>();

for (const row of RAW_KAV_ROWS) {
  const rkRaw = (row[0] ?? '').replace(/[₀-₉]/g, '').replace(/\s+/g, ' ').trim();
  if (!rkRaw) continue;
  const key = normalizeHeadword(rkRaw);
  const posNorm = normalizePos(row[1] ?? '', rkRaw);
  const pluralRaw = (row[3] ?? '').trim() || undefined;
  const dialect = mapDialect(row[4]);

  const resolved = resolveGlosses(row, new Set<string>());
  const cleaned = dedupeGlosses(resolved);

  const existing = aggregated.get(key);
  if (!existing) {
    aggregated.set(key, {
      headword: rkRaw,
      pos: posNorm,
      glosses: cleaned,
      plural: pluralRaw,
      dialect,
    });
  } else {
    if (cleaned.length > 0) {
      existing.glosses = dedupeGlosses([...existing.glosses, ...cleaned]);
    }
    if (!existing.plural && pluralRaw) existing.plural = pluralRaw;
    if (!existing.pos && posNorm) existing.pos = posNorm;
    if (existing.dialect !== dialect && existing.dialect !== 'both') {
      existing.dialect = 'both';
    }
  }
}

export const KAVUNUUZI_ENTRIES: DictionaryEntry[] = [];
let idx = 0;
for (const entry of aggregated.values()) {
  const english = entry.glosses.join('; ').trim();
  idx += 1;
  KAVUNUUZI_ENTRIES.push({
    id: `kav-${idx}`,
    headword: entry.headword,
    pos: entry.pos,
    english,
    category: inferCategory(entry.headword, entry.pos, english),
    plural: entry.plural,
    nounClass: inferNounClass(entry.headword, entry.pos, entry.plural),
    dialect: entry.dialect,
    source: SRC_K,
    verified: true,
    isCustom: false,
  });
}

export const KAVUNUUZI_STATS = {
  rawRows: RAW_KAV_ROWS.length,
  uniqueHeadwords: KAVUNUUZI_ENTRIES.length,
  blankEnglish: KAVUNUUZI_ENTRIES.filter((e) => !e.english.trim()).length,
};
