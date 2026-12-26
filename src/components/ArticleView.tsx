import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, Share2 } from 'lucide-react';
import { formatNewsDate, getCategoryLabel, localizeText, t } from '../data/i18n';
import type { Article, Lang } from '../types';
import { EditorialImage } from './EditorialImage';
import { NewsCard, SectionHeading } from './HomeSections';

interface ArticleViewProps {
  article: Article;
  related: Article[];
  lang: Lang;
  isSaved: boolean;
  onToggleSave: (slug: string) => void;
  onShare: (article: Article) => void;
  onNavigate: (hash: string) => void;
}

export function ArticleView({
  article,
  related,
  lang,
  isSaved,
  onToggleSave,
  onShare,
  onNavigate,
}: ArticleViewProps) {
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [article.slug]);

  const paragraphs = lang === 'ml' ? article.body.ml : article.body.en;
  const quote = localizeText(article.pullQuote, lang);

  return (
    <article className="bg-white">
      <div
        className="fixed inset-x-0 top-[64px] z-40 h-[3px] bg-transparent"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gold transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="wrap py-8 lg:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-navy/10 pb-4">
            <button
              type="button"
              onClick={() => onNavigate('#/news')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-navy/70 transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t(lang, 'back_to_news')}</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-sm border border-navy/15 bg-paper p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setFontScale('normal')}
                  className={`rounded-sm px-2.5 py-1 font-semibold transition-colors ${
                    fontScale === 'normal' ? 'bg-white text-navy shadow-xs' : 'text-ink/60'
                  }`}
                  aria-label="Standard text size"
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setFontScale('large')}
                  className={`rounded-sm px-2.5 py-1 font-semibold transition-colors ${
                    fontScale === 'large' ? 'bg-white text-navy shadow-xs' : 'text-ink/60'
                  }`}
                  aria-label="Larger text size"
                >
                  A+
                </button>
              </div>
              <button
                type="button"
                onClick={() => onToggleSave(article.slug)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-semibold transition-colors ${
                  isSaved
                    ? 'border-navy bg-navy text-gold'
                    : 'border-navy/15 text-navy hover:bg-paper'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isSaved ? t(lang, 'saved') : t(lang, 'save_story')}</span>
              </button>
              <button
                type="button"
                onClick={() => onShare(article)}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-navy/15 px-3 text-xs font-semibold text-navy transition-colors hover:bg-paper"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t(lang, 'share')}</span>
              </button>
            </div>
          </div>

          <header>
            <p className="text-xs font-semibold text-gold-600">
              <button
                type="button"
                onClick={() => onNavigate(`#/category/${article.category}`)}
                className="hover:underline"
              >
                {getCategoryLabel(article.category, lang)}
              </button>
              {article.isBreaking && (
                <>
                  <span className="mx-2 text-ink/30" aria-hidden="true">·</span>
                  <span className="text-navy">{t(lang, 'breaking')}</span>
                </>
              )}
            </p>
            <h1 className="headline mt-3 text-3xl font-bold leading-[1.18] text-navy sm:text-[40px] lg:text-[44px]">
              {localizeText(article.title, lang)}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/75">
              {localizeText(article.excerpt, lang)}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink/60">
              <span className="font-semibold text-navy">{article.author}</span>
              <span aria-hidden="true">·</span>
              <span>{formatNewsDate(article.publishedDate, lang)}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {article.readingMinutes} {t(lang, 'minutes_read')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {article.views.toLocaleString()} {t(lang, 'views')}
              </span>
            </div>
          </header>

          <figure className="mt-8">
            <div className="aspect-[16/9] overflow-hidden rounded-sm bg-paper">
              <EditorialImage
                src={article.coverImage}
                alt={localizeText(article.title, lang)}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 text-xs italic text-ink/60">
              {localizeText(article.imageCaption, lang)}
            </figcaption>
          </figure>

          <div
            className={`article-body mx-auto mt-10 max-w-[68ch] ${
              fontScale === 'large' ? 'text-[1.2rem]' : 'text-[1.06rem]'
            }`}
          >
            {paragraphs.map((para, idx) => (
              <div key={idx}>
                <p className={idx === 0 ? 'article-dropcap' : ''}>{para}</p>
                {idx === 1 && quote && (
                  <blockquote className="my-8 border-y border-navy/15 py-6 text-center">
                    <p className="headline text-xl italic leading-snug text-navy sm:text-2xl">
                      {quote}
                    </p>
                  </blockquote>
                )}
              </div>
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-navy/15 pt-12">
            <SectionHeading
              title={t(lang, 'related_stories')}
              actionLabel={t(lang, 'view_all')}
              onAction={() => onNavigate('#/news')}
            />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((item) => (
                <NewsCard
                  key={item.id}
                  article={item}
                  lang={lang}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
