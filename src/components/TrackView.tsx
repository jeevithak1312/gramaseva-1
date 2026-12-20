import { AlertCircle, CheckCircle2, Image as ImageIcon, Search, XCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { trackComplaintByIdAndMobile } from '../lib/complaints';
import { TRANSLATIONS } from '../lib/i18n';
import type { ComplaintStatus, ComplaintTrackerRecord, Language } from '../lib/types';
import { StatusBadge } from './StatusBadge';

interface TrackViewProps {
  lang: Language;
  prefill?: { complaintId: string; mobileNumber: string } | null;
  onPrefillConsumed?: () => void;
}

const PROGRESS_STEPS: ComplaintStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

function formatDate(isoOrTimestamp: { toDate?: () => Date } | string | null | undefined, lang: Language): string {
  let d: Date | null = null;
  if (typeof isoOrTimestamp === 'string') {
    const parsed = new Date(isoOrTimestamp);
    if (!Number.isNaN(parsed.getTime())) d = parsed;
  } else if (isoOrTimestamp && typeof isoOrTimestamp.toDate === 'function') {
    d = isoOrTimestamp.toDate();
  }
  if (!d) return '—';
  return d.toLocaleDateString(lang === 'kn' ? 'kn-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function TrackView({ lang, prefill, onPrefillConsumed }: TrackViewProps) {
  const t = TRANSLATIONS[lang];
  const [complaintId, setComplaintId] = useState(prefill?.complaintId || '');
  const [mobileNumber, setMobileNumber] = useState(prefill?.mobileNumber || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [record, setRecord] = useState<ComplaintTrackerRecord | null>(null);
  const [isOfflineCopy, setIsOfflineCopy] = useState(false);

  const runLookup = async (idVal: string, mobileVal: string) => {
    const cleanId = idVal.trim().toUpperCase();
    const cleanMobile = mobileVal.trim();

    if (!/^GC-\d{4}-[A-Z0-9]{6}$/.test(cleanId) || !/^\d{10}$/.test(cleanMobile)) {
      setError(t.track.invalidInput);
      setNotFound(false);
      setRecord(null);
      setIsOfflineCopy(false);
      return;
    }

    setError('');
    setNotFound(false);
    setLoading(true);
    try {
      const result = await trackComplaintByIdAndMobile(cleanId, cleanMobile);
      if (!result) {
        setRecord(null);
        setIsOfflineCopy(false);
        setNotFound(true);
      } else {
        setRecord(result.record);
        setIsOfflineCopy(result.isOfflineCopy);
      }
    } catch (err) {
      console.error('Track lookup failed:', err);
      setError(t.register.validation.generic);
      setRecord(null);
      setIsOfflineCopy(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (prefill?.complaintId && prefill?.mobileNumber) {
      setComplaintId(prefill.complaintId);
      setMobileNumber(prefill.mobileNumber);
      void runLookup(prefill.complaintId, prefill.mobileNumber);
      onPrefillConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.complaintId, prefill?.mobileNumber]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runLookup(complaintId, mobileNumber);
  };

  const activeStepIndex = record
    ? record.status === 'Rejected'
      ? -1
      : PROGRESS_STEPS.indexOf(record.status)
    : -1;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl">
          {t.track.heading}
        </h1>
        <p className="mt-2 text-sm text-[#43574B] sm:text-base">{t.track.description}</p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#D5E5DA] bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label htmlFor="track-id" className="block text-sm font-semibold text-[#143322]">
              {t.track.idLabel}
            </label>
            <input
              id="track-id"
              type="text"
              maxLength={14}
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value.toUpperCase())}
              placeholder={t.track.idPlaceholder}
              className="mt-1.5 w-full rounded-lg border border-[#C6DBD0] px-3.5 py-2.5 font-mono text-sm text-[#1A2E22] uppercase placeholder:font-sans placeholder:normal-case placeholder:text-[#7A8C80] focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="track-mobile" className="block text-sm font-semibold text-[#143322]">
              {t.track.mobileLabel}
            </label>
            <input
              id="track-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder={t.track.mobilePlaceholder}
              className="mt-1.5 w-full rounded-lg border border-[#C6DBD0] px-3.5 py-2.5 font-mono text-sm text-[#1A2E22] placeholder:font-sans placeholder:text-[#7A8C80] focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#166534] disabled:opacity-60 whitespace-nowrap"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{loading ? t.track.trackingBtn : t.track.trackBtn}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#F5C2C2] bg-[#FEECEC] px-3.5 py-2.5 text-sm text-[#991B1B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Not Found State */}
      {notFound && (
        <div className="mt-6 rounded-2xl border border-[#F3D9A4] bg-[#FEF8EC] p-6 text-center">
          <h2 className="text-base font-semibold text-[#92400E]">{t.track.notFoundTitle}</h2>
          <p className="mt-1.5 text-sm text-[#78350F]">{t.track.notFoundDesc}</p>
        </div>
      )}

      {/* Result Card */}
      {record && (
        <div className="mt-6 space-y-6 rounded-2xl border border-[#D5E5DA] bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6F0E9] pb-5">
            <div>
              <p className="text-xs font-medium text-[#5B6E62]">{t.track.details.complaintId}</p>
              <p className="mt-0.5 font-mono text-xl font-bold text-[#14532D] tabular-nums sm:text-2xl">
                {record.complaintId}
              </p>
              <p className="mt-1 text-xs text-[#5B6E62]">
                {t.track.details.regDate}: {formatDate(record.createdAt, lang)}
              </p>
              {isOfflineCopy && (
                <p className="mt-1 text-xs font-medium text-[#92400E]">
                  {lang === 'kn'
                    ? 'ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿದ ದೂರು · ಆನ್‌ಲೈನ್ ಆದಾಗ ಸಿಂಕ್ ಆಗುತ್ತದೆ'
                    : 'Saved on this device · Will sync automatically when online'}
                </p>
              )}
            </div>
            <StatusBadge status={record.status} lang={lang} />
          </div>

          {/* Progress Timeline */}
          <div>
            <h2 className="text-sm font-semibold text-[#143322]">{t.track.details.timelineTitle}</h2>
            {record.status === 'Rejected' ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#F5C2C2] bg-[#FEECEC] px-4 py-3 text-sm text-[#991B1B]">
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="font-medium">{t.statuses.Rejected}</span>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed = idx <= activeStepIndex;
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <div
                      key={step}
                      className={`rounded-xl border px-3.5 py-3 ${
                        isCurrent
                          ? 'border-[#15803D] bg-[#EBF6EE]'
                          : completed
                            ? 'border-[#CBE4D3] bg-[#F6FBF7]'
                            : 'border-[#E6F0E9] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                            completed ? 'bg-[#14532D] text-white' : 'bg-[#E6F0E9] text-[#5B6E62]'
                          }`}
                        >
                          {completed ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            completed ? 'text-[#14532D]' : 'text-[#5B6E62]'
                          }`}
                        >
                          {t.statuses[step]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Details Grid */}
          <dl className="grid gap-4 border-t border-[#E6F0E9] pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.citizenName}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#143322]">{record.citizenName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.category}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#143322]">
                {t.categories[record.category]}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.mobileMasked}</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium text-[#143322] tabular-nums">
                ••••••{record.mobileLast4}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.village}</dt>
              <dd className="mt-0.5 text-sm text-[#143322]">{record.village}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">{t.track.details.gramPanchayat}</dt>
              <dd className="mt-0.5 text-sm text-[#143322]">{record.gramPanchayat}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#5B6E62]">
                {t.track.details.taluk} / {t.track.details.district}
              </dt>
              <dd className="mt-0.5 text-sm text-[#143322]">
                {record.taluk}, {record.district}
              </dd>
            </div>
          </dl>

          <div className="space-y-4 border-t border-[#E6F0E9] pt-5">
            <div>
              <h3 className="text-xs font-medium text-[#5B6E62]">{t.track.details.description}</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#1F2937]">
                {record.description}
              </p>
            </div>

            {record.hasImage && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#CBE4D3] bg-[#F3F9F4] px-3 py-2 text-xs font-medium text-[#14532D]">
                <ImageIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.track.details.imageAttached}</span>
              </div>
            )}

            <div className="rounded-xl border border-[#CBE4D3] bg-[#F3F9F4] p-4">
              <h3 className="text-xs font-semibold text-[#14532D]">{t.track.details.remarks}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#2D4436]">
                {record.adminRemarks || t.track.details.noRemarks}
              </p>
            </div>
          </div>

          {/* History Entries */}
          {Array.isArray(record.statusHistory) && record.statusHistory.length > 0 && (
            <div className="border-t border-[#E6F0E9] pt-5">
              <ul className="space-y-3">
                {[...record.statusHistory].reverse().map((entry, idx) => (
                  <li key={`${entry.timestampISO}-${idx}`} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <div>
                      <span className="font-semibold text-[#14532D]">{t.statuses[entry.status]}</span>
                      <span className="mx-2 text-[#9CA3AF]">·</span>
                      <span className="text-[#374151]">{entry.remark}</span>
                    </div>
                    <span className="text-xs text-[#5B6E62] tabular-nums">
                      {formatDate(entry.timestampISO, lang)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
