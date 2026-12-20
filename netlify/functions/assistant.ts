import { GoogleGenAI } from '@google/genai';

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

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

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

  let body: { message?: unknown; lang?: unknown } = {};
  try {
    body = (await req.json()) as { message?: unknown; lang?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  const lang = body.lang === 'kn' ? 'kn' : 'en';

  if (!rawMessage) {
    return jsonResponse({ error: 'Please enter a question.' }, 400);
  }

  if (rawMessage.length > 600) {
    return jsonResponse({ error: 'Question is too long. Please keep it under 600 characters.' }, 400);
  }

  if (!process.env.GEMINI_API_KEY) {
    return jsonResponse(
      {
        error:
          lang === 'kn'
            ? 'AI ಸಹಾಯಕ ಸೇವೆಗೆ API ಕೀ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
            : 'The AI assistant service is currently unavailable. Please configure GEMINI_API_KEY in Netlify or use the quick guide buttons.',
      },
      503,
    );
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
      return jsonResponse(
        {
          error:
            lang === 'kn'
              ? 'ಕ್ಷಮಿಸಿ, ಉತ್ತರವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
              : 'No response was generated. Please try asking again.',
        },
        502,
      );
    }

    return jsonResponse({ reply, lang, source: 'ai' }, 200);
  } catch (err) {
    const status =
      typeof (err as { status?: number })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    console.error('Netlify assistant error:', err instanceof Error ? err.message : String(err));
    return jsonResponse(
      {
        error:
          lang === 'kn'
            ? 'ಸರ್ವರ್ ದೋಷ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
            : 'Unable to reach the assistant right now. Please try again in a moment.',
      },
      status >= 400 && status < 600 ? status : 500,
    );
  }
};
