import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  MessageSquare,
  SearchCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ALLOWED_IMAGE_TYPES,
  compressImageToDataUrl,
  MAX_IMAGE_BYTES,
  submitComplaint,
} from '../lib/complaints';
import { TRANSLATIONS } from '../lib/i18n';
import { COMPLAINT_CATEGORIES, type ComplaintCategory, type Language } from '../lib/types';

interface RegisterViewProps {
  lang: Language;
  onSuccessRefreshStats: () => void;
  onTrackCreated: (complaintId: string, mobileNumber: string) => void;
}

interface FormState {
  fullName: string;
  mobileNumber: string;
  village: string;
  gramPanchayat: string;
  district: string;
  taluk: string;
  category: ComplaintCategory | '';
  description: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  mobileNumber: '',
  village: '',
  gramPanchayat: '',
  district: '',
  taluk: '',
  category: '',
  description: '',
};

interface UploadedImageState {
  previewUrl: string;
  dataUrl: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
  sizeBytes: number;
}

export function RegisterView({
  lang,
  onSuccessRefreshStats,
  onTrackCreated,
}: RegisterViewProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | 'image' | 'submit', string>>>({});
  const [image, setImage] = useState<UploadedImageState | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    complaintId: string;
    mobileNumber: string;
    savedOffline: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      setErrors((prev) => ({ ...prev, image: t.register.validation.imageType }));
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, image: t.register.validation.imageSize }));
      e.target.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, image: undefined }));
    setCompressing(true);
    try {
      const { dataUrl, mimeType } = await compressImageToDataUrl(file);
      setImage({
        previewUrl: dataUrl,
        dataUrl,
        mimeType,
        fileName: file.name,
        sizeBytes: file.size,
      });
    } catch {
      setErrors((prev) => ({ ...prev, image: t.register.validation.imageType }));
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState | 'image' | 'submit', string>> = {};
    if (form.fullName.trim().length < 2) next.fullName = t.register.validation.fullName;
    if (!/^[0-9]{10}$/.test(form.mobileNumber.trim())) next.mobileNumber = t.register.validation.mobile;
    if (form.village.trim().length < 2) next.village = t.register.validation.village;
    if (form.gramPanchayat.trim().length < 2) next.gramPanchayat = t.register.validation.gramPanchayat;
    if (form.district.trim().length < 2) next.district = t.register.validation.district;
    if (form.taluk.trim().length < 2) next.taluk = t.register.validation.taluk;
    if (!form.category) next.category = t.register.validation.category;
    if (form.description.trim().length < 10) next.description = t.register.validation.description;

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !form.category) return;

    setSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: undefined }));

    try {
      const { complaintId, savedOffline } = await submitComplaint({
        fullName: form.fullName,
        mobileNumber: form.mobileNumber,
        village: form.village,
        gramPanchayat: form.gramPanchayat,
        district: form.district,
        taluk: form.taluk,
        category: form.category,
        description: form.description,
        image: image
          ? {
              dataUrl: image.dataUrl,
              mimeType: image.mimeType,
              fileName: image.fileName,
            }
          : null,
      });

      setSubmittedResult({
        complaintId,
        mobileNumber: form.mobileNumber.trim(),
        savedOffline,
      });
      setCopied(false);
      onSuccessRefreshStats();
    } catch (err) {
      console.error('Complaint submission failed:', err);
      setErrors((prev) => ({ ...prev, submit: t.register.validation.generic }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = async () => {
    if (!submittedResult) return;
    try {
      await navigator.clipboard.writeText(submittedResult.complaintId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = submittedResult.complaintId;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setImage(null);
    setErrors({});
    setSubmittedResult(null);
    setCopied(false);
  };

  if (submittedResult) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="rounded-2xl border border-[#CBE4D3] bg-white p-6 shadow-sm sm:p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F6EC] text-[#14532D]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#14532D] sm:text-3xl">
            {t.register.success.title}
          </h1>
          <p className="mt-2 text-sm text-[#43574B] sm:text-base">{t.register.success.subtitle}</p>

          <div className="mt-6 rounded-xl border border-[#CBE4D3] bg-[#F3F9F4] p-5">
            <p className="text-xs font-semibold text-[#15803D]">
              {t.register.success.complaintIdLabel}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold tracking-wider text-[#14532D] tabular-nums sm:text-3xl">
              {submittedResult.complaintId}
            </p>
            <button
              type="button"
              onClick={handleCopyId}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#15803D] bg-white px-4 py-2 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#EBF6EE]"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  <span>{t.register.success.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{t.register.success.copyBtn}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-[#F3D9A4] bg-[#FEF8EC] p-4 text-left">
            <div className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#92400E]">
                  {t.register.success.smsLabel}
                </p>
                <p className="mt-1 text-sm text-[#78350F]">
                  {t.register.success.smsMessage} ({submittedResult.complaintId} · +91{' '}
                  {submittedResult.mobileNumber})
                </p>
              </div>
            </div>
          </div>

          {submittedResult.savedOffline && (
            <div className="mt-3 rounded-xl border border-[#CBE4D3] bg-[#F3F9F4] px-4 py-3 text-left text-xs font-medium text-[#14532D]">
              {lang === 'kn'
                ? 'ಈ ದೂರನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಬಂದ ತಕ್ಷಣ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸಿಂಕ್ ಆಗುತ್ತದೆ.'
                : 'Saved safely on this device without mobile data. It will sync automatically to the database when connectivity returns.'}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onTrackCreated(submittedResult.complaintId, submittedResult.mobileNumber)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#14532D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <SearchCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t.register.success.trackNowBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C6DBD0] bg-white px-5 py-2.5 text-sm font-semibold text-[#143322] hover:bg-[#F3F9F4]"
            >
              {t.register.success.registerAnotherBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#14532D] sm:text-3xl">
          {t.register.heading}
        </h1>
        <p className="mt-2 text-sm text-[#43574B] sm:text-base">{t.register.description}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#D5E5DA] bg-white p-5 shadow-sm sm:p-8"
      >
        {errors.submit && (
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#F5C2C2] bg-[#FEECEC] px-4 py-3 text-sm text-[#991B1B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errors.submit}</span>
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          {/* Full Name */}
          <div>
            <label htmlFor="gc-fullname" className="block text-sm font-semibold text-[#143322]">
              {t.register.fullName} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-fullname"
              type="text"
              maxLength={100}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder={t.register.fullNamePlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.fullName ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.fullName && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.fullName}</p>}
          </div>

          {/* Mobile Number */}
          <div>
            <label htmlFor="gc-mobile" className="block text-sm font-semibold text-[#143322]">
              {t.register.mobileNumber} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={form.mobileNumber}
              onChange={(e) => updateField('mobileNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder={t.register.mobilePlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono text-[#1A2E22] placeholder:font-sans placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.mobileNumber ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.mobileNumber && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.mobileNumber}</p>
            )}
          </div>

          {/* Village */}
          <div>
            <label htmlFor="gc-village" className="block text-sm font-semibold text-[#143322]">
              {t.register.village} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-village"
              type="text"
              maxLength={100}
              value={form.village}
              onChange={(e) => updateField('village', e.target.value)}
              placeholder={t.register.villagePlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.village ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.village && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.village}</p>}
          </div>

          {/* Gram Panchayat */}
          <div>
            <label htmlFor="gc-gp" className="block text-sm font-semibold text-[#143322]">
              {t.register.gramPanchayat} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-gp"
              type="text"
              maxLength={100}
              value={form.gramPanchayat}
              onChange={(e) => updateField('gramPanchayat', e.target.value)}
              placeholder={t.register.gramPanchayatPlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.gramPanchayat ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.gramPanchayat && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.gramPanchayat}</p>
            )}
          </div>

          {/* District */}
          <div>
            <label htmlFor="gc-district" className="block text-sm font-semibold text-[#143322]">
              {t.register.district} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-district"
              type="text"
              maxLength={100}
              value={form.district}
              onChange={(e) => updateField('district', e.target.value)}
              placeholder={t.register.districtPlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.district ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.district && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.district}</p>}
          </div>

          {/* Taluk */}
          <div>
            <label htmlFor="gc-taluk" className="block text-sm font-semibold text-[#143322]">
              {t.register.taluk} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="gc-taluk"
              type="text"
              maxLength={100}
              value={form.taluk}
              onChange={(e) => updateField('taluk', e.target.value)}
              placeholder={t.register.talukPlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.taluk ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.taluk && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.taluk}</p>}
          </div>

          {/* Complaint Category */}
          <div className="md:col-span-2">
            <label htmlFor="gc-category" className="block text-sm font-semibold text-[#143322]">
              {t.register.category} <span className="text-[#B91C1C]">*</span>
            </label>
            <select
              id="gc-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value as ComplaintCategory | '')}
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1A2E22] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.category ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            >
              <option value="">{t.register.categoryPlaceholder}</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.category}</p>}
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between">
              <label htmlFor="gc-description" className="block text-sm font-semibold text-[#143322]">
                {t.register.descriptionLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <span className="tabular-nums text-xs text-[#5B6E62]">{form.description.length}/2000</span>
            </div>
            <textarea
              id="gc-description"
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder={t.register.descriptionPlaceholder}
              className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1A2E22] placeholder:text-[#7A8C80] focus:outline-none focus:ring-2 focus:ring-[#15803D]/25 ${
                errors.description ? 'border-[#DC2626] bg-[#FFF8F8]' : 'border-[#C6DBD0] focus:border-[#15803D]'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-[#B91C1C]">{errors.description}</p>
            )}
          </div>

          {/* Upload Image */}
          <div className="md:col-span-2">
            <span className="block text-sm font-semibold text-[#143322]">{t.register.uploadImage}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {!image ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={compressing}
                className="mt-1.5 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#A9CBB5] bg-[#F6FBF7] px-4 py-7 text-center transition-colors hover:border-[#15803D] hover:bg-[#EDF7F0]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E3F3E8] text-[#14532D]">
                  {compressing ? <Upload className="h-5 w-5" /> : <ImagePlus className="h-5 w-5" />}
                </span>
                <span className="mt-2.5 text-sm font-semibold text-[#14532D]">
                  {compressing ? 'Processing image…' : t.register.uploadImage}
                </span>
                <span className="mt-1 text-xs text-[#5B6E62]">{t.register.uploadHint}</span>
              </button>
            ) : (
              <div className="mt-1.5 flex flex-col gap-4 rounded-xl border border-[#CBE4D3] bg-[#F6FBF7] p-4 sm:flex-row sm:items-center">
                <img
                  src={image.previewUrl}
                  alt="Uploaded complaint evidence preview"
                  className="h-28 w-full rounded-lg border border-[#D5E5DA] object-cover sm:w-36 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#143322]">{image.fileName}</p>
                  <p className="mt-0.5 tabular-nums text-xs text-[#5B6E62]">
                    {(image.sizeBytes / 1024).toFixed(0)} KB
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-md border border-[#C6DBD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#143322] hover:bg-[#EDF7F0]"
                    >
                      {t.register.changeImage}
                    </button>
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#F5C2C2] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEECEC]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.register.removeImage}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
            {errors.image && <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{errors.image}</p>}
          </div>
        </div>

        <div className="mt-7 flex justify-end border-t border-[#E6F0E9] pt-5">
          <button
            type="submit"
            disabled={submitting || compressing}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#14532D] px-8 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting ? t.register.submittingBtn : t.register.submitBtn}
          </button>
        </div>
      </form>
    </section>
  );
}
