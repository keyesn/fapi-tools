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
    <section className="rounded-2xl border border-amber-500/30 bg-slate-900/90 shadow-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-925">
        <div>
          <h2 className="text-sm font-bold text-amber-400">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={onToggle}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition inline-flex items-center gap-1"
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
