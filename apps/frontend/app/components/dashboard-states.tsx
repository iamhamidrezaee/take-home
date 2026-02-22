import type { ReactNode } from 'react';

interface DashboardErrorStateProps {
  message: string;
  title?: string;
  action?: ReactNode;
}

interface DashboardEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

interface DashboardSkeletonGridProps {
  headingWidthClass?: string;
  cards?: number;
}

export function DashboardErrorState({
  message,
  title = 'Unable to load this section',
  action,
}: DashboardErrorStateProps) {
  return (
    <div className="rounded-lg border border-[--color-error-border] bg-[--color-error-bg] p-4">
      <p className="font-semibold text-[--color-error-text]">{title}</p>
      <p className="mt-1 text-sm text-[--color-error-text]">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function DashboardEmptyState({ title, description, action }: DashboardEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-[--color-border] p-8 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-[--color-muted]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function DashboardSkeletonGrid({
  headingWidthClass = 'w-40',
  cards = 3,
}: DashboardSkeletonGridProps) {
  return (
    <div className="space-y-6">
      <div className={`h-8 animate-pulse rounded bg-[--color-skeleton] ${headingWidthClass}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div key={index} className="rounded-xl border border-[--color-border] p-4">
            <div className="mb-2 flex items-start justify-between">
              <div className="h-5 w-32 animate-pulse rounded bg-[--color-skeleton]" />
              <div className="h-5 w-16 animate-pulse rounded bg-[--color-skeleton]" />
            </div>
            <div className="mb-3 h-4 w-full animate-pulse rounded bg-[--color-skeleton]" />
            <div className="mb-2 h-4 w-24 animate-pulse rounded bg-[--color-skeleton]" />
            <div className="h-1.5 w-full animate-pulse rounded-full bg-[--color-skeleton]" />
          </div>
        ))}
      </div>
    </div>
  );
}
