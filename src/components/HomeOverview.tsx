import { useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Box,
  Compass,
  GraduationCap,
  Heart,
  Mic,
  Settings,
  Volume2,
  Square,
  Sparkles,
  ArrowRight,
  Database,
  CheckCircle2,
  BookMarked,
} from 'lucide-react';
import type { AppSettings, AppTab, DictionaryEntry } from '../types';
import type { DbStats } from '../engine/sqliteDb';
import { analyzeWord } from '../engine/g2p';
import { speakRunyankore, stopSpeaking } from '../engine/tts';
import { RIDDLES } from '../data/culturalData';

interface HomeOverviewProps {
  stats: DbStats | null;
  entries: DictionaryEntry[];
  settings: AppSettings;
  onNavigate: (tab: AppTab) => void;
}

const QUICK_PHRASES = [
  { rk: 'Oraire ota?', en: 'Good morning / How was your night?' },
  { rk: 'Ndaire gye, webare', en: 'I slept well, thank you' },
  { rk: 'Agandi?', en: 'What is the news? / How are you?' },
  { rk: 'Webare munonga', en: 'Thank you very much' },
  { rk: 'Mbaganire, mbaganire!', en: 'Let me tell you a story!' },
  { rk: 'Eiziina ryawe niiwe oha?', en: 'What is your name?' },
];

export function HomeOverview({
  stats,
  entries,
  settings,
  onNavigate,
}: HomeOverviewProps) {
  const [probeText, setProbeText] = useState('Oraire gye sebo');
  const [speaking, setSpeaking] = useState(false);
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);

  const daySeed = new Date().getDate();
  const featuredWord =
    entries.length > 0 ? entries[daySeed % entries.length] : null;
  const featuredRiddle =
    RIDDLES.length > 0 ? RIDDLES[daySeed % RIDDLES.length] : null;

  const probeTokens = probeText
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6)
    .map((w) => analyzeWord(w, settings.dialect));

  const handleSpeak = async (text: string) => {
    if (!text.trim()) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    try {
      await speakRunyankore(text, settings, () => setSpeaking(false));
    } catch {
      setSpeaking(false);
    }
  };

  const modules: {
    id: AppTab;
    title: string;
    subtitle: string;
    description: string;
    icon: typeof BookOpen;
    accent: string;
    meta: string;
  }[] = [
    {
      id: 'dictionary',
      title: 'SQLite Dictionary',
      subtitle: 'Kavunuuzi',
      description:
        'Search headwords, plurals, noun classes, examples, add custom entries, review native-speaker corrections, and import/export SQLite, JSON, or CSV.',
      icon: BookOpen,
      accent: 'var(--accent-primary)',
      meta: stats ? `${stats.dictionaryCount.toLocaleString()} entries` : 'Local SQLite',
    },
    {
      id: 'speech',
      title: 'Offline Speech Studio',
      subtitle: 'TTS · ASR · Dialogues',
      description:
        'Custom G2P formant voice synthesizer with WAV export, offline microphone capture with acoustic feature analysis, and 5 bilingual dialogues.',
      icon: Mic,
      accent: 'var(--accent-secondary)',
      meta: 'G2P + Formant Audio',
    },
    {
      id: 'translator',
      title: 'Translator',
      subtitle: 'Runyankore–Rukiga ⇄ English',
      description:
        'Rule-based bidirectional translator with morphological prefix stripping, initial-vowel drop detection, gloss breakdown, and SQLite history.',
      icon: ArrowLeftRight,
      accent: 'var(--accent-tertiary)',
      meta: 'Offline Gloss Engine',
    },
    {
      id: 'culture',
      title: 'Cultural Library',
      subtitle: 'Ebiito · Ebyeshongoro · Ebigano',
      description:
        'Authentic Runyankore–Rukiga riddles (42), children’s songs (23), and folktales (11) drawn strictly from Mushengyezi Appendices A, D, and G.',
      icon: Compass,
      accent: 'var(--accent-primary)',
      meta: `${stats ? stats.culturalCount : 76} oral items`,
    },
    {
      id: 'learn',
      title: 'Learning Center',
      subtitle: 'Grammar · Clock · Numbers',
      description:
        'Sound system, dialect comparisons, 9+1 noun classes, live verb conjugator with 8 MVS rules, Bantu 6am clock, numbers up to 1,000,000, and quizzes.',
      icon: GraduationCap,
      accent: 'var(--accent-secondary)',
      meta: 'Interactive Curriculum',
    },
    {
      id: 'studio3d',
      title: '3D Heritage Scenes',
      subtitle: 'WebGL Procedural Models',
      description:
        'Inspect the Bagyendanwa Royal Drum, Ekyanzi & Ankole Kraal, 3D Vowel Formant Sculpture, and Kigezi Terraced Hills offline.',
      icon: Box,
      accent: 'var(--accent-tertiary)',
      meta: '4 interactive scenes',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="hero-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-10">
        <div className="relative z-10 max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
            Runyankore–Rukiga Offline Studio
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">
            Nkore-Kiga Studio
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            Complete local Runyankore–Rukiga dictionary, custom formant speech
            engine, acoustic transcriber, translator, oral literature archive,
            grammar center, and 3D heritage showcase — built to run fast and
            entirely offline on Android and desktop.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('dictionary')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-amber-50"
            >
              <Database className="h-4 w-4" />
              Open Dictionary
            </button>
            <button
              type="button"
              onClick={() => onNavigate('speech')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/25"
            >
              <Mic className="h-4 w-4" />
              Speech &amp; Dialogues
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio3d')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/25"
            >
              <Box className="h-4 w-4" />
              Explore 3D Heritage
            </button>
          </div>
        </div>

        {/* Live local stats */}
        <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/20 bg-black/15 p-3.5">
            <div className="font-display text-2xl font-bold">
              {stats ? stats.dictionaryCount.toLocaleString() : '—'}
            </div>
            <div className="text-xs text-white/80">SQLite Dictionary Entries</div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-black/15 p-3.5">
            <div className="font-display text-2xl font-bold">
              {stats ? stats.culturalCount : 76}
            </div>
            <div className="text-xs text-white/80">Riddles, Songs &amp; Folktales</div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-black/15 p-3.5">
            <div className="font-display text-2xl font-bold">13 + 21</div>
            <div className="text-xs text-white/80">Vowels/Diphthongs &amp; Consonants</div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-black/15 p-3.5">
            <div className="font-display text-2xl font-bold">100%</div>
            <div className="text-xs text-white/80">Local &amp; Offline Ready</div>
          </div>
        </div>
      </section>

      {/* Instant G2P & Formant TTS Probe */}
      <section className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              Instant Pronunciation &amp; G2P Bar
            </div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              Hear and analyze any Runyankore–Rukiga phrase
            </h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={probeText}
                onChange={(e) => setProbeText(e.target.value)}
                placeholder="Type Runyankore–Rukiga text, e.g. Webare munonga..."
                className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="button"
                onClick={() => handleSpeak(probeText)}
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                {speaking ? (
                  <>
                    <Square className="h-4 w-4" /> Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" /> Speak Offline
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Live quick phrase chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_PHRASES.map((p) => (
            <button
              key={p.rk}
              type="button"
              onClick={() => {
                setProbeText(p.rk);
                void handleSpeak(p.rk);
              }}
              className="surface-subtle rounded-lg px-3 py-1.5 text-left text-xs transition hover:border-[var(--accent-primary)]"
            >
              <span className="font-semibold text-[var(--ink-primary)]">{p.rk}</span>
              <span className="ml-1.5 text-[var(--ink-muted)]">— {p.en}</span>
            </button>
          ))}
        </div>

        {/* Live G2P token strip */}
        {probeTokens.length > 0 && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {probeTokens.map((a, idx) => (
              <div
                key={`${a.word}-${idx}`}
                className="surface-subtle rounded-xl p-3 text-xs"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {a.word}
                  </span>
                  <span className="font-mono-code text-[var(--accent-secondary)]">
                    /{a.ipa}/
                  </span>
                </div>
                <div className="mt-1 text-[var(--ink-secondary)]">
                  Syllables: <span className="font-medium">{a.syllables.join(' · ')}</span>
                </div>
                <div className="mt-0.5 text-[var(--ink-muted)]">
                  Guide: {a.pronunciationGuide}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Core Module Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
            Studio Modules
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <Settings className="h-3.5 w-3.5" />
            Themes, Fonts &amp; Settings
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="surface-card group flex h-full flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: mod.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      {mod.meta}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                      {mod.title}
                    </h3>
                    <p className="text-xs font-medium text-[var(--accent-primary)]">
                      {mod.subtitle}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  Open module
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Word of the Day & Riddle of the Day */}
      <section className="grid gap-4 lg:grid-cols-2">
        {featuredWord && (
          <div className="card-gradient rounded-2xl border border-[var(--border-color)] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                <BookMarked className="h-4 w-4" />
                Word of the Day
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(featuredWord.headword)}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium"
              >
                <Volume2 className="h-3.5 w-3.5" /> Listen
              </button>
            </div>
            <h3 className="font-display mt-3 text-3xl font-bold text-[var(--ink-primary)]">
              {featuredWord.headword}
            </h3>
            <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
              {featuredWord.pos}
              {featuredWord.plural ? ` · Pl: ${featuredWord.plural}` : ''}
              {featuredWord.nounClass ? ` · Class ${featuredWord.nounClass}` : ''}
            </p>
            <p className="mt-3 text-base text-[var(--ink-primary)]">
              {featuredWord.english}
            </p>
            {featuredWord.exampleRk && (
              <div className="surface-subtle mt-4 rounded-xl p-3 text-xs">
                <p className="font-semibold text-[var(--ink-primary)]">
                  {featuredWord.exampleRk}
                </p>
                {featuredWord.exampleEn && (
                  <p className="mt-0.5 text-[var(--ink-secondary)]">
                    {featuredWord.exampleEn}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {featuredRiddle && (
          <div className="card-gradient rounded-2xl border border-[var(--border-color)] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                <Compass className="h-4 w-4" />
                Riddle of the Day (Ekiito)
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(featuredRiddle.promptRk)}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium"
              >
                <Volume2 className="h-3.5 w-3.5" /> Speak
              </button>
            </div>
            <p className="font-display mt-3 text-xl font-semibold leading-snug text-[var(--ink-primary)]">
              {featuredRiddle.promptRk}
            </p>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              “{featuredRiddle.promptEn}”
            </p>
            <div className="mt-4">
              {showRiddleAnswer ? (
                <div className="surface-subtle rounded-xl p-3 text-sm">
                  <div className="flex items-center gap-1.5 font-semibold text-[var(--accent-secondary)]">
                    <CheckCircle2 className="h-4 w-4" />
                    {featuredRiddle.answerRk}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                    {featuredRiddle.answerEn}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowRiddleAnswer(true)}
                  className="btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  Reveal Answer
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Developer Attribution Strip */}
      <section className="surface-card flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Developer
            </p>
            <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              TALENT BRUICE MYSTERY NKORE
            </h3>
            <p className="text-sm italic text-[var(--ink-secondary)]">
              Aluta Continua — The Extra Ordinary Untold.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('developer')}
          className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          View Developer Profile
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    </div>
  );
}
