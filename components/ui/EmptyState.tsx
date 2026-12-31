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
      className={`border border-dashed border-vortx-white/15 bg-vortx-dark/40 px-6 py-14 text-center flex flex-col items-center justify-center gap-4 ${className}`}
    >
      {icon && <div className="text-vortx-gray/50">{icon}</div>}
      <div className="space-y-1.5 max-w-sm">
        <h3 className="font-display text-base sm:text-lg font-bold tracking-wide text-vortx-white uppercase">
          {title}
        </h3>
        {description && (
          <p className="text-xs sm:text-sm text-vortx-gray leading-relaxed">{description}</p>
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
