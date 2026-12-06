import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Zap, CircleAlert, Wrench } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { getIcon } from '@/lib/icons';
import { PrivacyBadge } from '@/components/ui/PrivacyBadge';
import { ToolFAQ } from './ToolFAQ';
import { RelatedTools } from './RelatedTools';
import type { ToolDefinition } from '@/types/tool';

export function ToolLayout({ tool, children }: { tool: ToolDefinition; children: ReactNode }) {
  const { t, i18n } = useTranslation();
  const name = t(`tools.items.${tool.id}.name`);
  const description = t(`tools.items.${tool.id}.description`);
  const Icon = getIcon(tool.icon);
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const siteUrl = import.meta.env.VITE_SITE_URL || origin;
  const canonical = siteUrl ? `${siteUrl.replace(/\/$/, '')}/${i18n.language}/tools/${tool.id}` : undefined;
  const privacy = tool.privacy ?? 'local';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: canonical,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any modern web browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return (
    <>
      <Helmet>
        <title>{`${name} — OmniTools`}</title>
        <meta name="description" content={description} />
        {canonical && <link rel="canonical" href={canonical} />}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={`${name} — OmniTools`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={siteUrl ? `${siteUrl.replace(/\/$/, '')}/social-preview.svg` : '/social-preview.svg'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${name} — OmniTools`} />
        <meta name="twitter:description" content={description} />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <div className="border-b border-line bg-surface">
        <div className="page-container py-5">
          <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
            <Link to={`/${i18n.language}`} className="hover:text-brand">{t('nav.home')}</Link>
            <ChevronRight className="size-3 rtl:rotate-180" aria-hidden="true" />
            <Link to={`/${i18n.language}/tools`} className="hover:text-brand">{t('nav.tools')}</Link>
            <ChevronRight className="size-3 rtl:rotate-180" aria-hidden="true" />
            <span className="truncate text-ink">{name}</span>
          </nav>
        </div>
      </div>

      <div className="page-container py-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <header className="mb-8 text-center">
            <span className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Icon className="size-7" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="mb-3 flex flex-wrap justify-center gap-2">
              <PrivacyBadge label={privacy} />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{name}</h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted sm:text-lg">{description}</p>
          </header>

          <div className="surface-card p-5 sm:p-7">{children}</div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <section className="surface-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-bold text-ink"><Wrench className="size-5 text-brand" aria-hidden="true" /> {t('tool.whatIsIt')}</h2>
              <p className="mt-3 leading-7 text-muted">{description}</p>
              <h3 className="mt-5 font-bold text-ink">{t('tool.howToUse')}</h3>
              <ol className="mt-3 space-y-2 text-sm leading-6 text-muted">
                <li>1. {t('tool.step1')}</li>
                <li>2. {t('tool.step2')}</li>
                <li>3. {t('tool.step3')}</li>
              </ol>
            </section>
            <section className="surface-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-bold text-ink"><Zap className="size-5 text-brand" aria-hidden="true" /> {t('tool.features')}</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /> {t('tool.feature1')}</li>
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /> {t('tool.feature2')}</li>
                <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" /> {t('tool.feature3')}</li>
              </ul>
              <h2 className="mt-5 flex items-center gap-2 font-bold text-ink"><CircleAlert className="size-5 text-amber-600" aria-hidden="true" /> {t('tool.limitations')}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{t('tool.limitation1')}</p>
            </section>
          </div>

          <div className="mt-5 rounded-2xl border border-brand/15 bg-brand-soft/50 p-5 sm:p-6">
            <h2 className="font-bold text-ink">{t('tool.privacyInfo')}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{t(`privacy.${privacy}Description`)}</p>
          </div>

          <ToolFAQ tool={tool} />
          <RelatedTools tool={tool} />
        </div>
      </div>
    </>
  );
}
