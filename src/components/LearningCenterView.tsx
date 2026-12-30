import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Layers,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { AppSettings } from '../types';
import {
  CONSONANT_INVENTORY,
  DIALECT_COMPARISONS,
  ORTHOGRAPHY_FACTS,
  SOUND_CHANGE_RULES,
  VOWEL_INVENTORY,
} from '../data/phonologyData';
import {
  CONJUGATOR_VERBS,
  CULTURAL_ETIQUETTE,
  MVS_RULES,
  NOUN_CLASSES,
  QUIZ_QUESTIONS,
  TENSE_MATRIX,
  VOICE_DIALOGUES,
  conjugateVerb,
  formatBantuClock,
  numberToRunyankore,
} from '../data/learningData';
import { speakRunyankore, stopSpeaking } from '../engine/tts';

interface LearningCenterViewProps {
  settings: AppSettings;
}

type LearnSubTab = 'sounds' | 'classes' | 'verbs' | 'time-numbers' | 'etiquette-quiz';
type ConjugatorTense =
  | 'pres-indef'
  | 'pres-cont'
  | 'today-past'
  | 'yest-past'
  | 'far-past'
  | 'near-future'
  | 'subjunctive';

const CONJUGATOR_TENSES: { id: ConjugatorTense; label: string; note: string }[] = [
  { id: 'pres-indef', label: 'Present Habitual', note: 'SP + VS' },
  { id: 'pres-cont', label: 'Present Continuous', note: 'ni- + SP + VS' },
  { id: 'today-past', label: 'Today Past (Near)', note: 'SP + aa + VS' },
  { id: 'yest-past', label: 'Yesterday Past', note: 'SP + MVS' },
  { id: 'far-past', label: 'Far Past', note: 'SP + ka + VS' },
  { id: 'near-future', label: 'Near Future', note: 'kwija + ku-VS' },
  { id: 'subjunctive', label: 'Subjunctive (Polite)', note: 'SP + VS(-e)' },
];

const QUICK_NUMBERS = [0, 7, 15, 39, 50, 100, 506, 1000, 1975, 5000, 10000, 15000, 45000, 100000, 1000000];

export default function LearningCenterView({ settings }: LearningCenterViewProps) {
  const [subTab, setSubTab] = useState<LearnSubTab>('sounds');
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  // Verbs & conjugator state
  const [selectedVerbIndex, setSelectedVerbIndex] = useState(0);
  const [selectedTense, setSelectedTense] = useState<ConjugatorTense>('pres-cont');
  const [isNegative, setIsNegative] = useState(false);

  // Bantu clock & numbers state
  const [hour24, setHour24] = useState(9);
  const [minute, setMinute] = useState(30);
  const [numberInput, setNumberInput] = useState(15000);

  // Etiquette / dialogues / quiz state
  const [selectedDialogueId, setSelectedDialogueId] = useState(VOICE_DIALOGUES[0]?.id ?? '');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const handleSpeak = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    if (speakingText === clean) {
      stopSpeaking();
      setSpeakingText(null);
      return;
    }
    setSpeakingText(clean);
    try {
      await speakRunyankore(clean, settings, () => setSpeakingText(null));
    } catch {
      setSpeakingText(null);
    }
  };

  const activeVerb = CONJUGATOR_VERBS[selectedVerbIndex] ?? CONJUGATOR_VERBS[0];
  const conjugations = useMemo(
    () => (activeVerb ? conjugateVerb(activeVerb, selectedTense, isNegative) : []),
    [activeVerb, selectedTense, isNegative],
  );

  const bantuTime = useMemo(() => formatBantuClock(hour24, minute), [hour24, minute]);
  const safeNumber = useMemo(() => {
    if (!Number.isFinite(numberInput)) return 0;
    return Math.min(1_000_000, Math.max(0, Math.floor(numberInput)));
  }, [numberInput]);
  const numberWords = useMemo(() => numberToRunyankore(safeNumber), [safeNumber]);

  const activeDialogue = useMemo(
    () => VOICE_DIALOGUES.find((d) => d.id === selectedDialogueId) ?? VOICE_DIALOGUES[0],
    [selectedDialogueId],
  );

  const quizStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of QUIZ_QUESTIONS) {
      if (q.id in quizAnswers) {
        answered += 1;
        if (quizAnswers[q.id] === q.answerIndex) {
          correct += 1;
        }
      }
    }
    return { answered, correct, total: QUIZ_QUESTIONS.length };
  }, [quizAnswers]);

  const subTabs: { id: LearnSubTab; label: string; icon: typeof BookOpen }[] = [
    { id: 'sounds', label: 'Sound System & Dialect', icon: Sparkles },
    { id: 'classes', label: 'Noun Classes (9+1)', icon: Layers },
    { id: 'verbs', label: 'Verbs, Tenses & MVS', icon: BookOpen },
    { id: 'time-numbers', label: 'Bantu Clock & Numbers', icon: Clock },
    { id: 'etiquette-quiz', label: 'Etiquette, Dialogues & Quiz', icon: GraduationCap },
  ];

  const renderSpeakBtn = (text: string, label?: string) => {
    const active = speakingText === text.trim();
    return (
      <button
        type="button"
        onClick={() => void handleSpeak(text)}
        aria-label={label ? `Pronounce ${label}` : `Pronounce ${text}`}
        className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition hover:opacity-90"
        style={{
          borderColor: active ? 'var(--primary)' : 'var(--border)',
          backgroundColor: active ? 'var(--primary)' : 'var(--surface-2)',
          color: active ? 'var(--primary-contrast)' : 'var(--text)',
        }}
      >
        {active ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        {label ? <span>{label}</span> : null}
      </button>
    );
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="space-y-6">
      <section className="hero-gradient rounded-2xl p-6 text-white shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-85">
              Learning Center
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold md:text-3xl">
              Runyankore–Rukiga Grammar & Sound Mastery
            </h1>
            <p className="mt-2 max-w-2xl text-sm opacity-90">
              Study vowel length, consonant assimilation, all 9+1 noun classes, live verb conjugation,
              the traditional 6 AM Bantu clock, the ekicweka counting rule, etiquette, and quizzes.
            </p>
          </div>
          <div className="text-xs font-medium opacity-90">
            Dialect target: {settings.dialect === 'unified' ? 'Unified RK' : settings.dialect === 'runyankore' ? 'Runyankore' : 'Rukiga'}
          </div>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Learning Center sections"
        className="surface-card flex flex-wrap gap-2 rounded-xl p-2"
      >
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition"
              style={{
                backgroundColor: active ? 'var(--primary)' : 'transparent',
                color: active ? 'var(--primary-contrast)' : 'var(--text)',
              }}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SOUND SYSTEM & DIALECT */}
      {subTab === 'sounds' && (
        <div className="space-y-6">
          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Core Orthography & Pronunciation Rules
            </h2>
            <ul className="mt-3 grid gap-2 text-sm md:grid-cols-2" style={{ color: 'var(--text-muted)' }}>
              {ORTHOGRAPHY_FACTS.map((fact, idx) => (
                <li
                  key={idx}
                  className="surface-subtle rounded-lg px-3.5 py-2.5 leading-relaxed"
                >
                  {fact}
                </li>
              ))}
            </ul>
          </section>

          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Vowels & Diphthongs
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Short vs. long vowels carry distinct meanings in Runyankore–Rukiga. Tap any example to listen.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {VOWEL_INVENTORY.map((v) => (
                <article key={v.grapheme} className="surface-subtle flex flex-col justify-between rounded-xl p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-display text-2xl font-bold" style={{ color: 'var(--primary)' }}>
                          {v.grapheme}
                        </span>
                        <span className="font-mono-code ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                          /{v.ipa}/
                        </span>
                      </div>
                      {renderSpeakBtn(v.exampleRk)}
                    </div>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--secondary)' }}>
                      {v.type} · ~{v.durationMs}ms
                    </p>
                    <p className="mt-2 text-sm" style={{ color: 'var(--text)' }}>
                      {v.englishGuide}
                    </p>
                    <p className="mt-2 text-sm font-medium" style={{ color: 'var(--text)' }}>
                      {v.exampleRk}{' '}
                      <span className="font-normal" style={{ color: 'var(--text-muted)' }}>
                        — {v.exampleEn}
                      </span>
                    </p>
                  </div>
                  <div className="mt-3 border-t pt-2 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    <span className="font-mono-code">
                      F1 {v.f1} · F2 {v.f2} · F3 {v.f3} Hz
                    </span>
                    {v.dialectNote ? <p className="mt-1">{v.dialectNote}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Consonants & Digraphs
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {CONSONANT_INVENTORY.map((c) => (
                <article key={c.grapheme} className="surface-subtle rounded-xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-display text-xl font-bold" style={{ color: 'var(--primary)' }}>
                        {c.grapheme}
                      </span>
                      <span className="font-mono-code ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        /{c.ipa}/
                      </span>
                      <span className="ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {c.description}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                    {c.rule}
                  </p>
                  {c.dialectNote ? (
                    <p className="mt-1 text-xs font-medium" style={{ color: 'var(--secondary)' }}>
                      {c.dialectNote}
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {c.examples.map((ex) => (
                      <button
                        key={ex.rk}
                        type="button"
                        onClick={() => void handleSpeak(ex.rk)}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition hover:opacity-85"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text)',
                        }}
                      >
                        <Volume2 className="h-3 w-3" style={{ color: 'var(--primary)' }} />
                        <span className="font-semibold">{ex.rk}</span>
                        <span style={{ color: 'var(--text-muted)' }}>({ex.en})</span>
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card rounded-xl p-5">
              <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                Sound-Change & Assimilation Rules
              </h2>
              <div className="mt-3 space-y-3">
                {SOUND_CHANGE_RULES.map((rule) => (
                  <div key={rule.id} className="surface-subtle rounded-lg p-3.5">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      <span className="font-mono-code" style={{ color: 'var(--primary)' }}>
                        {rule.pattern}
                      </span>
                      <span>→</span>
                      <span className="font-mono-code" style={{ color: 'var(--secondary)' }}>
                        {rule.result}
                      </span>
                    </div>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {rule.explanation}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {rule.examples.map((ex, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => void handleSpeak(ex.surface)}
                          className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs"
                          style={{
                            borderColor: 'var(--border)',
                            backgroundColor: 'var(--surface)',
                            color: 'var(--text)',
                          }}
                        >
                          <span className="font-mono-code opacity-75">{ex.underlying}</span>
                          <span>→</span>
                          <span className="font-semibold">{ex.surface}</span>
                          <span style={{ color: 'var(--text-muted)' }}>({ex.meaning})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-xl p-5">
              <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                Runyankore vs. Rukiga Comparison
              </h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase tracking-wide" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                      <th className="py-2 pr-3">Feature</th>
                      <th className="py-2 pr-3">Runyankore</th>
                      <th className="py-2">Rukiga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIALECT_COMPARISONS.map((row) => (
                      <tr key={row.feature} className="border-b align-top" style={{ borderColor: 'var(--border)' }}>
                        <td className="py-2.5 pr-3 font-medium" style={{ color: 'var(--text)' }}>
                          <div>{row.feature}</div>
                          <div className="mt-0.5 text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                            {row.note}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono-code text-xs" style={{ color: 'var(--primary)' }}>
                          {row.runyankore}
                        </td>
                        <td className="py-2.5 font-mono-code text-xs" style={{ color: 'var(--secondary)' }}>
                          {row.rukiga}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: NOUN CLASSES */}
      {subTab === 'classes' && (
        <div className="space-y-4">
          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              The 9+1 Runyankore–Rukiga Noun Classes
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Every noun governs subject prefixes, possessive particles (&ldquo;of&rdquo; / &ldquo;my&rdquo;), and adjective agreements.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b text-xs uppercase tracking-wide" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                    <th className="py-2 pr-3">Class</th>
                    <th className="py-2 pr-3">Prefixes (sg / pl)</th>
                    <th className="py-2 pr-3">Subject (sg / pl)</th>
                    <th className="py-2 pr-3">&ldquo;of&rdquo; (sg / pl)</th>
                    <th className="py-2 pr-3">&ldquo;my&rdquo; (sg / pl)</th>
                    <th className="py-2">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {NOUN_CLASSES.map((nc) => (
                    <tr key={nc.name} className="border-b" style={{ borderColor: 'var(--border)' }}>
                      <td className="py-2.5 pr-3 font-semibold" style={{ color: 'var(--primary)' }}>
                        {nc.name}
                      </td>
                      <td className="font-mono-code py-2.5 pr-3 text-xs" style={{ color: 'var(--text)' }}>
                        {nc.sgPrefix} / {nc.plPrefix}
                      </td>
                      <td className="font-mono-code py-2.5 pr-3 text-xs" style={{ color: 'var(--text)' }}>
                        {nc.subjectSg} / {nc.subjectPl}
                      </td>
                      <td className="font-mono-code py-2.5 pr-3 text-xs" style={{ color: 'var(--secondary)' }}>
                        {nc.possOfSg} / {nc.possOfPl}
                      </td>
                      <td className="font-mono-code py-2.5 pr-3 text-xs" style={{ color: 'var(--text)' }}>
                        {nc.possMySg} / {nc.possMyPl}
                      </td>
                      <td className="py-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        {nc.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            {NOUN_CLASSES.map((nc) => (
              <article key={nc.name} className="surface-card rounded-xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold" style={{ color: 'var(--text)' }}>
                      {nc.name}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {nc.meaning}
                    </p>
                  </div>
                  <span className="font-mono-code text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                    {nc.sgPrefix} → {nc.plPrefix}
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {nc.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="surface-subtle flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm"
                    >
                      <div>
                        <span className="font-semibold" style={{ color: 'var(--text)' }}>
                          {ex.sg}
                        </span>
                        <span className="mx-1.5" style={{ color: 'var(--text-muted)' }}>
                          /
                        </span>
                        <span className="font-medium" style={{ color: 'var(--secondary)' }}>
                          {ex.pl}
                        </span>
                        <span className="ml-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                          — {ex.en}
                        </span>
                      </div>
                      {renderSpeakBtn(ex.sg)}
                    </div>
                  ))}
                </div>
                {nc.notes ? (
                  <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {nc.notes}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: VERBS, TENSES & MVS */}
      {subTab === 'verbs' && (
        <div className="space-y-6">
          <section className="surface-card rounded-xl p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                  Interactive Verb Conjugator
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Applies documented nasal assimilation (n+r → nd, n+h → mp, n+b/p → m) and modified verb stems.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNegative((v) => !v)}
                className="inline-flex w-fit items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition"
                style={{
                  borderColor: isNegative ? 'var(--secondary)' : 'var(--primary)',
                  backgroundColor: isNegative ? 'var(--secondary)' : 'var(--surface-2)',
                  color: isNegative ? '#ffffff' : 'var(--text)',
                }}
              >
                {isNegative ? 'Negative (-ti- / -ta-)' : 'Affirmative'}
              </button>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="block text-sm">
                <span className="font-medium" style={{ color: 'var(--text)' }}>
                  Choose Verb
                </span>
                <select
                  value={selectedVerbIndex}
                  onChange={(e) => setSelectedVerbIndex(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                  }}
                >
                  {CONJUGATOR_VERBS.map((verb, i) => (
                    <option key={verb.infinitive} value={i}>
                      {verb.infinitive} — {verb.english} (MVS: -{verb.mvs})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="font-medium" style={{ color: 'var(--text)' }}>
                  Choose Tense / Mood
                </span>
                <select
                  value={selectedTense}
                  onChange={(e) => setSelectedTense(e.target.value as ConjugatorTense)}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                  }}
                >
                  {CONJUGATOR_TENSES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label} ({t.note})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {activeVerb ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {conjugations.map((row) => (
                  <div
                    key={row.pronoun}
                    className="surface-subtle flex items-center justify-between gap-2 rounded-xl p-3.5"
                  >
                    <div>
                      <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                        {row.pronoun} ({row.en})
                      </div>
                      <div className="font-display mt-0.5 text-lg font-bold" style={{ color: 'var(--primary)' }}>
                        {row.form}
                      </div>
                    </div>
                    {renderSpeakBtn(row.form)}
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Verb Tense & Mood Matrix
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {TENSE_MATRIX.map((t) => (
                <article key={t.id} className="surface-subtle rounded-xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold" style={{ color: 'var(--text)' }}>
                      {t.name}
                    </h3>
                    {renderSpeakBtn(t.exampleRk)}
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {t.whenUsed}
                  </p>
                  <div className="mt-2 space-y-1 text-xs">
                    <div>
                      <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                        Affirm:
                      </span>{' '}
                      <span className="font-mono-code" style={{ color: 'var(--text)' }}>
                        {t.formula}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold" style={{ color: 'var(--secondary)' }}>
                        Neg:
                      </span>{' '}
                      <span className="font-mono-code" style={{ color: 'var(--text)' }}>
                        {t.negFormula}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 border-t pt-2.5 text-xs space-y-1.5" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold" style={{ color: 'var(--text)' }}>
                          {t.exampleRk}
                        </span>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>— {t.exampleEn}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-medium" style={{ color: 'var(--secondary)' }}>
                          {t.negExampleRk}
                        </span>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>— {t.negExampleEn}</span>
                      </div>
                      {renderSpeakBtn(t.negExampleRk)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              The 8 Modified Verb Stem (MVS) Rules
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Modified verb stems are required for Yesterday Past, Ever/Not-Yet tenses, and state verbs.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {MVS_RULES.map((mvs) => (
                <article key={mvs.id} className="surface-subtle rounded-xl p-4">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--primary)' }}>
                    Rule {mvs.id}
                  </div>
                  <p className="mt-1 text-sm" style={{ color: 'var(--text)' }}>
                    {mvs.rule}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {mvs.examples.map((ex) => (
                      <button
                        key={ex.stem}
                        type="button"
                        onClick={() => void handleSpeak(ex.mvs)}
                        className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text)',
                        }}
                      >
                        <span className="font-mono-code opacity-75">-{ex.stem}</span>
                        <span>→</span>
                        <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                          -{ex.mvs}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>({ex.meaning})</span>
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: BANTU CLOCK & NUMBERS */}
      {subTab === 'time-numbers' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Traditional Bantu 6 AM Clock
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              In Runyankore–Rukiga, the day cycle starts at 6:00 AM (sunrise), so 7:00 AM is{' '}
              <span className="font-semibold">shaaha emwe</span> (hour 1).
            </p>

            <div className="surface-subtle mt-4 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono-code text-xs" style={{ color: 'var(--text-muted)' }}>
                    24-Hour: {pad2(hour24)}:{pad2(minute)} · Bantu Hour: {bantuTime.bantuHour}
                  </div>
                  <div className="font-display mt-1 text-xl font-bold" style={{ color: 'var(--primary)' }}>
                    {bantuTime.phraseRk}
                  </div>
                  <div className="mt-1 text-xs" style={{ color: 'var(--secondary)' }}>
                    {bantuTime.periodRk} ({bantuTime.periodEn})
                  </div>
                </div>
                {renderSpeakBtn(bantuTime.phraseRk, 'Speak')}
              </div>
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {bantuTime.explanation}
              </p>
            </div>

            <div className="mt-4 space-y-4">
              <label className="block text-sm">
                <div className="flex justify-between font-medium" style={{ color: 'var(--text)' }}>
                  <span>Hour (0–23)</span>
                  <span className="font-mono-code">{pad2(hour24)}:00</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={23}
                  value={hour24}
                  onChange={(e) => setHour24(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--primary)]"
                />
              </label>

              <label className="block text-sm">
                <div className="flex justify-between font-medium" style={{ color: 'var(--text)' }}>
                  <span>Minute (0–59)</span>
                  <span className="font-mono-code">:{pad2(minute)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={59}
                  value={minute}
                  onChange={(e) => setMinute(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--primary)]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: '6:00 AM', h: 6, m: 0 },
                  { label: '7:00 AM', h: 7, m: 0 },
                  { label: '9:30 AM', h: 9, m: 30 },
                  { label: '12:00 PM', h: 12, m: 0 },
                  { label: '2:30 PM', h: 14, m: 30 },
                  { label: '7:00 PM', h: 19, m: 0 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setHour24(preset.h);
                      setMinute(preset.m);
                    }}
                    className="rounded-md border px-2.5 py-1 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Numbers (0 – 1,000,000) &amp; Ekicweka Rule
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              With <span className="font-semibold">omutwaro / emitwaro</span> (tens of thousands),{' '}
              <span className="font-semibold">n’ekicweka</span> adds exactly half of 10,000 = 5,000.
            </p>

            <label className="mt-4 block text-sm">
              <span className="font-medium" style={{ color: 'var(--text)' }}>
                Enter Number (0 – 1,000,000)
              </span>
              <input
                type="number"
                min={0}
                max={1000000}
                step={1}
                value={numberInput}
                onChange={(e) => setNumberInput(Number(e.target.value))}
                className="font-mono-code mt-1.5 w-full rounded-lg border px-3 py-2 text-base"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                }}
              />
            </label>

            <div className="surface-subtle mt-4 rounded-xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono-code text-xs" style={{ color: 'var(--text-muted)' }}>
                    {safeNumber.toLocaleString()}
                  </div>
                  <div className="font-display mt-1 text-xl font-bold leading-snug" style={{ color: 'var(--primary)' }}>
                    {numberWords}
                  </div>
                </div>
                {renderSpeakBtn(numberWords, 'Speak')}
              </div>
              {safeNumber >= 10000 && safeNumber % 10000 === 5000 ? (
                <p className="mt-2.5 text-xs font-medium" style={{ color: 'var(--secondary)' }}>
                  Ekicweka rule active: +5,000 is expressed as &ldquo;n’ekicweka&rdquo; (half of one omutwaro).
                </p>
              ) : null}
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Quick Presets
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_NUMBERS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumberInput(n)}
                    className="font-mono-code rounded-md border px-2.5 py-1 text-xs transition"
                    style={{
                      borderColor: safeNumber === n ? 'var(--primary)' : 'var(--border)',
                      backgroundColor: safeNumber === n ? 'var(--primary)' : 'var(--surface)',
                      color: safeNumber === n ? 'var(--primary-contrast)' : 'var(--text)',
                    }}
                  >
                    {n.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: ETIQUETTE, DIALOGUES & QUIZ */}
      {subTab === 'etiquette-quiz' && (
        <div className="space-y-6">
          <section className="surface-card rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
              Cultural Etiquette &amp; Speech Norms
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {CULTURAL_ETIQUETTE.map((item) => (
                <article key={item.title} className="surface-subtle rounded-xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold" style={{ color: 'var(--text)' }}>
                      {item.title}
                    </h3>
                    {item.exampleRk ? renderSpeakBtn(item.exampleRk) : null}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {item.rule}
                  </p>
                  {item.exampleRk ? (
                    <div className="mt-2.5 border-t pt-2 text-xs" style={{ borderColor: 'var(--border)' }}>
                      <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                        {item.exampleRk}
                      </span>
                      {item.exampleEn ? (
                        <span className="ml-1.5" style={{ color: 'var(--text-muted)' }}>
                          — {item.exampleEn}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          <section className="surface-card rounded-xl p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" style={{ color: 'var(--primary)' }} />
                <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                  Voice Dialogues Practice
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {VOICE_DIALOGUES.map((dlg) => {
                  const active = activeDialogue?.id === dlg.id;
                  return (
                    <button
                      key={dlg.id}
                      type="button"
                      onClick={() => setSelectedDialogueId(dlg.id)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-medium transition"
                      style={{
                        borderColor: active ? 'var(--primary)' : 'var(--border)',
                        backgroundColor: active ? 'var(--primary)' : 'var(--surface)',
                        color: active ? 'var(--primary-contrast)' : 'var(--text)',
                      }}
                    >
                      {dlg.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeDialogue ? (
              <div className="mt-4">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {activeDialogue.context} · Dialect: {activeDialogue.dialect}
                </p>
                <div className="mt-3 space-y-2.5">
                  {activeDialogue.lines.map((line, i) => {
                    const isA = line.speaker === 'A';
                    return (
                      <div
                        key={i}
                        className={`flex ${isA ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className="surface-subtle flex max-w-xl items-start justify-between gap-3 rounded-xl px-4 py-3"
                          style={{
                            borderColor: isA ? 'var(--primary)' : 'var(--secondary)',
                          }}
                        >
                          <div>
                            <div
                              className="text-xs font-semibold"
                              style={{ color: isA ? 'var(--primary)' : 'var(--secondary)' }}
                            >
                              {line.role}
                            </div>
                            <div className="mt-0.5 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                              {line.rk}
                            </div>
                            <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                              {line.en}
                            </div>
                          </div>
                          {renderSpeakBtn(line.rk)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>

          <section className="surface-card rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" style={{ color: 'var(--primary)' }} />
                <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--text)' }}>
                  Knowledge Check Quiz
                </h2>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="font-semibold" style={{ color: 'var(--text)' }}>
                  Score: {quizStats.correct} / {quizStats.total}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  ({quizStats.answered} answered)
                </span>
                {quizStats.answered > 0 ? (
                  <button
                    type="button"
                    onClick={() => setQuizAnswers({})}
                    className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--surface)',
                      color: 'var(--text)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const chosen = quizAnswers[q.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === q.answerIndex;
                return (
                  <article key={q.id} className="surface-subtle rounded-xl p-4">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--secondary)' }}>
                      {idx + 1}. {q.category}
                    </div>
                    <h3 className="mt-1 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      {q.question}
                    </h3>
                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const rightOpt = optIdx === q.answerIndex;
                        let bg = 'var(--surface)';
                        let border = 'var(--border)';
                        let textCol = 'var(--text)';
                        if (isAnswered) {
                          if (rightOpt) {
                            bg = 'color-mix(in srgb, #16a34a 15%, var(--surface))';
                            border = '#16a34a';
                            textCol = '#15803d';
                          } else if (selected && !rightOpt) {
                            bg = 'color-mix(in srgb, #dc2626 14%, var(--surface))';
                            border = '#dc2626';
                            textCol = '#b91c1c';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }))
                            }
                            className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition hover:opacity-90"
                            style={{ backgroundColor: bg, borderColor: border, color: textCol }}
                          >
                            <span>{opt}</span>
                            {isAnswered && rightOpt ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                            ) : null}
                            {isAnswered && selected && !rightOpt ? (
                              <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered ? (
                      <p
                        className="mt-3 border-t pt-2 text-xs leading-relaxed"
                        style={{
                          borderColor: 'var(--border)',
                          color: isCorrect ? '#15803d' : 'var(--text-muted)',
                        }}
                      >
                        {isCorrect ? 'Correct. ' : 'Review: '}
                        {q.explanation}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
