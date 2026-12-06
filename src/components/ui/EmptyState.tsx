import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon: Icon,
  title,
  description,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-brand-soft/35 px-5 py-8 text-center', className)}>
      {Icon && (
        <span className="mb-3 grid size-11 place-items-center rounded-xl bg-surface text-brand shadow-sm">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-muted">{description}</p>}
    </div>
  );
}
