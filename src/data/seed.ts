import type {
  AdEnquiry,
  AdItem,
  Article,
  BreakingItem,
  PhotoItem,
  SiteSettings,
} from '../types';

// Uploaded content starts empty; site info (brand, contact, categories, settings) is preserved.
export const INITIAL_BREAKING: BreakingItem[] = [];
export const INITIAL_ARTICLES: Article[] = [];
export const INITIAL_PHOTOS: PhotoItem[] = [];
export const INITIAL_ADS: AdItem[] = [];
export const INITIAL_ENQUIRIES: AdEnquiry[] = [];

export const INITIAL_SETTINGS: SiteSettings = {
  editorName: 'Sidra Editor',
  editorEmail: 'sidrafriends25@gmail.com',
  siteTitle: 'NAYANAM',
  contactEmail: 'sidrafriends25@gmail.com',
  contactPhone: '+91 77367 09177',
  defaultLang: 'ml',
};
