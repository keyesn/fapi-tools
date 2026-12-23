import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface DrawerProps {
  open: boolean;
  onToggle: () => void;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Drawer({ open, onToggle, title, subtitle, actions, children }: DrawerProps) {
  if (!open) return null;

  return (
    <section className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-surface-subtle">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-ink">{title}</h2>
          {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={onToggle}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-surface hover:bg-surface-hover text-ink-secondary hover:text-ink border border-border-strong transition inline-flex items-center gap-1 cursor-pointer"
          >
            {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Hide
          </button>
        </div>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
