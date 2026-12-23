import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { GAME_DATA_VERSION } from '../../data/version';
import { useSaveStore } from '../../stores/saveStore';
import { useThemeStore } from '../../stores/themeStore';
import { TOOLS } from '../../tools/registry';
import { ToastContainer } from '../ui/ToastContainer';
import { SaveImportModal } from './SaveImportModal';
import { SaveStatusPill } from './SaveStatusPill';

export function AppShell() {
  const hydratePinnedHandle = useSaveStore((s) => s.hydratePinnedHandle);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);

  useEffect(() => {
    void hydratePinnedHandle();
  }, [hydratePinnedHandle]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col transition-colors duration-150">
      <header className="border-b border-border bg-surface/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-lg">
                🍟
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-bold tracking-tight text-ink">
                    FAPI Tools
                  </span>
                  <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-accent-soft text-accent-text border border-accent-border">
                    {GAME_DATA_VERSION}
                  </span>
                </div>
                <p className="text-xs text-ink-muted hidden sm:block">
                  Farmers Against Potatoes Idle Suite
                </p>
              </div>
            </div>

            <nav
              aria-label="Tools"
              className="flex items-center gap-1 border-l border-border pl-4"
            >
              {TOOLS.map((tool) => (
                <NavLink
                  key={tool.id}
                  to={tool.path}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-accent-soft text-accent-text border border-accent-border'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-subtle border border-transparent'
                    }`
                  }
                >
                  <span>{tool.icon}</span>
                  <span>{tool.shortName}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl bg-surface-subtle hover:bg-surface-hover text-ink-secondary hover:text-ink border border-border transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <SaveStatusPill />
          </div>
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
