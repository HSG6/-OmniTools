import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ToolCard } from '@/components/ToolCard';
import { categories, getToolsByCategory } from '@/tools/registry';
import { getIcon } from '@/lib/icons';
import { NotFoundPage } from './NotFoundPage';

export function CategoryPage() {
  const { category: categoryId } = useParams();
  const { t } = useTranslation();
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return <NotFoundPage />;
  const categoryTools = getToolsByCategory(category.id);
  const Icon = getIcon(category.icon);

  return (
    <>
      <Helmet><title>{`${t(`categories.${category.id}.name`)} — OmniTools`}</title><meta name="description" content={t(`categories.${category.id}.description`)} /></Helmet>
      <div className="border-b border-line bg-surface">
        <div className="page-container py-12 sm:py-16">
          <span className={`mb-5 grid size-12 place-items-center rounded-2xl ${category.color}`}><Icon className="size-6" /></span>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink">{t(`categories.${category.id}.name`)}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{t(`categories.${category.id}.description`)}</p>
          <p className="mt-4 text-sm font-bold text-brand">{categoryTools.length} {t('nav.tools')}</p>
        </div>
      </div>
      <div className="page-container py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categoryTools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
        </div>
      </div>
    </>
  );
}
