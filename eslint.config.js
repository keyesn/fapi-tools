import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'legacy'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              importNames: ['forwardRef'],
              message: 'React 19 passes ref as a regular prop; avoid deprecated forwardRef.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/core/**/*.{ts,tsx}', 'src/data/**/*.{ts,tsx}', 'src/tools/*/engine/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'Pure TS modules must not import React.' },
            { name: 'react-dom', message: 'Pure TS modules must not import React DOM.' },
            { name: 'react-router-dom', message: 'Pure TS modules must not import React Router.' },
            { name: 'lucide-react', message: 'Pure TS modules must not import UI icon libraries.' },
            { name: 'zustand', message: 'Pure TS modules must not import Zustand stores.' },
          ],
          patterns: [
            {
              group: ['**/components/*', '**/components/**', '**/stores/*', '**/stores/**'],
              message: 'Pure TS modules must not depend on React components or Zustand stores.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'src/core/ must remain framework-agnostic.' },
            { name: 'react-dom', message: 'src/core/ must remain framework-agnostic.' },
            { name: 'react-router-dom', message: 'src/core/ must remain framework-agnostic.' },
            { name: 'lucide-react', message: 'src/core/ must remain framework-agnostic.' },
            { name: 'zustand', message: 'src/core/ must remain framework-agnostic.' },
          ],
          patterns: [
            {
              group: [
                '**/tools/*',
                '**/tools/**',
                '**/components/*',
                '**/components/**',
                '**/stores/*',
                '**/stores/**',
              ],
              message: 'src/core/ must not import from tools, components, or stores.',
            },
          ],
        },
      ],
    },
  },
  {
    extends: [js.configs.recommended],
    files: ['.agents/hooks/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: globals.node,
    },
  },
);
