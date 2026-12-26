import type { Category, Lang, LanguageOption, LocalizedText } from '../types';

export const BRAND_CONTACT = {
  name: 'NAYANAM',
  publisher: 'Sidra Editorial Desk',
  email: 'sidrafriends25@gmail.com',
  phone: '+91 77367 09177',
  phoneHref: 'tel:+917736709177',
  address:
    'Maunathul Islam Arabic College, Pathayi Center, P.O Kanjiramukku, Malappuram District, 676581',
  instagram: 'https://www.instagram.com/sidra_frnds',
  facebook: 'https://facebook.com',
  youtube: 'https://youtube.com',
  x: 'https://x.com',
};

export const LANGUAGES: LanguageOption[] = [
  { code: 'ml', nativeLabel: 'മലയാളം', englishLabel: 'Malayalam', dir: 'ltr', locale: 'ml-IN' },
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', dir: 'ltr', locale: 'en-IN' },
  { code: 'ar', nativeLabel: 'العربية', englishLabel: 'Arabic', dir: 'rtl', locale: 'ar-AE' },
  { code: 'fr', nativeLabel: 'Français', englishLabel: 'French', dir: 'ltr', locale: 'fr-FR' },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', dir: 'ltr', locale: 'es-ES' },
  { code: 'tr', nativeLabel: 'Türkçe', englishLabel: 'Turkish', dir: 'ltr', locale: 'tr-TR' },
];

export const CATEGORIES: Category[] = [
  {
    slug: 'kerala',
    color: '#0A174E',
    name: { ml: 'കേരളം', en: 'Kerala', ar: 'كيرالا', fr: 'Kerala', es: 'Kerala', tr: 'Kerala' },
  },
  {
    slug: 'india',
    color: '#1B2A66',
    name: { ml: 'ഇന്ത്യ', en: 'India', ar: 'الهند', fr: 'Inde', es: 'India', tr: 'Hindistan' },
  },
  {
    slug: 'world',
    color: '#2A3B80',
    name: { ml: 'ലോകം', en: 'World', ar: 'العالم', fr: 'Monde', es: 'Mundo', tr: 'Dünya' },
  },
  {
    slug: 'politics',
    color: '#7A1F2B',
    name: { ml: 'രാഷ്ട്രീയം', en: 'Politics', ar: 'سياسة', fr: 'Politique', es: 'Política', tr: 'Siyaset' },
  },
  {
    slug: 'education',
    color: '#1F6F5C',
    name: { ml: 'വിദ്യാഭ്യാസം', en: 'Education', ar: 'تعليم', fr: 'Éducation', es: 'Educación', tr: 'Eğitim' },
  },
  {
    slug: 'sports',
    color: '#0F6E8C',
    name: { ml: 'കായികം', en: 'Sports', ar: 'رياضة', fr: 'Sport', es: 'Deportes', tr: 'Spor' },
  },
  {
    slug: 'technology',
    color: '#4A2C7A',
    name: { ml: 'സാങ്കേതികം', en: 'Technology', ar: 'تكنولوجيا', fr: 'Technologie', es: 'Tecnología', tr: 'Teknoloji' },
  },
  {
    slug: 'business',
    color: '#7A5B0A',
    name: { ml: 'ബിസിനസ്', en: 'Business', ar: 'أعمال', fr: 'Économie', es: 'Negocios', tr: 'İş Dünyası' },
  },
  {
    slug: 'entertainment',
    color: '#8C2F5A',
    name: { ml: 'വിനോദം', en: 'Entertainment', ar: 'ترفيه', fr: 'Culture', es: 'Entretenimiento', tr: 'Eğlence' },
  },
  {
    slug: 'islamic',
    color: '#146B3A',
    name: { ml: 'ഇസ്ലാമികം', en: 'Islamic News', ar: 'إسلامي', fr: 'Islamique', es: 'Islámico', tr: 'İslami' },
  },
];

type TranslationDict = Record<string, string>;

const EN: TranslationDict = {
  home: 'Home',
  news: 'News',
  photos: 'Photos',
  epaper: 'Gallery',
  about: 'About',
  advertise: 'Advertise',
  advertise_with_us: 'Advertise with us',
  search: 'Search',
  search_placeholder: 'Search headlines, topics, or reporters...',
  menu: 'Menu',
  close: 'Close',
  breaking: 'Breaking',
  top_stories: 'Top Stories',
  featured: 'Featured',
  latest_news: 'Latest News',
  latest_photos: 'Latest Photos',
  trending: 'Most Read',
  categories: 'Categories',
  quick_links: 'Quick Links',
  contact: 'Contact',
  language: 'Language',
  all: 'All',
  view_all: 'View all',
  minutes_read: 'min read',
  previous: 'Previous',
  next: 'Next',
  no_results: 'No stories found',
  no_results_hint: 'Try clearing filters or searching with another keyword.',
  saved: 'Saved',
  save_story: 'Save',
  share: 'Share',
  link_copied: 'Article link copied to clipboard',
  related_stories: 'Related Stories',
  back_to_news: 'Back to News',
  privacy: 'Privacy Policy',
  terms: 'Terms of Use',
  admin_desk: 'Newsroom',
  copyright: 'All rights reserved.',
  tagline: 'Independent, truthful journalism. Kerala and the world, reported with clarity and care.',
  sort_newest: 'Newest First',
  sort_trending: 'Most Read',
  saved_only: 'Saved Stories',
  views: 'reads',
  editorial_edition: 'Digital Edition',
  submit_inquiry: 'Send Inquiry',
  inquiry_sent: 'Thank you. Our advertising desk will respond within two business days.',
  reset_filters: 'Reset filters',
  clear_search: 'Clear search',
  partner_title: 'Reach engaged readers across Kerala and the global diaspora',
  partner_body: 'Sponsor newsletter editions, category headers, and visual story collections in six languages.',
  partner_cta: 'Explore placements',
};

const TRANSLATIONS: Record<Lang, TranslationDict> = {
  ml: {
    home: 'ഹോം',
    news: 'വാർത്തകൾ',
    photos: 'ചിത്രങ്ങൾ',
    epaper: 'ഗാലറി',
    about: 'ഞങ്ങളെക്കുറിച്ച്',
    advertise: 'പരസ്യം',
    advertise_with_us: 'പരസ്യം നൽകുക',
    search: 'തിരയുക',
    search_placeholder: 'വാർത്തകൾ, വിഷയങ്ങൾ, ലേഖകർ എന്നിവ തിരയുക...',
    menu: 'മെനു',
    close: 'അടയ്ക്കുക',
    breaking: 'ബ്രേക്കിംഗ്',
    top_stories: 'പ്രധാന വാർത്തകൾ',
    featured: 'തിരഞ്ഞെടുത്തവ',
    latest_news: 'ഏറ്റവും പുതിയവ',
    latest_photos: 'ചിത്ര ജാലകം',
    trending: 'കൂടുതൽ വായിച്ചവ',
    categories: 'വിഭാഗങ്ങൾ',
    quick_links: 'പ്രധാന ലിങ്കുകൾ',
    contact: 'ബന്ധപ്പെടുക',
    language: 'ഭാഷ',
    all: 'എല്ലാം',
    view_all: 'എല്ലാം കാണുക',
    minutes_read: 'മിനിറ്റ് വായന',
    previous: 'മുൻപത്തേത്',
    next: 'അടുത്തത്',
    no_results: 'വാർത്തകൾ കണ്ടെത്താനായില്ല',
    no_results_hint: 'മറ്റൊരു പദം ഉപയോഗിച്ച് തിരയുകയോ ഫിൽട്ടറുകൾ മാറ്റുകയോ ചെയ്യുക.',
    saved: 'സൂക്ഷിച്ചു',
    save_story: 'സൂക്ഷിക്കുക',
    share: 'പങ്കിടുക',
    link_copied: 'വാർത്തയുടെ ലിങ്ക് പകർത്തി',
    related_stories: 'ബന്ധപ്പെട്ട വാർത്തകൾ',
    back_to_news: 'വാർത്തകളിലേക്ക് മടങ്ങുക',
    privacy: 'സ്വകാര്യതാ നയം',
    terms: 'നിബന്ധനകൾ',
    admin_desk: 'ന്യൂസ്റൂം',
    copyright: 'എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.',
    tagline: 'സത്യസന്ധവും സ്വതന്ത്രവുമായ പത്രപ്രവർത്തനം. കേരളത്തിന്റെയും ലോകത്തിന്റെയും വാർത്തകൾ ഒരിടത്ത്.',
    sort_newest: 'പുതിയവ ആദ്യം',
    sort_trending: 'കൂടുതൽ വായിച്ചവ',
    saved_only: 'സൂക്ഷിച്ച വാർത്തകൾ',
    views: 'വായനക്കാർ',
    editorial_edition: 'ഡിജിറ്റൽ പതിപ്പ്',
    submit_inquiry: 'അന്വേഷണം അയക്കുക',
    inquiry_sent: 'നന്ദി. ഞങ്ങളുടെ പരസ്യ വിഭാഗം രണ്ട് പ്രവൃത്തി ദിവസങ്ങൾക്കുള്ളിൽ ബന്ധപ്പെടും.',
    reset_filters: 'ഫിൽട്ടറുകൾ മാറ്റുക',
    clear_search: 'തിരയൽ മായ്ക്കുക',
    partner_title: 'കേരളത്തിലും ലോകമെമ്പാടുമുള്ള വായനക്കാരിലേക്ക് എത്തൂ',
    partner_body: 'ആറ് ഭാഷകളിലായി പ്രസിദ്ധീകരിക്കുന്ന വാർത്താ വിഭാഗങ്ങളിലും ഫീച്ചറുകളിലും പങ്കാളിയാകാം.',
    partner_cta: 'വിശദാംശങ്ങൾ',
  },
  en: EN,
  ar: {
    ...EN,
    home: 'الرئيسية',
    news: 'الأخبار',
    photos: 'الصور',
    epaper: 'المعرض',
    about: 'من نحن',
    advertise: 'أعلن معنا',
    advertise_with_us: 'أعلن معنا',
    search: 'بحث',
    search_placeholder: 'ابحث في العناوين أو المواضيع...',
    breaking: 'عاجل',
    top_stories: 'أهم الأخبار',
    featured: 'مختارات',
    latest_news: 'آخر الأخبار',
    latest_photos: 'أحدث الصور',
    trending: 'الأكثر قراءة',
    categories: 'الأقسام',
    quick_links: 'روابط سريعة',
    contact: 'اتصل بنا',
    language: 'اللغة',
    all: 'الكل',
    view_all: 'عرض الكل',
    minutes_read: 'دقيقة قراءة',
    saved: 'محفوظ',
    save_story: 'حفظ',
    share: 'مشاركة',
    related_stories: 'أخبار ذات صلة',
    back_to_news: 'العودة للأخبار',
    privacy: 'سياسة الخصوصية',
    terms: 'الشروط والأحكام',
    admin_desk: 'التحرير',
    copyright: 'جميع الحقوق محفوظة.',
    tagline: 'صحافة مستقلة وصادقة تنقل أخبار كيرالا والعالم بوضوح وعناية.',
    sort_newest: 'الأحدث أولاً',
    sort_trending: 'الأكثر قراءة',
    saved_only: 'المحفوظات',
  },
  fr: {
    ...EN,
    home: 'Accueil',
    news: 'Actualités',
    photos: 'Photos',
    epaper: 'Galerie',
    about: 'À propos',
    advertise: 'Publicité',
    advertise_with_us: 'Annoncer',
    search: 'Rechercher',
    breaking: 'Urgent',
    top_stories: 'À la une',
    featured: 'Sélection',
    latest_news: 'Dernières nouvelles',
    latest_photos: 'Photos récentes',
    trending: 'Les plus lus',
    categories: 'Rubriques',
    quick_links: 'Liens rapides',
    contact: 'Contact',
    language: 'Langue',
    all: 'Tout',
    view_all: 'Tout voir',
    minutes_read: 'min de lecture',
    admin_desk: 'Rédaction',
    tagline: 'Journalisme indépendant et rigoureux. Le Kerala et le monde, avec clarté.',
  },
  es: {
    ...EN,
    home: 'Inicio',
    news: 'Noticias',
    photos: 'Fotos',
    epaper: 'Galería',
    about: 'Nosotros',
    advertise: 'Publicidad',
    advertise_with_us: 'Anunciar',
    search: 'Buscar',
    breaking: 'Última hora',
    top_stories: 'Destacados',
    featured: 'Especiales',
    latest_news: 'Últimas noticias',
    latest_photos: 'Galería reciente',
    trending: 'Más leídas',
    categories: 'Categorías',
    quick_links: 'Enlaces rápidos',
    contact: 'Contacto',
    language: 'Idioma',
    all: 'Todo',
    view_all: 'Ver todo',
    minutes_read: 'min lectura',
    admin_desk: 'Redacción',
    tagline: 'Periodismo independiente y veraz desde Kerala para el mundo.',
  },
  tr: {
    ...EN,
    home: 'Ana Sayfa',
    news: 'Haberler',
    photos: 'Fotoğraflar',
    epaper: 'Galeri',
    about: 'Hakkımızda',
    advertise: 'Reklam',
    advertise_with_us: 'Reklam Verin',
    search: 'Ara',
    breaking: 'Son Dakika',
    top_stories: 'Öne Çıkanlar',
    featured: 'Seçki',
    latest_news: 'Son Haberler',
    latest_photos: 'Son Fotoğraflar',
    trending: 'En Çok Okunanlar',
    categories: 'Kategoriler',
    quick_links: 'Hızlı Bağlantılar',
    contact: 'İletişim',
    language: 'Dil',
    all: 'Tümü',
    view_all: 'Tümünü gör',
    minutes_read: 'dk okuma',
    admin_desk: 'Editör',
    tagline: 'Bağımsız ve doğru gazetecilik. Kerala ve dünya gündemi tek adreste.',
  },
};

export function t(lang: Lang, key: string): string {
  return TRANSLATIONS[lang]?.[key] ?? EN[key] ?? key;
}

export function getLangMeta(lang: Lang): LanguageOption {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

export function localizeText(text: LocalizedText | undefined, lang: Lang): string {
  if (!text) return '';
  return text[lang] || text.en || text.ml || '';
}

export function getCategoryLabel(slug: string, lang: Lang): string {
  const cat = CATEGORIES.find((c) => c.slug === slug);
  return cat ? localizeText(cat.name, lang) : slug;
}

export function formatNewsDate(isoDate: string, lang: Lang): string {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const meta = getLangMeta(lang);
  try {
    return new Intl.DateTimeFormat(meta.locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export function formatMastheadDate(lang: Lang): string {
  const meta = getLangMeta(lang);
  try {
    return new Intl.DateTimeFormat(meta.locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toDateString();
  }
}
