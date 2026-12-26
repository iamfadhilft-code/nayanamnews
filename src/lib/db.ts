import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  AdEnquiry,
  AdItem,
  Article,
  BreakingItem,
  Lang,
  PhotoItem,
  SiteSettings,
} from '../types';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

const MAX_STR_IMAGE = 750000;
const ALLOWED_LANGS = ['ml', 'en', 'ar', 'fr', 'es', 'tr'] as const;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `doc-${Date.now()}`;
}

function clampLocalizedMap(
  input: Partial<Record<Lang, string>> | undefined,
  maxLen: number
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!input) return { ml: '', en: '' };
  for (const key of ALLOWED_LANGS) {
    const val = input[key];
    if (typeof val === 'string') {
      out[key] = val.slice(0, maxLen);
    }
  }
  return out;
}

function clampLocalizedBody(
  input: Partial<Record<Lang, string[]>> | undefined
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!input) return { ml: [], en: [] };
  for (const key of ALLOWED_LANGS) {
    const arr = input[key];
    if (Array.isArray(arr)) {
      out[key] = arr
        .filter((item): item is string => typeof item === 'string')
        .slice(0, 100);
    }
  }
  return out;
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google in the Newsroom to save changes.');
  }
  return uid;
}

export async function fetchPublicArticles(): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesAdmin(): Promise<Article[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), orderBy('publishedDate', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveArticleDoc(article: Article, isNew: boolean): Promise<void> {
  const uid = requireUid();
  const id = sanitizeId(article.id);
  const path = `articles/${id}`;
  const coverImage = (article.coverImage || '').slice(0, MAX_STR_IMAGE);
  const safeSlug = sanitizeId(article.slug);

  const payload = {
    slug: safeSlug,
    category: (article.category || 'kerala').slice(0, 40),
    coverImage,
    imageCaption: clampLocalizedMap(article.imageCaption, 300),
    author: (article.author || 'NAYANAM Desk').slice(0, 100),
    publishedDate: (article.publishedDate || new Date().toISOString().slice(0, 10)).slice(0, 20),
    publishedAt: (article.publishedAt || '').slice(0, 60),
    status: article.status === 'draft' ? 'draft' : 'published',
    readingMinutes: Math.min(240, Math.max(0, Number(article.readingMinutes) || 1)),
    views: Math.min(100000000, Math.max(0, Number(article.views) || 0)),
    isBreaking: Boolean(article.isBreaking),
    isFeatured: Boolean(article.isFeatured),
    title: clampLocalizedMap(article.title, 300),
    excerpt: clampLocalizedMap(article.excerpt, 1000),
    body: clampLocalizedBody(article.body),
    pullQuote: clampLocalizedMap(article.pullQuote, 500),
    ownerId: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'articles', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      const ref = doc(db, 'articles', id);
      const { ownerId: _ignored, ...updateFields } = payload;
      await updateDoc(ref, updateFields);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveArticleTranslationsDoc(
  id: string,
  title: Article['title']
): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `articles/${safeId}`;
  try {
    await updateDoc(doc(db, 'articles', safeId), {
      title: clampLocalizedMap(title, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteArticleDoc(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `articles/${safeId}`;
  try {
    await deleteDoc(doc(db, 'articles', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchBreakingDocs(): Promise<BreakingItem[]> {
  const path = 'breaking';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BreakingItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addBreakingDoc(item: BreakingItem): Promise<void> {
  const uid = requireUid();
  const safeId = sanitizeId(item.id);
  const path = `breaking/${safeId}`;
  try {
    await setDoc(doc(db, 'breaking', safeId), {
      articleSlug: (item.articleSlug || '').slice(0, 160),
      text: clampLocalizedMap(item.text, 300),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBreakingDoc(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `breaking/${safeId}`;
  try {
    await deleteDoc(doc(db, 'breaking', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPhotoDocs(): Promise<PhotoItem[]> {
  const path = 'photos';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PhotoItem, 'id'>) }))
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPhotoDoc(photo: PhotoItem): Promise<void> {
  const uid = requireUid();
  const safeId = sanitizeId(photo.id);
  const path = `photos/${safeId}`;
  try {
    await setDoc(doc(db, 'photos', safeId), {
      imageUrl: photo.imageUrl.slice(0, MAX_STR_IMAGE),
      category: (photo.category || 'kerala').slice(0, 40),
      album: (photo.album || 'Editorial').slice(0, 80),
      date: (photo.date || new Date().toISOString().slice(0, 10)).slice(0, 20),
      photographer: (photo.photographer || 'NAYANAM Desk').slice(0, 100),
      caption: clampLocalizedMap(photo.caption, 400),
      location: clampLocalizedMap(photo.location, 160),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePhotoDoc(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `photos/${safeId}`;
  try {
    await deleteDoc(doc(db, 'photos', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicAds(): Promise<AdItem[]> {
  const path = 'ads';
  try {
    const q = query(collection(db, path), where('active', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdsAdmin(): Promise<AdItem[]> {
  const path = 'ads';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdDoc(ad: AdItem): Promise<void> {
  const uid = requireUid();
  const safeId = sanitizeId(ad.id);
  const path = `ads/${safeId}`;
  try {
    await setDoc(doc(db, 'ads', safeId), {
      title: ad.title.slice(0, 120),
      position: ad.position,
      sponsor: ad.sponsor.slice(0, 120),
      targetUrl: (ad.targetUrl || '#/advertise').slice(0, 300),
      imageUrl: (ad.imageUrl || '').slice(0, MAX_STR_IMAGE),
      active: Boolean(ad.active),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAdDoc(id: string, active: boolean): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `ads/${safeId}`;
  try {
    await updateDoc(doc(db, 'ads', safeId), { active });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdDoc(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `ads/${safeId}`;
  try {
    await deleteDoc(doc(db, 'ads', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitEnquiryDoc(enquiry: AdEnquiry): Promise<void> {
  const safeId = sanitizeId(enquiry.id);
  const path = `enquiries/${safeId}`;
  try {
    await setDoc(doc(db, 'enquiries', safeId), {
      name: enquiry.name.slice(0, 120),
      email: enquiry.email.slice(0, 160),
      organization: (enquiry.organization || '').slice(0, 160),
      placement: (['homepage_banner', 'sidebar', 'category_sponsor'].includes(enquiry.placement)
        ? enquiry.placement
        : 'homepage_banner') as AdEnquiry['placement'],
      message: (enquiry.message || '').slice(0, 1500),
      createdAtLabel: enquiry.createdAt.slice(0, 60),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchEnquiriesAdmin(): Promise<AdEnquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        name: String(data.name || ''),
        email: String(data.email || ''),
        organization: String(data.organization || ''),
        placement: String(data.placement || 'homepage_banner'),
        message: String(data.message || ''),
        createdAt: String(data.createdAtLabel || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteEnquiryDoc(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  const path = `enquiries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'enquiries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SiteSettings>;
    return {
      siteTitle: data.siteTitle || 'NAYANAM',
      editorName: data.editorName || 'Sidra Editor',
      editorEmail: data.editorEmail || 'sidrafriends25@gmail.com',
      contactEmail: data.contactEmail || 'sidrafriends25@gmail.com',
      contactPhone: data.contactPhone || '+91 77367 09177',
      defaultLang: data.defaultLang || 'ml',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      siteTitle: settings.siteTitle.slice(0, 80),
      editorName: settings.editorName.slice(0, 100),
      editorEmail: settings.editorEmail.slice(0, 160),
      contactEmail: settings.contactEmail.slice(0, 160),
      contactPhone: settings.contactPhone.slice(0, 40),
      defaultLang: settings.defaultLang,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearAllContentAdmin(): Promise<void> {
  const collections = ['articles', 'breaking', 'photos', 'ads', 'enquiries'] as const;
  try {
    for (const col of collections) {
      const snap = await getDocs(query(collection(db, col), limit(200)));
      if (snap.empty) continue;
      const batch = writeBatch(db);
      snap.docs.forEach((docSnap) => batch.delete(docSnap.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'batch-clear');
  }
}
