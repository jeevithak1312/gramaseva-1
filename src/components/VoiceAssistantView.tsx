import {
  AlertCircle,
  ArrowRight,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { TRANSLATIONS } from '../lib/i18n';
import type { ActivePage, Language } from '../lib/types';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  matchInstantQuickGuide,
  speakText,
  stopSpeaking,
  WELCOME_SPEECH,
} from '../lib/voice';

interface VoiceAssistantViewProps {
  lang: Language;
  onNavigate: (page: ActivePage) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'guide' | 'ai' | 'welcome';
  action?: 'register' | 'track';
  error?: boolean;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function VoiceAssistantView({ lang, onNavigate }: VoiceAssistantViewProps) {
  const t = TRANSLATIONS[lang];
  const micSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-init',
      role: 'assistant',
      text: WELCOME_SPEECH[lang],
      source: 'welcome',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [micError, setMicError] = useState('');
  const [lastSpokenText, setLastSpokenText] = useState(WELCOME_SPEECH[lang]);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const didAutoGreetRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const speakIfAllowed = async (text: string) => {
    setLastSpokenText(text);
    if (muted) return;
    setSpeaking(true);
    const result = await speakText(text, lang, {
      muted,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (result === 'unavailable-offline-kn' || result === 'unavailable') {
      setSpeaking(false);
      setMicError(
        lang === 'kn'
          ? 'ಕನ್ನಡ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಮೊದಲ ಬಾರಿ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ. ಒಮ್ಮೆ ಪ್ಲೇ ಆದ ನಂತರ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.'
          : 'Voice playback is currently unavailable. Please connect briefly to cache audio for offline playback.',
      );
    }
  };

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].source === 'welcome'
        ? [{ id: 'welcome-init', role: 'assistant', text: WELCOME_SPEECH[lang], source: 'welcome' }]
        : prev,
    );
    setLastSpokenText(WELCOME_SPEECH[lang]);
  }, [lang]);

  // Greet the user gently on first open of the assistant page (uses cached native Kannada/English voice!)
  useEffect(() => {
    if (didAutoGreetRef.current) return;
    didAutoGreetRef.current = true;
    void speakIfAllowed(WELCOME_SPEECH[lang]);
    return () => {
      stopSpeaking();
      recognitionRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, loading]);

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    setInput('');
    setMicError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
    };
    setMessages((prev) => [...prev, userMsg]);

    // Check instant local Quick Guide first for zero-latency, offline-safe guidance
    const quick = matchInstantQuickGuide(question, lang);
    if (quick) {
      const replyMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: quick.reply,
        source: 'guide',
        action: quick.action,
      };
      setMessages((prev) => [...prev, replyMsg]);
      void speakIfAllowed(quick.reply);
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const offlineMsg =
        lang === 'kn'
          ? 'ನೀವು ಪ್ರಸ್ತುತ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ದೂರು ನೋಂದಣಿ, ಟ್ರ್ಯಾಕಿಂಗ್, ನೀರು, ರಸ್ತೆ, ಬೀದಿ ದೀಪ, ಚರಂಡಿ ಅಥವಾ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಬಗ್ಗೆ ಕೆಳಗಿನ ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
          : 'You are currently offline. You can still tap the Quick Guidance buttons below or ask about registering, tracking, photos, water supply, roads, street lights, drainage, or office hours.';
      setMessages((prev) => [
        ...prev,
        { id: `o-${Date.now()}`, role: 'assistant', text: offlineMsg, source: 'guide' },
      ]);
      void speakIfAllowed(offlineMsg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, lang }),
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        const errText =
          data.error ||
          (lang === 'kn'
            ? 'ಉತ್ತರ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
            : 'Unable to reach the assistant right now. Please try a Quick Guidance topic below.');
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, role: 'assistant', text: errText, error: true },
        ]);
        return;
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        source: 'ai',
      };
      setMessages((prev) => [...prev, aiMsg]);
      void speakIfAllowed(data.reply);
    } catch {
      const netErr =
        lang === 'kn'
          ? 'ನೆಟ್‌ವರ್ಕ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
          : 'Network unavailable right now. Please use the Quick Guidance topics below for instant help.';
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: 'assistant', text: netErr, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const toggleListening = () => {
    if (!micSupported) {
      setMicError(t.assistant.micUnsupported);
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    stopSpeaking();
    setSpeaking(false);
    setMicError('');

    const w = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicError(t.assistant.micUnsupported);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript.trim()) {
        void sendQuestion(transcript.trim());
      }
    };

    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError(t.assistant.micDenied);
      } else if (event.error !== 'aborted') {
        setMicError(
          lang === 'kn'
            ? 'ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'
            : 'Could not hear clearly. Please try again or type your question.',
        );
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setMicError(t.assistant.micDenied);
    }
  };

  const handleRepeat = async () => {
    if (!lastSpokenText) return;
    setMicError('');
    if (muted) setMuted(false);
    setSpeaking(true);
    const result = await speakText(lastSpokenText, lang, {
      muted: false,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (result === 'unavailable-offline-kn' || result === 'unavailable') {
      setSpeaking(false);
      setMicError(
        lang === 'kn'
          ? 'ಕನ್ನಡ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಮೊದಲ ಬಾರಿ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ. ಒಮ್ಮೆ ಪ್ಲೇ ಆದ ನಂತರ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.'
          : 'Voice playback is currently unavailable. Please connect briefly to cache audio for offline playback.',
      );
    }
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (next) {
        stopSpeaking();
        setSpeaking(false);
      }
      return next;
    });
  };

  const handlePlayWelcome = async () => {
    setMicError('');
    if (muted) setMuted(false);
    setLastSpokenText(WELCOME_SPEECH[lang]);
    setSpeaking(true);
    const result = await speakText(WELCOME_SPEECH[lang], lang, {
      muted: false,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
    if (result === 'unavailable-offline-kn' || result === 'unavailable') {
      setSpeaking(false);
      setMicError(
        lang === 'kn'
          ? 'ಕನ್ನಡ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಮೊದಲ ಬಾರಿ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ. ಒಮ್ಮೆ ಪ್ಲೇ ಆದ ನಂತರ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.'
          : 'Voice playback is currently unavailable. Please connect briefly to cache audio for offline playback.',
      );
    }
  };

  const handleReset = () => {
    stopSpeaking();
    setSpeaking(false);
    setMessages([
      {
        id: 'welcome-init',
        role: 'assistant',
        text: WELCOME_SPEECH[lang],
        source: 'welcome',
      },
    ]);
    setLastSpokenText(WELCOME_SPEECH[lang]);
    setMicError('');
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl">
          {t.assistant.heading}
        </h1>
        <p className="mt-2 text-sm text-[#43574B] sm:text-base">{t.assistant.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-[#D5E5DA] bg-white shadow-sm overflow-hidden">
        {/* Kannada Greeting Banner */}
        <div className="border-b border-[#D5E5DA] bg-[#EDF7F0] px-5 py-5 sm:px-7">
          <p className="lang-kn text-base font-semibold leading-relaxed text-[#14532D] sm:text-lg">
            {t.assistant.kannadaGreeting}
          </p>
          {lang === 'en' && (
            <p className="mt-1 text-sm text-[#43574B]">{t.assistant.englishGreeting}</p>
          )}

          {/* Voice Control Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleListening}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                listening
                  ? 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'
                  : 'bg-[#14532D] text-white hover:bg-[#166534]'
              }`}
            >
              {listening ? (
                <>
                  <MicOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.assistant.stopVoiceBtn}</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.assistant.voiceBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePlayWelcome}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C6DBD0] bg-white px-3.5 py-2 text-sm font-medium text-[#14532D] hover:bg-[#F3F9F4] whitespace-nowrap"
            >
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.assistant.welcomeBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleRepeat}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C6DBD0] bg-white px-3.5 py-2 text-sm font-medium text-[#143322] hover:bg-[#F3F9F4] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.assistant.repeatBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C6DBD0] bg-white px-3.5 py-2 text-sm font-medium text-[#143322] hover:bg-[#F3F9F4] whitespace-nowrap"
            >
              {muted ? (
                <>
                  <VolumeX className="h-4 w-4 shrink-0 text-[#991B1B]" aria-hidden="true" />
                  <span>{t.assistant.unmuteBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                  <span>{t.assistant.muteBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="ml-auto inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-xs font-semibold text-[#43574B] hover:bg-white hover:text-[#14532D]"
            >
              {t.assistant.clearChat}
            </button>
          </div>

          {/* Active Listening Indicator */}
          {listening && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-[#F5C2C2] bg-[#FEECEC] px-3 py-1.5 text-xs font-semibold text-[#991B1B]">
              <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-pulse" aria-hidden="true" />
              <span>{t.assistant.listening}</span>
            </div>
          )}

          {speaking && !listening && (
            <p className="mt-2.5 text-xs font-medium text-[#15803D]">
              {lang === 'kn' ? 'ಧ್ವನಿಯಲ್ಲಿ ಓದಲಾಗುತ್ತಿದೆ…' : 'Speaking response aloud…'}
            </p>
          )}

          {(!micSupported || micError) && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#F3D9A4] bg-[#FEF8EC] px-3.5 py-2.5 text-xs text-[#78350F]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E]" aria-hidden="true" />
              <span>{micError || t.assistant.micUnsupported}</span>
            </div>
          )}
        </div>

        {/* Conversation Area */}
        <div className="max-h-[400px] min-h-[240px] space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <span className="mb-1 text-xs font-medium text-[#5B6E62]">
                  {isUser ? t.assistant.youLabel : t.assistant.assistantLabel}
                  {!isUser && msg.source === 'guide' ? ` · ${t.assistant.quickBadge}` : ''}
                </span>
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                    isUser
                      ? 'bg-[#14532D] text-white'
                      : msg.error
                        ? 'border border-[#F5C2C2] bg-[#FEECEC] text-[#991B1B]'
                        : 'border border-[#D5E5DA] bg-[#F5FBF6] text-[#1A2E22]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => onNavigate(msg.action!)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] underline underline-offset-2 hover:text-[#15803D]"
                    >
                      <span>
                        {msg.action === 'register'
                          ? t.assistant.openRegisterBtn
                          : t.assistant.openTrackBtn}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex flex-col items-start">
              <span className="mb-1 text-xs font-medium text-[#5B6E62]">
                {t.assistant.assistantLabel}
              </span>
              <div className="rounded-xl border border-[#D5E5DA] bg-[#F5FBF6] px-4 py-3 text-sm text-[#43574B]">
                {t.assistant.thinking}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Guidance Chips */}
        <div className="border-t border-[#E6F0E9] bg-[#F8FCF9] px-5 py-3.5 sm:px-7">
          <p className="mb-2 text-xs font-semibold text-[#43574B]">{t.assistant.quickGuideTitle}</p>
          <div className="flex flex-wrap gap-2">
            {t.assistant.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendQuestion(prompt)}
                className="rounded-md border border-[#C6DBD0] bg-white px-3 py-1.5 text-xs font-medium text-[#14532D] transition-colors hover:border-[#15803D] hover:bg-[#EBF6EE]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Text Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2.5 border-t border-[#D5E5DA] bg-white px-5 py-4 sm:flex-row sm:px-7"
        >
          <input
            type="text"
            value={input}
            maxLength={600}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.inputPlaceholder}
            className="flex-1 rounded-lg border border-[#C6DBD0] px-4 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#14532D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.assistant.askBtn}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
