import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';

export function FaqPage() {
  const { t } = useTranslation();
  const questions = ['freeQ', 'privacyQ', 'useQ', 'contributeQ', 'limitsQ'];
  return (
    <>
      <Helmet><title>{`${t('pages.faq.title')} — OmniTools`}</title><meta name="description" content={t('pages.faq.intro')} /></Helmet>
      <header className="border-b border-line bg-surface">
        <div className="page-container py-12 sm:py-16"><h1 className="text-4xl font-extrabold tracking-tight text-ink">{t('pages.faq.title')}</h1><p className="mt-3 max-w-2xl text-lg text-muted">{t('pages.faq.intro')}</p></div>
      </header>
      <div className="page-container py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-3">
          {questions.map((key) => <details key={key} className="surface-card p-5"><summary className="cursor-pointer font-semibold text-ink">{t(`faq.${key}`)}</summary><p className="mt-3 leading-7 text-muted">{t(`faq.${key.replace('Q', 'A')}`)}</p></details>)}
        </div>
      </div>
    </>
  );
}
