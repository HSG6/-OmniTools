import { Github, MessageCircle, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ContactForm } from '@/components/ContactForm';

export type StaticPageKey = 'about' | 'privacy' | 'terms' | 'contact' | 'openSource' | 'changelog' | 'contributing' | 'security';

export function StaticPage({ page }: { page: StaticPageKey }) {
  const { t } = useTranslation();
  const title = t(`pages.${page}.title`);
  const intro = t(`pages.${page}.intro`);
  const body = t(`pages.${page}.body`) as string;

  return (
    <>
      <Helmet>
        <title>{`${title} — OmniTools`}</title>
        <meta name="description" content={intro} />
        <meta property="og:title" content={`${title} — OmniTools`} />
        <meta property="og:description" content={intro} />
      </Helmet>
      <header className="border-b border-line bg-surface">
        <div className="page-container py-12 sm:py-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{intro}</p>
        </div>
      </header>
      <div className="page-container py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="prose-omni">
            {body.split('\n').map((paragraph, index) => {
              if (!paragraph.trim()) return <div key={index} className="h-4" />;
              if (paragraph.startsWith('•')) return <p key={index} className="my-2 flex gap-2"><span className="text-brand">•</span><span>{paragraph.slice(1).trim()}</span></p>;
              return <p key={index} className="mb-4 font-semibold text-ink">{paragraph}</p>;
            })}
          </div>
          {page === 'contact' && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <a href="https://github.com/HSG6/OmniTools/issues/new/choose" target="_blank" rel="noreferrer" className="surface-card p-5 transition hover:border-brand/35 hover:shadow-lift">
                <Github className="mb-4 size-6 text-brand" aria-hidden="true" />
                <h2 className="font-bold text-ink">{t('footer.documentation')}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{t('pages.contact.body').split('\n\n')[0]}</p>
              </a>
              <a href="https://github.com/HSG6/OmniTools/discussions" target="_blank" rel="noreferrer" className="surface-card p-5 transition hover:border-brand/35 hover:shadow-lift">
                <MessageCircle className="mb-4 size-6 text-brand" aria-hidden="true" />
                <h2 className="font-bold text-ink">{t('footer.community')}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{t('pages.contact.body').split('\n\n')[2]}</p>
              </a>
            </div>
          )}
          {page === 'contact' && <ContactForm />}
          {page === 'security' && (
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
              <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>{t('pages.security.body').split('\n\n')[0]}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
