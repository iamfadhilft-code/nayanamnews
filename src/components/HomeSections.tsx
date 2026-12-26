import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import {
  CATEGORIES,
  formatMastheadDate,
  formatNewsDate,
  getCategoryLabel,
  localizeText,
  t,
} from '../data/i18n';
import type { Article, BreakingItem, Lang, PhotoItem } from '../types';
import { EditorialImage } from './EditorialImage';

interface BreakingTickerProps {
  items: BreakingItem[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function BreakingTicker({ items, lang, onNavigate }: BreakingTickerProps) {
  if (!items.length) return null;
  const doubled = [...items, ...items];

  return (
    <div className="border-b border-navy/10 bg-gold">
      <div className="wrap flex items-stretch">
        <div className="flex shrink-0 items-center gap-2 bg-navy px-3.5 py-2.5 sm:px-4">
          <Zap className="h-3.5 w-3.5 text-gold" fill="currentColor" aria-hidden="true" />
          <span className="text-[11px] font-semibold tracking-wider text-gold whitespace-nowrap">
            {t(lang, 'breaking')}
          </span>
        </div>
        <div className="marquee-pause relative flex flex-1 items-center overflow-hidden">
          <div className="animate-marquee flex w-max items-center">
            {doubled.map((item, index) => (
              <button
                key={`${item.id}-${index}`}
                type="button"
                onClick={() => {
                  if (item.articleSlug) onNavigate(`#/news/${item.articleSlug}`);
                }}
                className="flex items-center whitespace-nowrap px-4 py-2 text-[13px] font-medium text-navy transition-opacity hover:opacity-75"
              >
                <span>{localizeText(item.text, lang)}</span>
                <span className="ms-6 text-navy/40" aria-hidden="true">
                  /
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface HeroCarouselProps {
  items: Article[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function HeroCarousel({ items, lang, onNavigate }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  const goTo = useCallback(
    (next: number) => {
      if (!count) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => {
      setIndex((curr) => (curr + 1) % count);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (!count) return null;

  const current = items[index];
  const prevItem = items[(index - 1 + count) % count];
  const nextItem = items[(index + 1) % count];

  return (
    <section
      className="bg-navy text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={t(lang, 'top_stories')}
    >
      <div className="wrap py-6 sm:py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-3 text-xs text-white/70">
          <span>
            {t(lang, 'editorial_edition')} · {formatMastheadDate(lang)}
          </span>
          <span className="tabular-nums text-white/60">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.7fr)_minmax(0,1fr)] items-stretch">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            className="group relative hidden overflow-hidden rounded-sm bg-navy-900 text-start lg:block"
            aria-label={t(lang, 'previous')}
          >
            <EditorialImage
              src={prevItem.coverImage}
              alt={localizeText(prevItem.title, lang)}
              className="h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-[11px] font-medium text-gold/90">
                {getCategoryLabel(prevItem.category, lang)}
              </p>
              <p className="headline mt-1.5 line-clamp-3 text-sm font-semibold text-white/90">
                {localizeText(prevItem.title, lang)}
              </p>
            </div>
          </button>

          <div className="relative h-[380px] overflow-hidden rounded-sm bg-navy-900 sm:h-[450px] lg:h-[500px]">
            {items.map((slide, idx) => (
              <div
                key={slide.id}
                aria-hidden={idx !== index}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <EditorialImage
                  src={slide.coverImage}
                  alt={localizeText(slide.title, lang)}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className={`h-full w-full object-cover ${
                    idx === index ? 'animate-kenburns' : ''
                  }`}
                />
              </div>
            ))}

            <div className="absolute inset-0 bg-gradient-to-t from-[#070F35]/95 via-[#0A174E]/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070F35]/70 via-transparent to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
              <div key={current.id} className="rise-in max-w-2xl">
                <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-gold">
                  <span>{getCategoryLabel(current.category, lang)}</span>
                  {current.isBreaking && (
                    <>
                      <span className="text-white/40" aria-hidden="true">·</span>
                      <span className="text-white/90">{t(lang, 'breaking')}</span>
                    </>
                  )}
                </div>
                <a
                  href={`#/news/${current.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#/news/${current.slug}`);
                  }}
                  className="group block"
                >
                  <h1 className="headline text-[26px] font-bold leading-[1.18] text-white transition-colors group-hover:text-gold sm:text-[34px] lg:text-[42px]">
                    {localizeText(current.title, lang)}
                  </h1>
                  <p className="mt-3 hidden max-w-xl text-sm leading-relaxed text-white/80 sm:line-clamp-2 sm:block">
                    {localizeText(current.excerpt, lang)}
                  </p>
                </a>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/70">
                  <span>{current.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatNewsDate(current.publishedDate, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {current.readingMinutes} {t(lang, 'minutes_read')}
                  </span>
                </div>
              </div>
            </div>

            {count > 1 && (
              <div className="absolute end-4 top-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  aria-label={t(lang, 'previous')}
                  className="grid h-10 w-10 place-items-center rounded-sm bg-navy-900/75 text-white transition-colors hover:bg-gold hover:text-navy"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  aria-label={t(lang, 'next')}
                  className="grid h-10 w-10 place-items-center rounded-sm bg-navy-900/75 text-white transition-colors hover:bg-gold hover:text-navy"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="group relative hidden overflow-hidden rounded-sm bg-navy-900 text-start lg:block"
            aria-label={t(lang, 'next')}
          >
            <EditorialImage
              src={nextItem.coverImage}
              alt={localizeText(nextItem.title, lang)}
              className="h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy/55 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-[11px] font-medium text-gold/90">
                {getCategoryLabel(nextItem.category, lang)}
              </p>
              <p className="headline mt-1.5 line-clamp-3 text-sm font-semibold text-white/90">
                {localizeText(nextItem.title, lang)}
              </p>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}

interface CategoryRibbonProps {
  activeSlug?: string | null;
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function CategoryRibbon({ activeSlug = null, lang, onNavigate }: CategoryRibbonProps) {
  return (
    <div className="border-b border-navy/10 bg-white">
      <div className="wrap">
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-3"
          role="tablist"
          aria-label={t(lang, 'categories')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={!activeSlug}
            onClick={() => onNavigate('#/news')}
            className={`shrink-0 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              !activeSlug
                ? 'bg-navy text-gold'
                : 'text-navy/70 hover:bg-paper hover:text-navy'
            }`}
          >
            {t(lang, 'all')}
          </button>
          {CATEGORIES.map((cat) => {
            const active = activeSlug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onNavigate(`#/category/${cat.slug}`)}
                className={`shrink-0 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-navy text-gold'
                    : 'text-navy/70 hover:bg-paper hover:text-navy'
                }`}
              >
                {localizeText(cat.name, lang)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeading({ eyebrow, title, actionLabel, onAction }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-navy/20 pb-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold tracking-wider text-gold-600">
            {eyebrow}
          </p>
        )}
        <h2 className="headline text-2xl font-bold text-navy sm:text-[28px]">{title}</h2>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="group flex shrink-0 items-center gap-1.5 text-xs font-semibold text-navy/70 transition-colors hover:text-navy whitespace-nowrap"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

interface NewsCardProps {
  article: Article;
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function NewsCard({ article, lang, onNavigate }: NewsCardProps) {
  return (
    <article className="group flex h-full flex-col border-b border-navy/10 pb-6">
      <a
        href={`#/news/${article.slug}`}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(`#/news/${article.slug}`);
        }}
        className="flex h-full flex-col"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-paper">
          <EditorialImage
            src={article.coverImage}
            alt={localizeText(article.title, lang)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        <p className="mt-3.5 text-xs font-semibold text-gold-600">
          {getCategoryLabel(article.category, lang)}
          <span className="mx-1.5 text-ink/30" aria-hidden="true">·</span>
          <span className="font-normal text-ink/55 tabular-nums">
            {formatNewsDate(article.publishedDate, lang)}
          </span>
        </p>
        <h3 className="headline mt-2 line-clamp-3 text-[18px] font-bold leading-snug text-navy transition-colors group-hover:text-navy-500">
          {localizeText(article.title, lang)}
        </h3>
        <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink/70">
          {localizeText(article.excerpt, lang)}
        </p>
        <p className="mt-auto pt-3 text-xs text-ink/50">
          {article.author} · <span className="tabular-nums">{article.readingMinutes}</span>{' '}
          {t(lang, 'minutes_read')}
        </p>
      </a>
    </article>
  );
}

interface FeaturedSpotlightProps {
  items: Article[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function FeaturedSpotlight({ items, lang, onNavigate }: FeaturedSpotlightProps) {
  if (!items.length) return null;
  const [lead, ...rest] = items;

  return (
    <section>
      <SectionHeading eyebrow={t(lang, 'top_stories')} title={t(lang, 'featured')} />
      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <article className="group">
          <a
            href={`#/news/${lead.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`#/news/${lead.slug}`);
            }}
            className="block"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-sm bg-paper">
              <EditorialImage
                src={lead.coverImage}
                alt={localizeText(lead.title, lang)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-4 text-xs font-semibold text-gold-600">
              {getCategoryLabel(lead.category, lang)}
              <span className="mx-1.5 text-ink/30" aria-hidden="true">·</span>
              <span className="font-normal text-ink/55">
                {formatNewsDate(lead.publishedDate, lang)}
              </span>
            </p>
            <h3 className="headline mt-2 text-2xl font-bold leading-snug text-navy transition-colors group-hover:text-navy-500">
              {localizeText(lead.title, lang)}
            </h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-ink/75">
              {localizeText(lead.excerpt, lang)}
            </p>
          </a>
        </article>

        <div className="divide-y divide-navy/10 border-t border-navy/10 lg:border-t-0">
          {rest.slice(0, 3).map((item) => (
            <article key={item.id} className="group py-4 first:pt-0">
              <a
                href={`#/news/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`#/news/${item.slug}`);
                }}
                className="grid grid-cols-[110px_1fr] gap-4 items-start"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-sm bg-paper">
                  <EditorialImage
                    src={item.coverImage}
                    alt={localizeText(item.title, lang)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gold-600">
                    {getCategoryLabel(item.category, lang)}
                  </p>
                  <h4 className="headline mt-1 line-clamp-2 text-[16px] font-bold leading-snug text-navy transition-colors group-hover:text-navy-500">
                    {localizeText(item.title, lang)}
                  </h4>
                  <p className="mt-1.5 text-xs text-ink/50">
                    {formatNewsDate(item.publishedDate, lang)} ·{' '}
                    <span className="tabular-nums">{item.readingMinutes}</span>{' '}
                    {t(lang, 'minutes_read')}
                  </p>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

interface TrendingSidebarProps {
  items: Article[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function TrendingSidebar({ items, lang, onNavigate }: TrendingSidebarProps) {
  if (!items.length) return null;
  return (
    <section className="rounded-sm bg-paper p-6">
      <div className="mb-4 border-b border-navy/15 pb-3">
        <h2 className="headline text-lg font-bold text-navy">{t(lang, 'trending')}</h2>
      </div>
      <ol className="divide-y divide-navy/10">
        {items.map((item, idx) => (
          <li key={item.id} className="py-3.5 first:pt-1 last:pb-0">
            <a
              href={`#/news/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`#/news/${item.slug}`);
              }}
              className="group grid grid-cols-[2rem_1fr] gap-3 items-start"
            >
              <span className="headline tabular-nums text-xl font-bold text-gold-600 transition-colors group-hover:text-navy">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <h3 className="headline line-clamp-3 text-[15px] font-bold leading-snug text-navy transition-colors group-hover:text-navy-500">
                  {localizeText(item.title, lang)}
                </h3>
                <p className="mt-1.5 text-xs text-ink/55 tabular-nums">
                  {item.views.toLocaleString()} {t(lang, 'views')}
                </p>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

interface PhotoStripProps {
  photos: PhotoItem[];
  lang: Lang;
  onNavigate: (hash: string) => void;
}

export function PhotoStrip({ photos, lang, onNavigate }: PhotoStripProps) {
  if (!photos.length) return null;
  return (
    <section className="border border-navy/10 p-5">
      <div className="mb-4 flex items-center justify-between border-b border-navy/10 pb-2.5">
        <h2 className="headline text-base font-bold text-navy">{t(lang, 'latest_photos')}</h2>
        <button
          type="button"
          onClick={() => onNavigate('#/photos')}
          className="text-xs font-semibold text-navy/65 transition-colors hover:text-navy"
        >
          {t(lang, 'view_all')}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {photos.slice(0, 4).map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onNavigate('#/photos')}
            className="group relative aspect-square overflow-hidden rounded-sm bg-paper text-start"
          >
            <EditorialImage
              src={photo.imageUrl}
              alt={localizeText(photo.caption, lang)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-[11px] font-medium leading-tight text-white">
              {localizeText(photo.location, lang)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
