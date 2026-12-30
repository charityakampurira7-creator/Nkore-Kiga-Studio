export interface NounClassSpec {
  name: string;
  sgPrefix: string;
  plPrefix: string;
  subjectSg: string;
  subjectPl: string;
  possOfSg: string;
  possOfPl: string;
  possMySg: string;
  possMyPl: string;
  meaning: string;
  examples: { sg: string; pl: string; en: string }[];
  notes?: string;
}

export interface TenseSpec {
  id: string;
  name: string;
  formula: string;
  negFormula: string;
  whenUsed: string;
  exampleRk: string;
  exampleEn: string;
  negExampleRk: string;
  negExampleEn: string;
}

export interface MvsRule {
  id: number;
  rule: string;
  examples: { stem: string; mvs: string; meaning: string }[];
}

export interface VerbSeed {
  infinitive: string;
  stem: string;
  mvs: string;
  english: string;
  startsWithVowel?: boolean;
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  role: string;
  rk: string;
  en: string;
}

export interface VoiceDialogue {
  id: string;
  title: string;
  context: string;
  dialect: 'both' | 'runyankore' | 'rukiga';
  lines: DialogueLine[];
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface CulturalEtiquette {
  title: string;
  rule: string;
  exampleRk?: string;
  exampleEn?: string;
}

export const NOUN_CLASSES: NounClassSpec[] = [
  {
    name: 'Mu-Ba',
    sgPrefix: 'o-mu-',
    plPrefix: 'a-ba-',
    subjectSg: 'a- (1sg n-, 2sg o-)',
    subjectPl: 'ba- (1pl tu-, 2pl mu-)',
    possOfSg: 'wa',
    possOfPl: 'ba',
    possMySg: 'wangye',
    possMyPl: 'bangye',
    meaning: 'People & human professions',
    examples: [
      { sg: 'omuntu', pl: 'abantu', en: 'person / people' },
      { sg: 'omwana', pl: 'abaana', en: 'child / children' },
      { sg: 'omushomesa', pl: 'abashomesa', en: 'teacher / teachers' },
      { sg: 'omwegi', pl: 'abeegi', en: 'student / students' },
    ],
    notes: 'Kinship/loan nouns without mu- form plurals with baa- (sebo → basebo, taata → baataata).',
  },
  {
    name: 'Ki-Bi',
    sgPrefix: 'e-ki-',
    plPrefix: 'e-bi-',
    subjectSg: 'ki-',
    subjectPl: 'bi-',
    possOfSg: 'kya',
    possOfPl: 'bya',
    possMySg: 'kyangye',
    possMyPl: 'byangye',
    meaning: 'Objects, tools, languages, augmentatives',
    examples: [
      { sg: 'ekitabo', pl: 'ebitabo', en: 'book / books' },
      { sg: 'ekintu', pl: 'ebintu', en: 'thing / things' },
      { sg: 'ekyanzi', pl: 'ebyanzi', en: 'milk pot / milk pots' },
      { sg: 'ekishaija', pl: 'ebishaija', en: 'big man (augmentative)' },
    ],
    notes: 'Before a vowel, ki-/bi- become ky-/by- (eky’okurya → eby’okurya).',
  },
  {
    name: 'Ku-Ma',
    sgPrefix: 'o-ku-',
    plPrefix: 'a-ma-',
    subjectSg: 'ku-',
    subjectPl: 'ga-',
    possOfSg: 'kwa',
    possOfPl: 'ga',
    possMySg: 'kwangye',
    possMyPl: 'gangye',
    meaning: 'Paired body parts & verbal infinitives/gerunds',
    examples: [
      { sg: 'okutu', pl: 'amatu', en: 'ear / ears' },
      { sg: 'okuguru', pl: 'amaguru', en: 'leg / legs' },
      { sg: 'okuju', pl: 'amaju', en: 'knee / knees' },
      { sg: 'okushoma', pl: '—', en: 'reading / studying' },
    ],
  },
  {
    name: 'Bu-Ma',
    sgPrefix: 'o-bu-',
    plPrefix: 'a-ma-',
    subjectSg: 'bu-',
    subjectPl: 'ga-',
    possOfSg: 'bwa',
    possOfPl: 'ga',
    possMySg: 'bwangye',
    possMyPl: 'gangye',
    meaning: 'Abstract nouns, places, rare collectives',
    examples: [
      { sg: 'obusingye', pl: '—', en: 'peace (abstract)' },
      { sg: 'obwato', pl: 'amaato', en: 'boat / boats' },
      { sg: 'obuta', pl: 'amata', en: 'bow / bows' },
      { sg: 'oburiisizo', pl: 'amariisizo', en: 'grazing land' },
    ],
  },
  {
    name: 'Mu-Mi',
    sgPrefix: 'o-mu-',
    plPrefix: 'e-mi-',
    subjectSg: 'gu-',
    subjectPl: 'e-',
    possOfSg: 'gwa',
    possOfPl: 'ya',
    possMySg: 'gwangye',
    possMyPl: 'yangye',
    meaning: 'Trees, plants, body parts, natural features, omutwaro (10,000)',
    examples: [
      { sg: 'omuti', pl: 'emiti', en: 'tree / trees' },
      { sg: 'omusiri', pl: 'emisiri', en: 'garden / gardens' },
      { sg: 'omukono', pl: 'emikono', en: 'arm / arms' },
      { sg: 'omutwaro', pl: 'emitwaro', en: '10,000 / ten-thousands' },
    ],
  },
  {
    name: 'Ri-Ma',
    sgPrefix: 'e-ri- / e-i-',
    plPrefix: 'a-ma-',
    subjectSg: 'ri-',
    subjectPl: 'ga-',
    possOfSg: 'rya',
    possOfPl: 'ga',
    possMySg: 'ryangye',
    possMyPl: 'gangye',
    meaning: 'Fruits, body parts, institutions, mass liquids (ma-)',
    examples: [
      { sg: 'eriisho', pl: 'amaisho', en: 'eye / eyes' },
      { sg: 'eriino', pl: 'amaino', en: 'tooth / teeth' },
      { sg: 'eihuri', pl: 'amahuri', en: 'egg / eggs' },
      { sg: 'eishomero', pl: 'amashomero', en: 'school / schools' },
    ],
    notes: 'Prefix ri- stays before vowel stems; becomes i- in nouns before consonants (e-i-huri).',
  },
  {
    name: 'Ru-N',
    sgPrefix: 'o-ru-',
    plPrefix: 'e-n- / e-m-',
    subjectSg: 'ru-',
    subjectPl: 'zi-',
    possOfSg: 'rwa',
    possOfPl: 'za',
    possMySg: 'rwangye',
    possMyPl: 'zangye',
    meaning: 'Long thin things, languages, 1,000–9,000, augmentatives',
    examples: [
      { sg: 'orushozi', pl: 'enshozi', en: 'hill / hills' },
      { sg: 'orurimi', pl: 'endimi', en: 'tongue / languages' },
      { sg: 'orwigi', pl: 'enyigi', en: 'door / doors' },
      { sg: 'rukumi', pl: 'enkumi', en: '1,000 / thousands' },
    ],
    notes: 'Languages use Oru-: Orunyankore, Orukiga, Orujungu.',
  },
  {
    name: 'Ka-Bu',
    sgPrefix: 'a-ka-',
    plPrefix: 'o-bu-',
    subjectSg: 'ka-',
    subjectPl: 'bu-',
    possOfSg: 'ka',
    possOfPl: 'bwa',
    possMySg: 'kangye',
    possMyPl: 'bwangye',
    meaning: 'Diminutives & small items',
    examples: [
      { sg: 'akatebe', pl: 'obutebe', en: 'small chair / stool' },
      { sg: 'akagiiko', pl: 'obugiiko', en: 'teaspoon / teaspoons' },
      { sg: 'akatunda', pl: 'obutunda', en: 'passion fruit' },
      { sg: 'akatare', pl: 'obutare', en: 'market / markets' },
    ],
  },
  {
    name: 'N-N',
    sgPrefix: 'e-n- / e-m-',
    plPrefix: 'e-n- / e-m-',
    subjectSg: 'e-',
    subjectPl: 'zi-',
    possOfSg: 'ya',
    possOfPl: 'za',
    possMySg: 'yangye',
    possMyPl: 'zangye',
    meaning: 'Animals, everyday nouns, most loanwords',
    examples: [
      { sg: 'ente', pl: 'ente', en: 'cow / cows' },
      { sg: 'enju', pl: 'enju', en: 'house / houses' },
      { sg: 'embuzi', pl: 'embuzi', en: 'goat / goats' },
      { sg: 'esimu', pl: 'esimu', en: 'phone (loan)' },
    ],
    notes: 'Recent loans sometimes form plurals with zaa- (baasi → zaabaasi).',
  },
  {
    name: 'Ha (Locative)',
    sgPrefix: 'a-ha-',
    plPrefix: '—',
    subjectSg: 'ha-',
    subjectPl: '—',
    possOfSg: 'ha',
    possOfPl: '—',
    possMySg: 'hangye',
    possMyPl: '—',
    meaning: 'Places & spatial locations',
    examples: [
      { sg: 'ahantu', pl: '—', en: 'place' },
      { sg: 'aha / aho / hariya', pl: '—', en: 'here / there / over there' },
      { sg: 'omuka ni harungi', pl: '—', en: 'home is nice/good' },
    ],
  },
];

export const TENSE_MATRIX: TenseSpec[] = [
  {
    id: 'pres-indef',
    name: 'Present Indefinite (Habitual)',
    formula: 'SP + VS',
    negFormula: 'Ti + SP + VS',
    whenUsed: 'Habitual or general truths.',
    exampleRk: 'Nkunda kurya oburo.',
    exampleEn: 'I like eating millet bread.',
    negExampleRk: 'Tinywa maarwa.',
    negExampleEn: 'I do not drink beer.',
  },
  {
    id: 'pres-cont',
    name: 'Present Continuous / Imperfect',
    formula: 'Ni + SP + VS',
    negFormula: 'Ti + SP + ku + VS',
    whenUsed: 'Action happening now or ongoing (most commonly used present).',
    exampleRk: 'Ninteeka ebihimba.',
    exampleEn: 'I am cooking beans.',
    negExampleRk: 'Tinkuteeka bihimba.',
    negExampleEn: 'I am not cooking beans.',
  },
  {
    id: 'today-past',
    name: 'Today Past (Very Near Past)',
    formula: 'SP(mod) + aa + VS',
    negFormula: 'Ti + SP(mod) + aa + VS',
    whenUsed: 'Completed earlier today (w-, y-, tw-, mw-, b-).',
    exampleRk: 'Naasiiba gye.',
    exampleEn: 'I spent the day well (today).',
    negExampleRk: 'Tinaasiiba gye.',
    negExampleEn: 'I did not spend the day well.',
  },
  {
    id: 'yest-past',
    name: 'Yesterday / Near Past',
    formula: 'SP + MVS',
    negFormula: 'Ti + SP + MVS',
    whenUsed: 'Yesterday or recent unspecified past. Always uses Modified Verb Stem.',
    exampleRk: 'Nkozire omurimo.',
    exampleEn: 'I worked / did the job (yesterday).',
    negExampleRk: 'Tinkozire murimo.',
    negExampleEn: 'I did not work.',
  },
  {
    id: 'far-past',
    name: 'Far Past',
    formula: 'SP + ka + VS',
    negFormula: 'Ti + SP + ra + MVS',
    whenUsed: 'Two or more days ago, months, or years ago.',
    exampleRk: 'Nkagyenda Mbarara.',
    exampleEn: 'I went to Mbarara (long ago).',
    negExampleRk: 'Tindagyenzire Mbarara.',
    negExampleEn: 'I did not go to Mbarara.',
  },
  {
    id: 'near-future',
    name: 'Near Future',
    formula: 'kwija (Pres. Cont.) + inf. (no IV)',
    negFormula: 'Ti + SP + ri + kwija + inf.',
    whenUsed: 'Immediate or general future plans.',
    exampleRk: 'Ninyija kugura ekitabo.',
    exampleEn: 'I will buy a book.',
    negExampleRk: 'Tindikwija kugura kitabo.',
    negExampleEn: 'I will not buy a book.',
  },
  {
    id: 'far-future',
    name: 'Far Future',
    formula: 'SP + rya + VS',
    negFormula: 'Ti + SP + ri + VS',
    whenUsed: 'Distant future events.',
    exampleRk: 'Aryagura eduuka.',
    exampleEn: 'He/she will buy a shop.',
    negExampleRk: 'Tarigura duuka.',
    negExampleEn: 'He/she will not buy a shop.',
  },
  {
    id: 'already',
    name: 'Already Tense',
    formula: 'SP(mod) + aa + MVS',
    negFormula: 'See Not Yet tense',
    whenUsed: 'Action already completed.',
    exampleRk: 'Naakozire.',
    exampleEn: 'I have already done it.',
    negExampleRk: 'Tinkakozire.',
    negExampleEn: 'I have not done it yet.',
  },
  {
    id: 'not-yet',
    name: 'Not Yet Tense',
    formula: 'Ti + SP + ka + MVS',
    negFormula: 'Inherently negative',
    whenUsed: 'Action not yet completed.',
    exampleRk: 'Tinkamureebire eriizooba.',
    exampleEn: 'I have not seen him/her yet today.',
    negExampleRk: '—',
    negExampleEn: '—',
  },
  {
    id: 'ever',
    name: 'Ever Tense',
    formula: 'SP + ra + MVS (+ho)',
    negFormula: 'See Never tense',
    whenUsed: 'Life experience (“have you ever...?”).',
    exampleRk: 'Orariire enyama y’empunu?',
    exampleEn: 'Have you ever eaten pork?',
    negExampleRk: 'Tinkariiraho enyama y’empunu.',
    negExampleEn: 'I have never eaten pork.',
  },
  {
    id: 'never',
    name: 'Never Tense',
    formula: 'Ti + SP + ka + VS (+ho) + ga',
    negFormula: 'Inherently negative',
    whenUsed: 'Action never performed.',
    exampleRk: 'Tinkaibaga sente.',
    exampleEn: 'I have never stolen money.',
    negExampleRk: '—',
    negExampleEn: '—',
  },
  {
    id: 'still',
    name: 'Still Condition',
    formula: 'SP + ki + VS',
    negFormula: 'Ti + SP + ki + VS',
    whenUsed: 'Continuing state or ongoing action.',
    exampleRk: 'Nkiri aha.',
    exampleEn: 'I am still here.',
    negExampleRk: 'Tinkiri aha.',
    negExampleEn: 'I am no longer here.',
  },
  {
    id: 'subjunctive',
    name: 'Subjunctive / Polite Request',
    formula: 'SP + VS (final -a → -e)',
    negFormula: 'SP + ta + VS',
    whenUsed: 'Polite commands, plural commands, wishes, purpose, after “ka”.',
    exampleRk: 'Tugyende! / Orete ekitabo.',
    exampleEn: 'Let us go! / Please bring the book.',
    negExampleRk: 'Otaireeta.',
    negExampleEn: 'Do not bring it.',
  },
  {
    id: 'progressive',
    name: 'Progressive Auxiliary',
    formula: 'nimba / ndimu / naaba / mbaire / nkaba + verb',
    negFormula: 'Use -ta- in past progressive',
    whenUsed: 'Ongoing actions at a specific point in past/present/future.',
    exampleRk: 'Ndimu ningamba. / Mbaire ninshoma.',
    exampleEn: 'I am speaking right now. / Yesterday I was reading.',
    negExampleRk: 'Mbaire ntakushoma.',
    negExampleEn: 'Yesterday I was not reading.',
  },
];

export const MVS_RULES: MvsRule[] = [
  {
    id: 1,
    rule: 'Monosyllabic stems: final -a / -ya → -iire / -eire / -aire',
    examples: [
      { stem: '-fa (die)', mvs: '-fiire', meaning: 'died' },
      { stem: '-ba (be)', mvs: '-baire', meaning: 'was / were' },
      { stem: '-sa (grind)', mvs: '-seire', meaning: 'ground' },
      { stem: '-rya (eat)', mvs: '-riire', meaning: 'ate' },
    ],
  },
  {
    id: 2,
    rule: 'Most stems in -ra, -za, polysyllabic -na, and passives in -bwa: insert -i- before last syllable, final -a → -e',
    examples: [
      { stem: '-raara (sleep)', mvs: '-raire', meaning: 'spent the night' },
      { stem: '-ikiriza (agree)', mvs: '-ikiriize', meaning: 'agreed' },
    ],
  },
  {
    id: 3,
    rule: 'Disyllabic short-vowel -ra, and stems in -nda / -ja: change last two letters to -zire',
    examples: [
      { stem: '-kora (do/work)', mvs: '-kozire', meaning: 'worked / did' },
      { stem: '-gyenda (go)', mvs: '-gyenzire', meaning: 'went' },
      { stem: '-ronda (look for)', mvs: '-ronzire', meaning: 'looked for' },
    ],
  },
  {
    id: 4,
    rule: 'Stems in -ba, -ga, -ha, -ka, -ma, non-causative -ya, disyllabic -na → -ire; -sha → -sire',
    examples: [
      { stem: '-gamba (speak)', mvs: '-gambire', meaning: 'spoke' },
      { stem: '-tunga (get)', mvs: '-tungire', meaning: 'got' },
      { stem: '-hima / -haka / -hika', mvs: '-hikire', meaning: 'arrived' },
      { stem: '-shiisha (spoil)', mvs: '-shiisire', meaning: 'spoiled' },
    ],
  },
  {
    id: 5,
    rule: 'Stems ending in -ta change -ta → -tsire',
    examples: [
      { stem: '-ita (kill)', mvs: '-tsire', meaning: 'killed' },
      { stem: '-haata (peel)', mvs: '-haatsire', meaning: 'peeled' },
      { stem: '-reeta (bring)', mvs: '-reetsire', meaning: 'brought' },
      { stem: '-eta (call)', mvs: '-etsire', meaning: 'called' },
    ],
  },
  {
    id: 6,
    rule: 'Disyllabic and selected polysyllabic stems in -za change -za → -rize',
    examples: [
      { stem: '-heza (finish)', mvs: '-herize', meaning: 'finished' },
      { stem: '-guza (sell/lend)', mvs: '-gurize', meaning: 'sold / lent' },
      { stem: '-tangaaza (astonish)', mvs: '-tangaarize', meaning: 'astonished' },
    ],
  },
  {
    id: 7,
    rule: 'Causatives in -ya → -ize; verbs in -sa → -size',
    examples: [
      { stem: '-hamya (confirm)', mvs: '-hamize', meaning: 'confirmed' },
      { stem: '-baasa (be able)', mvs: '-baasize', meaning: 'was able' },
      { stem: '-egyesa (teach)', mvs: '-egyesize', meaning: 'taught' },
      { stem: '-koresa (use)', mvs: '-koresize', meaning: 'used' },
    ],
  },
  {
    id: 8,
    rule: 'Passives in -wa (and monosyllabic -bwa): insert -w- before final -e of active MVS',
    examples: [
      { stem: '-korwa (be done)', mvs: '-kozirwe', meaning: 'was done' },
      { stem: '-haabwa (be given)', mvs: '-hairwe', meaning: 'was given' },
      { stem: '-teerwa (be beaten)', mvs: '-teirwe', meaning: 'was beaten' },
    ],
  },
];

export const CONJUGATOR_VERBS: VerbSeed[] = [
  { infinitive: 'kukora', stem: 'kora', mvs: 'kozire', english: 'to do / work' },
  { infinitive: 'kugyenda', stem: 'gyenda', mvs: 'gyenzire', english: 'to go' },
  { infinitive: 'kureeba', stem: 'reeba', mvs: 'reebire', english: 'to see' },
  { infinitive: 'kugamba', stem: 'gamba', mvs: 'gambire', english: 'to speak' },
  { infinitive: 'kushoma', stem: 'shoma', mvs: 'shomire', english: 'to read / study' },
  { infinitive: 'kuteeka', stem: 'teeka', mvs: 'teekire', english: 'to cook' },
  { infinitive: 'kugura', stem: 'gura', mvs: 'guzire', english: 'to buy' },
  { infinitive: 'kuraara', stem: 'raara', mvs: 'raire', english: 'to spend the night' },
  { infinitive: 'kusiiba', stem: 'siiba', mvs: 'siibire', english: 'to spend the day' },
  { infinitive: 'kuhinga', stem: 'hinga', mvs: 'hingire', english: 'to cultivate / dig' },
  { infinitive: 'kurya', stem: 'rya', mvs: 'riire', english: 'to eat' },
  { infinitive: 'kunywa', stem: 'nywa', mvs: 'nyweire', english: 'to drink' },
  { infinitive: 'kureeta', stem: 'reeta', mvs: 'reetsire', english: 'to bring' },
  { infinitive: 'kukunda', stem: 'kunda', mvs: 'kunzire', english: 'to love / like' },
  { infinitive: 'kuhandiika', stem: 'handiika', mvs: 'handiikire', english: 'to write' },
  { infinitive: 'kuheza', stem: 'heza', mvs: 'herize', english: 'to finish' },
  { infinitive: 'kwenda', stem: 'enda', mvs: 'enzire', english: 'to want / need', startsWithVowel: true },
  { infinitive: 'kwega', stem: 'ega', mvs: 'egire', english: 'to learn', startsWithVowel: true },
];

export const CULTURAL_ETIQUETTE: CulturalEtiquette[] = [
  {
    title: 'Never pass someone without greeting',
    rule: 'In both Ankole and Kigezi, greeting everyone—especially people working—is a moral duty and sign of respect.',
    exampleRk: 'Mwebare emirimo! — Niiwe gyebare.',
    exampleEn: 'Thank you for your work! — Thank you too.',
  },
  {
    title: 'Respectful titles & posture',
    rule: 'Use Sebo (Sir) and Nyabo (Madam) for elders and strangers. Women and children traditionally kneel when greeting elders; men bow their heads humbly.',
  },
  {
    title: 'Hospitality & sharing meals',
    rule: 'Anyone who arrives while you are eating is expected to be invited to share, regardless of quantity. Never ask a visitor “Do you want a drink?” — simply offer it warmly.',
    exampleRk: 'Twakwakiira! — Niinye naakira.',
    exampleEn: 'You are welcome! — I am honoured to be here.',
  },
  {
    title: 'Negative questions & “Eego”',
    rule: 'Watch carefully: Runyankore–Rukiga answers “yes” (eego) to confirm a negative statement.',
    exampleRk: 'Tarimu? — Eego (she isn’t in).',
    exampleEn: 'Isn’t she in? — Yes (that is correct, she is not in).',
  },
  {
    title: 'Market bargaining is cultural',
    rule: 'Where prices are not tagged, polite bargaining is expected; paying the first price immediately may surprise sellers.',
    exampleRk: 'Noguza ota? Sharaaho kakye sebo.',
    exampleEn: 'How much is it? Please reduce the price a little.',
  },
  {
    title: '“Home area” is always plural',
    rule: 'Ask “owaanyu” (your pl. home) and reply “owaitu” (our home) rather than singularizing a family homeland.',
    exampleRk: 'Owaanyu ni nkahi? — Owaitu ni Mbarara / Kabale.',
    exampleEn: 'Where is your home area? — Our home is Mbarara / Kabale.',
  },
  {
    title: 'Avoid taboo words in public',
    rule: 'Traditional Ankole and Kigezi etiquette reserves anatomical and bodily-function words for private or medical contexts only. Use respectful euphemisms in conversation.',
  },
];

export const VOICE_DIALOGUES: VoiceDialogue[] = [
  {
    id: 'dlg-morning',
    title: 'Morning Greeting in the Village',
    context: 'Meeting an elder on the way to work (Akasheeshe)',
    dialect: 'both',
    lines: [
      { speaker: 'A', role: 'Visitor', rk: 'Oraire gye sebo?', en: 'Good morning, sir (did you sleep well)?' },
      { speaker: 'B', role: 'Elder', rk: 'Eego nyabo. Oraire ota?', en: 'Yes, madam. How did you spend the night?' },
      { speaker: 'A', role: 'Visitor', rk: 'Ndaire kurungi. Shana iwe?', en: 'I slept well. And perhaps you?' },
      { speaker: 'B', role: 'Elder', rk: 'Ndaire gye. Omuka baraire bata?', en: 'I slept well. How did they sleep at home?' },
      { speaker: 'A', role: 'Visitor', rk: 'Omuka baraire kurungi. Tibaine nshonga.', en: 'At home they slept well. They have no problem.' },
      { speaker: 'B', role: 'Elder', rk: 'Agandi? Ogyende gye!', en: 'What is the news? Go well!' },
      { speaker: 'A', role: 'Visitor', rk: 'Nimarungi. Kare sebo, ogumeho.', en: 'All is good. Okay sir, stay well.' },
    ],
  },
  {
    id: 'dlg-market',
    title: 'Bargaining at the Market (Akatare)',
    context: 'Buying fruit and food politely with prices in shillings',
    dialect: 'both',
    lines: [
      { speaker: 'A', role: 'Buyer', rk: 'Osiibire ota nyabo? Noguza ota emiyembe?', en: 'Good afternoon madam? How much are you selling the mangoes?' },
      { speaker: 'B', role: 'Seller', rk: 'Nsiibire gye. Omurengo ni enkumi ibiri zonka.', en: 'I spent the day well. A pile is only 2,000 shillings.' },
      { speaker: 'A', role: 'Buyer', rk: 'Ngaaha yebare, nooseera! Sharaaho kakye.', en: 'No thank you, you are overcharging! Reduce a little.' },
      { speaker: 'B', role: 'Seller', rk: 'Kare, mpa rukumi n’bitaano.', en: 'Okay, give me 1,500 shillings.' },
      { speaker: 'A', role: 'Buyer', rk: 'Mpa kiro emwe ya shukaari n’ekicweka kya tureyi y’amahuri.', en: 'Give me one kilo of sugar and half a tray of eggs.' },
      { speaker: 'B', role: 'Seller', rk: 'Webare munonga. Oije obwire obundi.', en: 'Thank you very much. Come again another time.' },
    ],
  },
  {
    id: 'dlg-home',
    title: 'Visiting a Home (Kodi kodi)',
    context: 'Traditional welcome and hospitality',
    dialect: 'both',
    lines: [
      { speaker: 'A', role: 'Visitor', rk: 'Kodi kodi!', en: 'Knock, knock! (May I enter?)' },
      { speaker: 'B', role: 'Host', rk: 'Ni oha?', en: 'Who is it?' },
      { speaker: 'A', role: 'Visitor', rk: 'Niinye munywani waawe.', en: 'It is me, your friend.' },
      { speaker: 'B', role: 'Host', rk: 'Ee, taahamu! Nashemererwa kukureeba!', en: 'Oh, come in! I am glad to see you!' },
      { speaker: 'A', role: 'Visitor', rk: 'Niinye naakira.', en: 'I am even happier to see you.' },
      { speaker: 'B', role: 'Host', rk: 'Akatebe, shutama aha. Nywa obushera ninga amate.', en: 'Take this stool, sit here. Drink porridge or milk.' },
      { speaker: 'A', role: 'Visitor', rk: 'Webare munonga nyabo.', en: 'Thank you very much, madam.' },
    ],
  },
  {
    id: 'dlg-clinic',
    title: 'At the Health Centre (Eirwariro)',
    context: 'Describing symptoms clearly in Runyankore–Rukiga',
    dialect: 'both',
    lines: [
      { speaker: 'A', role: 'Doctor', rk: 'Oraire ota? Oine nshonga ki?', en: 'Good morning? What problem do you have?' },
      { speaker: 'B', role: 'Patient', rk: 'Ninterwa omutwe kandi nindiibwa omunda.', en: 'I have a headache and my stomach hurts.' },
      { speaker: 'A', role: 'Doctor', rk: 'Oine omushwija ninga orukororo?', en: 'Do you have a fever or a cough?' },
      { speaker: 'B', role: 'Patient', rk: 'Eego, nyomwebazyo naagira omushwija.', en: 'Yes, yesterday I had a fever.' },
      { speaker: 'A', role: 'Doctor', rk: 'Otafayo, ninza kukuha omubazi. Huumura gye.', en: 'Do not worry, I will give you medicine. Rest well.' },
      { speaker: 'B', role: 'Patient', rk: 'Webare munonga omushaho.', en: 'Thank you very much, doctor.' },
    ],
  },
  {
    id: 'dlg-directions',
    title: 'Asking for Directions',
    context: 'Finding a road or town in Ankole or Kigezi',
    dialect: 'rukiga',
    lines: [
      { speaker: 'A', role: 'Traveler', rk: 'Nyaabura sebo, omuhanda ogw’omu katare guri nkahi?', en: 'Please sir, where is the path to the market?' },
      { speaker: 'B', role: 'Local', rk: 'Gyenda haihi aha, okwate aha mukono gwa buryo.', en: 'Go straight ahead here, and turn to the right.' },
      { speaker: 'A', role: 'Traveler', rk: 'Kiri hare?', en: 'Is it far?' },
      { speaker: 'B', role: 'Local', rk: 'Ngaho, kiri haihi n’eishomero.', en: 'No, it is near the school.' },
      { speaker: 'A', role: 'Traveler', rk: 'Yebare munonga. Osiibe gye!', en: 'Thank you very much. Have a good day!' },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Orthography',
    question: 'Which three English letters do NOT exist in native Runyankore–Rukiga writing?',
    options: ['X, L, Q', 'C, J, Z', 'P, V, W', 'F, G, Y'],
    answerIndex: 0,
    explanation: 'Runyankore–Rukiga has no native X, L, or Q. R covers the sound between English r and l.',
  },
  {
    id: 'q2',
    category: 'Phonology',
    question: 'How is the letter “c” always pronounced in Runyankore–Rukiga?',
    options: ['Like English s (ceiling)', 'Like English ch (church)', 'Like English k (cat)', 'Silent before vowels'],
    answerIndex: 1,
    explanation: 'C is always pronounced [tʃ] (“ch”), as in ecupa (e-chu-pa) and empoca (e-mpo-cha).',
  },
  {
    id: 'q3',
    category: 'Sound Changes',
    question: 'What does ni + n + reeba (“I am seeing”) become after morphophonemic sound change?',
    options: ['ninreeba', 'nindeeba', 'nimbeeba', 'nileeba'],
    answerIndex: 1,
    explanation: 'Rule: n + r → nd. So ni-n-reeba surfaces as nindeeba.',
  },
  {
    id: 'q4',
    category: 'Sound Changes',
    question: 'What does ni + n + hinga (“I am digging”) become?',
    options: ['ninhinga', 'nimpinga', 'nindinga', 'nihinga'],
    answerIndex: 1,
    explanation: 'Rule: n + h → mp. So ni-n-hinga becomes nimpinga.',
  },
  {
    id: 'q5',
    category: 'Pronunciation',
    question: 'Which word is a famous exception where “k” before “a/i” stays hard [k]?',
    options: ['ekitabo', 'kyamushana', 'enkaito', 'ekicweka'],
    answerIndex: 2,
    explanation: 'Enkaito (shoe) keeps hard [k], whereas ekitabo and kyamushana palatalize k to [tʃ] (“ch”).',
  },
  {
    id: 'q6',
    category: 'Greetings',
    question: 'When should you say “Oraire ota?”',
    options: ['At midnight', 'In the morning (asking how they slept)', 'When entering a shop', 'After a meal'],
    answerIndex: 1,
    explanation: 'Oraire ota? literally asks “How did you spend the night?” and is used in the morning.',
  },
  {
    id: 'q7',
    category: 'Bantu Time',
    question: 'In Runyankore–Rukiga Bantu time, what is “shaaha emwe ya kasheeshe”?',
    options: ['1:00 AM', '6:00 AM', '7:00 AM', '1:00 PM'],
    answerIndex: 2,
    explanation: 'The Bantu clock starts at 6:00 AM, so 1 hour after sunrise (shaaha emwe ya kasheeshe) is 7:00 AM.',
  },
  {
    id: 'q8',
    category: 'Numbers',
    question: 'When paired with omutwaro/emitwaro (10,000s), what value does “ekicweka” represent?',
    options: ['50', '500', '5,000', '50,000'],
    answerIndex: 2,
    explanation: 'Ekicweka means “half”; with omutwaro (10,000), it always means 5,000 (e.g. omutwaro gumwe n’ekicweka = 15,000).',
  },
  {
    id: 'q9',
    category: 'Noun Classes',
    question: 'Which noun class contains most languages such as Orunyankore, Orukiga, and Orujungu?',
    options: ['Mu-Ba', 'Ki-Bi', 'Ru-N', 'Ka-Bu'],
    answerIndex: 2,
    explanation: 'Languages (and numerals 1,000–9,000) belong to the Ru-N class (oru-).',
  },
  {
    id: 'q10',
    category: 'Noun Classes',
    question: 'What happens when a noun is moved into the Ka-Bu class (e.g., entebe → akatebe)?',
    options: ['It becomes plural', 'It becomes small/diminutive', 'It becomes huge', 'It becomes a verb'],
    answerIndex: 1,
    explanation: 'Ka-Bu is the diminutive class (small chair/stool). Ki-Bi magnifies (ekikazi).',
  },
  {
    id: 'q11',
    category: 'Grammar',
    question: 'In Runyankore–Rukiga, what does “Tarimu? — Eego.” mean?',
    options: ['Yes, she IS inside', 'Yes, she is NOT inside', 'I do not know', 'Come back tomorrow'],
    answerIndex: 1,
    explanation: 'Eego confirms the truth of the negative question (“Yes, it is true that she is not in”).',
  },
  {
    id: 'q12',
    category: 'Oral Literature',
    question: 'What is the traditional opening formula for a Runyankore–Rukiga folktale (ekigano)?',
    options: ['Mbaganire, mbaganire! — Tebere!', 'Once upon a time!', 'Kodi kodi! — Ni oha?', 'Agandi! — Nimarungi!'],
    answerIndex: 0,
    explanation: 'The narrator calls “Mbaganire, mbaganire!” and the audience responds “Tebere!”',
  },
  {
    id: 'q13',
    category: 'Dialect',
    question: 'Which consonant sound is common in Runyankore (endamutsyo, amatsiko) but absent in core Rukiga?',
    options: ['sh', 'ny', 'ts', 'ng'],
    answerIndex: 2,
    explanation: 'The affricate ts is a classic Runyankore feature not used in core Rukiga.',
  },
  {
    id: 'q14',
    category: 'Culture',
    question: 'What is “Bagyendanwa” in Ankole heritage?',
    options: ['A Kigezi basket', 'The royal drum of the Kingdom of Ankole', 'A millet variety', 'A mountain peak'],
    answerIndex: 1,
    explanation: 'Bagyendanwa is the most sacred royal drum and symbol of kingship in Ankole.',
  },
  {
    id: 'q15',
    category: 'Verbs',
    question: 'What is the Modified Verb Stem (MVS) of -kora (“to do / work”)?',
    options: ['-korire', '-kozire', '-kotsire', '-korize'],
    answerIndex: 1,
    explanation: 'Disyllabic short-vowel -ra stems change -ra to -zire: -kora → -kozire.',
  },
  {
    id: 'q16',
    category: 'Conjunctions',
    question: 'Which conjunction is used to join verbs and clauses (and can start a sentence)?',
    options: ['na', 'kandi', 'omu', 'aha'],
    answerIndex: 1,
    explanation: 'Kandi joins verbs/clauses and may open a sentence; na (n’ before vowels) joins nouns, infinitives, and adjectives.',
  },
];

// -------- Helpers: Bantu Clock & Number Converter --------

export function formatBantuClock(hour24: number, minute: number): {
  bantuHour: number;
  phraseRk: string;
  periodRk: string;
  periodEn: string;
  explanation: string;
} {
  // Bantu day starts at 6:00 AM (hour 6 = 12, hour 7 = 1, ... hour 18 = 12)
  const h = ((hour24 % 24) + 24) % 24;
  const m = Math.max(0, Math.min(59, Math.floor(minute)));
  const rawBantu = (h + 6) % 12;
  const bantuHour = rawBantu === 0 ? 12 : rawBantu;

  const hourWords = [
    '',
    'emwe',
    'ibiri',
    'ishatu',
    'ina',
    'itaano',
    'mukaaga',
    'mushanju',
    'munaana',
    'mwenda',
    'ikumi',
    'ikumi n’emwe',
    'ikumi n’ibiri',
  ];

  let periodRk = 'z’ekiro';
  let periodEn = 'night';
  if (h >= 6 && h <= 11) {
    periodRk = bantuHour === 1 ? 'ya kasheeshe' : 'za kasheeshe';
    periodEn = 'morning';
  } else if (h >= 12 && h <= 16) {
    periodRk = 'z’eihangwe';
    periodEn = 'afternoon';
  } else if (h >= 17 && h <= 21) {
    periodRk = bantuHour === 1 ? 'y’omwabazyo' : 'z’omwabazyo';
    periodEn = 'evening';
  } else {
    periodRk = 'z’ekiro';
    periodEn = 'night';
  }

  let minutePart = '';
  if (m === 30) {
    minutePart = ' n’ekicweka';
  } else if (m > 0) {
    minutePart = ` n’edakiika ${numberToRunyankore(m)}`;
  }

  const phraseRk = `shaaha ${hourWords[bantuHour]}${minutePart} ${periodRk}`;
  return {
    bantuHour,
    phraseRk,
    periodRk,
    periodEn,
    explanation: `The Bantu clock counts from 6:00 AM sunrise (${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} = hour ${bantuHour} of the ${periodEn}).`,
  };
}

export function numberToRunyankore(n: number): string {
  const num = Math.floor(Math.abs(n));
  if (num === 0) return 'nooti (zeero)';
  if (num > 1_000_000) return 'miriyoni n’okukiraho';
  if (num === 1_000_000) return 'miriyoni emwe / akakaikuru kamwe';

  const units = ['', 'emwe', 'ibiri', 'ishatu', 'ina', 'itaano', 'mukaaga', 'mushanju', 'munaana', 'mwenda'];
  const tensWords = [
    '',
    'ikumi',
    'abiri',
    'ashatu',
    'ana',
    'ataano',
    'nkaaga',
    'nshanju',
    'kinaana',
    'kyenda',
  ];
  const hundredsWords = [
    '',
    'igana',
    'bibiri',
    'bishatu',
    'bina',
    'bitaano',
    'rukaaga',
    'rushanju',
    'runaana',
    'rwenda',
  ];
  const thousandsWords = [
    '',
    'rukumi',
    'enkumi ibiri',
    'enkumi ishatu',
    'enkumi ina',
    'enkumi itaano',
    'kakaaga',
    'kashanju',
    'kanaana',
    'keenda',
  ];

  const parts: string[] = [];

  // Ten-thousands (omutwaro / emitwaro) + ekicweka = 5,000
  const tenThousands = Math.floor(num / 10000);
  let rem = num % 10000;

  if (tenThousands > 0) {
    if (tenThousands === 1) {
      parts.push('omutwaro gumwe');
    } else if (tenThousands <= 9) {
      const mWords = ['', 'gumwe', 'ebiri', 'eshatu', 'ena', 'etaano', 'mukaaga', 'mushanju', 'munaana', 'mwenda'];
      parts.push(`emitwaro ${mWords[tenThousands]}`);
    } else {
      parts.push(`emitwaro ${numberToRunyankore(tenThousands)}`);
    }
    if (rem === 5000) {
      parts.push('n’ekicweka');
      return parts.join(' ');
    }
  }

  const thousands = Math.floor(rem / 1000);
  rem %= 1000;
  if (thousands > 0) {
    parts.push(thousandsWords[thousands]);
  }

  const hundreds = Math.floor(rem / 100);
  rem %= 100;
  if (hundreds > 0) {
    parts.push(hundredsWords[hundreds]);
  }

  if (rem > 0) {
    if (rem < 10) {
      parts.push(units[rem]);
    } else if (rem === 10) {
      parts.push('ikumi');
    } else {
      const t = Math.floor(rem / 10);
      const u = rem % 10;
      const tLabel = t >= 2 && t <= 5 ? tensWords[t] : tensWords[t];
      parts.push(u > 0 ? `${tLabel} n’${units[u]}` : tLabel);
    }
  }

  return parts
    .join(' ')
    .replace(/n’e/g, 'n’e')
    .replace(/n’i/g, 'n’i')
    .replace(/n’m/g, 'na m');
}

export function conjugateVerb(
  verb: VerbSeed,
  tense: 'pres-indef' | 'pres-cont' | 'today-past' | 'yest-past' | 'far-past' | 'near-future' | 'subjunctive',
  negative: boolean
): { pronoun: string; en: string; form: string }[] {
  const s = verb.stem;
  const m = verb.mvs;
  const vStart = Boolean(verb.startsWithVowel);

  const subPrefixes = [
    { pronoun: 'Nyowe (I)', sp: 'n', mod: 'n', en: 'I' },
    { pronoun: 'Iwe (you sg.)', sp: 'o', mod: 'w', en: 'you' },
    { pronoun: 'We (he/she)', sp: 'a', mod: 'y', en: 'he/she' },
    { pronoun: 'Itwe (we)', sp: 'tu', mod: 'tw', en: 'we' },
    { pronoun: 'Imwe (you pl.)', sp: 'mu', mod: 'mw', en: 'you all' },
    { pronoun: 'Bo (they)', sp: 'ba', mod: 'b', en: 'they' },
  ];

  const assimilateN = (prefix: string, stem: string): string => {
    if (!prefix.endsWith('n')) return prefix + stem;
    if (stem.startsWith('r')) return prefix.slice(0, -1) + 'nd' + stem.slice(1);
    if (stem.startsWith('h')) return prefix.slice(0, -1) + 'mp' + stem.slice(1);
    if (stem.startsWith('b') || stem.startsWith('p')) return prefix.slice(0, -1) + 'm' + stem;
    if (vStart) return prefix + 'y' + stem;
    return prefix + stem;
  };

  return subPrefixes.map((p) => {
    let form = '';
    if (tense === 'pres-indef') {
      if (!negative) {
        form = p.sp === 'n' ? assimilateN('n', s) : vStart ? `${p.mod}${s}` : `${p.sp}${s}`;
      } else {
        const negPre = p.sp === 'n' ? 'tin' : p.sp === 'o' ? 'to' : p.sp === 'a' ? 'ta' : `ti${p.sp}`;
        form = negPre === 'tin' ? assimilateN('tin', s) : `${negPre}${s}`;
      }
    } else if (tense === 'pres-cont') {
      if (!negative) {
        if (p.sp === 'n') form = assimilateN('nin', s);
        else if (p.sp === 'o') form = vStart ? `no${s}` : `noo${s}`;
        else if (p.sp === 'a') form = vStart ? `na${s}` : `naa${s}`;
        else form = `ni${p.sp}${vStart ? s : s}`;
      } else {
        const negPre = p.sp === 'n' ? 'tin' : p.sp === 'o' ? 'to' : p.sp === 'a' ? 'ta' : `ti${p.sp}`;
        form = `${negPre}${verb.infinitive}`;
      }
    } else if (tense === 'today-past') {
      const pre = `${p.mod}aa`;
      form = negative ? `ti${pre}${s}` : `${pre}${s}`;
    } else if (tense === 'yest-past') {
      if (!negative) {
        form = p.sp === 'n' ? assimilateN('n', m) : vStart ? `${p.mod}${m}` : `${p.sp}${m}`;
      } else {
        const negPre = p.sp === 'n' ? 'tin' : p.sp === 'o' ? 'to' : p.sp === 'a' ? 'ta' : `ti${p.sp}`;
        form = negPre === 'tin' ? assimilateN('tin', m) : `${negPre}${m}`;
      }
    } else if (tense === 'far-past') {
      if (!negative) {
        const fp = p.sp === 'n' ? 'nka' : `${p.sp}ka`;
        form = `${fp}${s}`;
      } else {
        const np = p.sp === 'n' ? 'tinda' : p.sp === 'o' ? 'tora' : p.sp === 'a' ? 'tara' : `ti${p.sp}ra`;
        form = `${np}${m}`;
      }
    } else if (tense === 'near-future') {
      const baseInf = verb.infinitive;
      if (!negative) {
        if (p.sp === 'n') form = `ninyija ${baseInf}`;
        else if (p.sp === 'o') form = `noija ${baseInf}`;
        else if (p.sp === 'a') form = `naija ${baseInf}`;
        else form = `ni${p.sp}ija ${baseInf}`;
      } else {
        const np = p.sp === 'n' ? 'tindikwija' : p.sp === 'o' ? 'torikwija' : p.sp === 'a' ? 'tarikwija' : `ti${p.sp}rikwija`;
        form = `${np} ${baseInf}`;
      }
    } else {
      // subjunctive
      const subjStem = s.endsWith('a') ? `${s.slice(0, -1)}e` : s;
      if (!negative) {
        form = p.sp === 'n' ? assimilateN('n', subjStem) : `${p.sp}${subjStem}`;
      } else {
        form = p.sp === 'n' ? `nt${vStart ? '' : 'a'}${s}` : `${p.sp}ta${s}`;
      }
    }

    return {
      pronoun: p.pronoun,
      en: p.en,
      form,
    };
  });
}
