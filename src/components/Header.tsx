import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Search, X } from 'lucide-react';
import { LANGUAGES, getLangMeta, t } from '../data/i18n';
import type { Lang, Route } from '../types';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  lang: Lang;
  route: Route;
  onLangChange: (lang: Lang) => void;
  onNavigate: (hash: string) => void;
}

const NAV_ITEMS: { key: string; hash: string; match: Route['name'][] }[] = [
  { key: 'home', hash: '#/', match: ['home'] },
  { key: 'news', hash: '#/news', match: ['news', 'category', 'article'] },
  { key: 'photos', hash: '#/photos', match: ['photos'] },
  { key: 'advertise', hash: '#/advertise', match: ['advertise'] },
  { key: 'admin_desk', hash: '#/admin', match: ['admin'] },
];

export function Header({ lang, route, onLangChange, onNavigate }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [query, setQuery] = useState('');
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setLangOpen(false);
  }, [route]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentLang = getLangMeta(lang);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    onNavigate(trimmed ? `#/search?q=${encodeURIComponent(trimmed)}` : '#/search');
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-navy/10 bg-white/98 backdrop-blur-sm transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_10px_28px_-20px_rgba(10,23,78,0.45)]' : ''
      }`}
    >
      <div className="wrap flex h-[64px] items-center justify-between gap-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#/');
          }}
          className="shrink-0 whitespace-nowrap"
          aria-label="NAYANAM home"
        >
          <BrandMark tone="dark" />
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = item.match.includes(route.name);
            return (
              <a
                key={item.key}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.hash);
                }}
                className={`relative py-2 text-[13px] font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-navy' : 'text-navy/60 hover:text-navy'
                }`}
              >
                {t(lang, item.key)}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] bg-gold transition-transform duration-200 ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-label={t(lang, 'language')}
              className="flex h-10 items-center gap-1.5 rounded-md border border-navy/15 px-3 text-[12px] font-semibold text-navy transition-colors hover:bg-navy/5 whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-navy/70" aria-hidden="true" />
              <span className="hidden sm:inline">{currentLang.nativeLabel}</span>
              <span className="sm:hidden">{currentLang.code.toUpperCase()}</span>
              <ChevronDown className="h-3.5 w-3.5 text-navy/60" aria-hidden="true" />
            </button>

            {langOpen && (
              <div
                className="absolute end-0 mt-1.5 w-44 rounded-md border border-navy/12 bg-white py-1 shadow-lg"
                role="menu"
              >
                {LANGUAGES.map((option) => {
                  const selected = option.code === lang;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onLangChange(option.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-start text-[13px] transition-colors ${
                        selected
                          ? 'bg-navy font-semibold text-gold'
                          : 'text-ink hover:bg-paper'
                      }`}
                    >
                      <span>{option.nativeLabel}</span>
                      <span
                        className={`text-[11px] ${
                          selected ? 'text-white/70' : 'text-ink/45'
                        }`}
                      >
                        {option.englishLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={t(lang, 'search')}
            aria-expanded={searchOpen}
            className="grid h-10 w-10 place-items-center rounded-md text-navy transition-colors hover:bg-navy/5 shrink-0"
          >
            {searchOpen ? <X className="h-4.5 w-4.5" /> : <Search className="h-4.5 w-4.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t(lang, 'menu')}
            aria-expanded={mobileOpen}
            className="grid h-10 w-10 place-items-center rounded-md text-navy transition-colors hover:bg-navy/5 lg:hidden shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-navy/10 bg-paper">
          <form onSubmit={handleSearchSubmit} className="wrap flex items-center gap-3 py-3">
            <Search className="h-4 w-4 shrink-0 text-navy/50" aria-hidden="true" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'search_placeholder')}
              className="h-10 w-full bg-transparent text-sm text-ink placeholder:text-ink/45 focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 shrink-0 rounded-md bg-navy px-4 text-xs font-semibold text-gold transition-colors hover:bg-navy-700 whitespace-nowrap"
            >
              {t(lang, 'search')}
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav
          className="border-t border-navy/10 bg-white lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="wrap flex flex-col py-3">
            {NAV_ITEMS.map((item) => {
              const active = item.match.includes(route.name);
              return (
                <a
                  key={item.key}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.hash);
                  }}
                  className={`border-b border-navy/8 py-3 text-sm font-semibold last:border-b-0 ${
                    active ? 'text-navy' : 'text-ink/70 hover:text-navy'
                  }`}
                >
                  {t(lang, item.key)}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
