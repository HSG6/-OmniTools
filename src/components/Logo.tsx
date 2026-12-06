import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5 rounded-lg', className)} aria-label="OmniTools">
      <svg className="size-9 shrink-0" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="18" fill="#256C58" />
        <path d="M25 25.5L32 32L25 38.5" stroke="#F7F9F7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 39H42" stroke="#A7D7C5" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {!compact && <span className="text-lg font-extrabold tracking-tight text-ink">OmniTools</span>}
    </Link>
  );
}
