import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import articles from '../data/articles';
import { SITE_CONFIG } from '../config/site';
import { formatArticleDate } from '../utils/date';
import './Blog.css';

const BlogArticle = () => {
  const { t } = useTranslation();
  const { lang, slug } = useParams();
  const currentLang = lang || 'en';

  const article = useMemo(() => {
    return articles.find((a) => a.slug === slug);
  }, [slug]);

  if (!article) {
    return <Navigate to={`/${currentLang}/blog`} replace />;
  }

  const content = article[currentLang] || article.en;

  return (
    <>
      <Helmet htmlAttributes={{ lang: currentLang }}>
        <title>{content.title} | {SITE_CONFIG.name}</title>
        <meta name="description" content={content.preview} />
        <link
          rel="canonical"
          href={`${SITE_CONFIG.url}/${currentLang}/blog/${article.slug}`}
        />
      </Helmet>

      <Navbar />

      <main className="article-page">
        <div className="container">
          <Link to={`/${currentLang}/blog`} className="article-back-link">
            {t('blog.backToBlog')}
          </Link>

          <article className="article-full">
            <header className="article-header">
              <h1 className="article-title">{content.title}</h1>
              <div className="article-meta">
                <time dateTime={article.date}>
                  {t('blog.publishedOn')} {formatArticleDate(article.date, currentLang)}
                </time>
              </div>
            </header>

            <nav className="article-toc" aria-label="Table of Contents">
              <h2 className="article-toc-title">{t('blog.tableOfContents')}</h2>
              <ol className="article-toc-list">
                {content.sections.map((section, index) => (
                  <li key={section.title}>
                    <a href={`#section-${index}`}>{section.title}</a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="article-body">
              {content.sections.map((section, index) => (
                <section key={section.title} id={`section-${index}`} className="article-section">
                  <h2 className="article-section-title">{section.title}</h2>
                  <p className="article-section-text">{section.text}</p>
                </section>
              ))}
            </div>

            <footer className="article-footer">
              <Link to={`/${currentLang}/blog`} className="article-back-btn">
                {t('blog.backToBlog')}
              </Link>
            </footer>
          </article>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default BlogArticle;
