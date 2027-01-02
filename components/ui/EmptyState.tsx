import React from 'react';
import { Button, ButtonLink } from './Button';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-xl bg-muted/60 border border-hairline px-6 py-14 text-center flex flex-col items-center justify-center gap-4 ${className}`}
    >
      {icon && <div className="text-ink-secondary/60">{icon}</div>}
      <div className="space-y-1.5 max-w-sm">
        <h3 className="font-display text-base sm:text-lg font-black uppercase tracking-wide text-ink">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
        )}
      </div>
      {action && (
        <div className="pt-1">
          {action.href ? (
            <ButtonLink href={action.href} variant="outline" size="sm">
              {action.label}
            </ButtonLink>
          ) : (
            <Button onClick={action.onClick} variant="outline" size="sm">
              {action.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
