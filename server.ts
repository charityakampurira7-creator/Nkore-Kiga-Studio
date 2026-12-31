import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const VOICE_MAP: Record<string, { voice: string; persona: string }> = {
  narrator: {
    voice: 'Kore',
    persona:
      'Speak as a warm, clear, natural adult Munyankore storyteller from Western Uganda (Mbarara/Ankole) with calm steady cadence and crisp enunciation.',
  },
  elder: {
    voice: 'Charon',
    persona:
      'Speak as a dignified, wise, deep-voiced elderly Munyankore/Mukiga speaker from Western Uganda with measured, respectful pacing.',
  },
  teacher: {
    voice: 'Zephyr',
    persona:
      'Speak as a patient, crystal-clear Runyankore–Rukiga language teacher articulating every syllable and doubled long vowel distinctly at a comfortable learning pace.',
  },
  bright: {
    voice: 'Puck',
    persona:
      'Speak as a friendly, lively, clear younger Western Ugandan speaker with warm natural intonation.',
  },
};

function buildRunyankoreStyle(params: {
  dialect: 'runyankore' | 'rukiga';
  voiceProfile: string;
  speed: number;
  isQuestion: boolean;
  pronunciationGuide?: string;
}): string {
  const { dialect, voiceProfile, speed, isQuestion, pronunciationGuide } = params;
  const profile = VOICE_MAP[voiceProfile] || VOICE_MAP.narrator;

  const pace =
    speed <= 0.78
      ? 'Speak slowly and deliberately so every syllable and vowel length is easy to hear.'
      : speed <= 0.94
        ? 'Speak slightly slower than normal conversational pace with very clear articulation.'
        : speed >= 1.18
          ? 'Speak briskly yet remain fully clear and intelligible.'
          : 'Speak at a natural, relaxed, unhurried pace.';

  const dialectRules =
    dialect === 'rukiga'
      ? 'Dialect: Rukiga (Kigezi / Kabale highlands). Pronounce GI with a HARD /g/ sound as in "go/game" (never soft j). Avoid Runyankore "ts"; read s/sy smoothly.'
      : 'Dialect: Runyankore (Ankole / Mbarara). Pronounce GI and GY softly like palatal /ɟ/ or gentle "j" in "jelly" (e.g. tugyende, omugisha, omuhiigi). Pronounce TS distinctly as in "its" (e.g. endamutsyo, amatsiko, kyantsya).';

  const intonation = isQuestion
    ? 'This utterance is a question: keep natural word flow and raise pitch gently on the final syllable.'
    : 'Use natural, grounded East African declarative intonation with a gentle fall at the end.';

  const sanitizedGuide =
    typeof pronunciationGuide === 'string'
      ? pronunciationGuide.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 420)
      : '';

  return [
    profile.persona,
    pace,
    'Pronounce the text STRICTLY as authentic Runyankore–Rukiga of Western Uganda (NOT Swahili, Luganda, or English).',
    'Pure Bantu vowels: a as in open "ah"/father, e as in "berry" (never "ey"), i as in "lit/ee", o as in open "doll/oh" (never English "ou"), u as in "courier/oo".',
    'Hold doubled vowels (aa, ee, ii, oo, uu) roughly twice as long as single vowels—length changes meaning.',
    'Diphthongs: ai like "height/eye", ei like "reign/ay", oi like "quoit".',
    'Consonants: b between vowels is a soft bilabial [β] (gentle w/v feel, e.g. wasibota -> wasiwota), hard [b] only after m (embogo). c is ALWAYS "ch" (ecupa -> echupa). k before i or y is soft "ch" (ekitabo -> echitabo, kyamushana -> chamushana, akacumu -> akachumu), EXCEPT hard k in enkaito/enkito. r is a light alveolar tap between English r and l (kare ~ kale). ny is palatal [ɲ] like French "baigner" (enyaanya). j is voiced like gentle French "je"/palatal ja-je-ji-jo-ju. h is always clearly breathed. sh as in "shop". t is dental. Nasal assimilation: nh -> mp (nimpinga), nr -> nd (nindeeba), nb/np -> m.',
    'Apostrophe elision links words smoothly with a slightly lengthened remaining vowel (e.g. omwan\'ogu, n\'obwengye).',
    dialectRules,
    intonation,
    sanitizedGuide ? `Phonetic syllable reference (do not read aloud): ${sanitizedGuide}` : '',
    'Read ONLY the input text verbatim with zero added commentary, translation, or spelling aloud.',
  ]
    .filter(Boolean)
    .join(' ');
}

const app = express();
app.use(express.json({ limit: '512kb' }));

app.get('/api/tts/status', (_req: Request, res: Response) => {
  res.json({
    available: Boolean(process.env.GEMINI_API_KEY),
    model: TTS_MODEL,
  });
});

app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'AI voice service is not configured on this server. Using offline device voice.',
      });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
    const cleanText = rawText.replace(/\s+/g, ' ').trim();
    if (!cleanText) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }
    if (cleanText.length > 600) {
      res.status(400).json({ error: 'Please keep each spoken passage under 600 characters.' });
      return;
    }

    const dialect: 'runyankore' | 'rukiga' =
      req.body?.dialect === 'rukiga' ? 'rukiga' : 'runyankore';
    const voiceProfile =
      typeof req.body?.voiceProfile === 'string' && VOICE_MAP[req.body.voiceProfile]
        ? req.body.voiceProfile
        : 'narrator';
    const speedRaw = Number(req.body?.speed);
    const speed = Number.isFinite(speedRaw) ? Math.min(1.5, Math.max(0.55, speedRaw)) : 0.95;
    const pronunciationGuide =
      typeof req.body?.pronunciationGuide === 'string' ? req.body.pronunciationGuide : undefined;

    const voice = VOICE_MAP[voiceProfile].voice;
    const isQuestion = cleanText.includes('?');
    const style = buildRunyankoreStyle({
      dialect,
      voiceProfile,
      speed,
      isQuestion,
      pronunciationGuide,
    });

    const interaction = await audioAi.interactions.create({
      model: TTS_MODEL,
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice,
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData || typeof audioData !== 'string') {
      res.status(502).json({
        error: 'No audio returned by the voice engine. Please try again.',
      });
      return;
    }

    const wavBuffer = Buffer.from(audioData, 'base64');
    if (wavBuffer.length < 44) {
      res.status(502).json({
        error: 'Received incomplete audio data from the voice engine.',
      });
      return;
    }

    res
      .status(200)
      .set('Content-Type', 'audio/wav')
      .set('Content-Length', String(wavBuffer.length))
      .set('Cache-Control', 'private, max-age=86400')
      .set('X-TTS-Voice', voice)
      .set('X-TTS-Model', TTS_MODEL)
      .send(wavBuffer);
  } catch (err) {
    console.error('[TTS error]', err instanceof Error ? err.message : 'Unknown error');
    res.status(502).json({
      error: 'Unable to synthesize AI voice right now. Falling back to device voice.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nkore-Kiga Studio running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
