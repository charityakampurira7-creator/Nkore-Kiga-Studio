import React, { useMemo, useState } from 'react';
import {
  BookOpen,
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
import { isSpeaking, speakRunyankore, stopSpeaking } from '../engine/tts';

interface CulturalLibraryViewProps {
  settings: AppSettings;
}

type CultureTab = 'riddles' | 'songs' | 'folktales';

export default function CulturalLibraryView({ settings }: CulturalLibraryViewProps) {
  const [activeTab, setActiveTab] = useState<CultureTab>('riddles');
  const [query, setQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedSongId, setSelectedSongId] = useState<string>(SONGS[0]?.id ?? '');
  const [selectedTaleId, setSelectedTaleId] = useState<string>(FOLKTALES[0]?.id ?? '');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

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
        t.storyEn.some((p) => p.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const selectedSong =
    filteredSongs.find((s) => s.id === selectedSongId) ?? filteredSongs[0] ?? null;
  const selectedTale =
    filteredTales.find((t) => t.id === selectedTaleId) ?? filteredTales[0] ?? null;

  const handleSpeak = async (id: string, text: string) => {
    if (speakingId === id || isSpeaking()) {
      stopSpeaking();
      if (speakingId === id) {
        setSpeakingId(null);
        return;
      }
    }
    setSpeakingId(id);
    try {
      await speakRunyankore(text, settings);
    } finally {
      setSpeakingId((prev) => (prev === id ? null : prev));
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealAllFiltered = () => {
    const next: Record<string, boolean> = { ...revealedIds };
    const allOpen = filteredRiddles.every((r) => revealedIds[r.id]);
    for (const r of filteredRiddles) {
      next[r.id] = !allOpen;
    }
    setRevealedIds(next);
  };

  return (
    <div className="space-y-6">
      <div className="hero-gradient rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
              Eby&apos;Obuzaare — Cultural Heritage Archive
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Runyankore–Rukiga Oral Literature Library
            </h1>
            <p className="max-w-2xl text-sm text-white/90">
              Authentic riddles (ebiito), children&apos;s songs (ebyeshongoro), and traditional
              folktales (ebigano) of the Banyankore and Bakiga, stored 100% offline.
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
          <strong className="text-[var(--color-text)]">Strict Runyankore–Rukiga Scope:</strong>{' '}
          All entries are sourced strictly from Aaron Mushengyezi&apos;s{' '}
          <em>Oral Literature for Children</em> Appendices <strong>A</strong> (Runyankore–Rukiga
          Riddles), <strong>D</strong> (Runyankore–Rukiga Children&apos;s Songs), and{' '}
          <strong>G</strong> (Runyankore–Rukiga Folktales). Appendices B/E/H
          (Runyarwanda–Rufumbira) and C/F/I (Luganda) are intentionally excluded so no foreign
          vocabulary or traditions are mixed in.
        </p>
      </div>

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
            Riddles (Ebiito)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('songs')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'songs' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <Music className="h-4 w-4" />
            Songs (Ebyeshongoro)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('folktales')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'folktales' ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            <ScrollText className="h-4 w-4" />
            Folktales (Ebigano)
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

      {activeTab === 'riddles' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-[var(--color-text-muted)]">
              Showing <strong className="text-[var(--color-text)]">{filteredRiddles.length}</strong>{' '}
              riddles. Traditional call: <em>&ldquo;Ekiito?&rdquo; — &ldquo;Kiije!&rdquo;</em>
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
                  className="surface-card flex flex-col justify-between gap-4 rounded-2xl p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono-code text-xs font-semibold text-[var(--color-primary)]">
                        #{String(index + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeak(`${riddle.id}-p`, riddle.promptRk)}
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
                    <h3 className="font-display text-lg font-semibold leading-snug text-[var(--color-text)]">
                      {riddle.promptRk}
                    </h3>
                    <p className="text-sm text-[var(--color-text-muted)]">{riddle.promptEn}</p>
                  </div>

                  <div className="space-y-3 border-t border-[var(--color-border)] pt-3">
                    {revealed ? (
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
                            onClick={() => handleSpeak(`${riddle.id}-a`, riddle.answerRk)}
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
                    ) : null}

                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-text-muted)]">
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

      {activeTab === 'songs' && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <div className="surface-card max-h-[680px] space-y-1.5 overflow-y-auto rounded-2xl p-3">
            {filteredSongs.map((song, idx) => {
              const active = selectedSong?.id === song.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => setSelectedSongId(song.id)}
                  className={`w-full rounded-xl p-3 text-left transition ${
                    active
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'hover:bg-[var(--color-surface-muted)] text-[var(--color-text)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold leading-snug text-sm">
                      {idx + 1}. {song.titleRk}
                    </span>
                  </div>
                  <div
                    className={`mt-0.5 text-xs ${
                      active ? 'text-white/85' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {song.titleEn}
                  </div>
                </button>
              );
            })}
            {filteredSongs.length === 0 && (
              <p className="p-4 text-center text-sm text-[var(--color-text-muted)]">
                No songs found.
              </p>
            )}
          </div>

          {selectedSong && (
            <div className="surface-card space-y-5 rounded-2xl p-6">
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold text-[var(--color-text)]">
                    {selectedSong.titleRk}
                  </h2>
                  <p className="text-base text-[var(--color-text-muted)]">{selectedSong.titleEn}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[var(--color-text-muted)]">
                    <span>
                      <strong className="text-[var(--color-text)]">Performer:</strong>{' '}
                      {selectedSong.performer}
                    </span>
                    <span>
                      <strong className="text-[var(--color-text)]">Theme:</strong>{' '}
                      {selectedSong.theme}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(selectedSong.id, selectedSong.lyricsRk.join('. '))
                  }
                  className="btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  {speakingId === selectedSong.id ? (
                    <Square className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  {speakingId === selectedSong.id ? 'Stop Audio' : 'Recite Song'}
                </button>
              </div>

              {selectedSong.note && (
                <div className="surface-subtle rounded-xl p-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  <strong className="text-[var(--color-text)]">Cultural Note:</strong>{' '}
                  {selectedSong.note}
                </div>
              )}

              <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                <div className="grid grid-cols-1 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] sm:grid-cols-2">
                  <span>Runyankore–Rukiga</span>
                  <span className="hidden sm:block">English Translation</span>
                </div>
                <div className="divide-y divide-[var(--color-border)]">
                  {Array.from({
                    length: Math.max(selectedSong.lyricsRk.length, selectedSong.lyricsEn.length),
                  }).map((_, i) => {
                    const rkLine = selectedSong.lyricsRk[i] ?? '';
                    const enLine = selectedSong.lyricsEn[i] ?? '';
                    const lineId = `${selectedSong.id}-l-${i}`;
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
                              onClick={() => handleSpeak(lineId, rkLine)}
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
        </div>
      )}

      {activeTab === 'folktales' && (
        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          <div className="surface-card max-h-[720px] space-y-1.5 overflow-y-auto rounded-2xl p-3">
            {filteredTales.map((tale, idx) => {
              const active = selectedTale?.id === tale.id;
              return (
                <button
                  key={tale.id}
                  type="button"
                  onClick={() => setSelectedTaleId(tale.id)}
                  className={`w-full rounded-xl p-3 text-left transition ${
                    active
                      ? 'bg-[var(--color-primary)] text-white shadow-sm'
                      : 'hover:bg-[var(--color-surface-muted)] text-[var(--color-text)]'
                  }`}
                >
                  <div className="text-sm font-semibold leading-snug">
                    {idx + 1}. {tale.titleRk}
                  </div>
                  <div
                    className={`mt-0.5 text-xs ${
                      active ? 'text-white/85' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {tale.titleEn}
                  </div>
                </button>
              );
            })}
            {filteredTales.length === 0 && (
              <p className="p-4 text-center text-sm text-[var(--color-text-muted)]">
                No folktales found.
              </p>
            )}
          </div>

          {selectedTale && (
            <div className="surface-card space-y-6 rounded-2xl p-6">
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Ekigano — {selectedTale.openingFormula}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[var(--color-text)]">
                    {selectedTale.titleRk}
                  </h2>
                  <p className="text-base text-[var(--color-text-muted)]">{selectedTale.titleEn}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    <strong className="text-[var(--color-text)]">Narrator:</strong>{' '}
                    {selectedTale.performer}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleSpeak(
                      selectedTale.id,
                      `${selectedTale.openingFormula} ${selectedTale.excerptRk.join(' ')}`
                    )
                  }
                  className="btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  {speakingId === selectedTale.id ? (
                    <Square className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  {speakingId === selectedTale.id ? 'Stop Reading' : 'Read Excerpt'}
                </button>
              </div>

              <div className="card-gradient rounded-xl p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                  Moral Lesson (Eky&apos;okwega)
                </div>
                <p className="mt-1 text-sm font-medium text-[var(--color-text)]">
                  {selectedTale.moral}
                </p>
              </div>

              {selectedTale.songRefrainRk && selectedTale.songRefrainRk.length > 0 && (
                <div className="surface-subtle space-y-3 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[var(--color-text)]">
                      Embedded Song Refrain
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(
                          `${selectedTale.id}-refrain`,
                          selectedTale.songRefrainRk!.join('. ')
                        )
                      }
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
                    >
                      {speakingId === `${selectedTale.id}-refrain` ? (
                        <Square className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      Speak Refrain
                    </button>
                  </div>
                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <div className="space-y-1 font-medium italic text-[var(--color-text)]">
                      {selectedTale.songRefrainRk.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <div className="space-y-1 italic text-[var(--color-text-muted)]">
                      {(selectedTale.songRefrainEn ?? []).map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="space-y-3">
                  <h3 className="font-display text-base font-bold text-[var(--color-text)]">
                    Runyankore–Rukiga Excerpt
                  </h3>
                  <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text)]">
                    {selectedTale.excerptRk.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="font-display text-base font-bold text-[var(--color-text)]">
                    English Narrative
                  </h3>
                  <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                    {selectedTale.storyEn.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
