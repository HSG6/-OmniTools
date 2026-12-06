import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, CornerDownLeft, Star, Clock3, LayoutGrid } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { tools } from '@/tools/registry';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';

type PaletteProps = {
  open: boolean;
  onClose: () => void;
};

export function CommandPalette({ open, onClose }: PaletteProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return tools.slice(0, 12);
    return tools.filter((tool) => {
      const haystack = [
        t(`tools.items.${tool.id}.name`),
        t(`tools.items.${tool.id}.description`),
        t(`categories.${tool.category}.name`),
        ...tool.keywords,
      ]
        .join(' ')
        .toLocaleLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, t]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, [open]);

  useEffect(() => setActiveIndex(0), [query]);

  if (!open) return null;

  const select = (id: string) => {
    navigate(`/${i18n.language}/tools/${id}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-[#0b1510]/45 px-3 pt-[8vh] backdrop-blur-sm" role="presentation" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('nav.search')}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActiveIndex((current) => Math.min(current + 1, results.length - 1));
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveIndex((current) => Math.max(current - 1, 0));
              }
              if (event.key === 'Enter' && results[activeIndex]) select(results[activeIndex].id);
              if (event.key === 'Escape') onClose();
            }}
            className="h-16 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
            placeholder={t('nav.searchPlaceholder')}
            aria-label={t('nav.search')}
          />
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-brand-soft hover:text-brand" aria-label={t('common.close')}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length ? (
            results.map((tool, index) => {
              const Icon = getIcon(tool.icon);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(tool.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start transition',
                    activeIndex === index ? 'bg-brand-soft' : 'hover:bg-brand-soft/60',
                  )}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{t(`tools.items.${tool.id}.name`)}</span>
                    <span className="block truncate text-xs text-muted">{t(`categories.${tool.category}.name`)}</span>
                  </span>
                  {activeIndex === index && <CornerDownLeft className="size-4 text-muted" aria-hidden="true" />}
                </button>
              );
            })
          ) : (
            <div className="px-4 py-12 text-center">
              <p className="font-semibold text-ink">{t('common.noSearchResults')}</p>
              <p className="mt-1 text-sm text-muted">{t('common.searchHelp')}</p>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-4 py-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5"><CornerDownLeft className="size-3.5" /> Enter</span>
          <span className="inline-flex items-center gap-1.5"><LayoutGrid className="size-3.5" /> {tools.length}</span>
          <span className="ms-auto inline-flex items-center gap-1.5"><Star className="size-3.5" /> {t('nav.tools')}</span>
          <Clock3 className="size-3.5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
