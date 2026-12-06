import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { getIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import type { ToolDefinition } from '@/types/tool';

export function ToolCard({
  tool,
  favorite = false,
  onToggleFavorite,
  className,
}: {
  tool: ToolDefinition;
  favorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  className?: string;
}) {
  const { t } = useTranslation();
  const { i18n } = useTranslation();
  const Icon = getIcon(tool.icon);

  return (
    <motion.article whileHover={{ y: -3 }} transition={{ duration: 0.18 }} className={cn('group relative', className)}>
      <Link
        to={`/${i18n.language}/tools/${tool.id}`}
        className="surface-card flex h-full min-h-[154px] flex-col p-5 transition duration-200 hover:border-brand/35 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
      >
        <span className="mb-4 grid size-10 place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
          <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <h3 className="font-bold leading-snug text-ink">{t(`tools.items.${tool.id}.name`)}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{t(`tools.items.${tool.id}.description`)}</p>
      </Link>
      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(tool.id)}
          className={cn(
            'absolute end-3 top-3 grid size-9 place-items-center rounded-lg bg-surface/90 text-muted shadow-sm transition hover:text-red-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15',
            favorite && 'text-red-500',
          )}
          aria-label={favorite ? `Remove ${t(`tools.items.${tool.id}.name`)} from favorites` : `Add ${t(`tools.items.${tool.id}.name`)} to favorites`}
        >
          <Heart className={cn('size-4', favorite && 'fill-current')} aria-hidden="true" />
        </button>
      )}
    </motion.article>
  );
}
