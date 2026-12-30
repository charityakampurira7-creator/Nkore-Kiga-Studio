import { AppSettings, G2PToken } from '../types';
import { analyzeText, VOWEL_FORMANTS } from './g2p';

let activeCtx: AudioContext | null = null;
let stopTimer: number | null = null;
let activeNodes: AudioNode[] = [];
let speakingFlag = false;

interface VoicePreset {
  baseF0: number;
  formantScale: number;
  breathiness: number;
}

const VOICE_PRESETS: Record<AppSettings['ttsVoiceProfile'], VoicePreset> = {
  elder: { baseF0: 118, formantScale: 0.94, breathiness: 0.08 },
  narrator: { baseF0: 146, formantScale: 1.0, breathiness: 0.05 },
  teacher: { baseF0: 168, formantScale: 1.04, breathiness: 0.04 },
  bright: { baseF0: 205, formantScale: 1.12, breathiness: 0.05 },
};

function getAudioContext(): AudioContext {
  if (!activeCtx || activeCtx.state === 'closed') {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    activeCtx = new AudioCtor();
  }
  return activeCtx;
}

export function isSpeaking(): boolean {
  return speakingFlag;
}

export function stopSpeaking(): void {
  speakingFlag = false;
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  for (const node of activeNodes) {
    try {
      if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
        (node as AudioScheduledSourceNode).stop();
      }
      node.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  }
  activeNodes = [];
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

interface AcousticSegment {
  token: G2PToken;
  start: number;
  duration: number;
  f0Start: number;
  f0End: number;
  isQuestionTail: boolean;
}

function buildSchedule(text: string, settings: AppSettings): {
  segments: AcousticSegment[];
  totalDuration: number;
} {
  const preset = VOICE_PRESETS[settings.ttsVoiceProfile];
  const speed = Math.max(0.5, Math.min(1.8, settings.ttsSpeed || 1));
  const pitchMul = Math.max(0.65, Math.min(1.5, settings.ttsPitch || 1));
  const vowelContrast = Math.max(1.0, Math.min(2.6, settings.ttsVowelContrast || 1.9));
  const isQuestion = text.trim().endsWith('?');
  const baseF0 = preset.baseF0 * pitchMul;

  const words = analyzeText(text, settings.dialect);
  const segments: AcousticSegment[] = [];
  let cursor = 0.04;

  const totalTokens = Math.max(
    1,
    words.reduce((acc, w) => acc + w.tokens.length, 0)
  );
  let seen = 0;

  words.forEach((word, wi) => {
    word.tokens.forEach((token) => {
      const progress = seen / totalTokens;
      seen += 1;

      let baseSec = 0.085;
      if (token.kind === 'vowel-short') {
        baseSec = 0.095;
      } else if (token.kind === 'vowel-long') {
        baseSec = 0.095 * vowelContrast;
      } else if (token.kind === 'diphthong') {
        baseSec = 0.145;
      } else if (token.kind === 'boundary') {
        baseSec = 0.025;
      } else {
        baseSec = 0.068 * token.durationFactor;
      }
      const duration = baseSec / speed;

      // Natural Bantu declarative downdrift or rising question contour
      let f0Start = baseF0 * (1.06 - progress * 0.14);
      let f0End = baseF0 * (1.04 - progress * 0.16);
      const isQuestionTail = isQuestion && progress > 0.72;
      if (isQuestionTail) {
        const tailT = (progress - 0.72) / 0.28;
        f0Start = baseF0 * (0.95 + tailT * 0.22);
        f0End = baseF0 * (1.02 + tailT * 0.34);
      }

      segments.push({
        token,
        start: cursor,
        duration,
        f0Start,
        f0End,
        isQuestionTail,
      });
      cursor += duration;
    });

    if (wi < words.length - 1) {
      cursor += 0.075 / speed;
    }
  });

  return { segments, totalDuration: cursor + 0.08 };
}

function createNoiseBuffer(ctx: BaseAudioContext, seconds = 0.4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function renderSegmentsToContext(
  ctx: BaseAudioContext,
  segments: AcousticSegment[],
  settings: AppSettings,
  trackNodes: boolean
): void {
  const preset = VOICE_PRESETS[settings.ttsVoiceProfile];
  const noiseBuffer = createNoiseBuffer(ctx, 0.5);
  const master = ctx.createGain();
  master.gain.value = 0.34;

  const warmFilter = ctx.createBiquadFilter();
  warmFilter.type = 'lowpass';
  warmFilter.frequency.value = 3900;
  warmFilter.Q.value = 0.7;

  master.connect(warmFilter);
  warmFilter.connect(ctx.destination);

  if (trackNodes) {
    activeNodes.push(master, warmFilter);
  }

  for (const seg of segments) {
    const { token, start, duration, f0Start, f0End } = seg;
    if (token.kind === 'boundary' || duration < 0.01) continue;

    const isVoicedVowel =
      token.kind === 'vowel-short' ||
      token.kind === 'vowel-long' ||
      token.kind === 'diphthong';

    if (isVoicedVowel) {
      const f1Val = (token.f1 ?? VOWEL_FORMANTS.a[0]) * preset.formantScale;
      const f2Val = (token.f2 ?? VOWEL_FORMANTS.a[1]) * preset.formantScale;
      const f3Val = (token.f3 ?? VOWEL_FORMANTS.a[2]) * preset.formantScale;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0Start, start);
      osc.frequency.linearRampToValueAtTime(f0End, start + duration);

      // Gentle vibrato on long vowels
      if (token.kind === 'vowel-long') {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 5.2;
        lfoGain.gain.value = 2.4;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start(start);
        lfo.stop(start + duration + 0.02);
        if (trackNodes) activeNodes.push(lfo, lfoGain);
      }

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.75, start + Math.min(0.022, duration * 0.25));
      env.gain.setValueAtTime(0.68, start + Math.max(0.025, duration * 0.75));
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.015);

      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.value = 7.5;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.value = 10;
      const f3 = ctx.createBiquadFilter();
      f3.type = 'bandpass';
      f3.Q.value = 12;

      f1.frequency.setValueAtTime(f1Val, start);
      f2.frequency.setValueAtTime(f2Val, start);
      f3.frequency.setValueAtTime(f3Val, start);

      // Diphthong glide toward final target vowel
      if (token.kind === 'diphthong' && token.grapheme.length >= 2) {
        const target = VOWEL_FORMANTS[token.grapheme[1]] ?? VOWEL_FORMANTS.i;
        f1.frequency.linearRampToValueAtTime(
          target[0] * preset.formantScale,
          start + duration * 0.9
        );
        f2.frequency.linearRampToValueAtTime(
          target[1] * preset.formantScale,
          start + duration * 0.9
        );
        f3.frequency.linearRampToValueAtTime(
          target[2] * preset.formantScale,
          start + duration * 0.9
        );
      }

      const g1 = ctx.createGain();
      g1.gain.value = 1.05;
      const g2 = ctx.createGain();
      g2.gain.value = 0.72;
      const g3 = ctx.createGain();
      g3.gain.value = 0.28;

      osc.connect(f1);
      osc.connect(f2);
      osc.connect(f3);
      f1.connect(g1);
      f2.connect(g2);
      f3.connect(g3);
      g1.connect(env);
      g2.connect(env);
      g3.connect(env);
      env.connect(master);

      // Subtle breathiness for naturalness
      if (preset.breathiness > 0) {
        const breath = ctx.createBufferSource();
        breath.buffer = noiseBuffer;
        const bFilter = ctx.createBiquadFilter();
        bFilter.type = 'bandpass';
        bFilter.frequency.value = f2Val;
        bFilter.Q.value = 2;
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(preset.breathiness, start);
        bGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        breath.connect(bFilter);
        bFilter.connect(bGain);
        bGain.connect(master);
        breath.start(start);
        breath.stop(start + duration + 0.01);
        if (trackNodes) activeNodes.push(breath, bFilter, bGain);
      }

      osc.start(start);
      osc.stop(start + duration + 0.02);
      if (trackNodes) {
        activeNodes.push(osc, env, f1, f2, f3, g1, g2, g3);
      }
      continue;
    }

    // Consonant synthesis
    const ipa = token.ipa;
    const isFricative = /[ʃszfhʒv]|tʃ/.test(ipa);
    const isNasal = /[mnɲ]/.test(ipa);
    const isGlide = /[wj]/.test(ipa);
    const isTap = ipa === 'ɾ';

    if (isFricative) {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = ipa.includes('ʃ') || ipa.includes('tʃ')
        ? 2900
        : ipa.includes('s') || ipa.includes('z')
          ? 4300
          : ipa.includes('f') || ipa.includes('v')
            ? 2100
            : 1200;
      filter.Q.value = ipa.includes('tʃ') ? 2.4 : 3.2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(ipa === 'h' ? 0.22 : 0.3, start + Math.min(0.012, duration * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      noise.connect(filter);
      filter.connect(env);
      env.connect(master);
      noise.start(start);
      noise.stop(start + duration + 0.01);
      if (trackNodes) activeNodes.push(noise, filter, env);
    } else if (isNasal) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0Start * 0.96, start);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = ipa === 'ɲ' ? 920 : ipa === 'n' ? 580 : 420;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.55, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.01);
      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.02);
      if (trackNodes) activeNodes.push(osc, lp, env);
    } else if (isGlide || isTap) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0Start, start);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = ipa === 'w' ? 680 : ipa === 'j' ? 1950 : 1400;
      bp.Q.value = 3.5;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(isTap ? 0.34 : 0.42, start + duration * 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.01);
      osc.connect(bp);
      bp.connect(env);
      env.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.02);
      if (trackNodes) activeNodes.push(osc, bp, env);
    } else {
      // Plosive / soft β transient burst + subtle voice bar
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value =
        ipa.includes('k') || ipa.includes('g')
          ? 1650
          : ipa.includes('t') || ipa.includes('d')
            ? 2400
            : 950;
      bp.Q.value = 1.8;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.28, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, start + Math.min(0.045, duration));
      noise.connect(bp);
      bp.connect(env);
      env.connect(master);
      noise.start(start);
      noise.stop(start + Math.min(0.055, duration + 0.01));
      if (trackNodes) activeNodes.push(noise, bp, env);
    }
  }
}

export async function speakRunyankore(
  text: string,
  settings: AppSettings,
  onDone?: () => void
): Promise<void> {
  const cleaned = text.trim();
  if (!cleaned) {
    onDone?.();
    return;
  }

  stopSpeaking();
  speakingFlag = true;

  // Optional device Web Speech fallback if explicitly toggled by user
  if (settings.ttsFallbackWebSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.rate = Math.max(0.5, Math.min(1.6, settings.ttsSpeed || 1));
    utter.pitch = Math.max(0.6, Math.min(1.6, settings.ttsPitch || 1));
    utter.onend = () => {
      speakingFlag = false;
      onDone?.();
    };
    utter.onerror = () => {
      speakingFlag = false;
      onDone?.();
    };
    window.speechSynthesis.speak(utter);
    return;
  }

  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    const { segments, totalDuration } = buildSchedule(cleaned, settings);
    const now = ctx.currentTime;
    const shifted = segments.map((s) => ({ ...s, start: s.start + now }));
    renderSegmentsToContext(ctx, shifted, settings, true);

    stopTimer = window.setTimeout(() => {
      speakingFlag = false;
      activeNodes = [];
      onDone?.();
    }, Math.ceil(totalDuration * 1000) + 40);
  } catch {
    speakingFlag = false;
    onDone?.();
  }
}

function encodeWav(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const byteLength = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + byteLength);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + byteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, byteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

/**
 * Renders the Runyankore-Rukiga G2P formant synthesis offline into a downloadable WAV Blob.
 */
export async function exportWav(text: string, settings: AppSettings): Promise<Blob> {
  const { segments, totalDuration } = buildSchedule(text.trim(), settings);
  const sampleRate = 22050;
  const length = Math.max(1024, Math.ceil(totalDuration * sampleRate));
  const offline = new OfflineAudioContext(1, length, sampleRate);
  renderSegmentsToContext(offline, segments, settings, false);
  const rendered = await offline.startRendering();
  return encodeWav(rendered);
}
