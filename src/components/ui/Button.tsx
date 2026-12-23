import type { ComponentProps } from 'react';

type Variant = 'primary' | 'secondary' | 'emerald' | 'ghost' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent hover:bg-accent-hover text-accent-fg font-semibold shadow-xs',
  secondary:
    'bg-surface-subtle hover:bg-surface-hover text-ink-secondary hover:text-ink border border-border-strong font-medium',
  emerald:
    'bg-positive-soft hover:bg-positive-hover text-positive-text border border-positive-border font-semibold',
  ghost: 'bg-transparent hover:bg-surface-subtle text-ink-secondary hover:text-ink font-medium',
  danger:
    'bg-danger-soft hover:bg-danger-hover text-danger-text border border-danger-border font-semibold',
};

interface ButtonProps extends ComponentProps<'button'> {
  variant?: Variant;
  size?: 'xs' | 'sm';
}

export function Button({
  variant = 'secondary',
  size = 'sm',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  const pad =
    size === 'xs' ? 'px-2.5 py-1.5 text-xs rounded-lg' : 'px-3.5 py-2 text-[13px] rounded-xl';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${pad} ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
