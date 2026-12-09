import React from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './LanguageSelector.css';

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'pt', label: 'PT' },
];

const LanguageSelector = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { lang } = useParams();
  const location = useLocation();

  const rawLang = (lang || i18n.language || 'en').split('-')[0];
  const currentLang = LANGUAGES.some((l) => l.code === rawLang) ? rawLang : 'en';
  const activeIndex = Math.max(
    0,
    LANGUAGES.findIndex((l) => l.code === currentLang),
  );

  const changeLanguage = (newLang) => {
    if (newLang === currentLang) return;

    i18n.changeLanguage(newLang);
    localStorage.setItem('i18nextLng', newLang);

    const currentPath = location.pathname.replace(/^\/(en|es|pt)(?=\/|$)/, '');
    navigate(`/${newLang}${currentPath}`, { replace: true });
  };

  return (
    <div className="language-selector" role="radiogroup" aria-label="Select language">
      {LANGUAGES.map((langOption) => (
        <button
          key={langOption.code}
          type="button"
          className={`lang-btn ${langOption.code === currentLang ? 'active' : ''}`}
          onClick={() => changeLanguage(langOption.code)}
          role="radio"
          aria-checked={langOption.code === currentLang}
          aria-label={langOption.label}
        >
          <span className="lang-label">{langOption.label}</span>
        </button>
      ))}
      <div
        className="lang-indicator"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />
    </div>
  );
};

export default LanguageSelector;
