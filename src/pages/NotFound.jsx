import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { SITE_CONFIG } from '../config/site';
import './NotFound.css';

const NotFound = () => {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();

  const rawLang = (lang || i18n.language || 'en').split('-')[0];
  const currentLang = SITE_CONFIG.supportedLanguages.includes(rawLang)
    ? rawLang
    : 'en';

  return (
    <>
      <Helmet htmlAttributes={{ lang: currentLang }}>
        <title>{t('notFound.title')} | {SITE_CONFIG.name}</title>
        <meta name="description" content={t('notFound.description')} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <Navbar />

      <main className="not-found-page">
        <div className="container">
          <section className="not-found-card" aria-labelledby="not-found-title">
            <p className="not-found-code" aria-hidden="true">404</p>
            <h1 id="not-found-title" className="not-found-title">
              {t('notFound.heading')}
            </h1>
            <p className="not-found-description">{t('notFound.description')}</p>
            <div className="not-found-actions">
              <Link to={`/${currentLang}`} className="not-found-btn not-found-btn--primary">
                {t('notFound.backHome')}
              </Link>
              <Link to={`/${currentLang}/blog`} className="not-found-btn not-found-btn--secondary">
                {t('notFound.visitBlog')}
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default NotFound;
