import React from 'react';
import { Inbox } from 'lucide-react';
import { Card } from './Card';

type EmptyStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex min-h-56 flex-col items-center justify-center gap-4 border-dashed text-center">
      <div className="rounded-full bg-[var(--color-surface-soft)] p-4 text-[var(--color-text-muted)]">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-medium text-[var(--color-ink)]">{title}</h3>
        <p className="max-w-md text-sm text-[var(--color-text-muted)]">{description}</p>
      </div>
      {action}
    </Card>
  );
}