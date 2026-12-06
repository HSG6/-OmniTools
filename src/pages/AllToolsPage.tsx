import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ToolCard } from '@/components/ToolCard';
import { Input, Select } from '@/components/ui/Field';
import { Button } from '@/components/ui/Button';
import { categories, tools } from '@/tools/registry';
import { useFavorites } from '@/hooks/useFavorites';

export function AllToolsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return tools.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (favoritesOnly && !favorites.includes(tool.id)) return false;
      if (!normalized) return true;
      return [
        t(`tools.items.${tool.id}.name`),
        t(`tools.items.${tool.id}.description`),
        t(`categories.${tool.category}.name`),
        ...tool.keywords,
      ].join(' ').toLocaleLowerCase().includes(normalized);
    });
  }, [category, favorites, favoritesOnly, query, t]);

  return (
    <>
      <Helmet><title>{`${t('common.allTools')} — OmniTools`}</title><meta name="description" content={t('home.categoriesSubtitle')} /></Helmet>
      <div className="border-b border-line bg-surface">
        <div className="page-container py-12 sm:py-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-ink">{t('common.allTools')}</h1>
          <p className="mt-3 text-lg text-muted">{t('home.categoriesSubtitle')}</p>
          <p className="mt-4 text-sm font-bold text-brand">{tools.length} {t('nav.tools')}</p>
        </div>
      </div>
      <div className="page-container py-10">
        <div className="surface-card mb-8 grid gap-3 p-4 sm:grid-cols-[1fr_220px_auto]">
          <div className="relative"><Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('nav.searchPlaceholder')} className="ps-10" aria-label={t('nav.search')} /></div>
          <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t('nav.categories')}>
            <option value="all">{t('common.allTools')}</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{t(`categories.${item.id}.name`)}</option>)}
          </Select>
          <Button type="button" variant={favoritesOnly ? 'primary' : 'outline'} onClick={() => setFavoritesOnly((current) => !current)}><Star className={favoritesOnly ? 'size-4 fill-current' : 'size-4'} /> <span className="hidden sm:inline">{t('common.categoryTools', { count: favorites.length }).replace(/^\d+\s*/, '')}</span></Button>
        </div>
        {filtered.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((tool) => <ToolCard key={tool.id} tool={tool} favorite={favorites.includes(tool.id)} onToggleFavorite={toggleFavorite} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-brand-soft/30 px-6 py-16 text-center"><SlidersHorizontal className="mx-auto mb-4 size-8 text-brand" /><h2 className="font-bold text-ink">{t('common.noSearchResults')}</h2><p className="mt-2 text-sm text-muted">{t('common.searchHelp')}</p></div>
        )}
      </div>
    </>
  );
}
