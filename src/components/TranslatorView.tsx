import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  History,
  Trash2,
  Volume2,
  Check,
  Sparkles,
} from 'lucide-react';
import type { AppSettings, DictionaryEntry, TranslationHistoryItem } from '../types';
import { TRANSLATOR_EXAMPLES, translateText } from '../engine/translator';
import { speakRunyankore } from '../engine/tts';
import { addTranslationHistory, clearTranslationHistory } from '../engine/sqliteDb';

interface TranslatorViewProps {
  entries: DictionaryEntry[];
  history: TranslationHistoryItem[];
  settings: AppSettings;
  onRefreshDb: () => Promise<void>;
}

export function TranslatorView({
  entries,
  history,
  settings,
  onRefreshDb,
}: TranslatorViewProps) {
  const [direction, setDirection] = useState<'rk-en' | 'en-rk'>('rk-en');
  const [input, setInput] = useState('Oraire ota sebo? Ndaire kurungi.');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => translateText(input, direction, entries, settings.dialect),
    [input, direction, entries, settings.dialect]
  );

  const handleSwap = () => {
    const nextDir = direction === 'rk-en' ? 'en-rk' : 'rk-en';
    setDirection(nextDir);
    if (result.translated && !result.translated.startsWith('[')) {
      setInput(result.translated);
    }
  };

  const handleSave = async () => {
    if (!input.trim() || !result.translated.trim()) return;
    await addTranslationHistory({
      direction,
      sourceText: input.trim(),
      translatedText: result.translated.trim(),
    });
    await onRefreshDb();
  };

  const handleCopy = async () => {
    if (!result.translated) return;
    await navigator.clipboard?.writeText(result.translated);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const speakRk = (text: string) => {
    void speakRunyankore(text, settings);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)]">
          Offline Translator
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Bidirectional Runyankore–Rukiga ⇄ English translation powered by the local
          dictionary, curated phrasebook, initial-vowel restoration, and prefix stripping.
        </p>
      </div>

      {/* Direction Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-3 text-sm font-semibold text-[var(--ink-primary)]">
          <span className="text-[var(--accent-primary)]">
            {direction === 'rk-en' ? 'Runyankore–Rukiga' : 'English'}
          </span>
          <ArrowLeftRight className="h-4 w-4 text-[var(--ink-muted)]" />
          <span className="text-[var(--accent-secondary)]">
            {direction === 'rk-en' ? 'English' : 'Runyankore–Rukiga'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSwap}
          className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Swap Languages
        </button>
      </div>

      {/* Dual panes */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface-card space-y-3 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Source ({direction === 'rk-en' ? 'Runyankore–Rukiga' : 'English'})
            </span>
            {direction === 'rk-en' && (
              <button
                type="button"
                onClick={() => speakRk(input)}
                className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
              >
                <Volume2 className="h-3.5 w-3.5" /> Speak
              </button>
            )}
          </div>
          <textarea
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              direction === 'rk-en'
                ? 'Type Runyankore–Rukiga sentence...'
                : 'Type English sentence...'
            }
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3.5 text-base text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleSave()}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Save to History
            </button>
          </div>
        </div>

        <div className="surface-card space-y-3 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              Translation · {result.confidence}
            </span>
            <div className="flex gap-1.5">
              {direction === 'en-rk' && result.translated && (
                <button
                  type="button"
                  onClick={() => speakRk(result.translated)}
                  className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Speak
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="surface-subtle min-h-[140px] rounded-xl p-4 font-display text-xl font-semibold leading-relaxed text-[var(--ink-primary)]">
            {result.translated || (
              <span className="text-sm font-normal text-[var(--ink-muted)]">
                Translation appears here immediately offline.
              </span>
            )}
          </div>
          {result.notes.length > 0 && (
            <ul className="space-y-0.5 text-xs text-[var(--ink-muted)]">
              {result.notes.map((n, i) => (
                <li key={`${n}-${i}`}>• {n}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Gloss Breakdown */}
      {result.gloss.length > 0 && (
        <section className="surface-card space-y-3 rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Morphological Gloss Breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="py-2 pr-4">Source Token</th>
                  <th className="py-2 pr-4">Translation</th>
                  <th className="py-2 pr-4">Morphology Note</th>
                  <th className="py-2">Match</th>
                </tr>
              </thead>
              <tbody>
                {result.gloss.map((g, idx) => (
                  <tr
                    key={`${g.source}-${idx}`}
                    className="border-b border-[var(--border-color)]/60 last:border-b-0"
                  >
                    <td className="py-2.5 pr-4 font-semibold text-[var(--ink-primary)]">
                      {g.source}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--ink-secondary)]">{g.target}</td>
                    <td className="py-2.5 pr-4 text-xs font-mono-code text-[var(--ink-muted)]">
                      {g.morphology ?? '—'}
                    </td>
                    <td className="py-2.5 text-xs">
                      <span
                        className={
                          g.matched
                            ? 'font-medium text-emerald-600 dark:text-emerald-400'
                            : 'text-[var(--ink-muted)]'
                        }
                      >
                        {g.matched ? 'Matched' : 'Unmatched'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Examples */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Quick Examples
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TRANSLATOR_EXAMPLES.map((ex, i) => (
            <button
              key={`${ex.rk}-${i}`}
              type="button"
              onClick={() => setInput(direction === 'rk-en' ? ex.rk : ex.en)}
              className="surface-card rounded-xl p-3.5 text-left transition hover:border-[var(--accent-primary)]"
            >
              <div className="text-sm font-semibold text-[var(--ink-primary)]">{ex.rk}</div>
              <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">{ex.en}</div>
            </button>
          ))}
        </div>
      </section>

      {/* SQLite History */}
      <section className="surface-card space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Saved Translation History ({history.length})
            </h2>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={async () => {
                await clearTranslationHistory();
                await onRefreshDb();
              }}
              className="btn-ghost inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-rose-600 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">
            Saved translations are stored locally in SQLite for offline study.
          </p>
        ) : (
          <div className="space-y-2">
            {history.slice(0, 20).map((h) => (
              <div
                key={h.id}
                className="surface-subtle flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {h.sourceText}
                  </span>
                  <span className="mx-2 text-[var(--ink-muted)]">→</span>
                  <span className="text-[var(--ink-secondary)]">{h.translatedText}</span>
                </div>
                <span className="text-[11px] text-[var(--ink-muted)]">
                  {h.direction.toUpperCase()} · {new Date(h.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
