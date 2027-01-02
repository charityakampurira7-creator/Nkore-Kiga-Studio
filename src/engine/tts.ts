import { analyzeText } from './g2p';
import {
  bucketSpeed,
  getCachedTtsAudio,
  getCachedTtsAudioAnySpeed,
  makeTtsCacheKey,
  saveCachedTtsAudio,
} from './ttsCache';
import type { AppSettings, DialectMode } from '../types';

export type VoiceSource = 'ai-cache' | 'ai-live' | 'native-offline' | 'device-fallback' | 'error';

export interface SpeakResult {
  ok: boolean;
  source: VoiceSource;
  voice?: string;
  pronunciationGuide: string;
  error?: string;
}

interface NkoreNativeSpeechBridge {
  isAvailable: () => boolean;
  isTtsReady: () => boolean;
  speak: (
    utteranceId: string,
    text: string,
    rate: number,
    pitch: number,
    preferLang: string
  ) => boolean;
  stopSpeaking: () => void;
  isSpeaking: () => boolean;
  getVoiceLocale?: () => string;
  getVoiceInfo?: () => string;
  openTtsSettings?: () => void;
  startListening?: (lang: string, preferOffline: boolean) => boolean;
  stopListening?: () => void;
  isSpeechRecognitionAvailable?: () => boolean;
}

declare global {
  interface Window {
    NkoreNativeSpeech?: NkoreNativeSpeechBridge;
    __onNativeTtsDone?: (utteranceId: string) => void;
    __onNativeTtsError?: (utteranceId: string, message: string) => void;
    __onNativeSttResult?: (text: string, isFinal: boolean) => void;
    __onNativeSttError?: (message: string) => void;
    __onNativeSttEnd?: () => void;
    Capacitor?: { isNativePlatform?: () => boolean };
  }
}

export function isNativeAndroidSpeechAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.NkoreNativeSpeech?.isAvailable?.());
  } catch {
    return false;
  }
}

export function isCapacitorNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNativeAndroidSpeechAvailable()) return true;
  if (window.location?.protocol === 'capacitor:') return true;
  try {
    return Boolean(window.Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function openAndroidTtsSettings(): void {
  try {
    window.NkoreNativeSpeech?.openTtsSettings?.();
  } catch {
    // Ignore on non-Android environments
  }
}

export const VOICE_PERSONAS: Record<
  AppSettings['ttsVoiceProfile'],
  { voice: string; label: string; description: string }
> = {
  narrator: {
    voice: 'Kore',
    label: 'Narrator (Kore)',
    description: 'Balanced, clear Runyankore–Rukiga reading voice',
  },
  elder: {
    voice: 'Charon',
    label: 'Elder (Charon)',
    description: 'Warm, grounded voice for proverbs and folktales',
  },
  teacher: {
    voice: 'Zephyr',
    label: 'Teacher (Zephyr)',
    description: 'Crisp, measured articulation for lessons and drills',
  },
  bright: {
    voice: 'Puck',
    label: 'Bright (Puck)',
    description: 'Lively, expressive voice for songs and children’s riddles',
  },
};

const TTS_FETCH_TIMEOUT_MS = 25000;
const STATUS_FETCH_TIMEOUT_MS = 4000;

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbort: AbortController | null = null;
let activeOnDone: (() => void) | null = null;
let speakingFlag = false;

function runDoneOnce() {
  const cb = activeOnDone;
  activeOnDone = null;
  speakingFlag = false;
  if (cb) {
    try {
      cb();
    } catch {
      // Ignore callback errors
    }
  }
}

function cleanupAudioElement() {
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.removeAttribute('src');
      activeAudio.load();
    } catch {
      // Ignore cleanup errors
    }
    activeAudio = null;
  }
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrl = null;
  }
}

export function isSpeaking(): boolean {
  if (isNativeAndroidSpeechAvailable()) {
    try {
      if (window.NkoreNativeSpeech?.isSpeaking?.()) return true;
    } catch {
      // Fall back to speakingFlag
    }
  }
  return speakingFlag;
}

export function stopSpeaking(): void {
  if (activeAbort) {
    try {
      activeAbort.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbort = null;
  }
  cleanupAudioElement();
  if (isNativeAndroidSpeechAvailable()) {
    try {
      window.NkoreNativeSpeech?.stopSpeaking?.();
    } catch {
      // Ignore native stop errors
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }
  runDoneOnce();
}

function mapDialect(dialect: DialectMode): 'runyankore' | 'rukiga' {
  return dialect === 'rukiga' ? 'rukiga' : 'runyankore';
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function cleanWordGuide(rawGuide: string): string {
  return rawGuide
    .replace(/[-–—]/g, '')
    .replace(/bh/gi, (m) => (m[0] === 'B' ? 'B' : 'b'))
    .replace(/zh/gi, (m) => (m[0] === 'Z' ? 'J' : 'j'))
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildPhoneticSpeechText(text: string, dialect: DialectMode): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const analyses = analyzeText(trimmed, dialect);
  if (!analyses.length) return trimmed;

  // Preserve sentence punctuation so speech rhythm and question intonation remain natural
  const tokenRegex = /[A-Za-z’']+|[?!.,;:—–-]+/g;
  const rawTokens = trimmed.match(tokenRegex);
  if (!rawTokens) {
    return analyses.map((w) => cleanWordGuide(w.pronunciationGuide)).join(' ');
  }

  let wordIdx = 0;
  const rebuilt: string[] = [];
  for (const tok of rawTokens) {
    if (/^[?!.,;:—–-]+$/.test(tok)) {
      if (rebuilt.length > 0) {
        rebuilt[rebuilt.length - 1] += tok;
      }
      continue;
    }
    const analysis = analyses[wordIdx++];
    const cleaned = analysis ? cleanWordGuide(analysis.pronunciationGuide) : tok;
    rebuilt.push(cleaned || tok);
  }
  return rebuilt.join(' ').trim();
}

export async function checkAiVoiceStatus(): Promise<{ available: boolean; model?: string }> {
  if (isCapacitorNativeApp()) {
    return { available: false };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { available: false };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STATUS_FETCH_TIMEOUT_MS);
  try {
    const res = await fetch('/api/tts/status', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) return { available: false };
    const data = (await res.json()) as { available?: boolean; model?: string };
    return { available: Boolean(data.available), model: data.model };
  } catch {
    return { available: false };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAiTtsWav(
  text: string,
  settings: AppSettings,
  pronunciationGuide: string,
  externalSignal?: AbortSignal
): Promise<{ blob: Blob; voice: string; model: string; speedBucket: number }> {
  const dialect = mapDialect(settings.dialect);
  const speed = bucketSpeed(settings.ttsSpeed);
  const voiceProfile = settings.ttsVoiceProfile;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TTS_FETCH_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        dialect,
        voiceProfile,
        speed,
        pronunciationGuide,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      let message = `Voice server returned ${res.status}`;
      try {
        const errBody = (await res.json()) as { error?: string };
        if (errBody?.error) message = errBody.error;
      } catch {
        // Keep generic message
      }
      throw new Error(message);
    }

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('audio')) {
      throw new Error('Unexpected response format from AI voice server.');
    }

    const blob = await res.blob();
    if (blob.size < 44) {
      throw new Error('Received empty audio from AI voice server.');
    }

    const voice =
      res.headers.get('x-tts-voice') ?? VOICE_PERSONAS[voiceProfile]?.voice ?? 'Kore';
    const model = res.headers.get('x-tts-model') ?? 'gemini-3.8-flash-lite-tts';
    return { blob, voice, model, speedBucket: speed };
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function playBlob(
  blob: Blob,
  playbackRate: number,
  onDone?: () => void
): Promise<boolean> {
  return new Promise((resolve) => {
    cleanupAudioElement();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = clamp(playbackRate, 0.7, 1.4);

    activeObjectUrl = url;
    activeAudio = audio;
    activeOnDone = onDone ?? null;
    speakingFlag = true;

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      cleanupAudioElement();
      runDoneOnce();
      resolve(ok);
    };

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    audio.play().catch(() => {
      finish(false);
    });
  });
}

function pickClearestDeviceVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredLangs = ['sw', 'en-ke', 'en-ug', 'en-ng', 'en-za', 'en-gb', 'en-us'];

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of voices) {
    const lang = (v.lang || '').toLowerCase();
    let score = 0;

    const exactIdx = preferredLangs.indexOf(lang);
    if (exactIdx !== -1) {
      score += 100 - exactIdx * 10;
    } else if (lang.startsWith('sw')) {
      score += 95;
    } else if (lang.startsWith('en')) {
      score += 25;
    }

    if (v.localService) {
      score += 12;
    }
    if (/natural|neural|enhanced|google/i.test(v.name)) {
      score += 8;
    }

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  return best ?? voices[0];
}

function speakWithDeviceFallback(
  phoneticText: string,
  settings: AppSettings,
  onDone?: () => void
): Promise<SpeakResult> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve({
      ok: false,
      source: 'error',
      pronunciationGuide: phoneticText,
      error: 'No AI voice connection or device speech engine is available right now.',
    });
  }

  return new Promise((resolve) => {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }

    const utterance = new SpeechSynthesisUtterance(phoneticText);
    const chosenVoice = pickClearestDeviceVoice();
    if (chosenVoice) {
      utterance.voice = chosenVoice;
      utterance.lang = chosenVoice.lang;
    } else {
      utterance.lang = 'en-GB';
    }
    utterance.rate = clamp(settings.ttsSpeed * 0.92, 0.72, 1.35);
    utterance.pitch = clamp(settings.ttsPitch, 0.75, 1.25);

    activeOnDone = onDone ?? null;
    speakingFlag = true;

    let settled = false;
    const finish = (ok: boolean, error?: string) => {
      if (settled) return;
      settled = true;
      runDoneOnce();
      if (ok) {
        resolve({
          ok: true,
          source: 'device-fallback',
          voice: chosenVoice?.name || 'Device Voice',
          pronunciationGuide: phoneticText,
        });
      } else {
        resolve({
          ok: false,
          source: 'error',
          pronunciationGuide: phoneticText,
          error: error ?? 'Device voice playback failed.',
        });
      }
    };

    utterance.onend = () => finish(true);
    utterance.onerror = () => finish(false, 'Device voice could not read this phrase.');

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish(false, 'Device voice engine is unavailable on this browser.');
    }
  });
}

function speakWithNativeAndroid(
  rawText: string,
  pronunciationGuide: string,
  settings: AppSettings,
  onDone?: () => void
): Promise<SpeakResult> {
  const bridge = window.NkoreNativeSpeech;
  if (!bridge || !bridge.speak) {
    return Promise.resolve({
      ok: false,
      source: 'error',
      pronunciationGuide,
      error: 'Native Android offline speech engine is unavailable.',
    });
  }

  return new Promise((resolve) => {
    const utteranceId = `nk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let voiceLocale = '';
    try {
      voiceLocale = (bridge.getVoiceLocale?.() ?? '').toLowerCase();
    } catch {
      voiceLocale = '';
    }

    // Swahili Android voices share Bantu 5-vowel phonology; English voices read our G2P cue more clearly.
    const speechText = voiceLocale.startsWith('sw') ? rawText : pronunciationGuide || rawText;
    const rate = clamp(settings.ttsSpeed * 0.94, 0.65, 1.5);
    const pitch = clamp(settings.ttsPitch, 0.7, 1.3);

    activeOnDone = onDone ?? null;
    speakingFlag = true;

    let settled = false;
    const finish = (ok: boolean, error?: string) => {
      if (settled) return;
      settled = true;
      runDoneOnce();
      if (ok) {
        resolve({
          ok: true,
          source: 'native-offline',
          voice: bridge.getVoiceInfo?.() || `Android Offline Voice (${voiceLocale || 'default'})`,
          pronunciationGuide,
        });
      } else {
        resolve({
          ok: false,
          source: 'error',
          pronunciationGuide,
          error:
            error ??
            'Android Text-to-Speech could not play audio. Tap Voice Settings to verify an offline voice is enabled.',
        });
      }
    };

    window.__onNativeTtsDone = (doneId: string) => {
      if (doneId === utteranceId) {
        finish(true);
      }
    };
    window.__onNativeTtsError = (errId: string, msg: string) => {
      if (!errId || errId === utteranceId) {
        finish(false, msg);
      }
    };

    try {
      const started = bridge.speak(utteranceId, speechText, rate, pitch, 'sw-KE');
      if (!started) {
        finish(
          false,
          'Android Text-to-Speech is not ready yet. Please tap again or check Settings > Text-to-Speech.'
        );
      }
    } catch {
      finish(false, 'Android Text-to-Speech encountered an unexpected error.');
    }
  });
}

export async function speakRunyankore(
  text: string,
  settings: AppSettings,
  onDone?: () => void
): Promise<SpeakResult> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, source: 'error', pronunciationGuide: '', error: 'Enter text to read.' };
  }

  stopSpeaking();

  const dialect = mapDialect(settings.dialect);
  const speed = bucketSpeed(settings.ttsSpeed);
  const voiceProfile = settings.ttsVoiceProfile;
  const pronunciationGuide = buildPhoneticSpeechText(trimmed, settings.dialect);
  const exactKey = makeTtsCacheKey(trimmed, dialect, voiceProfile, speed);

  // 1. Offline-first IndexedDB lookup (exact speed bucket, then any speed bucket)
  const exactHit = await getCachedTtsAudio(exactKey);
  if (exactHit && exactHit.blob.size >= 44) {
    const played = await playBlob(exactHit.blob, 1, onDone);
    if (played) {
      return {
        ok: true,
        source: 'ai-cache',
        voice: exactHit.voice,
        pronunciationGuide,
      };
    }
  }

  const anyHit = await getCachedTtsAudioAnySpeed(trimmed, dialect, voiceProfile);
  if (anyHit && anyHit.blob.size >= 44) {
    const rate = anyHit.speedBucket > 0 ? clamp(settings.ttsSpeed / anyHit.speedBucket, 0.7, 1.4) : 1;
    const played = await playBlob(anyHit.blob, rate, onDone);
    if (played) {
      return {
        ok: true,
        source: 'ai-cache',
        voice: anyHit.voice,
        pronunciationGuide,
      };
    }
  }

  // 1b. Standalone Android APK: speak IMMEDIATELY with native offline Android TextToSpeech
  if (isNativeAndroidSpeechAvailable()) {
    return speakWithNativeAndroid(trimmed, pronunciationGuide, settings, onDone);
  }

  // 2. Live AI voice generation + persistent IndexedDB caching (browser / server preview)
  let fetchError: string | undefined;
  const online =
    !isCapacitorNativeApp() &&
    (typeof navigator === 'undefined' || navigator.onLine !== false);
  if (online) {
    const abortController = new AbortController();
    activeAbort = abortController;
    speakingFlag = true;
    activeOnDone = onDone ?? null;

    try {
      const { blob, voice, model, speedBucket } = await fetchAiTtsWav(
        trimmed,
        settings,
        pronunciationGuide,
        abortController.signal
      );

      // Persist in IndexedDB so this phrase replays 100% offline next time
      void saveCachedTtsAudio({
        key: exactKey,
        text: trimmed,
        dialect,
        voiceProfile,
        voice,
        model,
        speedBucket,
        blob,
      });

      if (abortController.signal.aborted) {
        return {
          ok: false,
          source: 'error',
          pronunciationGuide,
          error: 'Playback cancelled.',
        };
      }

      activeAbort = null;
      const played = await playBlob(blob, 1, onDone);
      if (played) {
        return {
          ok: true,
          source: 'ai-live',
          voice,
          pronunciationGuide,
        };
      }
      fetchError = 'Generated audio could not be played by this browser.';
    } catch (err) {
      activeAbort = null;
      if (err instanceof DOMException && err.name === 'AbortError') {
        runDoneOnce();
        return {
          ok: false,
          source: 'error',
          pronunciationGuide,
          error: 'Playback cancelled.',
        };
      }
      fetchError =
        err instanceof Error
          ? err.message
          : 'Could not reach the Runyankore–Rukiga AI voice service.';
    }
  } else {
    fetchError = 'You are offline and this phrase is not saved in your offline voice cache yet.';
  }

  // 3. Clean G2P-guided device voice fallback (NEVER raw sawtooth/static noise)
  if (settings.ttsFallbackWebSpeech) {
    return speakWithDeviceFallback(pronunciationGuide, settings, onDone);
  }

  runDoneOnce();
  return {
    ok: false,
    source: 'error',
    pronunciationGuide,
    error: fetchError ?? 'AI voice unavailable. Enable device voice fallback for offline uncached phrases.',
  };
}

export async function exportWav(text: string, settings: AppSettings): Promise<Blob> {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('Enter Runyankore or Rukiga text before exporting WAV audio.');
  }

  const dialect = mapDialect(settings.dialect);
  const speed = bucketSpeed(settings.ttsSpeed);
  const voiceProfile = settings.ttsVoiceProfile;
  const exactKey = makeTtsCacheKey(trimmed, dialect, voiceProfile, speed);

  const exactHit = await getCachedTtsAudio(exactKey);
  if (exactHit && exactHit.blob.size >= 44) {
    return exactHit.blob;
  }

  const anyHit = await getCachedTtsAudioAnySpeed(trimmed, dialect, voiceProfile);
  if (anyHit && anyHit.blob.size >= 44) {
    return anyHit.blob;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error(
      'You are offline and this phrase has no cached AI voice audio yet. Connect once to generate and save it.'
    );
  }

  const pronunciationGuide = buildPhoneticSpeechText(trimmed, settings.dialect);
  const { blob, voice, model, speedBucket } = await fetchAiTtsWav(
    trimmed,
    settings,
    pronunciationGuide
  );

  await saveCachedTtsAudio({
    key: exactKey,
    text: trimmed,
    dialect,
    voiceProfile,
    voice,
    model,
    speedBucket,
    blob,
  });

  return blob;
}

export async function precacheTtsPhrases(
  phrases: string[],
  settings: AppSettings,
  onProgress?: (done: number, total: number, current: string) => void
): Promise<{ cached: number; skipped: number; failed: number }> {
  const dialect = mapDialect(settings.dialect);
  const speed = bucketSpeed(settings.ttsSpeed);
  const voiceProfile = settings.ttsVoiceProfile;

  const unique = Array.from(
    new Set(phrases.map((p) => p.trim()).filter(Boolean))
  );

  let cached = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < unique.length; i++) {
    const phrase = unique[i];
    onProgress?.(i, unique.length, phrase);

    const key = makeTtsCacheKey(phrase, dialect, voiceProfile, speed);
    const existing = await getCachedTtsAudio(key);
    if (existing && existing.blob.size >= 44) {
      skipped++;
      continue;
    }

    try {
      const pronunciationGuide = buildPhoneticSpeechText(phrase, settings.dialect);
      const { blob, voice, model, speedBucket } = await fetchAiTtsWav(
        phrase,
        settings,
        pronunciationGuide
      );
      await saveCachedTtsAudio({
        key,
        text: phrase,
        dialect,
        voiceProfile,
        voice,
        model,
        speedBucket,
        blob,
      });
      cached++;
    } catch {
      failed++;
    }
  }

  onProgress?.(unique.length, unique.length, '');
  return { cached, skipped, failed };
}
