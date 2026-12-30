import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  Volume2,
  X,
  MessageSquarePlus,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { AppSettings, CorrectionItem, DialectMode, DictionaryEntry } from '../types';
import { DICTIONARY_CATEGORIES } from '../data/dictionarySeed';
import { analyzeWord } from '../engine/g2p';
import { speakRunyankore } from '../engine/tts';
import {
  addCorrection,
  deleteDictionaryEntry,
  exportDictionaryCsv,
  exportDictionaryJson,
  exportSqliteBytes,
  importDictionaryCsv,
  importDictionaryJson,
  importSqliteBytes,
  updateCorrectionStatus,
  upsertDictionaryEntry,
} from '../engine/sqliteDb';

interface DictionaryViewProps {
  entries: DictionaryEntry[];
  corrections: CorrectionItem[];
  settings: AppSettings;
  onRefreshDb: () => Promise<void>;
}

function downloadBlob(content: Blob | string, filename: string, mime?: string) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mime ?? 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DictionaryView({
  entries,
  corrections,
  settings,
  onRefreshDb,
}: DictionaryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [dialectFilter, setDialectFilter] = useState<'all' | 'both' | 'runyankore' | 'rukiga'>('all');
  const [subTab, setSubTab] = useState<'browse' | 'corrections' | 'io'>('browse');
  const [selected, setSelected] = useState<DictionaryEntry | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DictionaryEntry | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add / edit entry form
  const [formHeadword, setFormHeadword] = useState('');
  const [formPos, setFormPos] = useState('n.');
  const [formEnglish, setFormEnglish] = useState('');
  const [formPlural, setFormPlural] = useState('');
  const [formClass, setFormClass] = useState('');
  const [formDialect, setFormDialect] = useState<'both' | 'runyankore' | 'rukiga'>('both');
  const [formCategory, setFormCategory] = useState<string>(DICTIONARY_CATEGORIES[0] ?? 'General');
  const [formExRk, setFormExRk] = useState('');
  const [formExEn, setFormExEn] = useState('');

  // Correction modal state
  const [corrTarget, setCorrTarget] = useState<DictionaryEntry | null>(null);
  const [corrField, setCorrField] = useState<'headword' | 'english' | 'plural' | 'exampleRk' | 'exampleEn'>('english');
  const [corrValue, setCorrValue] = useState('');
  const [corrNote, setCorrNote] = useState('');
  const [corrDialect, setCorrDialect] = useState<DialectMode>('unified');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (dialectFilter !== 'all' && e.dialect !== dialectFilter) return false;
      if (!q) return true;
      return (
        e.headword.toLowerCase().includes(q) ||
        e.english.toLowerCase().includes(q) ||
        (e.plural ?? '').toLowerCase().includes(q) ||
        (e.category ?? '').toLowerCase().includes(q)
      );
    });
  }, [entries, query, category, dialectFilter]);

  const g2p = useMemo(
    () => (selected ? analyzeWord(selected.headword, settings.dialect) : null),
    [selected, settings.dialect]
  );

  const openNewForm = () => {
    setEditingEntry(null);
    setFormHeadword('');
    setFormPos('n.');
    setFormEnglish('');
    setFormPlural('');
    setFormClass('');
    setFormDialect('both');
    setFormCategory(DICTIONARY_CATEGORIES[0] ?? 'General');
    setFormExRk('');
    setFormExEn('');
    setShowAddForm(true);
  };

  const openEditForm = (entry: DictionaryEntry) => {
    setEditingEntry(entry);
    setFormHeadword(entry.headword);
    setFormPos(entry.pos);
    setFormEnglish(entry.english);
    setFormPlural(entry.plural ?? '');
    setFormClass(entry.nounClass ?? '');
    setFormDialect(entry.dialect);
    setFormCategory(entry.category);
    setFormExRk(entry.exampleRk ?? '');
    setFormExEn(entry.exampleEn ?? '');
    setShowAddForm(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formHeadword.trim() || !formEnglish.trim()) {
      setStatusMsg({ type: 'err', text: 'Headword and English meaning are required.' });
      return;
    }
    const analysis = analyzeWord(formHeadword.trim(), settings.dialect);
    const entry: DictionaryEntry = {
      id: editingEntry ? editingEntry.id : `custom-${Date.now()}`,
      headword: formHeadword.trim(),
      pos: formPos.trim() || 'n.',
      english: formEnglish.trim(),
      plural: formPlural.trim() || undefined,
      nounClass: formClass.trim() || undefined,
      dialect: formDialect,
      category: formCategory,
      exampleRk: formExRk.trim() || undefined,
      exampleEn: formExEn.trim() || undefined,
      source: editingEntry ? editingEntry.source : 'Custom Local Entry',
      ipa: analysis.ipa,
      verified: true,
      isCustom: true,
    };
    await upsertDictionaryEntry(entry);
    await onRefreshDb();
    setShowAddForm(false);
    setSelected(entry);
    setStatusMsg({ type: 'ok', text: `Saved “${entry.headword}” to local SQLite.` });
  };

  const handleDelete = async (entry: DictionaryEntry) => {
    await deleteDictionaryEntry(entry.id);
    if (selected?.id === entry.id) setSelected(null);
    await onRefreshDb();
    setStatusMsg({ type: 'ok', text: `Removed “${entry.headword}” from SQLite.` });
  };

  const openCorrection = (entry: DictionaryEntry) => {
    setCorrTarget(entry);
    setCorrField('english');
    setCorrValue(entry.english);
    setCorrNote('');
    setCorrDialect(settings.dialect);
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!corrTarget || !corrValue.trim()) return;
    await addCorrection({
      entryHeadword: corrTarget.headword,
      field: corrField,
      originalValue: String(corrTarget[corrField] ?? ''),
      suggestedValue: corrValue.trim(),
      note: corrNote.trim() || 'Native-speaker review',
      dialect: corrDialect,
    });
    await onRefreshDb();
    setCorrTarget(null);
    setStatusMsg({ type: 'ok', text: `Queued correction for “${corrTarget.headword}”.` });
  };

  const handleReviewCorrection = async (
    item: CorrectionItem,
    status: 'applied' | 'rejected'
  ) => {
    await updateCorrectionStatus(item.id, status, status === 'applied');
    await onRefreshDb();
    setStatusMsg({
      type: 'ok',
      text:
        status === 'applied'
          ? `Applied correction to “${item.entryHeadword}” in SQLite.`
          : `Rejected correction for “${item.entryHeadword}”.`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.sqlite') || lower.endsWith('.db')) {
        const buf = new Uint8Array(await file.arrayBuffer());
        await importSqliteBytes(buf);
        setStatusMsg({ type: 'ok', text: `Imported SQLite database “${file.name}”.` });
      } else if (lower.endsWith('.json')) {
        const text = await file.text();
        const count = await importDictionaryJson(text);
        setStatusMsg({ type: 'ok', text: `Imported ${count} entries from JSON.` });
      } else if (lower.endsWith('.csv')) {
        const text = await file.text();
        const count = await importDictionaryCsv(text);
        setStatusMsg({ type: 'ok', text: `Imported ${count} entries from CSV.` });
      } else {
        setStatusMsg({
          type: 'err',
          text: 'Please select a .sqlite, .db, .json, or .csv file.',
        });
        return;
      }
      await onRefreshDb();
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to import file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const pendingCount = corrections.filter((c) => c.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)]">
            Local SQLite Dictionary
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Kavunuuzi y’Orunyankore–Rukiga — {entries.length.toLocaleString()} entries stored
            locally in WebAssembly SQLite.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openNewForm}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-color)] pb-3">
        {[
          { id: 'browse' as const, label: `Browse (${filtered.length})` },
          {
            id: 'corrections' as const,
            label: `Corrections (${pendingCount} pending)`,
          },
          { id: 'io' as const, label: 'Import / Export' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === t.id
                ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                : 'surface-subtle text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
            statusMsg.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span className="flex items-center gap-2">
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {statusMsg.text}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {subTab === 'browse' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="surface-card grid gap-3 rounded-2xl p-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search headword, English, plural, category..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] py-2.5 pl-10 pr-4 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              >
                <option value="all">All Categories</option>
                {DICTIONARY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={dialectFilter}
                onChange={(e) =>
                  setDialectFilter(e.target.value as typeof dialectFilter)
                }
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              >
                <option value="all">All Dialects</option>
                <option value="both">Shared (Nkore &amp; Kiga)</option>
                <option value="runyankore">Runyankore</option>
                <option value="rukiga">Rukiga</option>
              </select>
            </div>
          </div>

          {/* Results + Inspector Split */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              {filtered.length === 0 ? (
                <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--ink-muted)]">
                  No dictionary entries matched “{query}”. Try clearing filters or adding a
                  custom entry.
                </div>
              ) : (
                <div className="max-h-[620px] space-y-2 overflow-y-auto pr-1">
                  {filtered.slice(0, 200).map((entry) => {
                    const active = selected?.id === entry.id;
                    return (
                      <div
                        key={String(entry.id)}
                        onClick={() => setSelected(entry)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setSelected(entry);
                        }}
                        className={`surface-card flex cursor-pointer items-start justify-between gap-3 rounded-xl p-4 transition ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                            : 'hover:border-[var(--accent-primary)]'
                        }`}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-display text-lg font-bold text-[var(--ink-primary)]">
                              {entry.headword}
                            </span>
                            <span className="text-xs italic text-[var(--ink-muted)]">
                              {entry.pos}
                            </span>
                            {entry.nounClass && (
                              <span className="text-xs text-[var(--accent-secondary)]">
                                {entry.nounClass}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[var(--ink-secondary)]">
                            {entry.english}
                          </p>
                          {entry.plural && (
                            <p className="text-xs text-[var(--ink-muted)]">
                              Pl: {entry.plural}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={`Speak ${entry.headword}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void speakRunyankore(entry.headword, settings);
                          }}
                          className="btn-secondary shrink-0 rounded-lg p-2"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                  {filtered.length > 200 && (
                    <p className="py-2 text-center text-xs text-[var(--ink-muted)]">
                      Showing first 200 of {filtered.length} matches. Narrow your search to
                      view more.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Detail & G2P Panel */}
            <aside className="lg:col-span-5">
              {selected ? (
                <div className="surface-card sticky top-24 space-y-5 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[var(--accent-primary)]">
                        {selected.category} · {selected.dialect}
                      </p>
                      <h2 className="font-display mt-1 text-3xl font-bold text-[var(--ink-primary)]">
                        {selected.headword}
                      </h2>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        {selected.pos}
                        {selected.plural ? ` · Plural: ${selected.plural}` : ''}
                        {selected.nounClass ? ` · Class ${selected.nounClass}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void speakRunyankore(selected.headword, settings)}
                      className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                    >
                      <Volume2 className="h-4 w-4" /> Speak
                    </button>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      English Meaning
                    </h3>
                    <p className="mt-1 text-base text-[var(--ink-primary)]">
                      {selected.english}
                    </p>
                  </div>

                  {selected.exampleRk && (
                    <div className="surface-subtle space-y-1 rounded-xl p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          Example
                        </span>
                        <button
                          type="button"
                          onClick={() => void speakRunyankore(selected.exampleRk!, settings)}
                          className="text-[var(--accent-primary)] hover:underline"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-[var(--ink-primary)]">
                        {selected.exampleRk}
                      </p>
                      {selected.exampleEn && (
                        <p className="text-xs text-[var(--ink-secondary)]">
                          {selected.exampleEn}
                        </p>
                      )}
                    </div>
                  )}

                  {g2p && (
                    <div className="space-y-2 border-t border-[var(--border-color)] pt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                        G2P Pronunciation Breakdown
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                          /{g2p.ipa}/
                        </span>
                        <span className="text-xs text-[var(--ink-secondary)]">
                          {g2p.syllables.join(' · ')}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)]">
                        Guide: {g2p.pronunciationGuide}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {g2p.tokens.map((t, i) => (
                          <span
                            key={`${t.grapheme}-${i}`}
                            title={t.ruleNote}
                            className={`rounded-lg border px-2 py-1 text-xs font-mono-code ${
                              t.kind === 'vowel-long'
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                : t.kind === 'diphthong'
                                  ? 'border-[var(--accent-tertiary)] bg-[var(--bg-subtle)] text-[var(--accent-tertiary)]'
                                  : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
                            }`}
                          >
                            {t.grapheme} → {t.ipa}
                          </span>
                        ))}
                      </div>
                      {g2p.appliedRules.length > 0 && (
                        <ul className="space-y-0.5 pt-1 text-xs text-[var(--ink-muted)]">
                          {g2p.appliedRules.slice(0, 4).map((r) => (
                            <li key={r}>• {r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 border-t border-[var(--border-color)] pt-4">
                    <button
                      type="button"
                      onClick={() => openCorrection(selected)}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Suggest Correction
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(selected)}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    {selected.isCustom && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(selected)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Source: {selected.source}
                  </p>
                </div>
              ) : (
                <div className="surface-card flex min-h-[280px] flex-col items-center justify-center rounded-2xl p-8 text-center">
                  <BookOpen className="h-8 w-8 text-[var(--ink-muted)]" />
                  <p className="mt-3 text-sm font-medium text-[var(--ink-primary)]">
                    Select any dictionary entry
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    View its plural, noun class, example sentence, G2P phoneme breakdown, or
                    propose a native-speaker correction.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {subTab === 'corrections' && (
        <div className="space-y-4">
          <p className="text-sm text-[var(--ink-secondary)]">
            Native-speaker correction queue stored in SQLite. Applying a suggestion updates
            the dictionary record immediately and persists offline.
          </p>
          {corrections.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--ink-muted)]">
              No corrections submitted yet. Select any word in Browse and click “Suggest
              Correction”.
            </div>
          ) : (
            <div className="space-y-3">
              {corrections.map((c) => (
                <div
                  key={c.id}
                  className="surface-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold text-[var(--ink-primary)]">
                        {c.entryHeadword}
                      </span>
                      <span className="text-xs font-medium text-[var(--accent-primary)]">
                        field: {c.field}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {c.status} · {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Original: <span className="line-through">{c.originalValue || '(empty)'}</span>
                    </p>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Suggested: {c.suggestedValue}
                    </p>
                    {c.note && (
                      <p className="text-xs text-[var(--ink-secondary)]">Note: {c.note}</p>
                    )}
                  </div>
                  {c.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleReviewCorrection(c, 'applied')}
                        className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                      >
                        <Check className="h-3.5 w-3.5" /> Apply to SQLite
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewCorrection(c, 'rejected')}
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'io' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Export Dictionary &amp; Database
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Download your entire local SQLite database or portable dictionary tables for
              backup, sharing, or bundling into an Android build.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  const bytes = await exportSqliteBytes();
                  downloadBlob(
                    new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
                      type: 'application/x-sqlite3',
                    }),
                    'nkore-kiga-dictionary.sqlite'
                  );
                }}
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Export SQLite (.sqlite)
              </button>
              <button
                type="button"
                onClick={async () => {
                  const json = await exportDictionaryJson();
                  downloadBlob(json, 'nkore-kiga-dictionary.json', 'application/json');
                }}
                className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Export JSON (.json)
              </button>
              <button
                type="button"
                onClick={async () => {
                  const csv = await exportDictionaryCsv();
                  downloadBlob(csv, 'nkore-kiga-dictionary.csv', 'text/csv');
                }}
                className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Download className="h-4 w-4" />
                Export CSV (.csv)
              </button>
            </div>
          </div>

          <div className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Import Dictionary Data
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Merge new words from JSON or CSV, or replace the local database with a backed-up{' '}
              <span className="font-mono-code">.sqlite</span> /{' '}
              <span className="font-mono-code">.db</span> file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".sqlite,.db,.json,.csv"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
            >
              <Upload className="h-4 w-4" />
              Choose File (.sqlite, .json, .csv)
            </button>
            <p className="text-xs text-[var(--ink-muted)]">
              CSV columns supported: id, headword, pos, english, plural, nounClass, dialect,
              category, exampleRk, exampleEn, source.
            </p>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEntry}
            className="surface-card max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                {editingEntry ? 'Edit Entry' : 'Add Dictionary Entry'}
              </h2>
              <button type="button" onClick={() => setShowAddForm(false)}>
                <X className="h-5 w-5 text-[var(--ink-muted)]" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Headword *
                <input
                  required
                  value={formHeadword}
                  onChange={(e) => setFormHeadword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Part of Speech
                <input
                  value={formPos}
                  onChange={(e) => setFormPos(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              English Meaning *
              <textarea
                required
                rows={2}
                value={formEnglish}
                onChange={(e) => setFormEnglish(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Plural
                <input
                  value={formPlural}
                  onChange={(e) => setFormPlural(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Noun Class
                <input
                  value={formClass}
                  onChange={(e) => setFormClass(e.target.value)}
                  placeholder="e.g. MU-BA"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Dialect
                <select
                  value={formDialect}
                  onChange={(e) => setFormDialect(e.target.value as typeof formDialect)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                >
                  <option value="both">Shared</option>
                  <option value="runyankore">Runyankore</option>
                  <option value="rukiga">Rukiga</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
                Category
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
                >
                  {DICTIONARY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Example (Runyankore–Rukiga)
              <input
                value={formExRk}
                onChange={(e) => setFormExRk(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Example (English)
              <input
                value={formExEn}
                onChange={(e) => setFormExEn(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Save to SQLite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Correction Modal */}
      {corrTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmitCorrection}
            className="surface-card w-full max-w-md space-y-4 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                Suggest Correction: {corrTarget.headword}
              </h2>
              <button type="button" onClick={() => setCorrTarget(null)}>
                <X className="h-5 w-5 text-[var(--ink-muted)]" />
              </button>
            </div>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Field
              <select
                value={corrField}
                onChange={(e) => {
                  const f = e.target.value as typeof corrField;
                  setCorrField(f);
                  setCorrValue(String(corrTarget[f] ?? ''));
                }}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="english">English Meaning</option>
                <option value="headword">Headword Spelling</option>
                <option value="plural">Plural Form</option>
                <option value="exampleRk">Example (Runyankore–Rukiga)</option>
                <option value="exampleEn">Example (English)</option>
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Suggested Value *
              <textarea
                required
                rows={2}
                value={corrValue}
                onChange={(e) => setCorrValue(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Dialect Context
              <select
                value={corrDialect}
                onChange={(e) => setCorrDialect(e.target.value as DialectMode)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="unified">Unified</option>
                <option value="runyankore">Runyankore</option>
                <option value="rukiga">Rukiga</option>
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Explanation Note
              <input
                value={corrNote}
                onChange={(e) => setCorrNote(e.target.value)}
                placeholder="Regional usage, vowel length, spelling..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCorrTarget(null)}
                className="btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Queue Correction
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
