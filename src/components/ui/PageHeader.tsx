import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({ className, ...props }: HTMLAttributes<HTMLHeaderElement>) {
  return <header className={cn('border-b border-line bg-surface/80', className)} {...props} />;
}

export function PageTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h1 className={cn('text-3xl font-extrabold tracking-tight text-ink sm:text-4xl', className)} {...props} />;
}

export function PageDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-3 max-w-2xl leading-7 text-muted', className)} {...props} />;
}
