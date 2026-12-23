import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'emerald' | 'ghost' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/15',
  secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold',
  emerald:
    'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 font-bold',
  ghost: 'bg-transparent hover:bg-slate-800 text-slate-300 font-medium',
  danger:
    'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 font-semibold',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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
    size === 'xs' ? 'px-2.5 py-1.5 text-[11px] rounded-lg' : 'px-3 py-2 text-xs rounded-xl';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${pad} ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
