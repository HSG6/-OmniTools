import { Link } from 'react-router-dom';
import { Github, ExternalLink, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/Logo';
import { categories } from '@/tools/registry';

export function Footer() {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="page-container py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">{t('footer.description')}</p>
            <a
              href="https://github.com/HSG6/OmniTools"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-dark"
            >
              <Github className="size-5" aria-hidden="true" />
              {t('footer.github')}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-4 text-sm font-bold text-ink">{t('footer.product')}</h2>
            <ul className="space-y-3 text-sm text-muted">
              <li><Link to={`/${language}/tools`} className="transition hover:text-brand">{t('footer.allTools')}</Link></li>
              <li><Link to={`/${language}/about`} className="transition hover:text-brand">{t('footer.about')}</Link></li>
              <li><Link to={`/${language}/faq`} className="transition hover:text-brand">{t('footer.faq')}</Link></li>
              <li><Link to={`/${language}/contact`} className="transition hover:text-brand">{t('footer.contact')}</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="mb-4 text-sm font-bold text-ink">{t('footer.categories')}</h2>
            <ul className="space-y-3 text-sm text-muted">
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link to={`/${language}/categories/${category.route}`} className="transition hover:text-brand">
                    {t(`categories.${category.id}.name`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-4 text-sm font-bold text-ink">{t('footer.community')}</h2>
            <ul className="space-y-3 text-sm text-muted">
              <li><Link to={`/${language}/open-source`} className="transition hover:text-brand">{t('footer.openSource')}</Link></li>
              <li><Link to={`/${language}/changelog`} className="transition hover:text-brand">{t('footer.changelog')}</Link></li>
              <li><Link to={`/${language}/contributing`} className="transition hover:text-brand">{t('footer.contributing')}</Link></li>
              <li><Link to={`/${language}/security`} className="transition hover:text-brand">{t('footer.security')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} OmniTools. {t('footer.rights')}</p>
          <div className="flex flex-wrap gap-5">
            <Link to={`/${language}/privacy`} className="hover:text-brand">{t('footer.privacy')}</Link>
            <Link to={`/${language}/terms`} className="hover:text-brand">{t('footer.terms')}</Link>
            <span className="inline-flex items-center gap-1.5"><Heart className="size-3.5 text-red-500" aria-hidden="true" /> MIT</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
