import { Globe, Landmark, Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { TRANSLATIONS } from '../lib/i18n';
import type { ActivePage, Language } from '../lib/types';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  isAdminSignedIn: boolean;
}

export function Navbar({
  activePage,
  onNavigate,
  lang,
  onLanguageChange,
  isAdminSignedIn,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[lang];

  const navItems: Array<{ id: ActivePage; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'register', label: t.nav.register },
    { id: 'track', label: t.nav.track },
    { id: 'assistant', label: t.nav.assistant },
  ];

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D5E5DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo with Kannada Subtitle */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-lg py-1"
          aria-label="GramConnect Home"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-white shadow-xs">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap">
              {t.brandName}
            </span>
            <span className="lang-kn text-xs font-medium text-[#15803D] whitespace-nowrap">
              {t.brandSubtitle}
            </span>
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative rounded-md px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  isActive
                    ? 'bg-[#EBF6EE] text-[#14532D] font-semibold'
                    : 'text-[#374151] hover:bg-[#F3F9F4] hover:text-[#14532D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language Selector + Admin Login */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <label className="relative inline-flex items-center">
            <span className="sr-only">Select Language</span>
            <Globe className="pointer-events-none absolute left-2.5 h-4 w-4 text-[#15803D]" aria-hidden="true" />
            <select
              value={lang}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              aria-label="Language"
              className="h-9 rounded-md border border-[#C6DBD0] bg-white pl-8 pr-7 text-sm font-medium text-[#1A2E22] hover:border-[#15803D] focus-visible:border-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]/20 cursor-pointer"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => handleNav('admin')}
            className={`inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-1 ${
              activePage === 'admin'
                ? 'bg-[#0F3F22] text-white'
                : 'bg-[#14532D] text-white hover:bg-[#166534]'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isAdminSignedIn ? t.nav.adminPanel : t.nav.adminLogin}</span>
          </button>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex md:hidden items-center gap-2">
          <select
            value={lang}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            aria-label="Language"
            className="h-10 rounded-md border border-[#C6DBD0] bg-white px-2.5 text-sm font-medium text-[#1A2E22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <option value="en">EN</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#C6DBD0] bg-white text-[#14532D] hover:bg-[#F3F9F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet Nav Row (md only) */}
      <div className="hidden md:flex lg:hidden items-center justify-center gap-2 border-t border-[#E6F0E9] bg-[#F8FCF9] px-4 py-2">
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#E3F3E8] text-[#14532D] font-semibold'
                  : 'text-[#374151] hover:bg-white hover:text-[#14532D]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D5E5DA] bg-white px-4 py-3 shadow-sm">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center rounded-md px-3.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EBF6EE] text-[#14532D] font-semibold'
                      : 'text-[#374151] hover:bg-[#F3F9F4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#14532D] px-4 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{isAdminSignedIn ? t.nav.adminPanel : t.nav.adminLogin}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
