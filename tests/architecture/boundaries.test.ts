import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { TOOLS } from '../../src/tools/registry';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function walkFiles(dir: string, exts: readonly string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

describe('architecture & boundary invariants', () => {
  it('registers every tool directory under src/tools/ in TOOLS registry', () => {
    const toolsDir = path.join(ROOT, 'src', 'tools');
    const toolDirs = fs
      .readdirSync(toolsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    const registeredIds = TOOLS.map((t) => t.id).sort();
    expect(registeredIds).toEqual(toolDirs);

    const uniquePaths = new Set(TOOLS.map((t) => t.path));
    expect(uniquePaths.size).toBe(TOOLS.length);
  });

  it('keeps src/core/, src/data/, and tool engines free of React/UI/store imports', () => {
    const toolsDir = path.join(ROOT, 'src', 'tools');
    const engineDirs = fs
      .readdirSync(toolsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(toolsDir, d.name, 'engine'));

    const pureDirs = [
      path.join(ROOT, 'src', 'core'),
      path.join(ROOT, 'src', 'data'),
      ...engineDirs,
    ];
    const forbiddenImportRe =
      /from\s+['"](?:react|react-dom|react-router-dom|lucide-react|zustand)(?:\/[^'"]*)?['"]/;

    for (const dir of pureDirs) {
      for (const file of walkFiles(dir, ['.ts', '.tsx'])) {
        const source = fs.readFileSync(file, 'utf8');
        expect(
          source,
          `${path.relative(ROOT, file)} must not import React/UI/store packages`,
        ).not.toMatch(forbiddenImportRe);
      }
    }
  });

  it('namespaces persisted tool stores with fapi_tools:', () => {
    const toolsDir = path.join(ROOT, 'src', 'tools');
    const storeFiles = fs
      .readdirSync(toolsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .flatMap((d) => walkFiles(path.join(toolsDir, d.name, 'store'), ['.ts', '.tsx']));

    for (const file of storeFiles) {
      const source = fs.readFileSync(file, 'utf8');
      if (source.includes('persist(')) {
        expect(
          source,
          `${path.relative(ROOT, file)} uses Zustand persist and must namespace its key with fapi_tools:`,
        ).toMatch(/fapi_tools:[a-z0-9_]+:v\d+/);
      }
    }
  });

  it('preserves static GitHub Pages hosting invariants (relative base & HashRouter)', () => {
    const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
    expect(viteConfig).toMatch(/base:\s*['"]\.\/['"]/);

    const appTsx = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
    expect(appTsx).toContain('HashRouter');

    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(indexHtml, 'index.html must use relative ./ paths for static assets').not.toMatch(
      /(?:href|src)=['"]\/(?:favicon|assets\/)/,
    );
  });

  it('enforces directory and file naming conventions', () => {
    const toolsDir = path.join(ROOT, 'src', 'tools');
    const toolDirs = fs
      .readdirSync(toolsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const dir of toolDirs) {
      expect(dir, `Tool directory src/tools/${dir} must be kebab-case`).toMatch(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      );
    }

    const componentDirs = [
      path.join(ROOT, 'src', 'components'),
      ...toolDirs.map((d) => path.join(toolsDir, d, 'components')),
    ];
    for (const dir of componentDirs) {
      for (const file of walkFiles(dir, ['.tsx'])) {
        const base = path.basename(file);
        expect(base, `${path.relative(ROOT, file)} must be PascalCase`).toMatch(
          /^[A-Z][A-Za-z0-9]*\.tsx$/,
        );
      }
    }

    const moduleDirs = [
      path.join(ROOT, 'src', 'core'),
      path.join(ROOT, 'src', 'data'),
      path.join(ROOT, 'src', 'stores'),
      ...toolDirs.map((d) => path.join(toolsDir, d, 'engine')),
      ...toolDirs.map((d) => path.join(toolsDir, d, 'store')),
    ];
    for (const dir of moduleDirs) {
      for (const file of walkFiles(dir, ['.ts'])) {
        const base = path.basename(file);
        expect(base, `${path.relative(ROOT, file)} must be camelCase`).toMatch(
          /^[a-z][A-Za-z0-9]*\.ts$/,
        );
      }
    }
  });

  it('uses the node: protocol for Node built-in imports in tests and hooks', () => {
    const nodeFiles = [
      ...walkFiles(path.join(ROOT, 'tests'), ['.ts', '.tsx']),
      ...walkFiles(path.join(ROOT, '.agents', 'hooks'), ['.mjs', '.js']),
    ];
    const bareNodeBuiltinRe =
      /from\s+['"](?:fs|path|url|child_process|zlib|crypto|os)(?:\/[^'"]*)?['"]/;

    for (const file of nodeFiles) {
      const source = fs.readFileSync(file, 'utf8');
      expect(
        source,
        `${path.relative(ROOT, file)} must import Node built-ins using the node: prefix`,
      ).not.toMatch(bareNodeBuiltinRe);
    }
  });
});
