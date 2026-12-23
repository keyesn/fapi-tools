import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { GAME_DATA_VERSION } from '../../data/version';
import { useSaveStore } from '../../stores/saveStore';
import { TOOLS } from '../../tools/registry';
import { ToastContainer } from '../ui/ToastContainer';
import { SaveImportModal } from './SaveImportModal';
import { SaveStatusPill } from './SaveStatusPill';

export function AppShell() {
  const hydratePinnedHandle = useSaveStore((s) => s.hydratePinnedHandle);

  useEffect(() => {
    void hydratePinnedHandle();
  }, [hydratePinnedHandle]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-slate-925/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-extrabold text-lg">
                🍟
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                    FAPI Tools
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    {GAME_DATA_VERSION}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  Farmers Against Potatoes Idle Suite
                </p>
              </div>
            </div>

            <nav
              aria-label="Tools"
              className="flex items-center gap-1 border-l border-slate-800 pl-4"
            >
              {TOOLS.map((tool) => (
                <NavLink
                  key={tool.id}
                  to={tool.path}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 border border-transparent'
                    }`
                  }
                >
                  <span>{tool.icon}</span>
                  <span>{tool.shortName}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <SaveStatusPill />
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      <SaveImportModal />
      <ToastContainer />
    </div>
  );
}
