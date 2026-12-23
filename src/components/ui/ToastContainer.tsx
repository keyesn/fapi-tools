import { useToastStore } from '../../stores/toastStore';

export function ToastContainer() {
  const toast = useToastStore((s) => s.toast);

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 pointer-events-none transition-all duration-200 max-w-sm ${
        toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      {toast && (
        <div className="bg-slate-800 border border-amber-500/40 text-slate-100 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-medium">
          <span className="text-amber-400 text-base">{toast.icon}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
