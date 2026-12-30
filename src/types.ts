export type DialectMode = 'unified' | 'runyankore' | 'rukiga';

export type ThemeId = 'ankole' | 'kigezi' | 'royal' | 'lake' | 'savanna' | 'crater';

export type FontId = 'modern' | 'humanist' | 'editorial' | 'literary' | 'technical';

export type AppTab =
  | 'home'
  | 'dictionary'
  | 'speech'
  | 'translator'
  | 'culture'
  | 'learn'
  | 'studio3d'
  | 'settings'
  | 'developer';

export interface AppSettings {
  theme: ThemeId;
  darkMode: boolean;
  font: FontId;
  fontScale: number; // 0.85 to 1.3
  dialect: DialectMode;
  ttsSpeed: number; // 0.6 to 1.6
  ttsPitch: number; // 0.65 to 1.5 multiplier
  ttsVowelContrast: number; // 1.2 to 2.6x
  ttsVoiceProfile: 'elder' | 'narrator' | 'bright' | 'teacher';
  ttsFallbackWebSpeech: boolean;
  asrUseBrowserApi: boolean;
  asrSensitivity: number; // 0.2 to 0.9
  asrDialectTarget: DialectMode;
  compactMode: boolean;
}

export interface DictionaryEntry {
  id: string | number;
  headword: string;
  pos: string;
  english: string;
  plural?: string;
  nounClass?: string;
  dialect: 'both' | 'runyankore' | 'rukiga';
  category: string;
  exampleRk?: string;
  exampleEn?: string;
  source: string;
  ipa?: string;
  verified: boolean;
  isCustom?: boolean;
}

export interface CorrectionItem {
  id: string;
  entryHeadword: string;
  field: string;
  originalValue: string;
  suggestedValue: string;
  note: string;
  dialect: DialectMode;
  status: 'pending' | 'applied' | 'rejected';
  createdAt: string;
}

export interface RecordedClip {
  id: string;
  label: string;
  targetText: string;
  category: 'asr-test' | 'native-voice' | 'dialogue' | 'correction';
  mimeType: string;
  durationSec: number;
  createdAt: string;
  sizeBytes: number;
  transcript?: string;
  blob?: Blob;
}

export interface TranslationHistoryItem {
  id: string;
  direction: 'rk-en' | 'en-rk';
  sourceText: string;
  translatedText: string;
  createdAt: string;
}

export interface G2PToken {
  grapheme: string;
  ipa: string;
  kind: 'vowel-short' | 'vowel-long' | 'diphthong' | 'consonant' | 'boundary';
  durationFactor: number;
  ruleNote: string;
  f1?: number;
  f2?: number;
  f3?: number;
}

export interface G2PWordAnalysis {
  word: string;
  normalized: string;
  syllables: string[];
  ipa: string;
  pronunciationGuide: string;
  tokens: G2PToken[];
  appliedRules: string[];
}

export interface RiddleItem {
  id: string;
  promptRk: string;
  promptEn: string;
  answerRk: string;
  answerEn: string;
  performer: string;
  source: string;
}

export interface SongItem {
  id: string;
  titleRk: string;
  titleEn: string;
  performer: string;
  theme: string;
  lyricsRk: string[];
  lyricsEn: string[];
  note?: string;
}

export interface FolktaleItem {
  id: string;
  titleRk: string;
  titleEn: string;
  performer: string;
  openingFormula: string;
  moral: string;
  excerptRk: string[];
  storyEn: string[];
  songRefrainRk?: string[];
  songRefrainEn?: string[];
}
