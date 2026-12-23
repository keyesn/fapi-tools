import type { ComponentProps } from 'react';
import type { TagColor } from '../../data/upgrades';

const COLOR_MAP: Record<TagColor, string> = {
  amber: 'bg-accent-soft text-accent-text border-accent-border',
  cyan: 'bg-info-soft text-info-text border-info-border',
  emerald: 'bg-positive-soft text-positive-text border-positive-border',
  rose: 'bg-danger-soft text-danger-text border-danger-border',
  purple: 'bg-unique-soft text-unique-text border-unique-border',
  slate: 'bg-surface-subtle text-ink-secondary border-border',
};

interface BadgeProps extends ComponentProps<'span'> {
  color?: TagColor;
}

export function Badge({ color = 'slate', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${COLOR_MAP[color]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
