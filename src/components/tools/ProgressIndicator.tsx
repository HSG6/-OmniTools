import { LoaderCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export function ProgressIndicator({ label, progress }: { label?: string; progress?: number }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-line bg-surface p-5" role="status" aria-live="polite">
      <div className="mb-3 flex items-center gap-3">
        <LoaderCircle className="size-5 animate-spin text-brand" aria-hidden="true" />
        <span className="text-sm font-semibold text-ink">{label ?? t('common.processing')}</span>
        {typeof progress === 'number' && <span className="ms-auto text-sm font-bold text-brand">{Math.round(progress)}%</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-brand-soft">
        <div
          className={cn('h-full rounded-full bg-brand transition-[width] duration-300', typeof progress !== 'number' && 'w-2/3 animate-pulse')}
          style={typeof progress === 'number' ? { width: `${Math.min(100, Math.max(0, progress))}%` } : undefined}
        />
      </div>
    </div>
  );
}
