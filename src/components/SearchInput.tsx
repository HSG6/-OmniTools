import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ArrowRight, CornerDownLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getIcon } from '@/lib/icons';
import { tools } from '@/tools/registry';
import { cn } from '@/lib/utils';

export function SearchInput({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return tools.filter((tool) => tool.popular).slice(0, 6);
    return tools
      .map((tool) => {
        const name = t(`tools.items.${tool.id}.name`).toLocaleLowerCase();
        const description = t(`tools.items.${tool.id}.description`).toLocaleLowerCase();
        const category = t(`categories.${tool.category}.name`).toLocaleLowerCase();
        const score = name.includes(normalized) ? 3 : description.includes(normalized) ? 2 : category.includes(normalized) ? 1 : tool.keywords.some((keyword) => keyword.includes(normalized)) ? 1 : 0;
        return { tool, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((item) => item.tool);
  }, [query, t]);

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    const handlePointer = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setQuery('');
    };
    document.addEventListener('pointerdown', handlePointer);
    return () => document.removeEventListener('pointerdown', handlePointer);
  }, []);

  const open = (id: string) => {
    navigate(`/${i18n.language}/tools/${id}`);
    setQuery('');
  };

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setQuery((current) => current)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActiveIndex((current) => Math.min(current + 1, results.length - 1));
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActiveIndex((current) => Math.max(current - 1, 0));
            }
            if (event.key === 'Enter' && results[activeIndex]) {
              event.preventDefault();
              open(results[activeIndex].id);
            }
            if (event.key === 'Escape') setQuery('');
          }}
          placeholder={t('nav.searchPlaceholder')}
          aria-label={t('home.searchLabel')}
          aria-controls={query ? 'tool-search-results' : undefined}
          className="h-14 w-full rounded-2xl border border-line bg-surface ps-12 pe-28 text-base text-ink shadow-soft outline-none transition placeholder:text-muted/75 focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
          autoFocus={autoFocus}
        />
        <kbd className="pointer-events-none absolute end-4 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-lg border border-line bg-canvas px-2 py-1 text-[11px] font-semibold text-muted sm:flex">
          <CornerDownLeft className="size-3" aria-hidden="true" />
          Enter
        </kbd>
      </div>
      {query && (
        <div id="tool-search-results" className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-lift">
          {results.length ? (
            results.map((tool, index) => {
              const Icon = getIcon(tool.icon);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => open(tool.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition',
                    activeIndex === index ? 'bg-brand-soft text-brand-dark' : 'hover:bg-brand-soft/60',
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{t(`tools.items.${tool.id}.name`)}</span>
                  <ArrowRight className="size-4 shrink-0 opacity-50 rtl:rotate-180" aria-hidden="true" />
                </button>
              );
            })
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-semibold text-ink">{t('common.noSearchResults')}</p>
              <p className="mt-1 text-xs text-muted">{t('common.searchHelp')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
