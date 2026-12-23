import { Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { TOOLS } from './tools/registry';

export function App() {
  const defaultPath = TOOLS[0]?.path ?? '/fry-splitter';

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to={defaultPath} replace />} />
          {TOOLS.map((tool) => {
            const ToolComponent = tool.component;
            return (
              <Route
                key={tool.id}
                path={tool.path}
                element={
                  <Suspense
                    fallback={
                      <div className="py-12 text-center text-sm text-ink-muted">
                        Loading {tool.name}...
                      </div>
                    }
                  >
                    <ToolComponent />
                  </Suspense>
                }
              />
            );
          })}
          <Route path="*" element={<Navigate to={defaultPath} replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
