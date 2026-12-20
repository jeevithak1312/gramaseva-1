import { Landmark } from 'lucide-react';
import { TRANSLATIONS } from '../lib/i18n';
import type { ActivePage, Language } from '../lib/types';

interface FooterProps {
  lang: Language;
  onNavigate: (page: ActivePage) => void;
}

export function Footer({ lang, onNavigate }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="mt-auto border-t border-[#D5E5DA] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14532D] text-white">
                <Landmark className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-base font-bold text-[#14532D]">{t.brandName}</p>
                <p className="lang-kn text-xs text-[#15803D]">{t.brandSubtitle}</p>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#4B5E52]">{t.footer.about}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#14532D]">{t.footer.linksTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#43574B]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#14532D] hover:underline"
                >
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="hover:text-[#14532D] hover:underline"
                >
                  {t.nav.register}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="hover:text-[#14532D] hover:underline"
                >
                  {t.nav.track}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('assistant')}
                  className="hover:text-[#14532D] hover:underline"
                >
                  {t.nav.assistant}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#14532D]">{t.footer.helplineTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5E52]">{t.footer.helplineNote}</p>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="mt-3 text-sm font-medium text-[#15803D] hover:text-[#14532D] hover:underline"
            >
              {t.nav.adminLogin}
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-[#E6F0E9] pt-6 text-center text-xs text-[#5B6E62]">
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
