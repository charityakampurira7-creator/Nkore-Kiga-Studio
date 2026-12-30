import React, { useRef, useState } from 'react';
import {
  Database,
  Download,
  Moon,
  Palette,
  RefreshCw,
  Smartphone,
  Sun,
  Terminal,
  Type,
  Upload,
  Volume2,
  Mic,
  CheckCircle2,
  AlertCircle,
  Play,
} from 'lucide-react';
import type { AppSettings, DialectMode, FontId, ThemeId } from '../types';
import {
  exportDictionaryCsv,
  exportDictionaryJson,
  exportSqliteBytes,
  importDictionaryCsv,
  importDictionaryJson,
  importSqliteBytes,
  resetSqliteDb,
  runSqlQuery,
  type DbStats,
  type SqlQueryResult,
} from '../engine/sqliteDb';
import { speakRunyankore } from '../engine/tts';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  stats: DbStats | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRefreshDb: () => Promise<void>;
}

const THEMES: { id: ThemeId; name: string; desc: string; swatches: string[] }[] = [
  { id: 'ankole', name: 'Ankole Royal Gold', desc: 'Savanna bronze, cattle horn amber & obsidian', swatches: ['#92400e', '#d97706', '#0f766e'] },
  { id: 'kigezi', name: 'Kigezi Highlands', desc: 'Emerald terraces, mist teal & volcanic slate', swatches: ['#047857', '#0d9488', '#d97706'] },
  { id: 'royal', name: 'Bagyendanwa Crimson', desc: 'Royal drum burgundy, gold leaf & indigo', swatches: ['#9f1239', '#b45309', '#4338ca'] },
  { id: 'lake', name: 'Lake Bunyonyi', desc: 'Deep crater sapphire, cyan mist & coral', swatches: ['#0369a1', '#0284c7', '#c2410c'] },
  { id: 'savanna', name: 'Queen Elizabeth Dusk', desc: 'Terracotta clay, acacia olive & warm sun', swatches: ['#b45309', '#15803d', '#be123c'] },
  { id: 'crater', name: 'Rwenzori & Crater', desc: 'Alpine violet, glacier cyan & copper', swatches: ['#6d28d9', '#0891b2', '#d97706'] },
];

const FONTS: { id: FontId; name: string; sample: string; note: string }[] = [
  { id: 'modern', name: 'Modern Sans', sample: 'Okuzaana n’okushoma', note: 'Crisp UI readability' },
  { id: 'humanist', name: 'Humanist Sans', sample: 'Oraire ota, munywani?', note: 'Warm learning flow' },
  { id: 'editorial', name: 'Editorial Serif', sample: 'Bagyendanwa n’ekika', note: 'Classic book aesthetic' },
  { id: 'literary', name: 'Literary Serif', sample: 'Mbaganire, mbaganire!', note: 'Folktale reading comfort' },
  { id: 'technical', name: 'Technical Mono', sample: 'OMU-NTÚ → ABA-NTÚ', note: 'Linguistic & SQL precision' },
];

const SAMPLE_QUERIES = [
  'SELECT headword, pos, english, noun_class FROM dictionary LIMIT 12;',
  "SELECT COUNT(*) AS total_entries, dialect FROM dictionary GROUP BY dialect;",
  'SELECT type, COUNT(*) AS count FROM cultural_archive GROUP BY type;',
  'SELECT * FROM corrections ORDER BY created_at DESC LIMIT 10;',
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function SettingsView({
  settings,
  stats,
  onUpdateSettings,
  onRefreshDb,
}: SettingsViewProps) {
  const [sqlInput, setSqlInput] = useState(SAMPLE_QUERIES[0]);
  const [sqlResult, setSqlResult] = useState<SqlQueryResult | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showStatus = (kind: 'ok' | 'err', text: string) => {
    setStatusMsg({ kind, text });
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleRunSql = async (queryText = sqlInput) => {
    setSqlError(null);
    setSqlResult(null);
    try {
      const res = await runSqlQuery(queryText);
      setSqlResult(res);
    } catch (err) {
      setSqlError(err instanceof Error ? err.message : 'SQL execution failed.');
    }
  };

  const handleExportSqlite = async () => {
    setBusy(true);
    try {
      const bytes = await exportSqliteBytes();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      triggerDownload(
        new Blob([copy], { type: 'application/x-sqlite3' }),
        'nkore-kiga-studio.sqlite'
      );
      showStatus('ok', 'Exported local SQLite database (.sqlite).');
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = async () => {
    setBusy(true);
    try {
      const json = await exportDictionaryJson();
      triggerDownload(
        new Blob([json], { type: 'application/json' }),
        'nkore-kiga-dictionary.json'
      );
      showStatus('ok', 'Exported dictionary as JSON.');
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'JSON export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = async () => {
    setBusy(true);
    try {
      const csv = await exportDictionaryCsv();
      triggerDownload(
        new Blob([csv], { type: 'text/csv;charset=utf-8' }),
        'nkore-kiga-dictionary.csv'
      );
      showStatus('ok', 'Exported dictionary as CSV.');
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.sqlite') || lower.endsWith('.db')) {
        const buf = new Uint8Array(await file.arrayBuffer());
        await importSqliteBytes(buf);
        await onRefreshDb();
        showStatus('ok', `Imported SQLite database from ${file.name}.`);
      } else if (lower.endsWith('.json')) {
        const text = await file.text();
        const count = await importDictionaryJson(text);
        await onRefreshDb();
        showStatus('ok', `Imported ${count} entries from ${file.name}.`);
      } else if (lower.endsWith('.csv')) {
        const text = await file.text();
        const count = await importDictionaryCsv(text);
        await onRefreshDb();
        showStatus('ok', `Imported ${count} entries from ${file.name}.`);
      } else {
        showStatus('err', 'Unsupported file type. Use .sqlite, .db, .json, or .csv.');
      }
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleResetDb = async () => {
    setBusy(true);
    try {
      await resetSqliteDb();
      await onRefreshDb();
      setConfirmReset(false);
      showStatus('ok', 'Database restored to the original Runyankore–Rukiga seed.');
    } catch (err) {
      showStatus('err', err instanceof Error ? err.message : 'Database reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="hero-gradient rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Enkozi n&apos;Entegeka — System Studio
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Settings, Themes, SQLite &amp; Offline Android Setup
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-white/90">
              Customize appearance, fonts, dialect focus, speech engines, inspect your local SQLite
              database, and install Nkore-Kiga Studio on Android.
            </p>
          </div>
          <PWAInstallButton />
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            statusMsg.kind === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {statusMsg.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Appearance & Themes */}
      <section className="surface-card space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-[var(--color-primary)]" />
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">
              Themes &amp; Appearance
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              {settings.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {settings.darkMode ? 'Switch to Light' : 'Switch to Dark'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ compactMode: !settings.compactMode })}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                settings.compactMode ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {settings.compactMode ? 'Compact UI: On' : 'Compact UI: Off'}
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {THEMES.map((t) => {
            const active = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-1 ring-[var(--color-primary)]'
                    : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[var(--color-text)]">{t.name}</span>
                  <div className="flex gap-1">
                    {t.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-3.5 w-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography & Dialect */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card space-y-4 rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Type className="h-5 w-5 text-[var(--color-primary)]" />
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">
              Fonts &amp; Reading Scale
            </h2>
          </div>

          <div className="space-y-2">
            {FONTS.map((f) => {
              const active = settings.font === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdateSettings({ font: f.id })}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                    active
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                      : 'border-[var(--color-border)] hover:bg-[var(--color-surface-muted)]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[var(--color-text)]">{f.name}</div>
                    <div className="text-xs text-[var(--color-text-muted)]">{f.note}</div>
                  </div>
                  <span className="text-xs font-medium text-[var(--color-primary)]">
                    {f.sample}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--color-text)]">Interface Scale</span>
              <span className="font-mono-code font-semibold text-[var(--color-primary)]">
                {Math.round(settings.fontScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.3}
              step={0.05}
              value={settings.fontScale}
              onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
              className="w-full accent-[var(--color-primary)]"
            />
          </div>
        </div>

        <div className="surface-card space-y-5 rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-[var(--color-primary)]" />
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">
              Dialect, TTS &amp; ASR Calibration
            </h2>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Dialect Preference
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['unified', 'runyankore', 'rukiga'] as DialectMode[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdateSettings({ dialect: d, asrDialectTarget: d })}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold capitalize transition ${
                    settings.dialect === d ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="flex justify-between font-medium text-[var(--color-text)]">
                TTS Speed <strong>{settings.ttsSpeed.toFixed(2)}x</strong>
              </span>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={settings.ttsSpeed}
                onChange={(e) => onUpdateSettings({ ttsSpeed: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="flex justify-between font-medium text-[var(--color-text)]">
                Pitch Multiplier <strong>{settings.ttsPitch.toFixed(2)}x</strong>
              </span>
              <input
                type="range"
                min={0.65}
                max={1.5}
                step={0.05}
                value={settings.ttsPitch}
                onChange={(e) => onUpdateSettings({ ttsPitch: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="flex justify-between font-medium text-[var(--color-text)]">
                Long Vowel Contrast <strong>{settings.ttsVowelContrast.toFixed(1)}x</strong>
              </span>
              <input
                type="range"
                min={1.2}
                max={2.6}
                step={0.1}
                value={settings.ttsVowelContrast}
                onChange={(e) => onUpdateSettings({ ttsVowelContrast: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)]"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="flex justify-between font-medium text-[var(--color-text)]">
                ASR Sensitivity <strong>{Math.round(settings.asrSensitivity * 100)}%</strong>
              </span>
              <input
                type="range"
                min={0.2}
                max={0.9}
                step={0.05}
                value={settings.asrSensitivity}
                onChange={(e) => onUpdateSettings({ asrSensitivity: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)]"
              />
            </label>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Voice Profile
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['elder', 'narrator', 'bright', 'teacher'] as const).map((profile) => (
                <button
                  key={profile}
                  type="button"
                  onClick={() => onUpdateSettings({ ttsVoiceProfile: profile })}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    settings.ttsVoiceProfile === profile ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {profile}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={settings.ttsFallbackWebSpeech}
                onChange={(e) => onUpdateSettings({ ttsFallbackWebSpeech: e.target.checked })}
                className="accent-[var(--color-primary)]"
              />
              Allow Web Speech fallback
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={settings.asrUseBrowserApi}
                onChange={(e) => onUpdateSettings({ asrUseBrowserApi: e.target.checked })}
                className="accent-[var(--color-primary)]"
              />
              <Mic className="h-3.5 w-3.5" />
              Use Browser ASR Assist
            </label>
            <button
              type="button"
              onClick={() => void speakRunyankore('Oraire gye, webare kwija!', settings)}
              className="btn-secondary ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Play className="h-3.5 w-3.5" />
              Test Voice
            </button>
          </div>
        </div>
      </section>

      {/* SQLite Management & Live SQL Console */}
      <section className="surface-card space-y-5 rounded-2xl p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-[var(--color-primary)]" />
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">
              Local SQLite Database (sql.js WASM + IndexedDB)
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleExportSqlite}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              .sqlite
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleExportJson}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              .json
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleExportCsv}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              .csv
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".sqlite,.db,.json,.csv"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Dictionary', val: stats.dictionaryCount },
              { label: 'Custom Words', val: stats.customCount },
              { label: 'Corrections', val: stats.correctionsTotal },
              { label: 'Culture Items', val: stats.culturalCount },
              { label: 'Lessons', val: stats.lessonsCount },
              { label: 'Translations', val: stats.translationsCount },
            ].map((item) => (
              <div key={item.label} className="surface-subtle rounded-xl p-3 text-center">
                <div className="font-display text-xl font-bold text-[var(--color-primary)]">
                  {item.val}
                </div>
                <div className="text-[11px] text-[var(--color-text-muted)]">{item.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
              <Terminal className="h-4 w-4 text-[var(--color-primary)]" />
              Interactive SQL Console
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_QUERIES.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSqlInput(q);
                    void handleRunSql(q);
                  }}
                  className="btn-ghost rounded-lg px-2 py-1 text-[11px] font-medium"
                >
                  Query {i + 1}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={sqlInput}
            onChange={(e) => setSqlInput(e.target.value)}
            rows={3}
            className="font-mono-code w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleRunSql()}
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Play className="h-3.5 w-3.5" />
              Execute SQL
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-600 dark:text-rose-400">
                  Reset all custom edits?
                </span>
                <button
                  type="button"
                  onClick={() => void handleResetDb()}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Database to Seed
              </button>
            )}
          </div>

          {sqlError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
              {sqlError}
            </div>
          )}

          {sqlResult && (
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
                  <tr>
                    {sqlResult.columns.map((col) => (
                      <th key={col} className="whitespace-nowrap px-3 py-2 font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {sqlResult.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="whitespace-nowrap px-3 py-2 text-[var(--color-text)]">
                          {cell === null ? 'NULL' : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {sqlResult.rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={Math.max(sqlResult.columns.length, 1)}
                        className="px-3 py-4 text-center text-[var(--color-text-muted)]"
                      >
                        Query executed ({sqlResult.rowCount} rows in {sqlResult.elapsedMs} ms).
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Android & GitHub Offline APK Guide */}
      <section className="surface-card space-y-4 rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-[var(--color-primary)]" />
          <h2 className="font-display text-xl font-bold text-[var(--color-text)]">
            Android Offline Installation &amp; APK Packaging (via GitHub)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-subtle space-y-2 rounded-xl p-4 text-xs leading-relaxed text-[var(--color-text-muted)]">
            <h3 className="text-sm font-bold text-[var(--color-text)]">
              Option 1 — Direct Offline PWA Install (Fastest)
            </h3>
            <p>
              Open this app in Chrome on Android, wait 3 seconds for the service worker to cache
              <code className="font-mono-code mx-1">sql-wasm.wasm</code> and all assets, then tap{' '}
              <strong>Install App</strong> (or Chrome menu &rarr; Add to Home screen). It launches
              fullscreen with zero internet needed.
            </p>
          </div>
          <div className="surface-subtle space-y-2 rounded-xl p-4 text-xs leading-relaxed text-[var(--color-text-muted)]">
            <h3 className="text-sm font-bold text-[var(--color-text)]">
              Option 2 — Native Android APK via Capacitor
            </h3>
            <p>
              Export this project to GitHub, run{' '}
              <code className="font-mono-code">npm install @capacitor/core @capacitor/android</code>
              , then <code className="font-mono-code">npm run build &amp;&amp; npx cap sync</code>{' '}
              and build the APK in Android Studio. Optional on-device models (not bundled here due
              to size): <strong>Sunflower ASR 51</strong>, <strong>Whisper large-v3 SALT</strong>,
              and <strong>Sunflower Pocket TTS 6L</strong>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
