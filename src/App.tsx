import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginGate } from './components/AdminLoginGate';
import { ArticleView } from './components/ArticleView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  BreakingTicker,
  CategoryRibbon,
  FeaturedSpotlight,
  HeroCarousel,
  NewsCard,
  PhotoStrip,
  SectionHeading,
  TrendingSidebar,
} from './components/HomeSections';
import {
  AboutPage,
  AdvertisePage,
  NewsArchivePage,
  PhotosPage,
  PolicyPage,
  SearchPage,
} from './components/SecondaryPages';
import { getLangMeta, t } from './data/i18n';
import {
  INITIAL_ADS,
  INITIAL_ARTICLES,
  INITIAL_BREAKING,
  INITIAL_ENQUIRIES,
  INITIAL_PHOTOS,
  INITIAL_SETTINGS,
} from './data/seed';
import {
  addAdDoc,
  addBreakingDoc,
  addPhotoDoc,
  clearAllContentAdmin,
  deleteAdDoc,
  deleteArticleDoc,
  deleteBreakingDoc,
  deleteEnquiryDoc,
  deletePhotoDoc,
  fetchAllAdsAdmin,
  fetchAllArticlesAdmin,
  fetchBreakingDocs,
  fetchEnquiriesAdmin,
  fetchPhotoDocs,
  fetchPublicAds,
  fetchPublicArticles,
  fetchSiteSettings,
  saveArticleDoc,
  saveArticleTranslationsDoc,
  saveSiteSettings,
  submitEnquiryDoc,
  toggleAdDoc,
} from './lib/db';
import { auth, testConnection } from './lib/firebase';
import type {
  AdEnquiry,
  AdItem,
  Article,
  BreakingItem,
  Lang,
  PhotoItem,
  Route,
  SiteSettings,
} from './types';

const STORAGE_LANG = 'nayanam_lang';
const STORAGE_SAVED = 'nayanam_saved_slugs_v2';
const SESSION_ADMIN_AUTH = 'nayanam_admin_unlocked';

function parseHashRoute(hash: string): Route {
  const raw = (hash || '#/').replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  if (path === '/' || path === '') return { name: 'home' };
  if (path === '/news') return { name: 'news' };
  if (path === '/photos') return { name: 'photos' };
  if (path === '/about') return { name: 'about' };
  if (path === '/advertise') return { name: 'advertise' };
  if (path === '/privacy') return { name: 'privacy' };
  if (path === '/terms') return { name: 'terms' };
  if (path === '/admin') return { name: 'admin' };
  if (path === '/search') {
    const params = new URLSearchParams(queryPart || '');
    return { name: 'search', query: params.get('q') || '' };
  }
  if (path.startsWith('/category/')) {
    return { name: 'category', slug: decodeURIComponent(path.slice('/category/'.length)) };
  }
  if (path.startsWith('/news/')) {
    return { name: 'article', slug: decodeURIComponent(path.slice('/news/'.length)) };
  }
  return { name: 'home' };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatActionError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('Quota exceeded')) {
    return 'Database daily quota exceeded. Quota resets at midnight Pacific time.';
  }
  if (raw.includes('Missing or insufficient permissions') || raw.includes('permission-denied')) {
    return 'Permission denied. Please sign in with the authorized editor Google account.';
  }
  if (raw.includes('Please sign in with Google')) {
    return raw;
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error?.includes('Quota exceeded')) {
      return 'Database daily quota exceeded. Quota resets at midnight Pacific time.';
    }
    if (
      parsed.error?.includes('Missing or insufficient permissions') ||
      parsed.error?.includes('permission-denied')
    ) {
      return 'Permission denied. Please sign in with the authorized editor Google account.';
    }
  } catch {
    // Plain error message
  }
  return fallback;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LANG) as Lang | null;
      return saved && ['ml', 'en', 'ar', 'fr', 'es', 'tr'].includes(saved) ? saved : 'ml';
    } catch {
      return 'ml';
    }
  });

  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [breaking, setBreaking] = useState<BreakingItem[]>(INITIAL_BREAKING);
  const [photos, setPhotos] = useState<PhotoItem[]>(INITIAL_PHOTOS);
  const [ads, setAds] = useState<AdItem[]>(INITIAL_ADS);
  const [enquiries, setEnquiries] = useState<AdEnquiry[]>(INITIAL_ENQUIRIES);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [savedSlugs, setSavedSlugs] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_SAVED, [])
  );

  const [route, setRoute] = useState<Route>(() => parseHashRoute(window.location.hash));
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_ADMIN_AUTH) === '1';
    } catch {
      return false;
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  // Clean up deprecated local content keys once
  useEffect(() => {
    const legacyKeys = [
      'nayanam_articles_v1',
      'nayanam_breaking_v1',
      'nayanam_photos_v1',
      'nayanam_ads_v1',
      'nayanam_enquiries_v1',
      'nayanam_saved_slugs',
      'nayanam_articles_v2',
      'nayanam_breaking_v2',
      'nayanam_photos_v2',
      'nayanam_ads_v2',
      'nayanam_enquiries_v2',
      'nayanam_settings_v1',
    ];
    try {
      legacyKeys.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Verify Firestore connection and track Firebase Auth readiness
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [pubArticles, pubBreaking, pubPhotos, pubAds, siteCfg] = await Promise.all([
        fetchPublicArticles(),
        fetchBreakingDocs(),
        fetchPhotoDocs(),
        fetchPublicAds(),
        fetchSiteSettings(),
      ]);
      setArticles(pubArticles);
      setBreaking(pubBreaking);
      setPhotos(pubPhotos);
      setAds(pubAds);
      if (siteCfg) {
        setSettings(siteCfg);
      }
    } catch (err) {
      setToast(formatActionError(err, 'Could not load content from database.'));
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [allArticles, allAds, allEnquiries, pubBreaking, pubPhotos, siteCfg] =
        await Promise.all([
          fetchAllArticlesAdmin(),
          fetchAllAdsAdmin(),
          fetchEnquiriesAdmin(),
          fetchBreakingDocs(),
          fetchPhotoDocs(),
          fetchSiteSettings(),
        ]);
      setArticles(allArticles);
      setAds(allAds);
      setEnquiries(allEnquiries);
      setBreaking(pubBreaking);
      setPhotos(pubPhotos);
      if (siteCfg) {
        setSettings(siteCfg);
      }
    } catch (err) {
      setToast(formatActionError(err, 'Could not load admin records from database.'));
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (route.name === 'admin' && adminUnlocked && authReady && authUser) {
      void loadAdminData();
    }
  }, [route.name, adminUnlocked, authReady, authUser, loadAdminData]);

  useEffect(() => {
    const meta = getLangMeta(lang);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = route.name === 'admin' ? 'ltr' : meta.dir;
    try {
      window.localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang, route.name]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedSlugs));
    } catch {
      // Ignore storage errors
    }
  }, [savedSlugs]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = (hash: string) => {
    const normalized = hash.startsWith('#') ? hash : `#${hash}`;
    if (window.location.hash !== normalized) {
      window.location.hash = normalized;
    } else {
      setRoute(parseHashRoute(normalized));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleSave = (slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const handleShare = async (article: Article) => {
    const url = `${window.location.origin}${window.location.pathname}#/news/${article.slug}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setToast(t(lang, 'link_copied'));
    } catch {
      setToast(t(lang, 'link_copied'));
    }
  };

  const publicArticles = useMemo(
    () => articles.filter((a) => (a.status ?? 'published') === 'published'),
    [articles]
  );

  const carouselItems = useMemo(() => {
    const featured = publicArticles.filter((a) => a.isFeatured);
    return (featured.length >= 3 ? featured : publicArticles).slice(0, 4);
  }, [publicArticles]);

  const latestItems = useMemo(
    () =>
      [...publicArticles]
        .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
        .slice(0, 6),
    [publicArticles]
  );

  const featuredItems = useMemo(() => {
    const list = publicArticles.filter((a) => a.isFeatured);
    return (list.length ? list : publicArticles).slice(0, 4);
  }, [publicArticles]);

  const trendingItems = useMemo(
    () => [...publicArticles].sort((a, b) => b.views - a.views).slice(0, 5),
    [publicArticles]
  );

  const currentArticle =
    route.name === 'article'
      ? articles.find((a) => a.slug === route.slug) ?? publicArticles[0] ?? null
      : null;

  const relatedArticles = useMemo(() => {
    if (!currentArticle) return [];
    const sameCat = publicArticles.filter(
      (a) => a.category === currentArticle.category && a.slug !== currentArticle.slug
    );
    const others = publicArticles.filter(
      (a) => a.category !== currentArticle.category && a.slug !== currentArticle.slug
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [publicArticles, currentArticle]);

  if (route.name === 'admin') {
    if (!adminUnlocked || !authReady || !authUser) {
      return (
        <AdminLoginGate
          siteTitle={settings.siteTitle}
          authUser={authUser}
          authReady={authReady}
          passcodeUnlocked={adminUnlocked}
          onPasscodeSuccess={() => {
            setAdminUnlocked(true);
            try {
              window.sessionStorage.setItem(SESSION_ADMIN_AUTH, '1');
            } catch {
              // Ignore session storage errors
            }
          }}
          onBack={() => navigate('#/')}
        />
      );
    }

    return (
      <>
        <AdminDashboard
          articles={articles}
          photos={photos}
          ads={ads}
          enquiries={enquiries}
          breaking={breaking}
          settings={settings}
          authEmail={authUser.email || settings.editorEmail}
          onSaveArticle={async (record) => {
            const isNew = !articles.some((item) => item.id === record.id);
            try {
              await saveArticleDoc(record, isNew);
              setArticles((prev) =>
                isNew
                  ? [record, ...prev]
                  : prev.map((item) => (item.id === record.id ? record : item))
              );
              setToast('Article saved to database');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to save article.'));
            }
          }}
          onDeleteArticle={async (id) => {
            try {
              await deleteArticleDoc(id);
              setArticles((prev) => prev.filter((item) => item.id !== id));
              setToast('Article deleted');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to delete article.'));
            }
          }}
          onAddPhoto={async (photo) => {
            try {
              await addPhotoDoc(photo);
              setPhotos((prev) => [photo, ...prev]);
              setToast('Photo saved to database');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to upload photo.'));
            }
          }}
          onDeletePhoto={async (id) => {
            try {
              await deletePhotoDoc(id);
              setPhotos((prev) => prev.filter((item) => item.id !== id));
              setToast('Photo removed');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to delete photo.'));
            }
          }}
          onAddAd={async (ad) => {
            try {
              await addAdDoc(ad);
              setAds((prev) => [ad, ...prev]);
              setToast('Advertisement saved');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to save advertisement.'));
            }
          }}
          onToggleAd={async (id) => {
            const target = ads.find((ad) => ad.id === id);
            if (!target) return;
            const nextActive = !target.active;
            try {
              await toggleAdDoc(id, nextActive);
              setAds((prev) =>
                prev.map((ad) => (ad.id === id ? { ...ad, active: nextActive } : ad))
              );
            } catch (err) {
              setToast(formatActionError(err, 'Failed to update advertisement.'));
            }
          }}
          onDeleteAd={async (id) => {
            try {
              await deleteAdDoc(id);
              setAds((prev) => prev.filter((ad) => ad.id !== id));
            } catch (err) {
              setToast(formatActionError(err, 'Failed to delete advertisement.'));
            }
          }}
          onDeleteEnquiry={async (id) => {
            try {
              await deleteEnquiryDoc(id);
              setEnquiries((prev) => prev.filter((item) => item.id !== id));
            } catch (err) {
              setToast(formatActionError(err, 'Failed to remove enquiry.'));
            }
          }}
          onAddBreaking={async (item) => {
            try {
              await addBreakingDoc(item);
              setBreaking((prev) => [item, ...prev]);
              setToast('Breaking flash added');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to add breaking news.'));
            }
          }}
          onDeleteBreaking={async (id) => {
            try {
              await deleteBreakingDoc(id);
              setBreaking((prev) => prev.filter((item) => item.id !== id));
            } catch (err) {
              setToast(formatActionError(err, 'Failed to delete breaking news.'));
            }
          }}
          onSaveTranslations={async (id, nextTitle) => {
            try {
              await saveArticleTranslationsDoc(id, nextTitle);
              setArticles((prev) =>
                prev.map((art) => (art.id === id ? { ...art, title: nextTitle } : art))
              );
              setToast('Translations saved');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to save translations.'));
            }
          }}
          onUpdateSettings={async (next) => {
            try {
              await saveSiteSettings(next);
              setSettings(next);
              setLang(next.defaultLang);
              setToast('Settings updated');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to save settings.'));
            }
          }}
          onResetDefaults={async () => {
            try {
              await clearAllContentAdmin();
              setArticles(INITIAL_ARTICLES);
              setBreaking(INITIAL_BREAKING);
              setPhotos(INITIAL_PHOTOS);
              setAds(INITIAL_ADS);
              setEnquiries(INITIAL_ENQUIRIES);
              setSavedSlugs([]);
              setToast('All uploaded database content cleared');
            } catch (err) {
              setToast(formatActionError(err, 'Failed to clear uploaded data.'));
            }
          }}
          onExitToSite={() => navigate('#/')}
          onSignOut={() => {
            void signOut(auth);
            setAdminUnlocked(false);
            setEnquiries([]);
            try {
              window.sessionStorage.removeItem(SESSION_ADMIN_AUTH);
            } catch {
              // Ignore session storage errors
            }
            navigate('#/');
            void loadPublicData();
            setToast('Signed out of newsroom');
          }}
        />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-sm bg-navy px-5 py-3 text-xs font-semibold text-gold shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Header lang={lang} route={route} onLangChange={setLang} onNavigate={navigate} />

      <main className="flex-1">
        {route.name === 'home' && (
          <>
            <BreakingTicker items={breaking} lang={lang} onNavigate={navigate} />
            <HeroCarousel items={carouselItems} lang={lang} onNavigate={navigate} />
            <CategoryRibbon activeSlug={null} lang={lang} onNavigate={navigate} />

            <div className="wrap py-10 lg:py-14">
              <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-14">
                  <section>
                    <SectionHeading
                      eyebrow={settings.siteTitle}
                      title={t(lang, 'latest_news')}
                      actionLabel={t(lang, 'view_all')}
                      onAction={() => navigate('#/news')}
                    />
                    {loadingPublic ? (
                      <div className="rounded-sm border border-navy/10 bg-paper/40 px-6 py-16 text-center text-sm text-ink/55">
                        {lang === 'ml' ? 'വാർത്തകൾ ലോഡ് ചെയ്യുന്നു...' : 'Loading stories...'}
                      </div>
                    ) : latestItems.length > 0 ? (
                      <div className="grid gap-x-7 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
                        {latestItems.map((article) => (
                          <NewsCard
                            key={article.id}
                            article={article}
                            lang={lang}
                            onNavigate={navigate}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-sm border border-dashed border-navy/20 bg-paper/40 px-6 py-16 text-center">
                        <h3 className="headline text-xl font-bold text-navy">
                          {lang === 'ml' ? 'വാർത്തകൾ ഉടൻ വരുന്നു' : 'No news articles published yet'}
                        </h3>
                        <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
                          {lang === 'ml'
                            ? 'പുതിയ വാർത്തകൾ പ്രസിദ്ധീകരിക്കുമ്പോൾ അവ ഇവിടെ കാണാം.'
                            : 'Published stories will appear here as soon as they are added from the newsroom.'}
                        </p>
                      </div>
                    )}
                  </section>

                  <section className="flex flex-col items-start justify-between gap-6 rounded-sm bg-navy p-7 text-white sm:flex-row sm:items-center sm:p-9">
                    <div className="max-w-xl">
                      <p className="text-xs font-semibold tracking-wider text-gold">
                        {t(lang, 'advertise')}
                      </p>
                      <h2 className="headline mt-2 text-2xl font-bold text-white">
                        {t(lang, 'partner_title')}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-white/75">
                        {t(lang, 'partner_body')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('#/advertise')}
                      className="shrink-0 rounded-sm bg-gold px-5 py-3 text-xs font-semibold text-navy transition-colors hover:bg-gold-500 whitespace-nowrap"
                    >
                      {t(lang, 'partner_cta')}
                    </button>
                  </section>

                  <FeaturedSpotlight
                    items={featuredItems}
                    lang={lang}
                    onNavigate={navigate}
                  />
                </div>

                <aside className="space-y-8">
                  <TrendingSidebar
                    items={trendingItems}
                    lang={lang}
                    onNavigate={navigate}
                  />
                  <PhotoStrip photos={photos} lang={lang} onNavigate={navigate} />
                </aside>
              </div>
            </div>
          </>
        )}

        {(route.name === 'news' || route.name === 'category') && (
          <NewsArchivePage
            articles={publicArticles}
            activeCategory={route.name === 'category' ? route.slug : null}
            savedSlugs={savedSlugs}
            lang={lang}
            onNavigate={navigate}
          />
        )}

        {route.name === 'article' && currentArticle && (
          <ArticleView
            article={currentArticle}
            related={relatedArticles}
            lang={lang}
            isSaved={savedSlugs.includes(currentArticle.slug)}
            onToggleSave={toggleSave}
            onShare={handleShare}
            onNavigate={navigate}
          />
        )}

        {route.name === 'photos' && <PhotosPage photos={photos} lang={lang} />}

        {route.name === 'search' && (
          <SearchPage
            articles={publicArticles}
            initialQuery={route.query}
            lang={lang}
            onNavigate={navigate}
          />
        )}

        {route.name === 'about' && <AboutPage lang={lang} />}
        {route.name === 'advertise' && (
          <AdvertisePage
            lang={lang}
            onSubmitEnquiry={(payload) => {
              const now = new Date().toLocaleString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              });
              const record: AdEnquiry = {
                id: `enq-${Date.now()}`,
                ...payload,
                createdAt: now,
              };
              void submitEnquiryDoc(record)
                .then(() => {
                  setToast('Enquiry submitted successfully');
                })
                .catch((err) => {
                  setToast(formatActionError(err, 'Could not submit enquiry.'));
                });
            }}
          />
        )}
        {route.name === 'privacy' && <PolicyPage mode="privacy" lang={lang} />}
        {route.name === 'terms' && <PolicyPage mode="terms" lang={lang} />}
      </main>

      <Footer lang={lang} onLangChange={setLang} onNavigate={navigate} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 start-1/2 z-50 -translate-x-1/2 rounded-sm bg-navy px-5 py-3 text-xs font-semibold text-gold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
