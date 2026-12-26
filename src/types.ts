export type Lang = 'ml' | 'en' | 'ar' | 'fr' | 'es' | 'tr';

export interface LanguageOption {
  code: Lang;
  nativeLabel: string;
  englishLabel: string;
  dir: 'ltr' | 'rtl';
  locale: string;
}

export interface LocalizedText {
  ml: string;
  en: string;
  ar?: string;
  fr?: string;
  es?: string;
  tr?: string;
}

export interface Category {
  slug: string;
  color: string;
  name: LocalizedText;
}

export interface Article {
  id: string;
  slug: string;
  category: string;
  coverImage: string;
  imageCaption: LocalizedText;
  author: string;
  publishedDate: string; // ISO YYYY-MM-DD
  publishedAt?: string; // e.g. "25 Dec 2026, 11:21 am"
  status?: 'published' | 'draft';
  readingMinutes: number;
  views: number;
  isBreaking?: boolean;
  isFeatured?: boolean;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: Record<'ml' | 'en', string[]>;
  pullQuote: LocalizedText;
}

export interface BreakingItem {
  id: string;
  articleSlug?: string;
  text: LocalizedText;
}

export interface PhotoItem {
  id: string;
  imageUrl: string;
  category: string;
  album?: string;
  date: string;
  photographer: string;
  caption: LocalizedText;
  location: LocalizedText;
}

export interface AdItem {
  id: string;
  title: string;
  position: 'homepage_banner' | 'sidebar' | 'category_sponsor';
  targetUrl: string;
  imageUrl?: string;
  active: boolean;
  sponsor: string;
}

export interface AdEnquiry {
  id: string;
  name: string;
  email: string;
  organization: string;
  placement: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  editorName: string;
  editorEmail: string;
  siteTitle: string;
  contactEmail: string;
  contactPhone: string;
  defaultLang: Lang;
}

export type Route =
  | { name: 'home' }
  | { name: 'news' }
  | { name: 'category'; slug: string }
  | { name: 'article'; slug: string }
  | { name: 'photos' }
  | { name: 'search'; query: string }
  | { name: 'about' }
  | { name: 'advertise' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'admin' };
