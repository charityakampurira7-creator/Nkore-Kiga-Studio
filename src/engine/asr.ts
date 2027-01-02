import { DictionaryEntry } from '../types';
import { analyzeText } from './g2p';

export interface AcousticFeatures {
  durationSec: number;
  rmsAvg: number;
  zcrAvg: number;
  pitchHzEstimate: number;
  syllableCountEstimate: number;
  peakCount: number;
}

export interface PhraseMatch {
  entry: DictionaryEntry;
  score: number;
  reason: string;
}

export const ANDROID_ASR_SPECS = [
  {
    name: 'Sunflower ASR 51',
    role: 'Ugandan multilingual offline speech-to-text',
    status: 'Recommended for Android APK (not downloaded in browser)',
    notes:
      'Designed specifically for Ugandan languages including Runyankore–Rukiga. Package quantized ONNX/GGML weights in the native Android wrapper for on-device recognition.',
  },
  {
    name: 'Whisper large-v3 SALT',
    role: 'High-accuracy East African fine-tuned ASR',
    status: 'Server / high-RAM Android target (not downloaded in browser)',
    notes:
      'Large multilingual model fine-tuned on SALT speech data. Use on desktop/server or quantized int4/int8 for evaluation against local native recordings.',
  },
  {
    name: 'Sunflower Pocket TTS 6L',
    role: 'Compact neural TTS for Ugandan languages',
    status: 'Future native APK upgrade (not downloaded in browser)',
    notes:
      'Can replace formant synthesis inside the Android APK once licensed/exported locally without bloating web PWA storage.',
  },
  {
    name: 'Spark TTS SALT',
    role: 'Optional native voice cloning research target',
    status: 'Research reference (no native speakers bundled)',
    notes:
      'Collect native Banyankole and Bakiga consent recordings in the Speech Studio before attempting local adaptation or WER/CER benchmarking.',
  },
];

/**
 * Estimates syllable peaks, RMS energy, ZCR, and fundamental frequency from PCM samples.
 */
export function extractAcousticFeatures(
  samples: Float32Array,
  sampleRate: number,
  sensitivity = 0.5
): AcousticFeatures {
  if (samples.length === 0) {
    return {
      durationSec: 0,
      rmsAvg: 0,
      zcrAvg: 0,
      pitchHzEstimate: 0,
      syllableCountEstimate: 0,
      peakCount: 0,
    };
  }

  let sumSq = 0;
  let zeroCrossings = 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    sumSq += s * s;
    if (i > 0 && (samples[i - 1] >= 0) !== (s >= 0)) {
      zeroCrossings += 1;
    }
  }
  const rmsAvg = Math.sqrt(sumSq / samples.length);
  const zcrAvg = zeroCrossings / samples.length;
  const durationSec = samples.length / sampleRate;

  // Frame-level energy envelope for syllable-peak counting (~25ms windows)
  const hop = Math.max(256, Math.floor(sampleRate * 0.025));
  const energies: number[] = [];
  for (let i = 0; i < samples.length; i += hop) {
    let e = 0;
    const end = Math.min(samples.length, i + hop);
    for (let j = i; j < end; j++) e += samples[j] * samples[j];
    energies.push(Math.sqrt(e / Math.max(1, end - i)));
  }

  const maxE = Math.max(...energies, 0.001);
  const threshold = maxE * (0.36 - (sensitivity - 0.5) * 0.25);
  let peaks = 0;
  let inPeak = false;
  for (let i = 0; i < energies.length; i++) {
    if (!inPeak && energies[i] > threshold) {
      peaks += 1;
      inPeak = true;
    } else if (inPeak && energies[i] < threshold * 0.65) {
      inPeak = false;
    }
  }

  // Autocorrelation pitch estimate on middle voiced window
  const midStart = Math.max(0, Math.floor(samples.length * 0.3));
  const winLen = Math.min(2048, samples.length - midStart);
  let pitchHzEstimate = 0;
  if (winLen >= 512) {
    const minLag = Math.floor(sampleRate / 340);
    const maxLag = Math.floor(sampleRate / 75);
    let bestCorr = 0;
    let bestLag = 0;
    for (let lag = minLag; lag <= Math.min(maxLag, winLen - 1); lag++) {
      let corr = 0;
      for (let i = 0; i < winLen - lag; i++) {
        corr += samples[midStart + i] * samples[midStart + i + lag];
      }
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }
    if (bestLag > 0) {
      pitchHzEstimate = Math.round(sampleRate / bestLag);
    }
  }

  return {
    durationSec: Number(durationSec.toFixed(2)),
    rmsAvg: Number(rmsAvg.toFixed(4)),
    zcrAvg: Number(zcrAvg.toFixed(4)),
    pitchHzEstimate,
    syllableCountEstimate: Math.max(1, peaks),
    peakCount: peaks,
  };
}

export async function analyzeAudioBlob(
  blob: Blob,
  sensitivity = 0.5
): Promise<AcousticFeatures> {
  try {
    const arrayBuf = await blob.arrayBuffer();
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtor();
    const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
    const samples = decoded.getChannelData(0);
    const features = extractAcousticFeatures(samples, decoded.sampleRate, sensitivity);
    await ctx.close();
    return features;
  } catch {
    return {
      durationSec: 0,
      rmsAvg: 0,
      zcrAvg: 0,
      pitchHzEstimate: 0,
      syllableCountEstimate: 0,
      peakCount: 0,
    };
  }
}

/**
 * Matches an offline recording against local dictionary entries using syllable count,
 * duration pacing, and optional rough transcript keyword overlap.
 */
export function matchNearestPhrase(
  features: AcousticFeatures,
  entries: DictionaryEntry[],
  keywordHint = ''
): PhraseMatch[] {
  const hint = keywordHint.trim().toLowerCase();
  const estSyllables = Math.max(1, features.syllableCountEstimate);
  const scored: PhraseMatch[] = [];

  for (const entry of entries) {
    const words = analyzeText(entry.headword);
    const entrySyllables = Math.max(
      1,
      words.reduce((acc, w) => acc + Math.max(1, w.syllables.length), 0)
    );
    const diff = Math.abs(entrySyllables - estSyllables);
    let score = Math.max(0, 100 - diff * 18);

    const reasons: string[] = [];
    if (diff === 0) reasons.push(`Exact ${entrySyllables}-syllable rhythm match`);
    else if (diff === 1) reasons.push(`Close syllable count (${entrySyllables})`);

    if (hint) {
      const hw = entry.headword.toLowerCase();
      const en = entry.english.toLowerCase();
      if (hw.includes(hint) || hint.includes(hw)) {
        score += 45;
        reasons.push('Matched speech hint');
      } else if (en.includes(hint)) {
        score += 30;
        reasons.push('English gloss overlap');
      }
    }

    // Prefer short common conversational/core items when no hint is given
    if (!hint && entry.headword.length <= 16) {
      score += 6;
    }

    if (score >= 46) {
      scored.push({
        entry,
        score: Math.min(100, Math.round(score)),
        reason: reasons.join(' · ') || 'Acoustic length proximity',
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, 6);
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isNativeSpeechRecognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.NkoreNativeSpeech?.isSpeechRecognitionAvailable?.());
  } catch {
    return false;
  }
}

export function startNativeSpeechRecognition(
  onText: (text: string, isFinal?: boolean) => void,
  onError: (msg: string) => void,
  onEnd?: () => void,
  lang = 'en-UG'
): (() => void) | null {
  if (typeof window === 'undefined' || !window.NkoreNativeSpeech?.startListening) {
    onError('Offline Android speech recognition is unavailable on this device.');
    return null;
  }

  window.__onNativeSttResult = (text: string, isFinal: boolean) => {
    onText(text, isFinal);
  };
  window.__onNativeSttError = (msg: string) => {
    onError(msg || 'Speech recognition error');
  };
  window.__onNativeSttEnd = () => {
    onEnd?.();
  };

  try {
    const started = window.NkoreNativeSpeech.startListening(lang, true);
    if (!started) {
      onError('Could not start offline Android speech recognition. Grant microphone permission and try again.');
      return null;
    }
    return () => {
      try {
        window.NkoreNativeSpeech?.stopListening?.();
      } catch {
        // Ignore stop errors
      }
      window.__onNativeSttResult = undefined;
      window.__onNativeSttError = undefined;
      window.__onNativeSttEnd = undefined;
    };
  } catch {
    onError('Could not start offline Android speech recognition.');
    return null;
  }
}

export function isBrowserSpeechRecognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNativeSpeechRecognitionAvailable()) return true;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startBrowserSpeechRecognition(
  onText: (text: string) => void,
  onError: (msg: string) => void
): (() => void) | null {
  if (typeof window === 'undefined') return null;

  // Prefer native offline Android SpeechRecognizer inside the standalone APK
  if (isNativeSpeechRecognitionAvailable()) {
    return startNativeSpeechRecognition((text) => onText(text), onError);
  }

  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onError('Speech recognition is unavailable on this device.');
    return null;
  }

  try {
    const rec = new Ctor();
    rec.lang = 'en-UG';
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      const parts: string[] = [];
      for (let i = 0; i < ev.results.length; i++) {
        parts.push(ev.results[i][0].transcript);
      }
      onText(parts.join(' ').trim());
    };
    rec.onerror = (ev) => onError(ev.error || 'Speech recognition error');
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // Ignore stop error
      }
    };
  } catch {
    onError('Could not start SpeechRecognition.');
    return null;
  }
}
