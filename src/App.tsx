import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { RegisterView } from './components/RegisterView';
import { TrackView } from './components/TrackView';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import {
  checkIsAdminUser,
  fetchSummaryStats,
  getInstantCachedStats,
  syncPendingOfflineComplaints,
} from './lib/complaints';
import { auth, testConnection } from './lib/firebase';
import type { ActivePage, Language, SummaryStats } from './lib/types';
import {
  speakText,
  stopSpeaking,
  warmWelcomeVoiceCache,
  WELCOME_SPEECH,
} from './lib/voice';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('gc_lang');
      return saved === 'kn' ? 'kn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [stats, setStats] = useState<SummaryStats>(() => getInstantCachedStats());
  const [statsLoading, setStatsLoading] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const [trackPrefill, setTrackPrefill] = useState<{ complaintId: string; mobileNumber: string } | null>(null);
  const [isSpeakingWelcome, setIsSpeakingWelcome] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');

  const loadStats = useCallback(async () => {
    try {
      const latest = await fetchSummaryStats();
      setStats(latest);
    } catch {
      setStats(getInstantCachedStats());
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void loadStats();
    void syncPendingOfflineComplaints().then((count) => {
      if (count > 0) void loadStats();
    });
    void warmWelcomeVoiceCache();

    const handleOnline = () => {
      void syncPendingOfflineComplaints().then((count) => {
        if (count > 0) void loadStats();
      });
      void warmWelcomeVoiceCache();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [loadStats]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setIsAdmin(false);
        setAdminCheckLoading(false);
        return;
      }

      setAdminCheckLoading(true);
      void checkIsAdminUser(firebaseUser.uid, firebaseUser.email, firebaseUser.emailVerified)
        .then((ok) => setIsAdmin(ok))
        .catch(() => setIsAdmin(false))
        .finally(() => setAdminCheckLoading(false));
    });

    return () => unsubscribe();
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    stopSpeaking();
    setIsSpeakingWelcome(false);
    setVoiceNotice('');
    setLang(nextLang);
    try {
      window.localStorage.setItem('gc_lang', nextLang);
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleNavigate = (page: ActivePage) => {
    if (page !== activePage) {
      stopSpeaking();
      setIsSpeakingWelcome(false);
      setVoiceNotice('');
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackCreated = (complaintId: string, mobileNumber: string) => {
    setTrackPrefill({ complaintId, mobileNumber });
    handleNavigate('track');
  };

  const handlePlayWelcome = async () => {
    setVoiceNotice('');
    if (isSpeakingWelcome) {
      stopSpeaking();
      setIsSpeakingWelcome(false);
      return;
    }
    setIsSpeakingWelcome(true);
    const result = await speakText(WELCOME_SPEECH[lang], lang, {
      onStart: () => setIsSpeakingWelcome(true),
      onEnd: () => setIsSpeakingWelcome(false),
    });
    if (result === 'unavailable-offline-kn' || result === 'unavailable') {
      setIsSpeakingWelcome(false);
      setVoiceNotice(
        lang === 'kn'
          ? 'ಕನ್ನಡ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಮೊದಲ ಬಾರಿ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿದೆ. ಒಮ್ಮೆ ಪ್ಲೇ ಆದ ನಂತರ ಆಫ್‌ಲೈನ್‌ನಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.'
          : 'Voice playback is currently unavailable on this device. Please connect briefly to cache the audio for offline use.',
      );
    }
  };

  return (
    <ErrorBoundary>
      <div className={`flex min-h-screen flex-col bg-[#F3F9F4] text-[#1A2E22] ${lang === 'kn' ? 'lang-kn' : ''}`}>
        <Navbar
          activePage={activePage}
          onNavigate={handleNavigate}
          lang={lang}
          onLanguageChange={handleLanguageChange}
          isAdminSignedIn={Boolean(user && isAdmin)}
        />

        <main className="flex-1">
          {activePage === 'home' && (
            <HomeView
              lang={lang}
              stats={stats}
              statsLoading={statsLoading}
              onNavigate={handleNavigate}
              isSpeakingWelcome={isSpeakingWelcome}
              onPlayWelcome={() => void handlePlayWelcome()}
              voiceNotice={voiceNotice}
            />
          )}

          {activePage === 'register' && (
            <RegisterView
              lang={lang}
              onSuccessRefreshStats={() => void loadStats()}
              onTrackCreated={handleTrackCreated}
            />
          )}

          {activePage === 'track' && (
            <TrackView
              lang={lang}
              prefill={trackPrefill}
              onPrefillConsumed={() => setTrackPrefill(null)}
            />
          )}

          {activePage === 'assistant' && (
            <VoiceAssistantView lang={lang} onNavigate={handleNavigate} />
          )}

          {activePage === 'admin' && (
            <AdminView
              lang={lang}
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              adminCheckLoading={adminCheckLoading}
              onStatsChanged={() => void loadStats()}
            />
          )}
        </main>

        <Footer lang={lang} onNavigate={handleNavigate} />
      </div>
    </ErrorBoundary>
  );
}
