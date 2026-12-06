import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { tools } from '@/tools/registry';
import { ToolCard } from '@/components/ToolCard';
import type { ToolDefinition } from '@/types/tool';

export function RelatedTools({ tool }: { tool: ToolDefinition }) {
  const { t } = useTranslation();
  const related = useMemo(() => {
    const sameCategory = tools.filter((candidate) => candidate.category === tool.category && candidate.id !== tool.id);
    const fill = tools.filter((candidate) => candidate.category !== tool.category && candidate.id !== tool.id);
    return [...sameCategory, ...fill].slice(0, 4);
  }, [tool]);

  return (
    <section className="mt-12" aria-labelledby="related-tools">
      <h2 id="related-tools" className="mb-5 text-2xl font-extrabold tracking-tight text-ink">{t('tool.related')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => <ToolCard key={item.id} tool={item} />)}
      </div>
    </section>
  );
}
