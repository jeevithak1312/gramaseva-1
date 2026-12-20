import {
  ArrowRight,
  Bell,
  CheckCircle2,
  FilePlus2,
  FileText,
  Hash,
  Landmark,
  SearchCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { ActivePage, Language, SummaryStats } from '../lib/types';

interface HomeViewProps {
  lang: Language;
  stats: SummaryStats;
  statsLoading: boolean;
  onNavigate: (page: ActivePage) => void;
  isSpeakingWelcome: boolean;
  onPlayWelcome: () => void;
  voiceNotice?: string;
}

export function HomeView({
  lang,
  stats,
  statsLoading,
  onNavigate,
  isSpeakingWelcome,
  onPlayWelcome,
  voiceNotice,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];

  const stepIcons = [FileText, Hash, SearchCheck, CheckCircle2];

  const statItems = [
    {
      label: t.stats.total,
      value: statsLoading ? '—' : String(stats.totalComplaints),
    },
    {
      label: t.stats.inProgress,
      value: statsLoading ? '—' : String(stats.inProgressCount + stats.underReviewCount),
    },
    {
      label: t.stats.resolved,
      value: statsLoading ? '—' : String(stats.resolvedCount),
    },
    {
      label: t.stats.onlineAccess,
      value: t.stats.onlineValue,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#D5E5DA] bg-gradient-to-b from-[#EDF7F0] to-[#F5FBF6]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-semibold text-[#15803D]">{t.hero.kicker}</p>
              <h1
                className="mt-3 max-w-2xl text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.12] tracking-tight text-[#14532D]"
                style={{ textWrap: 'balance' }}
              >
                {t.hero.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#374151] sm:text-lg">
                {t.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14532D] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.hero.registerBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#15803D] bg-white px-6 py-2.5 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#EBF6EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <span>{t.hero.trackBtn}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={onPlayWelcome}
                  className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-[#15803D] transition-colors hover:bg-[#E3F3E8] hover:text-[#14532D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  {isSpeakingWelcome ? (
                    <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.hero.listenWelcomeBtn}</span>
                </button>
                {voiceNotice && (
                  <p className="mt-1.5 max-w-md text-xs text-[#78350F]">{voiceNotice}</p>
                )}
              </div>
            </div>

            {/* Right Gram Panchayat Information Card */}
            <div className="flex lg:col-span-5">
              <div className="flex w-full flex-col justify-between rounded-2xl border border-[#D5E5DA] bg-white p-6 shadow-sm sm:p-8">
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EBF6EE] text-[#14532D] border border-[#CBE4D3]">
                    <Landmark className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-[#14532D]">{t.hero.cardTitle}</h2>
                  <p className="mt-1.5 text-base font-medium text-[#374151]">
                    {t.hero.cardSubtitle}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#15803D]">
                    {t.hero.cardPortal}
                  </p>
                </div>

                <div className="mt-6 rounded-xl border border-[#D5E5DA] bg-[#F3F9F4] p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-white">
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#14532D]">
                        {t.hero.cardNoteTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#43574B]">
                        {t.hero.cardNoteDesc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Statistics Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 lg:mt-12 lg:grid-cols-4">
            {statItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#D5E5DA] bg-white px-5 py-5 shadow-xs"
              >
                <p className="tabular-nums text-2xl font-bold text-[#14532D] sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#43574B]">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-right text-xs text-[#5B6E62]">{t.stats.liveCaption}</p>
        </div>
      </section>

      {/* Simple Process Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl">
            {t.process.heading}
          </h2>
          <p className="mt-2 text-base text-[#43574B]">{t.process.subheading}</p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.process.steps.map((step, index) => {
            const Icon = stepIcons[index] || FileText;
            return (
              <div
                key={step.number}
                className="flex flex-col rounded-xl border border-[#D5E5DA] bg-white p-6 shadow-xs transition-shadow hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF6EE] text-[#14532D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#15803D] tabular-nums">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#143322]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5E52]">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
