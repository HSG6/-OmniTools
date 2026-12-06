import { Link } from 'react-router-dom';
import { ArrowRight, Github, Heart, ShieldCheck, Sparkles, Zap, Code2, Eye, WalletCards } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { SearchInput } from '@/components/SearchInput';
import { ToolCard } from '@/components/ToolCard';
import { Button } from '@/components/ui/Button';
import { categories, popularTools, tools } from '@/tools/registry';
import { getIcon } from '@/lib/icons';

export function HomePage() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const recent = tools.slice(-6);
  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const siteUrl = import.meta.env.VITE_SITE_URL || origin;
  const canonical = siteUrl ? `${siteUrl.replace(/\/$/, '')}/${language}` : undefined;

  return (
    <>
      <Helmet>
        <title>{`OmniTools — ${t('app.tagline')}`}</title>
        <meta name="description" content={t('home.heroSubtitle')} />
        {canonical && <link rel="canonical" href={canonical} />}
        <meta property="og:title" content={`OmniTools — ${t('app.tagline')}`} />
        <meta property="og:description" content={t('home.heroSubtitle')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={siteUrl ? `${siteUrl.replace(/\/$/, '')}/social-preview.svg` : '/social-preview.svg'} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="pointer-events-none absolute -end-24 -top-28 size-96 rounded-full bg-brand-soft/70 blur-3xl" aria-hidden="true" />
        <div className="page-container relative py-16 text-center sm:py-24">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3.5 py-1.5 text-xs font-bold text-brand-dark">
            <Sparkles className="size-3.5" aria-hidden="true" /> {t('home.heroEyebrow')}
          </span>
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl">
            {t('home.heroTitle')}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted sm:text-xl">{t('home.heroSubtitle')}</p>
          <div className="mx-auto mt-9 max-w-2xl">
            <SearchInput />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button className="px-6" onClick={() => document.getElementById('popular-tools')?.scrollIntoView()}>
              {t('home.exploreAll')} <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Button>
            <a
              href="https://github.com/HSG6/OmniTools"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:border-brand/35 hover:bg-brand-soft/40"
            >
              <Github className="size-4" aria-hidden="true" /> {t('home.viewOnGithub')}
            </a>
          </div>
          <p className="mt-7 text-sm font-medium text-muted">{tools.length}+ {t('nav.tools')} · {t('nav.openSource')}</p>
        </div>
      </section>

      <section id="popular-tools" className="page-container py-16 sm:py-20">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="section-kicker"><Zap className="size-4" aria-hidden="true" /> {t('home.popularTitle')}</p><h2 className="text-3xl font-extrabold tracking-tight text-ink">{t('home.popularTitle')}</h2><p className="mt-2 text-muted">{t('home.popularSubtitle')}</p></div>
          <Link to={`/${language}/tools`} className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brand-dark">{t('common.browseTools')} <ArrowRight className="size-4 rtl:rotate-180" /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
        </div>
      </section>

      <section className="border-y border-line bg-surface py-16 sm:py-20">
        <div className="page-container">
          <div className="mb-9 text-center"><p className="section-kicker"><Code2 className="size-4" /> {t('nav.categories')}</p><h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t('home.categoriesTitle')}</h2><p className="mx-auto mt-3 max-w-2xl text-muted">{t('home.categoriesSubtitle')}</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = getIcon(category.icon);
              const count = tools.filter((tool) => tool.category === category.id).length;
              return (
                <Link key={category.id} to={`/${language}/categories/${category.route}`} className="group surface-card flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lift">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${category.color}`}><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-3"><span className="font-bold text-ink">{t(`categories.${category.id}.name`)}</span><span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-dark">{count}</span></span><span className="mt-2 block text-sm leading-6 text-muted">{t(`categories.${category.id}.description`)}</span></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-container py-16 sm:py-20">
        <div className="mb-8"><p className="section-kicker"><Sparkles className="size-4" /> {t('common.new')}</p><h2 className="text-3xl font-extrabold tracking-tight text-ink">{t('home.recentTitle')}</h2><p className="mt-2 text-muted">{t('home.recentSubtitle')}</p></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
        </div>
      </section>

      <section className="border-y border-line bg-brand-soft/40 py-16 sm:py-20">
        <div className="page-container">
          <div className="mb-9 text-center"><p className="section-kicker"><Heart className="size-4" /> {t('home.whyTitle')}</p><h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{t('home.whySubtitle')}</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              [WalletCards, t('home.freeTitle'), t('home.freeText')],
              [ShieldCheck, t('home.privacyTitle'), t('home.privacyText')],
              [Sparkles, t('home.simpleTitle'), t('home.simpleText')],
              [Github, t('home.openTitle'), t('home.openText')],
              [Eye, t('home.browserTitle'), t('home.browserText')],
            ].map(([Icon, title, description]) => {
              const FeatureIcon = Icon as typeof WalletCards;
              return <div key={String(title)} className="rounded-2xl border border-line bg-surface p-5"><span className="mb-4 grid size-10 place-items-center rounded-xl bg-brand-soft text-brand"><FeatureIcon className="size-5" /></span><h3 className="font-bold text-ink">{title as string}</h3><p className="mt-2 text-sm leading-6 text-muted">{description as string}</p></div>;
            })}
          </div>
        </div>
      </section>

      <section className="page-container py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink">{t('home.faqTitle')}</h2>
          <div className="mt-7 space-y-3">
            {['freeQ', 'privacyQ', 'useQ', 'contributeQ', 'limitsQ'].map((key) => (
              <details key={key} className="surface-card p-5"><summary className="cursor-pointer font-semibold text-ink">{t(`faq.${key}`)}</summary><p className="mt-3 text-sm leading-6 text-muted">{t(`faq.${key.replace('Q', 'A')}`)}</p></details>
            ))}
          </div>
        </div>
      </section>

      <section className="page-container pb-8">
        <div className="overflow-hidden rounded-3xl bg-[#173d32] px-6 py-12 text-center text-white sm:px-12">
          <Github className="mx-auto mb-5 size-8" aria-hidden="true" />
          <h2 className="text-3xl font-extrabold">{t('home.openSourceCtaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-white/70">{t('home.openSourceCtaText')}</p>
          <a href="https://github.com/HSG6/OmniTools" target="_blank" rel="noreferrer" className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#173d32] transition hover:bg-brand-soft"><Github className="size-4" /> {t('home.viewOnGithub')}</a>
        </div>
      </section>
    </>
  );
}
