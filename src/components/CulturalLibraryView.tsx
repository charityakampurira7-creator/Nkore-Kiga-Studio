import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Music,
  Search,
  ScrollText,
  Square,
  Volume2,
  User,
  Sparkles,
  Info,
} from 'lucide-react';
import { RIDDLES, SONGS, FOLKTALES } from '../data/culturalData';
import type { AppSettings, FolktaleItem, RiddleItem, SongItem } from '../types';
import {
  isNativeAndroidSpeechAvailable,
  isSpeaking,
  openAndroidTtsSettings,
  speakRunyankore,
  stopSpeaking,
} from '../engine/tts';

interface CulturalLibraryViewProps {
  settings: AppSettings;
}

type CultureTab = 'riddles' | 'songs' | 'folktales';

export default function CulturalLibraryView({ settings }: CulturalLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<CultureTab>('riddles');
  const [query, setQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [expandedSongId, setExpandedSongId] = useState<string | null>(null);
  const [expandedTaleId, setExpandedTaleId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredRiddles = useMemo<RiddleItem[]>(() => {
    if (!normalizedQuery) return RIDDLES;
    return RIDDLES.filter(
      (r) =>
        r.promptRk.toLowerCase().includes(normalizedQuery) ||
        r.promptEn.toLowerCase().includes(normalizedQuery) ||
        r.answerRk.toLowerCase().includes(normalizedQuery) ||
        r.answerEn.toLowerCase().includes(normalizedQuery) ||
        r.performer.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredSongs = useMemo<SongItem[]>(() => {
    if (!normalizedQuery) return SONGS;
    return SONGS.filter(
      (s) =>
        s.titleRk.toLowerCase().includes(normalizedQuery) ||
        s.titleEn.toLowerCase().includes(normalizedQuery) ||
        s.theme.toLowerCase().includes(normalizedQuery) ||
        s.performer.toLowerCase().includes(normalizedQuery) ||
        s.lyricsRk.some((l) => l.toLowerCase().includes(normalizedQuery)) ||
        s.lyricsEn.some((l) => l.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredTales = useMemo<FolktaleItem[]>(() => {
    if (!normalizedQuery) return FOLKTALES;
    return FOLKTALES.filter(
      (t) =>
        t.titleRk.toLowerCase().includes(normalizedQuery) ||
        t.titleEn.toLowerCase().includes(normalizedQuery) ||
        t.moral.toLowerCase().includes(normalizedQuery) ||
        t.performer.toLowerCase().includes(normalizedQuery) ||
        t.excerptRk.some((p) => p.toLowerCase().includes(normalizedQuery)) ||
        t.storyEn.some((p) => p.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const handleSpeak = async (id: string, text: string) => {
    setVoiceNotice(null);
    if (speakingId === id || (isSpeaking() && speakingId === id)) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (isSpeaking()) {
      stopSpeaking();
    }
    setSpeakingId(id);
    try {
      const res = await speakRunyankore(text, settings, () => {
        setSpeakingId((prev) => (prev === id ? null : prev));
      });
      if (!res.ok) {
        setSpeakingId((prev) => (prev === id ? null : prev));
        setVoiceNotice(
          res.error ??
            'No offline voice engine responded. Make sure Text-to-Speech is enabled in Android settings.'
        );
      }
    } catch {
      setSpeakingId((prev) => (prev === id ? null : prev));
      setVoiceNotice('Could not play audio on this device right now.');
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealAllFiltered = () => {
    const next: Record<string, boolean> = { ...revealedIds };
    const allOpen = filteredRiddles.length > 0 && filteredRiddles.every((r) => revealedIds[r.id]);
    for (const r of filteredRiddles) {
      next[r.id] = !allOpen;
    }
    setRevealedIds(next);
  };

  const toggleSong = (id: string) => {
    setExpandedSongId((prev) => (prev === id ? null : id));
  };

  const toggleTale = (id: string) => {
    setExpandedTaleId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      <div className="hero-gradient rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Eby&apos;Obuzaare — Complete Cultural Heritage Archive
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Runyankore–Rukiga Oral Literature Library
            </h1>
            <p className="max-w-2xl text-sm text-white/90">
              Full, unabridged riddles (ebiito), children&apos;s songs (ebyeshongoro), and
              traditional folktales (ebigano) of the Banyankore and Bakiga — tap any item to open
              it immediately right underneath, 100% offline.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <div className="font-display text-xl font-bold">{RIDDLES.length}</div>
              <div className="text-[11px] text-white/80">Ebiito</div>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <div className="font-display text-xl font-bold">{SONGS.length}</div>
              <div className="text-[11px] text-white/80">Songs</div>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2">
              <div className="font-display text-xl font-bold">{FOLKTALES.length}</div>
              <div className="text-[11px] text-white/80">Ebigano</div>
            </div>
          </div>
        </div>
      </div>

      <div className="surface-subtle flex items-start gap-3 rounded-xl p-4 text-xs sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
        <p className="leading-relaxed text-[var(--color-text-muted)]">
          <strong className="text-[var(--color-text)]">Strict Runyankore–Rukiga Scope (Full Original Length):</strong>{' '}
          All entries are preserved word-for-word from Aaron Mushengyezi&apos;s{' '}
          <em>Oral Literature for Children</em> Appendices <strong>A</strong> (all {RIDDLES.length}{' '}
          Runyankore–Rukiga Riddles), <strong>D</strong> (all {SONGS.length} Runyankore–Rukiga
          Children&apos;s Songs), and <strong>G</strong> (all {FOLKTALES.length} complete
          Runyankore–Rukiga Folktales). Appendices B/E/H (Runyarwanda–Rufumbira) and C/F/I (Luganda)
          are intentionally excluded.
        </p>
      </div>

      {voiceNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {voiceNotice}
          </span>
          {isNativeAndroidSpeechAvailable() && (
            <button
              type="button"
              onClick={openAndroidTtsSettings}
              className="btn-secondary rounded-lg px-2.5 py-1 text-xs font-semibold"
            >
              Open Voice Settings
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('riddles')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'riddles' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Riddles ({RIDDLES.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('songs')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'songs' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <Music className="h-4 w-4" />
            Songs ({SONGS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('folktales')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'folktales' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <ScrollText className="h-4 w-4" />
            Folktales ({FOLKTALES.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-9 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* RIDDLES — inline reveal immediately inside each card */}
      {activeTab === 'riddles' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[var(--color-text-muted)]">
              Showing <strong className="text-[var(--color-text)]">{filteredRiddles.length}</strong>{' '}
              riddles. Tap any riddle to reveal its answer right underneath. Traditional call:{' '}
              <em>&ldquo;Ekiito?&rdquo; — &ldquo;Kiije!&rdquo;</em>
            </p>
            <button
              type="button"
              onClick={revealAllFiltered}
              className="btn-secondary inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              {filteredRiddles.length > 0 && filteredRiddles.every((r) => revealedIds[r.id]) ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide All Answers
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal All Answers
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredRiddles.map((riddle, index) => {
              const revealed = Boolean(revealedIds[riddle.id]);
              const isPlayingPrompt = speakingId === `${riddle.id}-p`;
              const isPlayingAnswer = speakingId === `${riddle.id}-a`;
              return (
                <article
                  key={riddle.id}
                  className="surface-card flex flex-col justify-between gap-3 rounded-2xl p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono-code text-xs font-semibold text-[var(--color-primary)]">
                        #{String(index + 1).padStart(3, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleSpeak(`${riddle.id}-p`, riddle.promptRk)}
                        className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
                        title="Listen to riddle prompt"
                      >
                        {isPlayingPrompt ? (
                          <Square className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        {isPlayingPrompt ? 'Stop' : 'Speak'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleReveal(riddle.id)}
                      className="w-full space-y-1 text-left"
                    >
                      <h3 className="font-display text-lg font-semibold leading-snug text-[var(--color-text)]">
                        {riddle.promptRk}
                      </h3>
                      <p className="text-sm text-[var(--color-text-muted)]">{riddle.promptEn}</p>
                    </button>
                  </div>

                  {revealed && (
                    <div className="card-gradient rounded-xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                            Answer (Eky&apos;okugarukamu)
                          </div>
                          <div className="mt-0.5 text-base font-bold text-[var(--color-text)]">
                            {riddle.answerRk}
                          </div>
                          <div className="text-sm text-[var(--color-text-muted)]">
                            {riddle.answerEn}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSpeak(`${riddle.id}-a`, riddle.answerRk)}
                          className="btn-secondary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                          title="Listen to answer"
                        >
                          {isPlayingAnswer ? (
                            <Square className="h-3.5 w-3.5" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <User className="h-3.5 w-3.5 shrink-0" />
                      {riddle.performer}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleReveal(riddle.id)}
                      className="btn-secondary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {revealed ? 'Hide' : 'Reveal Answer'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {filteredRiddles.length === 0 && (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--color-text-muted)]">
              No Runyankore–Rukiga riddles matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      )}

      {/* SONGS — inline accordion: expands IMMEDIATELY underneath the tapped song! */}
      {activeTab === 'songs' && (
        <div className="space-y-3">
          <p className="text-sm text-[var(--color-text-muted)]">
            Showing <strong className="text-[var(--color-text)]">{filteredSongs.length}</strong>{' '}
            complete songs. Tap any song to open its full lyrics immediately right below it.
          </p>

          <div className="space-y-3">
            {filteredSongs.map((song, idx) => {
              const isOpen = expandedSongId === song.id;
              const isPlayingSong = speakingId === song.id;
              const fullSongText = song.lyricsRk.filter((l) => l.trim().length > 0).join('. ');
              return (
                <article key={song.id} className="surface-card overflow-hidden rounded-2xl">
                  <div
                    className={`flex items-center justify-between gap-3 p-4 transition ${
                      isOpen
                        ? 'border-b border-[var(--color-border)] bg-[var(--color-primary)]/10'
                        : 'hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSong(song.id)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span className="font-mono-code mt-0.5 text-xs font-semibold text-[var(--color-primary)]">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-base font-bold leading-snug text-[var(--color-text)] sm:text-lg">
                          {song.titleRk}
                        </h2>
                        <p className="text-sm text-[var(--color-text-muted)]">{song.titleEn}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {song.performer} · {song.lyricsRk.filter((l) => l.trim()).length} lines
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSpeak(song.id, fullSongText)}
                        className="btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-xl"
                        title={isPlayingSong ? 'Stop song' : 'Recite full song'}
                        aria-label={isPlayingSong ? 'Stop song' : 'Recite full song'}
                      >
                        {isPlayingSong ? (
                          <Square className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSong(song.id)}
                        className="btn-ghost inline-flex h-9 w-9 items-center justify-center rounded-xl"
                        aria-label={isOpen ? 'Collapse song' : 'Expand song'}
                      >
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-4 p-4 sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs text-[var(--color-text-muted)]">
                          <strong className="text-[var(--color-text)]">Source:</strong>{' '}
                          {song.note ?? 'Mushengyezi, Appendix D'}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSpeak(song.id, fullSongText)}
                          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
                        >
                          {isPlayingSong ? (
                            <Square className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                          {isPlayingSong ? 'Stop Audio' : 'Recite Full Song'}
                        </button>
                      </div>

                      <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                        <div className="grid grid-cols-1 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] sm:grid-cols-2">
                          <span>Runyankore–Rukiga (Full)</span>
                          <span className="hidden sm:block">English Translation (Full)</span>
                        </div>
                        <div className="divide-y divide-[var(--color-border)]">
                          {Array.from({
                            length: Math.max(song.lyricsRk.length, song.lyricsEn.length),
                          }).map((_, i) => {
                            const rkLine = song.lyricsRk[i] ?? '';
                            const enLine = song.lyricsEn[i] ?? '';
                            if (!rkLine && !enLine) {
                              return (
                                <div
                                  key={`${song.id}-gap-${i}`}
                                  className="h-3 bg-[var(--color-surface-muted)]/40"
                                />
                              );
                            }
                            const lineId = `${song.id}-l-${i}`;
                            return (
                              <div
                                key={lineId}
                                className="grid grid-cols-1 gap-1 px-4 py-2.5 text-sm sm:grid-cols-2 sm:gap-4"
                              >
                                <div className="flex items-start justify-between gap-2 font-medium text-[var(--color-text)]">
                                  <span>{rkLine}</span>
                                  {rkLine && (
                                    <button
                                      type="button"
                                      onClick={() => void handleSpeak(lineId, rkLine)}
                                      className="shrink-0 rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"
                                      title="Speak line"
                                    >
                                      {speakingId === lineId ? (
                                        <Square className="h-3.5 w-3.5" />
                                      ) : (
                                        <Volume2 className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                                <div className="text-[var(--color-text-muted)]">{enLine}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {filteredSongs.length === 0 && (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--color-text-muted)]">
              No Runyankore–Rukiga songs matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      )}

      {/* FOLKTALES — inline accordion: full story opens IMMEDIATELY right underneath! */}
      {activeTab === 'folktales' && (
        <div className="space-y-3">
          <p className="text-sm text-[var(--color-text-muted)]">
            Showing <strong className="text-[var(--color-text)]">{filteredTales.length}</strong>{' '}
            complete, unabridged folktales. Tap any folktale to read the full story immediately
            right below its title.
          </p>

          <div className="space-y-3">
            {filteredTales.map((tale, idx) => {
              const isOpen = expandedTaleId === tale.id;
              const isPlayingTale = speakingId === tale.id;
              const isPlayingTaleEn = speakingId === `${tale.id}-en`;
              const fullRkText = `${tale.openingFormula}. ${tale.excerptRk.join(' ')}`;
              const fullEnText = tale.storyEn.join(' ');
              const rkWordCount = tale.excerptRk.reduce(
                (sum, p) => sum + p.split(/\s+/).filter(Boolean).length,
                0
              );
              const enWordCount = tale.storyEn.reduce(
                (sum, p) => sum + p.split(/\s+/).filter(Boolean).length,
                0
              );
              return (
                <article key={tale.id} className="surface-card overflow-hidden rounded-2xl">
                  <div
                    className={`flex items-center justify-between gap-3 p-4 transition ${
                      isOpen
                        ? 'border-b border-[var(--color-border)] bg-[var(--color-primary)]/10'
                        : 'hover:bg-[var(--color-surface-muted)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTale(tale.id)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span className="font-mono-code mt-0.5 text-xs font-semibold text-[var(--color-primary)]">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                          <BookOpen className="h-3 w-3" />
                          Ekigano — Full Unabridged Story
                        </div>
                        <h2 className="font-display text-lg font-bold leading-snug text-[var(--color-text)] sm:text-xl">
                          {tale.titleRk}
                        </h2>
                        <p className="text-sm text-[var(--color-text-muted)]">{tale.titleEn}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {tale.performer} · {tale.excerptRk.length} RK paras ({rkWordCount} words)
                          · {tale.storyEn.length} EN paras ({enWordCount} words)
                        </p>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSpeak(tale.id, fullRkText)}
                        className="btn-secondary inline-flex h-9 w-9 items-center justify-center rounded-xl"
                        title={isPlayingTale ? 'Stop reading' : 'Read full story in Runyankore–Rukiga'}
                        aria-label={isPlayingTale ? 'Stop reading' : 'Read full story in Runyankore–Rukiga'}
                      >
                        {isPlayingTale ? (
                          <Square className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTale(tale.id)}
                        className="btn-ghost inline-flex h-9 w-9 items-center justify-center rounded-xl"
                        aria-label={isOpen ? 'Collapse folktale' : 'Expand folktale'}
                      >
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-6 p-4 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSpeak(tale.id, fullRkText)}
                          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
                        >
                          {isPlayingTale ? (
                            <Square className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                          {isPlayingTale ? 'Stop Reading' : 'Read Full Runyankore–Rukiga Story'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSpeak(`${tale.id}-en`, fullEnText)}
                          className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm"
                        >
                          {isPlayingTaleEn ? (
                            <Square className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                          {isPlayingTaleEn ? 'Stop English Audio' : 'Read English Translation'}
                        </button>
                      </div>

                      <div className="card-gradient rounded-xl p-4">
                        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                          Moral Lesson (Eky&apos;okwega)
                        </div>
                        <p className="mt-1 text-sm font-medium text-[var(--color-text)]">
                          {tale.moral}
                        </p>
                      </div>

                      <div className="grid gap-6 lg:grid-cols-2">
                        <section className="space-y-3">
                          <h3 className="font-display text-base font-bold text-[var(--color-text)]">
                            Full Runyankore–Rukiga Original
                          </h3>
                          <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text)]">
                            {tale.excerptRk.map((para, i) => (
                              <p key={i}>{para}</p>
                            ))}
                          </div>
                        </section>

                        <section className="space-y-3">
                          <h3 className="font-display text-base font-bold text-[var(--color-text)]">
                            Full English Translation
                          </h3>
                          <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                            {tale.storyEn.map((para, i) => (
                              <p key={i}>{para}</p>
                            ))}
                          </div>
                        </section>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {filteredTales.length === 0 && (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--color-text-muted)]">
              No Runyankore–Rukiga folktales matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
