import type { ComponentProps } from 'react';
import type { TagColor } from '../../data/upgrades';

const COLOR_MAP: Record<TagColor, string> = {
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  purple: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  slate: 'bg-slate-800 text-slate-300 border-slate-700',
};

interface BadgeProps extends ComponentProps<'span'> {
  color?: TagColor;
}

export function Badge({ color = 'slate', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${COLOR_MAP[color]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
