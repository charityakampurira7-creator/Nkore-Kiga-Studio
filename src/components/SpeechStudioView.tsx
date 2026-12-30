import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  Download,
  MessageCircle,
  Mic,
  Play,
  Square,
  Trash2,
  Volume2,
  AlertCircle,
} from 'lucide-react';
import type { AppSettings, DictionaryEntry, RecordedClip } from '../types';
import { analyzeText } from '../engine/g2p';
import { exportWav, speakRunyankore, stopSpeaking } from '../engine/tts';
import {
  ANDROID_ASR_SPECS,
  analyzeAudioBlob,
  isBrowserSpeechRecognitionAvailable,
  matchNearestPhrase,
  startBrowserSpeechRecognition,
  type AcousticFeatures,
  type PhraseMatch,
} from '../engine/asr';
import { deleteClip, getClipBlob, listClips, saveClip } from '../engine/audioStore';
import { VOICE_DIALOGUES } from '../data/learningData';

interface SpeechStudioViewProps {
  entries: DictionaryEntry[];
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

const TTS_PRESETS = [
  'Oraire gye sebo? Ndaire kurungi.',
  'Osiibire ota nyabo? Nsiibire gye.',
  'Webare munonga ahabw’obuyambi bwawe.',
  'Mbaganire, mbaganire! Tebere!',
  'Ekikopo ky’amate kiri aha meeza.',
];

export function SpeechStudioView({
  entries,
  settings,
  onUpdateSettings,
}: SpeechStudioViewProps) {
  const [subTab, setSubTab] = useState<'tts' | 'asr' | 'dialogues'>('tts');

  // TTS state
  const [ttsText, setTtsText] = useState(TTS_PRESETS[0]);
  const [speaking, setSpeaking] = useState(false);
  const [exporting, setExporting] = useState(false);

  // ASR state
  const [recording, setRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [keywordHint, setKeywordHint] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [features, setFeatures] = useState<AcousticFeatures | null>(null);
  const [matches, setMatches] = useState<PhraseMatch[]>([]);
  const [clips, setClips] = useState<RecordedClip[]>([]);
  const [activeClipUrl, setActiveClipUrl] = useState<string | null>(null);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);

  // Dialogues state
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordStartRef = useRef<number>(0);
  const stopBrowserSrRef = useRef<(() => void) | null>(null);

  const analyses = useMemo(
    () => analyzeText(ttsText, settings.dialect),
    [ttsText, settings.dialect]
  );

  const refreshClips = async () => {
    try {
      const list = await listClips();
      setClips(list);
    } catch {
      // ignore IndexedDB unavailable
    }
  };

  useEffect(() => {
    void refreshClips();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (activeClipUrl) URL.revokeObjectURL(activeClipUrl);
      stopSpeaking();
      stopBrowserSrRef.current?.();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => undefined);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleExportWav = async () => {
    if (!ttsText.trim()) return;
    setExporting(true);
    try {
      const blob = await exportWav(ttsText, settings);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'nkore-kiga-tts.wav';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setExporting(false);
    }
  };

  const startRecording = async (label = 'ASR Capture', targetText = '') => {
    setRecordError(null);
    setLiveTranscript('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Live waveform visualization
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const draw = () => {
        const canvas = canvasRef.current;
        if (canvas) {
          const g = canvas.getContext('2d');
          if (g) {
            analyser.getByteTimeDomainData(data);
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.fillStyle = 'rgba(0,0,0,0.04)';
            g.fillRect(0, 0, canvas.width, canvas.height);
            g.lineWidth = 2;
            g.strokeStyle =
              getComputedStyle(document.documentElement)
                .getPropertyValue('--accent-primary')
                .trim() || '#c2410c';
            g.beginPath();
            const slice = canvas.width / data.length;
            let x = 0;
            for (let i = 0; i < data.length; i++) {
              const v = data[i] / 128.0;
              const y = (v * canvas.height) / 2;
              if (i === 0) g.moveTo(x, y);
              else g.lineTo(x, y);
              x += slice;
            }
            g.stroke();
          }
        }
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recordStartRef.current = Date.now();
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => undefined);
        stopBrowserSrRef.current?.();
        stopBrowserSrRef.current = null;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const durationSec = Math.max(0.1, (Date.now() - recordStartRef.current) / 1000);
        try {
          const feat = await analyzeAudioBlob(blob, settings.asrSensitivity);
          setFeatures(feat);
          const matched = matchNearestPhrase(
            feat,
            entries,
            keywordHint || liveTranscript || targetText
          );
          setMatches(matched);
          const topGuess = matched[0]?.entry.headword ?? liveTranscript ?? '';
          const clip: RecordedClip = {
            id: `clip-${Date.now()}`,
            label,
            targetText,
            category: label.startsWith('Dialogue') ? 'dialogue' : 'asr-test',
            mimeType: blob.type,
            durationSec: Number(durationSec.toFixed(2)),
            createdAt: new Date().toISOString(),
            sizeBytes: blob.size,
            transcript: liveTranscript || topGuess,
            blob,
          };
          await saveClip(clip);
          await refreshClips();
        } catch (err) {
          setRecordError(
            err instanceof Error ? err.message : 'Unable to analyze recorded audio.'
          );
        }
      };

      if (settings.asrUseBrowserApi && isBrowserSpeechRecognitionAvailable()) {
        stopBrowserSrRef.current = startBrowserSpeechRecognition(
          (text) => setLiveTranscript(text),
          (err) => setRecordError(`SpeechRecognition note: ${err}`)
        );
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setRecordError(
        'Microphone access was denied or unavailable. Check browser permissions to record offline.'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const playClip = async (clip: RecordedClip) => {
    const blob = await getClipBlob(clip.id);
    if (!blob) return;
    if (activeClipUrl) URL.revokeObjectURL(activeClipUrl);
    const url = URL.createObjectURL(blob);
    setActiveClipUrl(url);
    setActiveClipId(clip.id);
  };

  const removeClip = async (id: string) => {
    await deleteClip(id);
    if (activeClipId === id) {
      if (activeClipUrl) URL.revokeObjectURL(activeClipUrl);
      setActiveClipUrl(null);
      setActiveClipId(null);
    }
    await refreshClips();
  };

  const activeDialogue = VOICE_DIALOGUES[dialogueIdx] ?? VOICE_DIALOGUES[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--ink-primary)]">
          Offline Speech &amp; Conversation Studio
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Custom Runyankore–Rukiga G2P formant synthesizer, offline microphone ASR studio,
          local IndexedDB clip archive, and interactive voice dialogues.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-color)] pb-3">
        {[
          { id: 'tts' as const, label: 'TTS & G2P Synthesizer', icon: Volume2 },
          { id: 'asr' as const, label: `Offline ASR (${clips.length} clips)`, icon: Mic },
          {
            id: 'dialogues' as const,
            label: `Voice Conversations (${VOICE_DIALOGUES.length})`,
            icon: MessageCircle,
          },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                subTab === t.id
                  ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                  : 'surface-subtle text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'tts' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="surface-card space-y-4 rounded-2xl p-5 lg:col-span-7">
            <label className="block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Runyankore–Rukiga Input Text
              </span>
              <textarea
                rows={4}
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                placeholder="Enter Runyankore–Rukiga text to synthesize..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-3.5 text-base text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleSpeak(ttsText)}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                {speaking ? (
                  <>
                    <Square className="h-4 w-4" /> Stop Audio
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" /> Synthesize &amp; Speak
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExportWav()}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {exporting ? 'Rendering WAV...' : 'Download WAV'}
              </button>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                Quick Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {TTS_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setTtsText(p)}
                    className="surface-subtle rounded-lg px-3 py-1.5 text-xs text-[var(--ink-primary)] hover:border-[var(--accent-primary)]"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Formant & Syllable Visualization */}
            <div className="space-y-3 border-t border-[var(--border-color)] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                G2P Syllables &amp; Formant Profile (F1 / F2 / F3)
              </h3>
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {analyses.map((a, idx) => (
                  <div
                    key={`${a.word}-${idx}`}
                    className="surface-subtle space-y-2 rounded-xl p-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {a.word}
                      </span>
                      <span className="font-mono-code text-xs text-[var(--accent-secondary)]">
                        /{a.ipa}/ · {a.syllables.join(' · ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {a.tokens.map((t, ti) => (
                        <div
                          key={`${t.grapheme}-${ti}`}
                          title={t.ruleNote}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-mono-code ${
                            t.kind === 'vowel-long'
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : t.kind === 'diphthong'
                                ? 'border-[var(--accent-tertiary)] text-[var(--accent-tertiary)]'
                                : 'border-[var(--border-color)] text-[var(--ink-primary)]'
                          }`}
                        >
                          <div>
                            {t.grapheme} ({t.ipa})
                          </div>
                          {t.f1 && t.f2 && (
                            <div className="mt-1 flex items-end gap-0.5">
                              <span
                                className="inline-block w-1.5 rounded-t bg-[var(--accent-primary)]"
                                style={{ height: `${Math.min(18, Math.max(4, t.f1 / 55))}px` }}
                              />
                              <span
                                className="inline-block w-1.5 rounded-t bg-[var(--accent-secondary)]"
                                style={{ height: `${Math.min(18, Math.max(4, t.f2 / 145))}px` }}
                              />
                              {t.f3 && (
                                <span
                                  className="inline-block w-1.5 rounded-t bg-[var(--accent-tertiary)]"
                                  style={{
                                    height: `${Math.min(18, Math.max(4, t.f3 / 210))}px`,
                                  }}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Voice Engine Controls */}
          <div className="surface-card space-y-4 rounded-2xl p-5 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Formant Voice Controls
            </h2>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Voice Profile
              <select
                value={settings.ttsVoiceProfile}
                onChange={(e) =>
                  onUpdateSettings({
                    ttsVoiceProfile: e.target.value as AppSettings['ttsVoiceProfile'],
                  })
                }
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]"
              >
                <option value="narrator">Narrator (balanced)</option>
                <option value="elder">Elder (warm low formant)</option>
                <option value="teacher">Teacher (clear articulation)</option>
                <option value="bright">Bright (higher register)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Speaking Speed: {settings.ttsSpeed.toFixed(2)}×
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={settings.ttsSpeed}
                onChange={(e) =>
                  onUpdateSettings({ ttsSpeed: parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Pitch Multiplier: {settings.ttsPitch.toFixed(2)}×
              <input
                type="range"
                min={0.65}
                max={1.5}
                step={0.05}
                value={settings.ttsPitch}
                onChange={(e) =>
                  onUpdateSettings({ ttsPitch: parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block space-y-1 text-xs font-medium text-[var(--ink-secondary)]">
              Long Vowel Duration Contrast: {settings.ttsVowelContrast.toFixed(1)}×
              <input
                type="range"
                min={1.2}
                max={2.6}
                step={0.1}
                value={settings.ttsVowelContrast}
                onChange={(e) =>
                  onUpdateSettings({ ttsVowelContrast: parseFloat(e.target.value) })
                }
                className="w-full accent-[var(--accent-secondary)]"
              />
            </label>

            <label className="flex items-center gap-2.5 pt-2 text-xs text-[var(--ink-secondary)]">
              <input
                type="checkbox"
                checked={settings.ttsFallbackWebSpeech}
                onChange={(e) =>
                  onUpdateSettings({ ttsFallbackWebSpeech: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--accent-primary)]"
              />
              Allow optional browser Web Speech fallback
            </label>

            <div className="surface-subtle rounded-xl p-3.5 text-xs leading-relaxed text-[var(--ink-muted)]">
              This engine synthesizes Runyankore–Rukiga phonology directly via Web Audio
              formant filtering (short vs. doubled vowel duration, diphthongs ai/ei/oi,
              palatalized ky/gy, nasal assimilation, and question rise intonation). Zero
              cloud APIs required.
            </div>
          </div>
        </div>
      )}

      {subTab === 'asr' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="surface-card space-y-4 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                    Microphone Capture &amp; Acoustic Matcher
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Records locally to IndexedDB, measures RMS/ZCR/pitch/syllables, and
                    ranks nearest Runyankore–Rukiga dictionary entries.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    recording ? stopRecording() : void startRecording('ASR Capture')
                  }
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm ${
                    recording ? 'bg-rose-600 hover:bg-rose-700' : 'btn-primary'
                  }`}
                >
                  {recording ? (
                    <>
                      <Square className="h-4 w-4" /> Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4" /> Record Audio
                    </>
                  )}
                </button>
              </div>

              <canvas
                ref={canvasRef}
                width={640}
                height={110}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={keywordHint}
                  onChange={(e) => setKeywordHint(e.target.value)}
                  placeholder="Optional phonetic hint (e.g. oraire)"
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
                />
                <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={settings.asrUseBrowserApi}
                    onChange={(e) =>
                      onUpdateSettings({ asrUseBrowserApi: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--accent-primary)]"
                  />
                  Enable browser SpeechRecognition hint (optional)
                </label>
              </div>

              {recordError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {recordError}
                </div>
              )}

              {liveTranscript && (
                <div className="surface-subtle rounded-xl p-3 text-sm">
                  <span className="text-xs font-semibold text-[var(--accent-primary)]">
                    Browser Speech Hint:{' '}
                  </span>
                  {liveTranscript}
                </div>
              )}

              {features && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="text-xs text-[var(--ink-muted)]">Duration</div>
                    <div className="font-mono-code text-base font-bold">
                      {features.durationSec.toFixed(2)}s
                    </div>
                  </div>
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="text-xs text-[var(--ink-muted)]">Est. Syllables</div>
                    <div className="font-mono-code text-base font-bold">
                      {features.syllableCountEstimate}
                    </div>
                  </div>
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="text-xs text-[var(--ink-muted)]">Est. Pitch</div>
                    <div className="font-mono-code text-base font-bold">
                      {Math.round(features.pitchHzEstimate)} Hz
                    </div>
                  </div>
                  <div className="surface-subtle rounded-xl p-3">
                    <div className="text-xs text-[var(--ink-muted)]">RMS Energy</div>
                    <div className="font-mono-code text-base font-bold">
                      {features.rmsAvg.toFixed(3)}
                    </div>
                  </div>
                </div>
              )}

              {matches.length > 0 && (
                <div className="space-y-2 border-t border-[var(--border-color)] pt-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                    Nearest Local Dictionary Matches
                  </h3>
                  <div className="space-y-2">
                    {matches.map((m) => (
                      <div
                        key={String(m.entry.id)}
                        className="surface-subtle flex items-center justify-between gap-3 rounded-xl p-3"
                      >
                        <div>
                          <div className="font-semibold text-[var(--ink-primary)]">
                            {m.entry.headword}{' '}
                            <span className="text-xs font-normal text-[var(--ink-muted)]">
                              — {m.entry.english}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--ink-muted)]">{m.reason}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void speakRunyankore(m.entry.headword, settings)}
                          className="btn-secondary rounded-lg p-2"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Saved Clips */}
            <div className="surface-card space-y-3 rounded-2xl p-5">
              <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                Local Audio Archive (IndexedDB)
              </h2>
              {activeClipUrl && (
                <audio controls src={activeClipUrl} className="w-full" autoPlay />
              )}
              {clips.length === 0 ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  No saved recordings yet. Record above to build your offline native-speaker
                  reference bank.
                </p>
              ) : (
                <div className="space-y-2">
                  {clips.map((c) => (
                    <div
                      key={c.id}
                      className="surface-subtle flex flex-wrap items-center justify-between gap-3 rounded-xl p-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--ink-primary)]">
                          {c.label}
                          {c.targetText ? ` · ${c.targetText}` : ''}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {c.durationSec}s · {(c.sizeBytes / 1024).toFixed(1)} KB ·{' '}
                          {new Date(c.createdAt).toLocaleString()}
                          {c.transcript ? ` · “${c.transcript}”` : ''}
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void playClip(c)}
                          className="btn-secondary rounded-lg p-2"
                          aria-label="Play clip"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void removeClip(c.id)}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-600 dark:text-rose-300"
                          aria-label="Delete clip"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Android / On-Device Model Specs */}
          <div className="surface-card space-y-4 rounded-2xl p-5 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-tertiary)]">
              <Cpu className="h-4 w-4" />
              On-Device Android Model Notes
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Dedicated Runyankore–Rukiga ASR &amp; TTS Targets
            </h2>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Large multilingual models are intentionally NOT downloaded into this web
              bundle so the app stays instant and fully offline. Below are the reference
              models documented for optional Android APK native integration:
            </p>
            <div className="space-y-3">
              {ANDROID_ASR_SPECS.map((spec) => (
                <div
                  key={spec.name}
                  className="surface-subtle space-y-1.5 rounded-xl p-3.5 text-xs"
                >
                  <div className="font-display text-sm font-bold text-[var(--ink-primary)]">
                    {spec.name}
                  </div>
                  <div className="text-[var(--ink-secondary)]">
                    Role: <span className="font-mono-code">{spec.role}</span> ·{' '}
                    Status: {spec.status}
                  </div>
                  <p className="text-[var(--ink-muted)]">{spec.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'dialogues' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {VOICE_DIALOGUES.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDialogueIdx(idx)}
                className={`surface-card w-full rounded-xl p-4 text-left transition ${
                  idx === dialogueIdx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'hover:border-[var(--accent-primary)]'
                }`}
              >
                <div className="font-display text-base font-bold text-[var(--ink-primary)]">
                  {d.title}
                </div>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{d.context}</p>
                <p className="mt-1 text-[11px] font-medium text-[var(--accent-primary)]">
                  {d.dialect} · {d.lines.length} turns
                </p>
              </button>
            ))}
          </div>

          <div className="surface-card space-y-4 rounded-2xl p-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                  {activeDialogue.title}
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {activeDialogue.context}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleSpeak(activeDialogue.lines.map((l) => l.rk).join('. '))
                }
                className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Volume2 className="h-3.5 w-3.5" /> Play Full Dialogue
              </button>
            </div>

            <div className="space-y-3">
              {activeDialogue.lines.map((line, i) => (
                <div
                  key={`${line.speaker}-${i}`}
                  className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    line.speaker === 'A'
                      ? 'border-[var(--border-color)] bg-[var(--bg-subtle)]'
                      : 'border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      {line.role}
                    </div>
                    <p className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                      {line.rk}
                    </p>
                    <p className="text-sm text-[var(--ink-secondary)]">{line.en}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSpeak(line.rk)}
                      className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Hear
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubTab('asr');
                        void startRecording(`Dialogue: ${activeDialogue.title}`, line.rk);
                      }}
                      className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Mic className="h-3.5 w-3.5" /> Practice
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
