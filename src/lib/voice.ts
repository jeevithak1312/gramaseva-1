import type { Language } from './types';

export const WELCOME_SPEECH: Record<Language, string> = {
  kn: 'ನಮಸ್ಕಾರ! ಗ್ರಾಮಕನೆಕ್ಟ್‌ಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ಸಮಸ್ಯೆ, ನಮ್ಮ ಜವಾಬ್ದಾರಿ. ದೂರು ನೋಂದಾಯಿಸಲು, ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಸೇವೆಗಳ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಿ.',
  en: 'Namaskara! Welcome to GramConnect. Your Problem, Our Responsibility. Ask me how to register a complaint, track your status, or get help with Gram Panchayat services.',
};

export interface QuickGuideMatch {
  reply: string;
  action?: 'register' | 'track';
}

export function matchInstantQuickGuide(input: string, lang: Language): QuickGuideMatch | null {
  const q = input.trim().toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|namaskara|namaste|good morning|good evening|ನಮಸ್ಕಾರ|ಹಲೋ)/.test(q)) {
    return {
      reply: WELCOME_SPEECH[lang],
    };
  }

  // Thanks
  if (q.includes('thank') || q.includes('ಧನ್ಯವಾದ')) {
    return {
      reply:
        lang === 'kn'
          ? 'ಧನ್ಯವಾದಗಳು! ಗ್ರಾಮಕನೆಕ್ಟ್ ಬಳಸಿದ್ದಕ್ಕೆ ಸಂತೋಷ. ನಿಮಗೆ ಮತ್ತಾವುದೇ ಸಹಾಯ ಬೇಕಿದ್ದರೆ ಕೇಳಿ.'
          : 'You are welcome! Thank you for using GramConnect. Feel free to ask if you need anything else.',
    };
  }

  // Register complaint
  if (
    q.includes('how do i register') ||
    q.includes('register a complaint') ||
    q.includes('how to register') ||
    q.includes('file a complaint') ||
    q.includes('submit complaint') ||
    q.includes('new complaint') ||
    q.includes('ದೂರು ನೋಂದಾಯಿಸುವುದು') ||
    q.includes('ದೂರು ಸಲ್ಲಿಸುವುದು') ||
    q.includes('ದೂರು ಹಾಕುವುದು') ||
    q.includes('ಹೊಸ ದೂರು')
  ) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ದೂರು ನೋಂದಾಯಿಸಲು ಮೇಲಿನ "ದೂರು ನೋಂದಣಿ" ಬಟನ್ ಒತ್ತಿ. ನಿಮ್ಮ ಹೆಸರು, 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ, ಗ್ರಾಮ, ಗ್ರಾಮ ಪಂಚಾಯಿತಿ, ಜಿಲ್ಲೆ, ತಾಲೂಕು, ದೂರಿನ ವರ್ಗ ಮತ್ತು ಸಮಸ್ಯೆಯ ವಿವರಣೆಯನ್ನು ನಮೂದಿಸಿ. ಬೇಕಾದರೆ 5 MB ಒಳಗಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ "ದೂರು ಸಲ್ಲಿಸಿ" ಕ್ಲಿಕ್ ಮಾಡಿ. ನಿಮಗೆ ತಕ್ಷಣ ವಿಶಿಷ್ಟ ದೂರು ಐಡಿ ದೊರೆಯುತ್ತದೆ.'
          : 'To register a complaint, open the Register Complaint page, enter your full name, 10-digit mobile number, village, Gram Panchayat, district, taluk, select a category, and describe your issue. You can also attach a JPG, PNG, or WEBP photo up to 5 MB. After submitting, you immediately receive a unique Complaint Registration ID.',
    };
  }

  // Track complaint
  if (
    q.includes('track my complaint') ||
    q.includes('how do i track') ||
    q.includes('how to track') ||
    q.includes('check status') ||
    q.includes('complaint status') ||
    q.includes('status meaning') ||
    q.includes('ಟ್ರ್ಯಾಕ್ ಮಾಡುವುದು') ||
    q.includes('ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್') ||
    q.includes('ಸ್ಥಿತಿ ಪರಿಶೀಲ')
  ) {
    return {
      action: 'track',
      reply:
        lang === 'kn'
          ? 'ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು "ಟ್ರ್ಯಾಕ್ ಮಾಡಿ" ಪುಟವನ್ನು ತೆರೆಯಿರಿ. ನಿಮ್ಮ ದೂರು ನೋಂದಣಿ ಐಡಿ ಮತ್ತು ನೋಂದಣಿಯ ಸಮಯದಲ್ಲಿ ಬಳಸಿದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ "ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ" ಕ್ಲಿಕ್ ಮಾಡಿ. ಅಲ್ಲಿ ಸಲ್ಲಿಸಲಾಗಿದೆ, ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ, ಪ್ರಗತಿಯಲ್ಲಿದೆ, ಪರಿಹಾರವಾಗಿದೆ ಅಥವಾ ತಿರಸ್ಕರಿಸಲಾಗಿದೆ ಎಂಬ ಸ್ಥಿತಿಯನ್ನು ನೋಡಬಹುದು.'
          : 'Open the Track page, enter both your Complaint Registration ID (for example GC-2026-A7K9M2) and the 10-digit mobile number used during registration, then click Track Status. You will see Submitted, Under Review, In Progress, Resolved, or Rejected along with official remarks.',
    };
  }

  // Categories
  if (
    q.includes('complaint categories') ||
    q.includes('what categories') ||
    q.includes('which issues') ||
    q.includes('categories') ||
    q.includes('ಯಾವ ದೂರಿನ ವರ್ಗಗಳು') ||
    q.includes('ವರ್ಗಗಳು ಲಭ್ಯವಿವೆ') ||
    q.includes('ವರ್ಗಗಳು')
  ) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ಗ್ರಾಮಕನೆಕ್ಟ್‌ನಲ್ಲಿ 8 ವರ್ಗಗಳು ಲಭ್ಯವಿವೆ: ಕುಡಿಯುವ ನೀರು, ರಸ್ತೆ ಸಮಸ್ಯೆಗಳು, ಬೀದಿ ದೀಪಗಳು, ಚರಂಡಿ, ಸ್ವಚ್ಛತೆ, ವಿದ್ಯುತ್, ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ ಮತ್ತು ಇತರೆ ಸಮಸ್ಯೆಗಳು.'
          : 'GramConnect supports eight Gram Panchayat categories: Water Supply, Road Problems, Street Lights, Drainage, Sanitation, Electricity, Waste Management, and Other Issues.',
    };
  }

  // Photo upload
  if (
    q.includes('upload a problem photo') ||
    q.includes('upload image') ||
    q.includes('photo size') ||
    q.includes('image') ||
    q.includes('photo') ||
    q.includes('ಫೋಟೋ') ||
    q.includes('ಚಿತ್ರ')
  ) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ದೂರು ನೋಂದಣಿ ಫಾರ್ಮ್‌ನಲ್ಲಿ ನೀವು JPG, PNG ಅಥವಾ WEBP ಮಾದರಿಯ ಚಿತ್ರವನ್ನು ಗರಿಷ್ಠ 5 MB ಗಾತ್ರದವರೆಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು. ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ತಕ್ಷಣ ಚಿತ್ರದ ಪೂರ್ವವೀಕ್ಷಣೆ ಕಾಣಿಸುತ್ತದೆ.'
          : 'On the Register Complaint form, you can attach one optional photo in JPG, PNG, or WEBP format up to 5 MB. A live preview appears immediately before you submit your complaint.',
    };
  }

  // Water supply
  if (q.includes('water') || q.includes('pipe') || q.includes('tank') || q.includes('ನೀರು') || q.includes('ಪೈಪ್')) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ಕುಡಿಯುವ ನೀರಿನ ಪೂರೈಕೆ, ಪೈಪ್ ಸೋರಿಕೆ ಅಥವಾ ಟ್ಯಾಂಕ್ ಸಮಸ್ಯೆಗೆ "ದೂರು ನೋಂದಣಿ" ಪುಟದಲ್ಲಿ "ಕುಡಿಯುವ ನೀರು" ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಹತ್ತಿರದ ಗುರುತು ಅಥವಾ ವಾರ್ಡ್ ಸಂಖ್ಯೆಯನ್ನು ಬರೆಯಿರಿ.'
          : 'For drinking water shortages, pipe leaks, or overhead tank issues, select the Water Supply category on the Register Complaint form and include your ward number and nearest landmark.',
    };
  }

  // Roads
  if (q.includes('road') || q.includes('pothole') || q.includes('ರಸ್ತೆ') || q.includes('ಗುಂಡಿ')) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ರಸ್ತೆ ಹಾಳಾಗಿರುವುದು ಅಥವಾ ಗುಂಡಿಗಳ ಸಮಸ್ಯೆಗೆ "ರಸ್ತೆ ಸಮಸ್ಯೆಗಳು" ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಸ್ಥಳದ ಫೋಟೋ ಸೇರಿಸಿದರೆ ಅಧಿಕಾರಿಗಳು ಶೀಘ್ರವಾಗಿ ಪರಿಶೀಲಿಸಲು ಸಹಾಯವಾಗುತ್ತದೆ.'
          : 'For damaged roads or potholes, select Road Problems on the Register Complaint page. Attaching a clear photo helps the Panchayat engineer inspect and schedule repairs faster.',
    };
  }

  // Street lights / Electricity
  if (
    q.includes('street light') ||
    q.includes('streetlight') ||
    q.includes('electricity') ||
    q.includes('power') ||
    q.includes('ಬೀದಿ ದೀಪ') ||
    q.includes('ವಿದ್ಯುತ್')
  ) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ಬೀದಿ ದೀಪಗಳು ಉರಿಯದಿದ್ದರೆ "ಬೀದಿ ದೀಪಗಳು" ವರ್ಗವನ್ನು ಮತ್ತು ವಿದ್ಯುತ್ ತೊಂದರೆಗೆ "ವಿದ್ಯುತ್" ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ ದೂರು ಸಲ್ಲಿಸಿ. ಕಂಬದ ಹತ್ತಿರದ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.'
          : 'Choose Street Lights for non-working lamps or Electricity for power issues. Mention the street name or nearest pole landmark when registering your complaint.',
    };
  }

  // Drainage / Sanitation / Waste
  if (
    q.includes('drain') ||
    q.includes('garbage') ||
    q.includes('waste') ||
    q.includes('sanitation') ||
    q.includes('clean') ||
    q.includes('ಚರಂಡಿ') ||
    q.includes('ತ್ಯಾಜ್ಯ') ||
    q.includes('ಸ್ವಚ್ಛತೆ') ||
    q.includes('ಕಸ')
  ) {
    return {
      action: 'register',
      reply:
        lang === 'kn'
          ? 'ಚರಂಡಿ ತಡೆ, ಕಸ ವಿಲೇವಾರಿ ಅಥವಾ ಸ್ವಚ್ಛತೆ ಸಮಸ್ಯೆಗೆ ಸೂಕ್ತ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ ದೂರು ನೋಂದಾಯಿಸಿ. ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಿ ಟ್ರ್ಯಾಕ್ ಪುಟದಲ್ಲಿ ಟಿಪ್ಪಣಿ ನೀಡುತ್ತಾರೆ.'
          : 'For blocked drains, garbage collection, or sanitation issues, choose Drainage, Waste Management, or Sanitation on the Register Complaint form. Officers will post action updates on the Track page.',
    };
  }

  // Offline / no data
  if (q.includes('offline') || q.includes('internet') || q.includes('no data') || q.includes('ಇಂಟರ್ನೆಟ್')) {
    return {
      reply:
        lang === 'kn'
          ? 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ. ನೀವು ಸಲ್ಲಿಸಿದ ದೂರುಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಯುತ್ತವೆ ಮತ್ತು ಸಂಪರ್ಕ ಬಂದ ತಕ್ಷಣ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಿಂಕ್ ಆಗುತ್ತವೆ.'
          : 'GramConnect supports offline mode. Complaints you submit without mobile data are saved safely on this device with a unique Complaint ID and sync automatically when connectivity returns.',
    };
  }

  // Office hours / time
  if (
    q.includes('time') ||
    q.includes('office') ||
    q.includes('hours') ||
    q.includes('how long') ||
    q.includes('days') ||
    q.includes('ಸಮಯ') ||
    q.includes('ಕಚೇರಿ') ||
    q.includes('ದಿನಗಳು')
  ) {
    return {
      reply:
        lang === 'kn'
          ? 'ಗ್ರಾಮಕನೆಕ್ಟ್ ಪೋರ್ಟಲ್ 24 ಗಂಟೆಯೂ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಲಭ್ಯವಿದೆ. ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಗಳು ಸಾಮಾನ್ಯವಾಗಿ ಸೋಮವಾರದಿಂದ ಶನಿವಾರದವರೆಗೆ ಬೆಳಿಗ್ಗೆ 10 ರಿಂದ ಸಂಜೆ 5:30 ರವರೆಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ.'
          : 'The GramConnect portal is available 24/7 online. Local Gram Panchayat offices typically operate Monday to Saturday from 10:00 AM to 5:30 PM.',
    };
  }

  return null;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

const VOICE_CACHE_NAME = 'gramconnect-voice-v1';
const audioBlobUrlCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteChars = atob(base64);
  const byteNums = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNums[i] = byteChars.charCodeAt(i);
  }
  return new Blob([byteNums], { type: mimeType });
}

function getCacheRequestKey(lang: Language, text: string): string {
  return `/__gc_tts__/${lang}/${encodeURIComponent(text.slice(0, 120))}-${text.length}`;
}

async function getCachedAudioBlob(lang: Language, text: string): Promise<Blob | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(VOICE_CACHE_NAME);
    const match = await cache.match(getCacheRequestKey(lang, text));
    if (!match) return null;
    return await match.blob();
  } catch {
    return null;
  }
}

async function putCachedAudioBlob(lang: Language, text: string, blob: Blob): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(VOICE_CACHE_NAME);
    await cache.put(
      getCacheRequestKey(lang, text),
      new Response(blob, { headers: { 'Content-Type': blob.type || 'audio/wav' } }),
    );
  } catch {
    // Ignore CacheStorage quota or private-mode restrictions
  }
}

export function stopSpeaking(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudioEl = null;
  }
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech cancel errors
    }
  }
}

function playAudioUrl(
  url: string,
  onStart?: () => void,
  onEnd?: () => void,
): Promise<boolean> {
  return new Promise((resolve) => {
    stopSpeaking();
    const audio = new Audio(url);
    activeAudioEl = audio;
    let settled = false;

    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (activeAudioEl === audio) activeAudioEl = null;
      onEnd?.();
      resolve(ok);
    };

    audio.onplay = () => onStart?.();
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    audio.play().catch(() => {
      finish(false);
    });
  });
}

function waitForVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSynthesisSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let done = false;
    const timer = window.setTimeout(() => {
      if (!done) {
        done = true;
        resolve(window.speechSynthesis.getVoices());
      }
    }, 450);

    const handler = () => {
      if (!done) {
        done = true;
        window.clearTimeout(timer);
        window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
        resolve(window.speechSynthesis.getVoices());
      }
    };

    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  });
}

async function speakViaBrowser(
  text: string,
  lang: Language,
  opts?: { onStart?: () => void; onEnd?: () => void },
): Promise<'ok' | 'missing-kannada' | 'unsupported'> {
  if (!isSpeechSynthesisSupported()) {
    opts?.onEnd?.();
    return 'unsupported';
  }

  const voices = await waitForVoices();
  const desiredPrefix = lang === 'kn' ? 'kn' : 'en';
  const exact = voices.find((v) => v.lang.toLowerCase() === (lang === 'kn' ? 'kn-in' : 'en-in'));
  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(desiredPrefix));

  // If Kannada requested and device has ZERO Kannada voices, report honestly instead of silent failure
  if (lang === 'kn' && !exact && !prefixMatch) {
    opts?.onEnd?.();
    return 'missing-kannada';
  }

  return new Promise((resolve) => {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.rate = lang === 'kn' ? 0.94 : 1.0;
      utterance.pitch = 1.0;
      if (exact) utterance.voice = exact;
      else if (prefixMatch) utterance.voice = prefixMatch;

      utterance.onstart = () => opts?.onStart?.();
      utterance.onend = () => {
        opts?.onEnd?.();
        resolve('ok');
      };
      utterance.onerror = () => {
        opts?.onEnd?.();
        resolve('unsupported');
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      opts?.onEnd?.();
      resolve('unsupported');
    }
  });
}

export type SpeakResult = 'played-server' | 'played-cache' | 'played-browser' | 'muted' | 'unavailable-offline-kn' | 'unavailable';

export async function speakText(
  text: string,
  lang: Language,
  opts?: { muted?: boolean; onStart?: () => void; onEnd?: () => void },
): Promise<SpeakResult> {
  if (opts?.muted || !text.trim()) {
    opts?.onEnd?.();
    return 'muted';
  }

  const memKey = `${lang}::${text}`;

  // 1. Zero-latency in-memory audio blob URL
  const memUrl = audioBlobUrlCache.get(memKey);
  if (memUrl) {
    const ok = await playAudioUrl(memUrl, opts?.onStart, opts?.onEnd);
    if (ok) return 'played-cache';
  }

  // 2. Zero-data CacheStorage check (works offline once cached!)
  const cachedBlob = await getCachedAudioBlob(lang, text);
  if (cachedBlob) {
    const url = URL.createObjectURL(cachedBlob);
    audioBlobUrlCache.set(memKey, url);
    const ok = await playAudioUrl(url, opts?.onStart, opts?.onEnd);
    if (ok) return 'played-cache';
  }

  // 3. Server-side Gemini TTS (authentic native Kannada & English audio!)
  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 7000);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
        signal: controller.signal,
      });
      window.clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const blob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
          void putCachedAudioBlob(lang, text, blob);
          const url = URL.createObjectURL(blob);
          audioBlobUrlCache.set(memKey, url);
          const ok = await playAudioUrl(url, opts?.onStart, opts?.onEnd);
          if (ok) return 'played-server';
        }
      }
    } catch {
      // Gracefully fall back to browser speech synthesis below
    }
  }

  // 4. Fallback to device browser speechSynthesis (zero internet required if voice installed)
  const browserRes = await speakViaBrowser(text, lang, {
    onStart: opts?.onStart,
    onEnd: opts?.onEnd,
  });
  if (browserRes === 'ok') return 'played-browser';
  if (browserRes === 'missing-kannada') return 'unavailable-offline-kn';
  return 'unavailable';
}

// Silently preload Kannada + English welcome guide audio into CacheStorage so it works instantly and even offline later
export async function warmWelcomeVoiceCache(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const langs: Language[] = ['kn', 'en'];
  for (const lang of langs) {
    const text = WELCOME_SPEECH[lang];
    const existing = await getCachedAudioBlob(lang, text);
    if (existing) continue;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const blob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
        await putCachedAudioBlob(lang, text, blob);
        const memKey = `${lang}::${text}`;
        if (!audioBlobUrlCache.has(memKey)) {
          audioBlobUrlCache.set(memKey, URL.createObjectURL(blob));
        }
      }
    } catch {
      // Ignore silent preload failure when offline
    }
  }
}
