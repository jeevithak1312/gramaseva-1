import { GoogleGenAI } from '@google/genai';

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
const MAX_TTS_CACHE_ITEMS = 40;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: { text?: unknown; lang?: unknown } = {};
  try {
    body = (await req.json()) as { text?: unknown; lang?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const lang = body.lang === 'kn' ? 'kn' : 'en';

  if (!text) {
    return jsonResponse({ error: 'Text is required for speech synthesis.' }, 400);
  }

  if (text.length > 700) {
    return jsonResponse({ error: 'Text is too long for speech synthesis.' }, 400);
  }

  const cacheKey = `${lang}::${text}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return jsonResponse({ ...cached, cached: true }, 200);
  }

  if (!process.env.GEMINI_API_KEY) {
    return jsonResponse({ error: 'TTS service unavailable: GEMINI_API_KEY not configured.' }, 503);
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
      return jsonResponse({ error: 'No audio data returned by speech service.' }, 502);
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

    return jsonResponse(payload, 200);
  } catch (err) {
    const status =
      typeof (err as { status?: number })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    console.error('Netlify TTS error:', err instanceof Error ? err.message : String(err));
    return jsonResponse({ error: 'Unable to generate voice audio right now.' }, status >= 400 && status < 600 ? status : 500);
  }
};
