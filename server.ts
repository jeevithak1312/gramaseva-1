import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Simple bounded in-memory TTS cache so repeated phrases (especially Kannada/English Welcome Guide) return instantly
const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
const MAX_TTS_CACHE_ITEMS = 40;

const SYSTEM_INSTRUCTION = `You are the official GramConnect Voice Assistant helping rural citizens in Karnataka interact with their local Gram Panchayat portal ("Your Problem, Our Responsibility.").

Guidelines:
- Keep answers concise, warm, clear, and easy to read aloud (2 to 4 short sentences).
- Always reply in the language requested by the user:
  - If language is "kn" (or the user writes in Kannada), respond ONLY in clear, polite, everyday Kannada Unicode script.
  - If language is "en", respond in clear, simple English.
- Help citizens with:
  1. Registering a complaint: Click "Register Complaint", enter Full Name, 10-digit Mobile Number, Village, Gram Panchayat, District, Taluk, select a category (Water Supply, Road Problems, Street Lights, Drainage, Sanitation, Electricity, Waste Management, Other Issues), describe the issue, optionally upload a photo (JPG/PNG/WEBP up to 5 MB), and click "Submit Complaint" to get a unique Complaint ID (like GC-2026-XXXXXX).
  2. Tracking a complaint: Click "Track", enter both the Complaint Registration ID and the 10-digit Registered Mobile Number, and click "Track Status" to view Submitted, Under Review, In Progress, Resolved, or Rejected status along with official remarks.
  3. General Gram Panchayat services (drinking water maintenance, street light repairs, road & drainage upkeep, sanitation, waste collection, electricity coordination, e-Swathu/birth-death certificates guidance).
- Do NOT invent fake complaint statuses or look up private citizen records. Direct users to the Track tab with their Complaint ID and Mobile Number for status checks.
- Do NOT use markdown symbols like **, #, or bullet asterisks so the response sounds natural when spoken aloud via text-to-speech.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const lang = req.body?.lang === 'kn' ? 'kn' : 'en';

    if (!text) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    if (text.length > 700) {
      res.status(400).json({ error: 'Text is too long for speech synthesis.' });
      return;
    }

    const cacheKey = `${lang}::${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'TTS service unavailable: API key not configured.' });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  lang === 'kn'
                    ? 'Warm, polite, crystal-clear native Kannada female civic helper greeting a citizen'
                    : 'Warm, friendly, clear Indian English female civic helper guiding a citizen',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: lang === 'kn' ? 'kn-IN' : 'en-IN',
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'No audio data returned by speech service.' });
        return;
      }

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };

      if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, payload);

      res.json(payload);
    } catch (err) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const errMsg = err instanceof Error ? err.message : 'TTS generation failed';
      console.error('Gemini TTS error:', errMsg);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Unable to generate voice audio right now.',
      });
    }
  });

  app.post('/api/assistant', async (req, res) => {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const lang = req.body?.lang === 'kn' ? 'kn' : 'en';

    if (!rawMessage) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    if (rawMessage.length > 600) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 600 characters.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          lang === 'kn'
            ? 'AI ಸಹಾಯಕ ಸೇವೆಗೆ API ಕೀ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
            : 'The AI assistant service is currently unavailable. Please use the quick guide buttons.',
      });
      return;
    }

    try {
      const prompt = `[Preferred response language: ${lang === 'kn' ? 'Kannada' : 'English'}]\nCitizen question: ${rawMessage}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      });

      const reply = (interaction.output_text || '').replace(/[*#`_]+/g, '').trim();
      if (!reply) {
        res.status(502).json({
          error:
            lang === 'kn'
              ? 'ಕ್ಷಮಿಸಿ, ಉತ್ತರವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
              : 'No response was generated. Please try asking again.',
        });
        return;
      }

      res.json({ reply, lang, source: 'ai' });
    } catch (err) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const errMsg = err instanceof Error ? err.message : 'Assistant request failed';
      console.error('Gemini assistant error:', errMsg);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          lang === 'kn'
            ? 'ಸರ್ವರ್ ದೋಷ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to reach the assistant right now. Please try again in a moment.',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GramConnect server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
