import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_CONTACT, CATEGORIES, LANGUAGES, localizeText, t } from '../data/i18n';
import type { Lang } from '../types';
import { BrandMark } from './BrandMark';

interface FooterProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  onNavigate: (hash: string) => void;
}

export function Footer({ lang, onLangChange, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  const linkClick = (hash: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(hash);
  };

  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.9fr_1.3fr]">
        <div>
          <a href="#/" onClick={linkClick('#/')} className="inline-block">
            <BrandMark tone="light" />
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
            {t(lang, 'tagline')}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-white/70">
            <a
              href={BRAND_CONTACT.facebook}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              Facebook
            </a>
            <a
              href={BRAND_CONTACT.instagram}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              Instagram
            </a>
            <a
              href={BRAND_CONTACT.youtube}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              YouTube
            </a>
            <a
              href={BRAND_CONTACT.x}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-gold"
            >
              X
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-gold">
            {t(lang, 'categories')}
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-white/75">
            {CATEGORIES.slice(0, 8).map((cat) => (
              <li key={cat.slug}>
                <a
                  href={`#/category/${cat.slug}`}
                  onClick={linkClick(`#/category/${cat.slug}`)}
                  className="transition-colors hover:text-gold"
                >
                  {localizeText(cat.name, lang)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-gold">
            {t(lang, 'quick_links')}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/75">
            {[
              { hash: '#/news', key: 'news' },
              { hash: '#/photos', key: 'epaper' },
              { hash: '#/advertise', key: 'advertise_with_us' },
              { hash: '#/about', key: 'about' },
              { hash: '#/admin', key: 'admin_desk' },
              { hash: '#/privacy', key: 'privacy' },
              { hash: '#/terms', key: 'terms' },
            ].map((item) => (
              <li key={item.hash}>
                <a
                  href={item.hash}
                  onClick={linkClick(item.hash)}
                  className="transition-colors hover:text-gold"
                >
                  {t(lang, item.key)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider text-gold">
            {t(lang, 'contact')}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{BRAND_CONTACT.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a href={BRAND_CONTACT.phoneHref} className="transition-colors hover:text-gold tabular-nums">
                {BRAND_CONTACT.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="break-all transition-colors hover:text-gold"
              >
                {BRAND_CONTACT.email}
              </a>
            </li>
          </ul>

          <div className="mt-5 border-t border-white/15 pt-4">
            <label htmlFor="footer-lang" className="mb-1.5 flex items-center gap-1.5 text-xs text-white/60">
              <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {t(lang, 'language')}
            </label>
            <select
              id="footer-lang"
              value={lang}
              onChange={(e) => onLangChange(e.target.value as Lang)}
              className="h-9 w-full max-w-[200px] rounded-md border border-white/20 bg-navy-900 px-3 text-xs font-medium text-white transition-colors hover:border-gold focus:border-gold"
            >
              {LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel} — {opt.englishLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="wrap flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/55 sm:flex-row">
          <p>
            © {year} NAYANAM · {BRAND_CONTACT.publisher}. {t(lang, 'copyright')}
          </p>
          <div className="flex items-center gap-4">
            <a href="#/privacy" onClick={linkClick('#/privacy')} className="hover:text-gold">
              {t(lang, 'privacy')}
            </a>
            <span aria-hidden="true">·</span>
            <a href="#/terms" onClick={linkClick('#/terms')} className="hover:text-gold">
              {t(lang, 'terms')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
