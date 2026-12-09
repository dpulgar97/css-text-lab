const rawSiteUrl = import.meta.env?.VITE_SITE_URL || 'https://tusioweb.com';

export const SITE_CONFIG = {
  name: 'Typography Tool',
  url: rawSiteUrl.replace(/\/+$/, ''),
  email: import.meta.env?.VITE_CONTACT_EMAIL || 'tu-email@domain.com',
  supportedLanguages: ['en', 'es', 'pt'],
};
