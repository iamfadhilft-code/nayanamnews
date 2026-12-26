import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Languages,
  Layers,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, LANGUAGES, getCategoryLabel, localizeText } from '../data/i18n';
import type {
  AdEnquiry,
  AdItem,
  Article,
  BreakingItem,
  Lang,
  PhotoItem,
  SiteSettings,
} from '../types';
import { LogoIcon } from './BrandMark';
import { EditorialImage } from './EditorialImage';
import { ImageUploadField } from './ImageUploadField';

type AdminSection =
  | 'overview'
  | 'news'
  | 'photos'
  | 'ads'
  | 'categories'
  | 'translations'
  | 'settings';

interface AdminDashboardProps {
  articles: Article[];
  photos: PhotoItem[];
  ads: AdItem[];
  enquiries: AdEnquiry[];
  breaking: BreakingItem[];
  settings: SiteSettings;
  authEmail?: string;
  onSaveArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  onAddPhoto: (photo: PhotoItem) => void;
  onDeletePhoto: (id: string) => void;
  onAddAd: (ad: AdItem) => void;
  onToggleAd: (id: string) => void;
  onDeleteAd: (id: string) => void;
  onDeleteEnquiry: (id: string) => void;
  onAddBreaking: (item: BreakingItem) => void;
  onDeleteBreaking: (id: string) => void;
  onSaveTranslations: (id: string, title: Article['title']) => void;
  onUpdateSettings: (next: SiteSettings) => void;
  onResetDefaults: () => void;
  onExitToSite: () => void;
  onSignOut: () => void;
}

const SIDEBAR_ITEMS: { id: AdminSection; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'photos', label: 'Photos', icon: ImageIcon },
  { id: 'ads', label: 'Advertisements', icon: Megaphone },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'translations', label: 'Translations', icon: Languages },
  { id: 'settings', label: 'Settings', icon: Settings },
];


function formatDisplayTimestamp(article: Article): string {
  if (article.publishedAt) return article.publishedAt;
  const parsed = new Date(`${article.publishedDate}T11:15:00`);
  if (Number.isNaN(parsed.getTime())) return article.publishedDate;
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function AdminDashboard({
  articles,
  photos,
  ads,
  enquiries,
  breaking,
  settings,
  authEmail,
  onSaveArticle,
  onDeleteArticle,
  onAddPhoto,
  onDeletePhoto,
  onAddAd,
  onToggleAd,
  onDeleteAd,
  onDeleteEnquiry,
  onAddBreaking,
  onDeleteBreaking,
  onSaveTranslations,
  onUpdateSettings,
  onResetDefaults,
  onExitToSite,
  onSignOut,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [newsFilter, setNewsFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [newsQuery, setNewsQuery] = useState('');

  // Article modal state
  const [formTitleMl, setFormTitleMl] = useState('');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formExcerpt, setFormExcerpt] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formCategory, setFormCategory] = useState('kerala');
  const [formAuthor, setFormAuthor] = useState(settings.editorName || 'NAYANAM Desk');
  const [formCover, setFormCover] = useState('');
  const [formStatus, setFormStatus] = useState<'published' | 'draft'>('published');
  const [formFeatured, setFormFeatured] = useState(false);
  const [formBreaking, setFormBreaking] = useState(false);

  // Photos form state
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoLocation, setPhotoLocation] = useState('');
  const [photoAlbum, setPhotoAlbum] = useState('Kerala Coastal');
  const [photoCategory, setPhotoCategory] = useState('kerala');
  const [photoUrl, setPhotoUrl] = useState('');

  // Ads form state
  const [adTitle, setAdTitle] = useState('');
  const [adSponsor, setAdSponsor] = useState('');
  const [adPosition, setAdPosition] = useState<AdItem['position']>('homepage_banner');
  const [adImageUrl, setAdImageUrl] = useState('');

  // Breaking form state
  const [tickerText, setTickerText] = useState('');

  // Settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  // Translation drafts keyed by article ID (avoids firing DB writes per keystroke)
  const [translationDrafts, setTranslationDrafts] = useState<Record<string, Article['title']>>({});

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Stats
  const publishedCount = useMemo(
    () => articles.filter((a) => (a.status ?? 'published') === 'published').length,
    [articles]
  );
  const draftCount = useMemo(
    () => articles.filter((a) => a.status === 'draft').length,
    [articles]
  );
  const albumCount = useMemo(
    () => new Set(photos.map((p) => p.album || p.category)).size,
    [photos]
  );
  const activeAdsCount = useMemo(() => ads.filter((a) => a.active).length, [ads]);

  const firstName = (settings.editorName || 'Editor').trim().split(/\s+/)[0];
  const avatarInitial = (settings.editorName || 'E').trim().charAt(0).toUpperCase();

  const openNewArticle = () => {
    setEditingArticle(null);
    setFormTitleMl('');
    setFormTitleEn('');
    setFormExcerpt('');
    setFormBody('');
    setFormCategory('kerala');
    setFormAuthor(settings.editorName || 'NAYANAM Desk');
    setFormCover('');
    setFormStatus('published');
    setFormFeatured(false);
    setFormBreaking(false);
    setEditorOpen(true);
  };

  const openEditArticle = (art: Article) => {
    setEditingArticle(art);
    setFormTitleMl(art.title.ml || '');
    setFormTitleEn(art.title.en || '');
    setFormExcerpt(art.excerpt.ml || art.excerpt.en || '');
    setFormBody((art.body.ml?.length ? art.body.ml : art.body.en).join('\n\n'));
    setFormCategory(art.category);
    setFormAuthor(art.author);
    setFormCover(art.coverImage);
    setFormStatus(art.status ?? 'published');
    setFormFeatured(Boolean(art.isFeatured));
    setFormBreaking(Boolean(art.isBreaking));
    setEditorOpen(true);
  };

  const submitArticle = (e: React.FormEvent) => {
    e.preventDefault();
    const ml = formTitleMl.trim() || formTitleEn.trim();
    const en = formTitleEn.trim() || formTitleMl.trim();
    if (!ml && !en) return;
    const paragraphs = formBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const now = new Date();
    const stamped = now.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const slugBase = en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const record: Article = editingArticle
      ? {
          ...editingArticle,
          category: formCategory,
          author: formAuthor.trim() || 'NAYANAM Desk',
          coverImage: formCover,
          status: formStatus,
          isFeatured: formFeatured,
          isBreaking: formBreaking,
          title: { ...editingArticle.title, ml, en },
          excerpt: {
            ...editingArticle.excerpt,
            ml: formExcerpt.trim() || ml,
            en: formExcerpt.trim() || en,
          },
          body: {
            ml: paragraphs.length ? paragraphs : editingArticle.body.ml,
            en: paragraphs.length ? paragraphs : editingArticle.body.en,
          },
        }
      : {
          id: `art-${Date.now()}`,
          slug: `${slugBase || 'story'}-${Date.now().toString(36)}`,
          category: formCategory,
          coverImage: formCover,
          imageCaption: { ml, en },
          author: formAuthor.trim() || 'NAYANAM Desk',
          publishedDate: now.toISOString().slice(0, 10),
          publishedAt: stamped,
          status: formStatus,
          readingMinutes: Math.max(1, Math.ceil(paragraphs.join(' ').split(/\s+/).length / 180)),
          views: 1,
          isFeatured: formFeatured,
          isBreaking: formBreaking,
          title: { ml, en },
          excerpt: { ml: formExcerpt.trim() || ml, en: formExcerpt.trim() || en },
          pullQuote: { ml: '', en: '' },
          body: {
            ml: paragraphs.length ? paragraphs : [formExcerpt.trim() || ml],
            en: paragraphs.length ? paragraphs : [formExcerpt.trim() || en],
          },
        };
    onSaveArticle(record);
    setEditorOpen(false);
  };

  const filteredNews = useMemo(() => {
    const q = newsQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const st = a.status ?? 'published';
      if (newsFilter !== 'all' && st !== newsFilter) return false;
      if (!q) return true;
      return `${a.title.ml} ${a.title.en} ${a.author} ${a.category}`.toLowerCase().includes(q);
    });
  }, [articles, newsFilter, newsQuery]);

  const navigateSection = (next: AdminSection) => {
    setSection(next);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F5F6FA] text-ink" dir="ltr">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-900/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[238px] flex-col bg-navy text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-6">
          <button
            type="button"
            onClick={() => navigateSection('overview')}
            className="flex items-center gap-3 text-left"
          >
            <LogoIcon size="md" />
            <span className="leading-tight">
              <span className="block text-[17px] font-bold text-white">നയനം</span>
              <span className="block text-[10px] font-semibold tracking-[0.22em] text-gold">
                NEWSROOM
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="text-white/70 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-3 flex-1 space-y-1 px-2.5" aria-label="Admin navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-sm px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gold font-semibold text-navy'
                    : 'text-white/75 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 px-2.5 py-4">
          <button
            type="button"
            onClick={onExitToSite}
            className="flex w-full items-center gap-3 rounded-sm px-3.5 py-2.5 text-[13px] text-white/75 transition-colors hover:bg-white/8 hover:text-white"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View website</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-sm px-3.5 py-2.5 text-[13px] text-white/75 transition-colors hover:bg-white/8 hover:text-white"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-navy/10 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="grid h-9 w-9 place-items-center rounded-sm text-navy hover:bg-paper lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-navy/45 uppercase">
              {settings.siteTitle} Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[13px] font-semibold leading-tight text-navy">
                {settings.editorName}
              </p>
              <p className="text-[11px] text-ink/50">{authEmail || settings.editorEmail}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-navy text-xs font-bold text-gold">
              {avatarInitial}
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 py-7 sm:px-8 sm:py-8">
          {section === 'overview' && (
            <div className="space-y-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                    Dashboard
                  </p>
                  <h1 className="headline mt-1 text-3xl font-bold text-navy sm:text-[34px]">
                    Welcome back, {firstName}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={openNewArticle}
                  className="inline-flex h-11 items-center gap-2 rounded-sm bg-navy px-5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-navy-700 whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>New Article</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                <div className="rounded-sm bg-navy p-5 text-white">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-white/65 uppercase">
                    <span>Total News</span>
                    <Newspaper className="h-4 w-4 text-gold" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-gold">
                    {articles.length}
                  </p>
                </div>

                <div className="rounded-sm border border-navy/10 bg-white p-5">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink/50 uppercase">
                    <span>Published</span>
                    <CheckCircle2 className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-navy">
                    {publishedCount}
                  </p>
                </div>

                <div className="rounded-sm border border-navy/10 bg-white p-5">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink/50 uppercase">
                    <span>Drafts</span>
                    <FileText className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-navy">
                    {draftCount}
                  </p>
                </div>

                <div className="rounded-sm border border-navy/10 bg-white p-5">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink/50 uppercase">
                    <span>Photos</span>
                    <ImageIcon className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-navy">
                    {photos.length}
                  </p>
                </div>

                <div className="rounded-sm border border-navy/10 bg-white p-5">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink/50 uppercase">
                    <span>Albums</span>
                    <FolderOpen className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-navy">
                    {albumCount}
                  </p>
                </div>

                <div className="rounded-sm border border-navy/10 bg-white p-5">
                  <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink/50 uppercase">
                    <span>Active Ads</span>
                    <Megaphone className="h-4 w-4 text-gold-600" aria-hidden="true" />
                  </div>
                  <p className="headline mt-4 tabular-nums text-3xl font-bold text-navy">
                    {activeAdsCount}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
                <section className="rounded-sm border border-navy/10 bg-white">
                  <div className="flex items-center justify-between border-b border-navy/10 px-6 py-4">
                    <h2 className="text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                      Recent Articles
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigateSection('news')}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-navy/65 uppercase transition-colors hover:text-navy"
                    >
                      <span>All News</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {articles.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm font-semibold text-navy">No articles published yet</p>
                      <p className="mt-1 text-xs text-ink/55">
                        Click New Article above to publish your first news story.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-navy/8">
                      {articles.slice(0, 6).map((art) => {
                        const status = art.status ?? 'published';
                        return (
                          <li key={art.id}>
                            <button
                              type="button"
                              onClick={() => openEditArticle(art)}
                              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-paper/70"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[14px] font-semibold text-navy">
                                  {art.title.ml || art.title.en}
                                </p>
                                <p className="mt-0.5 text-[12px] text-ink/45 tabular-nums">
                                  {formatDisplayTimestamp(art)}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-xs px-2.5 py-1 text-[10px] font-bold tracking-[0.1em] uppercase ${
                                  status === 'published'
                                    ? 'bg-[#DCFCE7] text-[#166534]'
                                    : 'bg-[#FEF3C7] text-[#92400E]'
                                }`}
                              >
                                {status}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                <div className="space-y-6">
                  <section className="rounded-sm border border-navy/10 bg-white p-5">
                    <h2 className="mb-4 text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                      Quick Actions
                    </h2>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Upload photos', target: 'photos' as AdminSection },
                        { label: 'Manage advertisements', target: 'ads' as AdminSection },
                        { label: 'Categories & breaking news', target: 'categories' as AdminSection },
                        { label: 'Review translations', target: 'translations' as AdminSection },
                        { label: 'Website settings', target: 'settings' as AdminSection },
                      ].map((action) => (
                        <button
                          key={action.target}
                          type="button"
                          onClick={() => navigateSection(action.target)}
                          className="flex w-full items-center justify-between rounded-sm border border-navy/12 px-4 py-2.5 text-[13px] font-medium text-navy/85 transition-colors hover:border-navy/35 hover:bg-paper"
                        >
                          <span>{action.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-navy/50" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-sm border border-navy/10 bg-white p-5">
                    <button
                      type="button"
                      onClick={() => navigateSection('ads')}
                      className="block w-full text-left"
                    >
                      <h2 className="text-[10px] font-semibold tracking-[0.16em] text-ink/50 uppercase">
                        Advertising Enquiries
                      </h2>
                      <p className="headline mt-3 tabular-nums text-3xl font-bold text-navy">
                        {enquiries.length}
                      </p>
                      <p className="mt-1 text-xs text-ink/50">
                        Submitted through the advertise page.
                      </p>
                    </button>
                  </section>
                </div>
              </div>
            </div>
          )}

          {section === 'news' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                    Editorial
                  </p>
                  <h1 className="headline mt-1 text-3xl font-bold text-navy">All News</h1>
                </div>
                <button
                  type="button"
                  onClick={openNewArticle}
                  className="inline-flex h-10 items-center gap-2 rounded-sm bg-navy px-4 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-navy-700"
                >
                  <Plus className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>New Article</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-navy/10 bg-white p-4">
                <div className="flex items-center gap-1.5">
                  {(['all', 'published', 'draft'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setNewsFilter(tab)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                        newsFilter === tab
                          ? 'bg-navy text-gold'
                          : 'text-ink/65 hover:bg-paper hover:text-navy'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <input
                  type="search"
                  value={newsQuery}
                  onChange={(e) => setNewsQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="h-9 w-full max-w-xs rounded-sm border border-navy/15 px-3 text-xs"
                />
              </div>

              <div className="overflow-x-auto rounded-sm border border-navy/10 bg-white">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-navy/10 text-[11px] font-bold tracking-[0.12em] text-navy/60 uppercase">
                      <th className="px-5 py-3.5">Headline</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Author</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/8">
                    {filteredNews.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-12 text-center">
                          <p className="text-sm font-semibold text-navy">No articles found</p>
                          <p className="mt-1 text-xs text-ink/50">
                            {articles.length === 0
                              ? 'Click New Article above to publish your first story.'
                              : 'Try clearing your search or status filter.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredNews.map((art) => {
                        const status = art.status ?? 'published';
                        return (
                          <tr key={art.id} className="hover:bg-paper/60">
                            <td className="max-w-sm px-5 py-3.5">
                              <p className="truncate font-semibold text-navy">
                                {art.title.ml || art.title.en}
                              </p>
                              <p className="mt-0.5 text-xs text-ink/45 tabular-nums">
                                {formatDisplayTimestamp(art)}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-ink/70 whitespace-nowrap">
                              {getCategoryLabel(art.category, 'en')}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-ink/70 whitespace-nowrap">
                              {art.author}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`rounded-xs px-2.5 py-1 text-[10px] font-bold tracking-[0.1em] uppercase ${
                                  status === 'published'
                                    ? 'bg-[#DCFCE7] text-[#166534]'
                                    : 'bg-[#FEF3C7] text-[#92400E]'
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openEditArticle(art)}
                                aria-label="Edit article"
                                className="mr-2 inline-grid h-8 w-8 place-items-center rounded-sm text-navy/60 hover:bg-paper hover:text-navy"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteArticle(art.id)}
                                aria-label="Delete article"
                                className="inline-grid h-8 w-8 place-items-center rounded-sm text-ink/45 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'photos' && (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                  Media Library
                </p>
                <h1 className="headline mt-1 text-3xl font-bold text-navy">Photos & Albums</h1>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!photoCaption.trim() || !photoUrl) return;
                  onAddPhoto({
                    id: `ph-${Date.now()}`,
                    imageUrl: photoUrl,
                    category: photoCategory,
                    album: photoAlbum.trim() || 'Editorial',
                    date: new Date().toISOString().slice(0, 10),
                    photographer: settings.editorName,
                    location: {
                      ml: photoLocation.trim() || 'കേരളം',
                      en: photoLocation.trim() || 'Kerala',
                    },
                    caption: { ml: photoCaption.trim(), en: photoCaption.trim() },
                  });
                  setPhotoCaption('');
                  setPhotoLocation('');
                  setPhotoUrl('');
                }}
                className="space-y-4 rounded-sm border border-navy/10 bg-white p-5"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Photo caption..."
                    required
                    className="h-10 rounded-sm border border-navy/15 px-3 text-sm sm:col-span-2"
                  />
                  <input
                    value={photoLocation}
                    onChange={(e) => setPhotoLocation(e.target.value)}
                    placeholder="Location"
                    className="h-10 rounded-sm border border-navy/15 px-3 text-sm"
                  />
                  <input
                    value={photoAlbum}
                    onChange={(e) => setPhotoAlbum(e.target.value)}
                    placeholder="Album name"
                    className="h-10 rounded-sm border border-navy/15 px-3 text-sm"
                  />
                </div>
                <div className="grid gap-4 lg:grid-cols-[1fr_220px_auto] items-end">
                  <ImageUploadField
                    label="Photo File"
                    value={photoUrl}
                    onChange={setPhotoUrl}
                    required
                  />
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-navy">Category</label>
                    <select
                      value={photoCategory}
                      onChange={(e) => setPhotoCategory(e.target.value)}
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {localizeText(c.name, 'en')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={!photoUrl}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-navy px-5 text-xs font-semibold text-gold hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Photo
                  </button>
                </div>
              </form>

              {photos.length === 0 ? (
                <div className="rounded-sm border border-dashed border-navy/20 bg-white px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-navy">No photos uploaded yet</p>
                  <p className="mt-1 text-xs text-ink/50">
                    Use the form above to upload your first editorial photograph.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-sm border border-navy/10 bg-white"
                    >
                      <div className="aspect-[16/10] bg-paper">
                        <EditorialImage
                          src={photo.imageUrl}
                          alt={photo.caption.en}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex items-start justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-gold-600">
                            {photo.album || 'Editorial'} · {photo.location.en}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-ink/75">
                            {photo.caption.en || photo.caption.ml}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeletePhoto(photo.id)}
                          aria-label="Delete photo"
                          className="shrink-0 text-ink/45 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {section === 'ads' && (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                  Commercial
                </p>
                <h1 className="headline mt-1 text-3xl font-bold text-navy">
                  Advertisements & Enquiries
                </h1>
              </div>

              <div className="grid gap-6 lg:grid-cols-2 items-start">
                <section className="rounded-sm border border-navy/10 bg-white p-6">
                  <h2 className="mb-4 text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                    Active Placements ({activeAdsCount})
                  </h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!adTitle.trim() || !adSponsor.trim()) return;
                      onAddAd({
                        id: `ad-${Date.now()}`,
                        title: adTitle.trim(),
                        sponsor: adSponsor.trim(),
                        position: adPosition,
                        imageUrl: adImageUrl || undefined,
                        targetUrl: '#/advertise',
                        active: true,
                      });
                      setAdTitle('');
                      setAdSponsor('');
                      setAdImageUrl('');
                    }}
                    className="mb-5 space-y-3"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        value={adTitle}
                        onChange={(e) => setAdTitle(e.target.value)}
                        placeholder="Placement title"
                        required
                        className="h-9 rounded-sm border border-navy/15 px-3 text-xs"
                      />
                      <input
                        value={adSponsor}
                        onChange={(e) => setAdSponsor(e.target.value)}
                        placeholder="Sponsor name"
                        required
                        className="h-9 rounded-sm border border-navy/15 px-3 text-xs"
                      />
                    </div>
                    <ImageUploadField
                      label="Ad Banner Image"
                      value={adImageUrl}
                      onChange={setAdImageUrl}
                      helperText="Optional creative banner file"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={adPosition}
                        onChange={(e) => setAdPosition(e.target.value as AdItem['position'])}
                        className="h-9 rounded-sm border border-navy/15 px-3 text-xs"
                      >
                        <option value="homepage_banner">Homepage Banner</option>
                        <option value="sidebar">Sidebar Slot</option>
                        <option value="category_sponsor">Category Sponsor</option>
                      </select>
                      <button
                        type="submit"
                        className="h-9 rounded-sm bg-navy px-4 text-xs font-semibold text-gold hover:bg-navy-700"
                      >
                        Add Placement
                      </button>
                    </div>
                  </form>

                  <ul className="divide-y divide-navy/10 text-xs">
                    {ads.map((ad) => (
                      <li key={ad.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {ad.imageUrl && (
                            <img
                              src={ad.imageUrl}
                              alt={ad.title}
                              className="h-10 w-14 shrink-0 rounded-xs object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy">{ad.title}</p>
                            <p className="mt-0.5 truncate text-ink/55">
                              {ad.sponsor} · {ad.position.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleAd(ad.id)}
                            className={`rounded-xs px-2.5 py-1 text-[10px] font-bold uppercase ${
                              ad.active
                                ? 'bg-[#DCFCE7] text-[#166534]'
                                : 'bg-paper text-ink/55'
                            }`}
                          >
                            {ad.active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAd(ad.id)}
                            aria-label="Delete ad"
                            className="text-ink/40 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-sm border border-navy/10 bg-white p-6">
                  <h2 className="mb-4 text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                    Advertising Enquiries ({enquiries.length})
                  </h2>
                  {enquiries.length === 0 ? (
                    <p className="py-8 text-center text-sm text-ink/50">
                      No advertising enquiries yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-navy/10">
                      {enquiries.map((enq) => (
                        <li key={enq.id} className="py-4 first:pt-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-navy">{enq.name}</p>
                              <p className="text-xs text-ink/55">
                                {enq.organization || 'Direct'} · {enq.email}
                              </p>
                              <p className="mt-2 text-xs leading-relaxed text-ink/75">
                                {enq.message || `Interested in ${enq.placement}.`}
                              </p>
                              <p className="mt-1.5 text-[11px] text-ink/45 tabular-nums">
                                {enq.createdAt}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteEnquiry(enq.id)}
                              aria-label="Remove enquiry"
                              className="shrink-0 text-ink/40 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {section === 'categories' && (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                  Taxonomy
                </p>
                <h1 className="headline mt-1 text-3xl font-bold text-navy">
                  Categories & Breaking News
                </h1>
              </div>

              <div className="grid gap-6 lg:grid-cols-2 items-start">
                <section className="rounded-sm border border-navy/10 bg-white p-6">
                  <h2 className="mb-4 text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                    Editorial Sections ({CATEGORIES.length})
                  </h2>
                  <ul className="divide-y divide-navy/10 text-sm">
                    {CATEGORIES.map((cat) => {
                      const count = articles.filter((a) => a.category === cat.slug).length;
                      return (
                        <li
                          key={cat.slug}
                          className="flex items-center justify-between py-3"
                        >
                          <div>
                            <p className="font-semibold text-navy">{cat.name.ml}</p>
                            <p className="text-xs text-ink/55">
                              {cat.name.en} · {cat.name.ar}
                            </p>
                          </div>
                          <span className="tabular-nums text-xs font-semibold text-navy/65">
                            {count} {count === 1 ? 'story' : 'stories'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section className="rounded-sm border border-navy/10 bg-white p-6">
                  <h2 className="mb-4 text-[11px] font-bold tracking-[0.16em] text-navy uppercase">
                    Breaking News Ticker ({breaking.length})
                  </h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!tickerText.trim()) return;
                      onAddBreaking({
                        id: `brk-${Date.now()}`,
                        text: { ml: tickerText.trim(), en: tickerText.trim() },
                      });
                      setTickerText('');
                    }}
                    className="mb-4 flex gap-2"
                  >
                    <input
                      value={tickerText}
                      onChange={(e) => setTickerText(e.target.value)}
                      placeholder="Add breaking headline flash..."
                      className="h-10 flex-1 rounded-sm border border-navy/15 px-3 text-xs"
                    />
                    <button
                      type="submit"
                      className="h-10 rounded-sm bg-navy px-4 text-xs font-semibold text-gold"
                    >
                      Add
                    </button>
                  </form>
                  <ul className="divide-y divide-navy/10 text-xs">
                    {breaking.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3 py-3">
                        <span className="text-ink/80">{item.text.ml || item.text.en}</span>
                        <button
                          type="button"
                          onClick={() => onDeleteBreaking(item.id)}
                          aria-label="Delete breaking flash"
                          className="shrink-0 text-ink/40 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          )}

          {section === 'translations' && (
            <div className="space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                  Multilingual
                </p>
                <h1 className="headline mt-1 text-3xl font-bold text-navy">
                  Review Translations
                </h1>
              </div>

              {articles.length === 0 ? (
                <div className="rounded-sm border border-dashed border-navy/20 bg-white px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-navy">No articles available to translate</p>
                  <p className="mt-1 text-xs text-ink/50">
                    Publish or draft an article first to manage its 6-language headlines.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {articles.slice(0, 6).map((art) => {
                    const draftTitle = translationDrafts[art.id] ?? art.title;
                    const hasChanges = Boolean(translationDrafts[art.id]);
                    return (
                      <div
                        key={art.id}
                        className="rounded-sm border border-navy/10 bg-white p-5"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-gold-600">
                            {getCategoryLabel(art.category, 'en')} · {art.slug}
                          </p>
                          <button
                            type="button"
                            disabled={!hasChanges}
                            onClick={() => {
                              onSaveTranslations(art.id, draftTitle);
                              setTranslationDrafts((prev) => {
                                const next = { ...prev };
                                delete next[art.id];
                                return next;
                              });
                            }}
                            className="h-8 rounded-sm bg-navy px-3.5 text-[11px] font-semibold text-gold hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Save Translations
                          </button>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {LANGUAGES.map((opt) => (
                            <div key={opt.code}>
                              <label className="mb-1 block text-[11px] font-semibold text-navy/65">
                                {opt.nativeLabel} ({opt.englishLabel})
                              </label>
                              <input
                                dir={opt.dir}
                                value={draftTitle[opt.code] || ''}
                                onChange={(e) =>
                                  setTranslationDrafts((prev) => ({
                                    ...prev,
                                    [art.id]: {
                                      ...(prev[art.id] ?? art.title),
                                      [opt.code]: e.target.value,
                                    },
                                  }))
                                }
                                placeholder={`Add ${opt.englishLabel} headline...`}
                                className="h-9 w-full rounded-sm border border-navy/15 px-3 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {section === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-600 uppercase">
                    Configuration
                  </p>
                  <h1 className="headline mt-1 text-3xl font-bold text-navy">
                    Website Settings
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={onResetDefaults}
                  className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-navy/20 bg-white px-3.5 text-xs font-semibold text-navy hover:bg-paper"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Uploaded Data
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateSettings(settingsDraft);
                }}
                className="max-w-2xl space-y-4 rounded-sm border border-navy/10 bg-white p-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Editor Display Name
                    </label>
                    <input
                      value={settingsDraft.editorName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, editorName: e.target.value })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Editor Email
                    </label>
                    <input
                      type="email"
                      value={settingsDraft.editorEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, editorEmail: e.target.value })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Publication Title
                    </label>
                    <input
                      value={settingsDraft.siteTitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, siteTitle: e.target.value })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Default Language
                    </label>
                    <select
                      value={settingsDraft.defaultLang}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultLang: e.target.value as Lang,
                        })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.nativeLabel} — {l.englishLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={settingsDraft.contactEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Contact Phone
                    </label>
                    <input
                      value={settingsDraft.contactPhone}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })
                      }
                      className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="h-10 rounded-sm bg-navy px-5 text-xs font-semibold text-gold hover:bg-navy-700"
                >
                  Save Settings
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={submitArticle}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-sm bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between border-b border-navy/10 pb-3">
              <h2 className="headline text-2xl font-bold text-navy">
                {editingArticle ? 'Edit Article' : 'New Article'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="grid h-8 w-8 place-items-center rounded-sm text-ink/55 hover:bg-paper hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Headline (Malayalam)
                  </label>
                  <input
                    value={formTitleMl}
                    onChange={(e) => setFormTitleMl(e.target.value)}
                    placeholder="മലയാളം തലക്കെട്ട്..."
                    className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Headline (English)
                  </label>
                  <input
                    value={formTitleEn}
                    onChange={(e) => setFormTitleEn(e.target.value)}
                    placeholder="English headline..."
                    className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="h-10 w-full rounded-sm border border-navy/15 px-3 text-xs"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {localizeText(c.name, 'en')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as 'published' | 'draft')
                    }
                    className="h-10 w-full rounded-sm border border-navy/15 px-3 text-xs"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">Author</label>
                  <input
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    className="h-10 w-full rounded-sm border border-navy/15 px-3 text-xs"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Cover Image"
                value={formCover}
                onChange={setFormCover}
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Summary</label>
                <input
                  value={formExcerpt}
                  onChange={(e) => setFormExcerpt(e.target.value)}
                  placeholder="Short article summary..."
                  className="h-10 w-full rounded-sm border border-navy/15 px-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Body</label>
                <textarea
                  rows={5}
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  placeholder="Write paragraphs separated by blank lines..."
                  className="w-full rounded-sm border border-navy/15 p-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-navy">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                  />
                  Featured story
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formBreaking}
                    onChange={(e) => setFormBreaking(e.target.checked)}
                  />
                  Breaking news
                </label>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-navy/10 pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="h-10 rounded-sm border border-navy/15 px-4 text-xs font-semibold text-navy hover:bg-paper"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-sm bg-navy px-5 text-xs font-semibold text-gold hover:bg-navy-700"
              >
                {editingArticle ? 'Save Changes' : 'Save Article'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
