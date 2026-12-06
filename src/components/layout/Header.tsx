import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Github,
  Languages,
  Menu,
  Moon,
  Search,
  Sun,
  X,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/Logo';
import { CommandPalette } from '@/components/CommandPalette';
import { categories } from '@/tools/registry';
import { useTheme } from '@/contexts/ThemeContext';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { setLanguage, type Language } from '@/i18n';

export function Header() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const language = i18n.language as Language;

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname]);

  const changeLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments[0]) segments[0] = nextLanguage;
    navigate(`/${segments.join('/')}${location.search}${location.hash}`);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-brand-soft hover:text-brand-dark',
      isActive ? 'text-brand-dark' : 'text-muted',
    );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur-xl">
        <div className="page-container flex h-16 items-center gap-3">
          <Logo />

          <nav className="ms-6 hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            <NavLink to={`/${language}/tools`} className={navLinkClass}>
              {t('nav.tools')}
            </NavLink>
            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen((current) => !current)}
                onFocus={() => setCategoriesOpen(true)}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition hover:bg-brand-soft hover:text-brand-dark"
                aria-expanded={categoriesOpen}
              >
                {t('nav.categories')}
                <ChevronDown className={cn('size-3.5 transition', categoriesOpen && 'rotate-180')} aria-hidden="true" />
              </button>
              {categoriesOpen && (
                <div className="absolute start-0 top-full w-[430px] pt-2">
                  <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-2 shadow-lift">
                    {categories.map((category) => {
                      const Icon = getIcon(category.icon);
                      return (
                        <Link
                          key={category.id}
                          to={`/${language}/categories/${category.route}`}
                          className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-brand-soft"
                        >
                          <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', category.color)}>
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-ink">{t(`categories.${category.id}.name`)}</span>
                            <span className="block text-xs text-muted">{t(`categories.${category.id}.description`)}</span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <NavLink to={`/${language}/about`} className={navLinkClass}>
              {t('nav.about')}
            </NavLink>
            <NavLink to={`/${language}/open-source`} className={navLinkClass}>
              {t('nav.openSource')}
            </NavLink>
          </nav>

          <div className="ms-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-canvas px-3 text-sm text-muted transition hover:border-brand/30 hover:text-ink sm:flex"
              aria-label={t('nav.search')}
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="hidden xl:inline">{t('nav.search')}</span>
              <kbd className="hidden rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-semibold xl:inline">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-brand-soft hover:text-brand-dark sm:hidden"
              aria-label={t('nav.search')}
            >
              <Search className="size-5" aria-hidden="true" />
            </button>

            <div className="hidden items-center rounded-xl border border-line p-0.5 sm:flex" aria-label={t('nav.language')}>
              {(['en', 'ar'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeLanguage(code)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-bold uppercase transition',
                    language === code ? 'bg-brand text-white' : 'text-muted hover:bg-brand-soft',
                  )}
                  aria-pressed={language === code}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-brand-soft hover:text-brand-dark"
              aria-label={`${t('nav.theme')}: ${theme === 'light' ? t('nav.dark') : t('nav.light')}`}
            >
              {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
            </button>

            <a
              href="https://github.com/HSG6/OmniTools"
              target="_blank"
              rel="noreferrer"
              className="hidden size-10 place-items-center rounded-xl text-muted transition hover:bg-brand-soft hover:text-brand-dark md:grid"
              aria-label={t('nav.github')}
            >
              <Github className="size-5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((current) => !current)}
              className="grid size-10 place-items-center rounded-xl text-ink transition hover:bg-brand-soft lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.menu')}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-navigation" className="border-t border-line bg-surface px-4 py-4 lg:hidden">
            <nav className="page-container grid gap-1" aria-label="Mobile navigation">
              <Link to={`/${language}/tools`} className="rounded-xl px-3 py-3 font-semibold text-ink hover:bg-brand-soft">{t('nav.tools')}</Link>
              {categories.map((category) => (
                <Link key={category.id} to={`/${language}/categories/${category.route}`} className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-brand-soft">
                  {t(`categories.${category.id}.name`)}
                  <span className="text-xs text-muted">{t('common.categoryTools', { count: 0 }).replace('0', '')}</span>
                </Link>
              ))}
              <Link to={`/${language}/about`} className="rounded-xl px-3 py-3 font-semibold text-ink hover:bg-brand-soft">{t('nav.about')}</Link>
              <Link to={`/${language}/open-source`} className="rounded-xl px-3 py-3 font-semibold text-ink hover:bg-brand-soft">{t('nav.openSource')}</Link>
              <div className="mt-2 flex items-center justify-between border-t border-line pt-4">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-muted"><Languages className="size-4" /> {t('nav.language')}</span>
                <div className="flex rounded-xl border border-line p-0.5">
                  {(['en', 'ar'] as Language[]).map((code) => (
                    <button key={code} type="button" onClick={() => changeLanguage(code)} className={cn('rounded-lg px-3 py-1.5 text-xs font-bold uppercase', language === code ? 'bg-brand text-white' : 'text-muted')} aria-pressed={language === code}>{code}</button>
                  ))}
                </div>
              </div>
              <a href="https://github.com/HSG6/OmniTools" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-xl px-3 py-3 font-semibold text-ink hover:bg-brand-soft">
                <Github className="size-5" /> {t('nav.github')} <ExternalLink className="size-3.5" />
              </a>
            </nav>
          </div>
        )}
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
