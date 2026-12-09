const LOCALE_MAP = {
  es: 'es-ES',
  pt: 'pt-BR',
  en: 'en-US',
};

export const formatArticleDate = (dateStr, lang) => {
  const date = new Date(`${dateStr}T00:00:00`);
  const locale = LOCALE_MAP[lang] || 'en-US';
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
