import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react';
import {
  BRAND_CONTACT,
  formatNewsDate,
  getCategoryLabel,
  localizeText,
  t,
} from '../data/i18n';
import type { Article, Lang, PhotoItem } from '../types';
import { EditorialImage } from './EditorialImage';
import { CategoryRibbon, NewsCard, SectionHeading } from './HomeSections';

interface ArchivePageProps {
  articles: Article[];
  activeCategory: string | null;
  savedSlugs: string[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function NewsArchivePage({
  articles,
  activeCategory,
  savedSlugs,
  lang,
  onNavigate,
}: ArchivePageProps) {
  const [sortBy, setSortBy] = useState<'newest' | 'trending'>('newest');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = articles
    .filter((a) => (!activeCategory ? true : a.category === activeCategory))
    .filter((a) => (!savedOnly ? true : savedSlugs.includes(a.slug)))
    .sort((a, b) =>
      sortBy === 'trending'
        ? b.views - a.views
        : b.publishedDate.localeCompare(a.publishedDate)
    );

  const heading = activeCategory ? getCategoryLabel(activeCategory, lang) : t(lang, 'news');

  return (
    <div>
      <CategoryRibbon activeSlug={activeCategory} lang={lang} onNavigate={onNavigate} />
      <div className="wrap py-10 lg:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-navy/20 pb-4">
          <div>
            <p className="mb-1 text-xs font-semibold tracking-wider text-gold-600">
              {t(lang, 'categories')}
            </p>
            <h1 className="headline text-3xl font-bold text-navy sm:text-4xl">{heading}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              className={`h-9 rounded-sm border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                savedOnly
                  ? 'border-navy bg-navy text-gold'
                  : 'border-navy/15 text-navy hover:bg-paper'
              }`}
            >
              {t(lang, 'saved_only')} ({savedSlugs.length})
            </button>
            <select
              aria-label="Sort articles"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'trending')}
              className="h-9 rounded-sm border border-navy/15 bg-white px-3 text-xs font-semibold text-navy"
            >
              <option value="newest">{t(lang, 'sort_newest')}</option>
              <option value="trending">{t(lang, 'sort_trending')}</option>
            </select>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <NewsCard
                key={item.id}
                article={item}
                lang={lang}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-navy/20 py-16 text-center">
            <p className="headline text-xl font-bold text-navy">{t(lang, 'no_results')}</p>
            <p className="mt-2 text-sm text-ink/60">{t(lang, 'no_results_hint')}</p>
            <button
              type="button"
              onClick={() => {
                setSavedOnly(false);
                onNavigate('#/news');
              }}
              className="mt-5 rounded-sm bg-navy px-5 py-2.5 text-xs font-semibold text-gold transition-colors hover:bg-navy-700"
            >
              {t(lang, 'reset_filters')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface PhotosPageProps {
  photos: PhotoItem[];
  lang: Lang;
}

export function PhotosPage({ photos, lang }: PhotosPageProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, photos.length]);

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <div className="wrap py-10 lg:py-12">
      <SectionHeading eyebrow="NAYANAM" title={t(lang, 'latest_photos')} />

      {photos.length === 0 ? (
        <div className="border border-dashed border-navy/20 py-16 text-center">
          <p className="headline text-xl font-bold text-navy">{t(lang, 'no_results')}</p>
          <p className="mt-2 text-sm text-ink/60">
            {lang === 'ml'
              ? 'പ്രസിദ്ധീകരിച്ച ചിത്രങ്ങൾ ഇവിടെ കാണാം.'
              : 'Uploaded photos will appear here once published from the newsroom.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <figure key={photo.id} className="group border-b border-navy/10 pb-4">
            <button
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="block w-full overflow-hidden rounded-sm bg-paper text-start"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <EditorialImage
                  src={photo.imageUrl}
                  alt={localizeText(photo.caption, lang)}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
            </button>
            <figcaption className="mt-3">
              <p className="text-xs font-semibold text-gold-600">
                {getCategoryLabel(photo.category, lang)}
                <span className="mx-1.5 text-ink/30" aria-hidden="true">·</span>
                <span className="font-normal text-ink/60">
                  {localizeText(photo.location, lang)}
                </span>
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/80">
                {localizeText(photo.caption, lang)}
              </p>
              <p className="mt-2 text-xs text-ink/50">
                {photo.photographer} · {formatNewsDate(photo.date, lang)}
              </p>
            </figcaption>
          </figure>
        ))}
        </div>
      )}

      {activePhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/94 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label={t(lang, 'close')}
            className="absolute end-5 top-5 grid h-11 w-11 place-items-center rounded-sm bg-white/10 text-white hover:bg-gold hover:text-navy"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] overflow-hidden rounded-sm bg-navy">
              <EditorialImage
                src={activePhoto.imageUrl}
                alt={localizeText(activePhoto.caption, lang)}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-white">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-gold">
                  {getCategoryLabel(activePhoto.category, lang)} ·{' '}
                  {localizeText(activePhoto.location, lang)}
                </p>
                <p className="mt-1 text-sm text-white/85">
                  {localizeText(activePhoto.caption, lang)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label={t(lang, 'previous')}
                  className="grid h-10 w-10 place-items-center rounded-sm bg-white/12 text-white hover:bg-gold hover:text-navy"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="px-2 text-xs tabular-nums text-white/70">
                  {selectedIndex + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
                  aria-label={t(lang, 'next')}
                  className="grid h-10 w-10 place-items-center rounded-sm bg-white/12 text-white hover:bg-gold hover:text-navy"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SearchPageProps {
  articles: Article[];
  initialQuery: string;
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function SearchPage({ articles, initialQuery, lang, onNavigate }: SearchPageProps) {
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? articles.filter((a) => {
        const haystack = [
          a.title.ml,
          a.title.en,
          a.title.ar,
          a.excerpt.ml,
          a.excerpt.en,
          a.author,
          getCategoryLabel(a.category, lang),
          a.category,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalized);
      })
    : articles;

  return (
    <div className="wrap py-10 lg:py-12">
      <div className="mb-8 border-b border-navy/20 pb-6">
        <p className="mb-1 text-xs font-semibold tracking-wider text-gold-600">
          NAYANAM
        </p>
        <h1 className="headline text-3xl font-bold text-navy">{t(lang, 'search')}</h1>
        <div className="mt-5 flex max-w-2xl items-center gap-3 rounded-sm border border-navy/20 bg-paper px-4">
          <Search className="h-4 w-4 text-navy/50" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'search_placeholder')}
            className="h-12 w-full bg-transparent text-sm text-ink placeholder:text-ink/45 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-navy/60 hover:text-navy whitespace-nowrap"
            >
              {t(lang, 'clear_search')}
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-ink/60 tabular-nums">
          {matches.length} {matches.length === 1 ? 'story' : 'stories'}
        </p>
      </div>

      {matches.length > 0 ? (
        <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((item) => (
            <NewsCard
              key={item.id}
              article={item}
              lang={lang}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-navy/20 py-16 text-center">
          <p className="headline text-xl font-bold text-navy">{t(lang, 'no_results')}</p>
          <p className="mt-2 text-sm text-ink/60">{t(lang, 'no_results_hint')}</p>
        </div>
      )}
    </div>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  return (
    <div className="wrap py-12 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] items-start">
        <div>
          <p className="text-xs font-semibold tracking-wider text-gold-600">
            {BRAND_CONTACT.publisher}
          </p>
          <h1 className="headline mt-2 text-3xl font-bold text-navy sm:text-5xl">
            {lang === 'ml'
              ? 'സത്യസന്ധവും സ്വതന്ത്രവുമായ ഡിജിറ്റൽ പത്രപ്രവർത്തനം'
              : 'Independent, multilingual reporting rooted in Kerala'}
          </h1>
          <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-ink/80">
            <p>
              {lang === 'ml'
                ? 'മലപ്പുറം ജില്ലയിലെ മൗനത്തുൽ ഇസ്‌ലാം അറബിക് കോളേജിന്റെ ആഭിമുഖ്യത്തിൽ സിദ്ര എഡിറ്റോറിയൽ ഡെസ്ക് പ്രസിദ്ധീകരിക്കുന്ന ഡിജിറ്റൽ പത്രമാണ് നയനം. കേരളം, ഇന്ത്യ, ലോകം, വിദ്യാഭ്യാസം, കായികം, സാങ്കേതികം, ഇസ്‌ലാമികം തുടങ്ങിയ വിഭാഗങ്ങളിലെ വാർത്തകൾ ആറ് ഭാഷകളിലായി വായനക്കാരിലേക്ക് എത്തിക്കുന്നു.'
                : 'NAYANAM is a digital newspaper published by the Sidra Editorial Desk at Maunathul Islam Arabic College in Malappuram district, Kerala. We cover Kerala, India, global affairs, education, sports, science, business, and cultural heritage in six languages: Malayalam, English, Arabic, French, Spanish, and Turkish.'}
            </p>
            <p>
              {lang === 'ml'
                ? 'വേഗതയേക്കാൾ കൃത്യതയ്ക്കും, ബഹളത്തേക്കാൾ വ്യക്തതയ്ക്കും മുൻഗണന നൽകുന്നതാണ് ഞങ്ങളുടെ വാർത്താനയം. വിദ്യാർത്ഥികൾ, പ്രവാസികൾ, പൊതുസമൂഹം എന്നിവർക്ക് വിശ്വസനീയമായ വായനാനുഭവം ഒരുക്കുകയാണ് നയനത്തിന്റെ ലക്ഷ്യം.'
                : 'Our editorial charter prioritizes verification over velocity and clarity over noise. Every story is edited for readable typography, accessible multilingual presentation, and respectful civic discourse.'}
            </p>
          </div>
        </div>

        <aside className="rounded-sm bg-paper p-7">
          <h2 className="headline border-b border-navy/15 pb-3 text-xl font-bold text-navy">
            {t(lang, 'contact')}
          </h2>
          <dl className="mt-5 space-y-5 text-sm text-ink/80">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-navy">Editorial Bureau</dt>
                <dd className="mt-1 leading-relaxed">{BRAND_CONTACT.address}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-navy">Telephone</dt>
                <dd className="mt-1 tabular-nums">
                  <a href={BRAND_CONTACT.phoneHref} className="hover:underline">
                    {BRAND_CONTACT.phone}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-navy">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${BRAND_CONTACT.email}`} className="break-all hover:underline">
                    {BRAND_CONTACT.email}
                  </a>
                </dd>
              </div>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

export function AdvertisePage({
  lang,
  onSubmitEnquiry,
}: {
  lang: Lang;
  onSubmitEnquiry?: (enquiry: {
    name: string;
    email: string;
    organization: string;
    placement: string;
    message: string;
  }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [placement, setPlacement] = useState('homepage_banner');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onSubmitEnquiry?.({
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim(),
      placement,
      message: message.trim(),
    });
    setSubmitted(true);
  };

  return (
    <div className="wrap py-12 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1fr] items-start">
        <div>
          <p className="text-xs font-semibold tracking-wider text-gold-600">NAYANAM</p>
          <h1 className="headline mt-2 text-3xl font-bold text-navy sm:text-4xl">
            {t(lang, 'advertise_with_us')}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/75">
            {t(lang, 'partner_body')}
          </p>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full border-collapse text-start text-sm">
              <thead>
                <tr className="border-b-2 border-navy text-xs font-semibold text-navy">
                  <th className="py-3 pe-4 text-start">Placement</th>
                  <th className="py-3 px-4 text-start">Format</th>
                  <th className="py-3 ps-4 text-end">Languages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10 text-ink/80">
                <tr>
                  <td className="py-3.5 pe-4 font-semibold text-navy">Homepage Feature Banner</td>
                  <td className="py-3.5 px-4 tabular-nums">1200 × 240 px</td>
                  <td className="py-3.5 ps-4 text-end tabular-nums">6</td>
                </tr>
                <tr>
                  <td className="py-3.5 pe-4 font-semibold text-navy">Article Sidebar Slot</td>
                  <td className="py-3.5 px-4 tabular-nums">320 × 280 px</td>
                  <td className="py-3.5 ps-4 text-end tabular-nums">6</td>
                </tr>
                <tr>
                  <td className="py-3.5 pe-4 font-semibold text-navy">Category Header Sponsorship</td>
                  <td className="py-3.5 px-4">Exclusive desk credit</td>
                  <td className="py-3.5 ps-4 text-end tabular-nums">6</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-sm bg-paper p-7 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-navy" aria-hidden="true" />
              <h2 className="headline mt-4 text-2xl font-bold text-navy">Inquiry Received</h2>
              <p className="mt-2 text-sm text-ink/75">{t(lang, 'inquiry_sent')}</p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setOrganization('');
                  setMessage('');
                }}
                className="mt-6 rounded-sm bg-navy px-5 py-2.5 text-xs font-semibold text-gold hover:bg-navy-700"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                  placeholder="Your name"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                    placeholder="name@company.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy">Organization</label>
                  <input
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                    placeholder="Company or institution"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy">Placement</label>
                <select
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value)}
                  className="h-11 w-full rounded-sm border border-navy/15 bg-white px-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                >
                  <option value="homepage_banner">Homepage Feature Banner</option>
                  <option value="sidebar">Article Sidebar Slot</option>
                  <option value="category_sponsor">Category Header Sponsorship</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy">Campaign Notes</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-sm border border-navy/15 bg-white p-3.5 text-sm text-ink focus:border-navy focus:outline-none"
                  placeholder="Target dates, language edition, or creative dimensions..."
                />
              </div>
              <button
                type="submit"
                className="h-11 w-full rounded-sm bg-navy text-xs font-semibold tracking-wide text-gold transition-colors hover:bg-navy-700"
              >
                {t(lang, 'submit_inquiry')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function PolicyPage({ mode, lang }: { mode: 'privacy' | 'terms'; lang: Lang }) {
  const isPrivacy = mode === 'privacy';
  return (
    <div className="wrap py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-gold-600">NAYANAM</p>
        <h1 className="headline mt-2 text-3xl font-bold text-navy sm:text-4xl">
          {t(lang, isPrivacy ? 'privacy' : 'terms')}
        </h1>
        <div className="article-body mt-8 space-y-5 text-[15.5px]">
          {isPrivacy ? (
            <>
              <p>
                NAYANAM stores your preferred reading language, saved stories, and optional local newsroom drafts directly in your browser&apos;s local storage so your reading experience remains fast and private.
              </p>
              <p>
                We do not sell reader contact details or share personal browsing activity with third-party advertising networks. Advertising inquiries sent through our form are used solely to respond to sponsorship requests.
              </p>
              <p>
                For privacy questions, contact our editorial desk at{' '}
                <a href={`mailto:${BRAND_CONTACT.email}`} className="font-semibold text-navy underline">
                  {BRAND_CONTACT.email}
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <p>
                Articles, captions, and visual materials published on NAYANAM are intended for personal, educational, and non-commercial reading unless written permission is granted by the Sidra Editorial Desk.
              </p>
              <p>
                When quoting or citing our reporting, please credit NAYANAM along with the author and publication date.
              </p>
              <p>
                Editorial corrections or reprint inquiries may be addressed to{' '}
                <a href={`mailto:${BRAND_CONTACT.email}`} className="font-semibold text-navy underline">
                  {BRAND_CONTACT.email}
                </a>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
