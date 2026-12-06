import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';

export function NotFoundPage() {
  const { t, i18n } = useTranslation();
  return (
    <>
      <Helmet><title>{`${t('common.notFoundTitle')} — OmniTools`}</title><meta name="robots" content="noindex" /></Helmet>
      <div className="page-container flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <span className="mb-6 grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand"><SearchX className="size-8" /></span>
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-brand">404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t('common.notFoundTitle')}</h1>
        <p className="mt-3 max-w-md text-muted">{t('common.notFoundText')}</p>
        <Link to={`/${i18n.language}`} className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white transition hover:bg-brand-dark"><Home className="size-4" /> {t('common.backHome')}</Link>
      </div>
    </>
  );
}
