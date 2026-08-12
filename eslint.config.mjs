import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import prettierConfig from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import { config as defineConfig, configs as tseslintConfigs } from 'typescript-eslint';

/**
 * Feature modules — docs/claude/TECHNICAL_ARCHITECTURE.md §4.
 * A module's `index.ts` barrel is the only allowed import surface for the rest of the app.
 */
const MODULES = [
  'Auth',
  'Cart',
  'DataLists',
  'Home',
  'Layout',
  'PagesCommon',
  'Products',
  'Profile',
];

const BARREL_ONLY_MESSAGE =
  'Cross-module reach-around. Import other modules only via their barrel, e.g. `@/modules/Cart` (docs/claude/TECHNICAL_ARCHITECTURE.md §4).';

const PAGES_ROUTER_MESSAGE =
  'src/pages/ would activate the Next.js Pages Router. Page compositions live in `src/views/` (CLAUDE.md rule 1).';

const STALE_DS_MESSAGE =
  'docs/design/novatech/_ds/** is the stale casinoshka design system. Tokens come from docs/claude/design/DESIGN_TOKENS.md via the theme (CLAUDE.md rule 2).';

const VIEWS_MESSAGE =
  'Modules must never import from `src/views/` — views compose modules, not the reverse (docs/claude/TECHNICAL_ARCHITECTURE.md §4).';

/** Packages banned outright by CLAUDE.md rules 4–5 and docs/claude/AGENTS_PLAN.md §10. */
const bannedPackagePaths = [
  {
    name: 'axios',
    message:
      'No Axios. The API layer is a typed fetch wrapper — `apiFetch` in src/api/http.ts (CLAUDE.md rule 5).',
  },
  {
    name: 'lodash',
    message: 'No Lodash — use native JavaScript equivalents (docs/claude/AGENTS_PLAN.md §10).',
  },
  {
    name: 'antd',
    message: 'No Ant Design in V1. Primitives live in src/shared/ui/ (CLAUDE.md rule 4).',
  },
];

const bannedPackagePatterns = [
  {
    group: ['lodash/*', 'lodash-es', 'lodash-es/*'],
    message: 'No Lodash — use native JavaScript equivalents (docs/claude/AGENTS_PLAN.md §10).',
  },
  {
    group: ['axios/*'],
    message: 'No Axios. Use `apiFetch` from src/api/http.ts (CLAUDE.md rule 5).',
  },
  {
    group: ['antd', 'antd/*', '@ant-design/*'],
    message: 'No Ant Design in V1. Primitives live in src/shared/ui/ (CLAUDE.md rule 4).',
  },
  {
    group: ['@/pages', '@/pages/**', '**/src/pages', '**/src/pages/**'],
    message: PAGES_ROUTER_MESSAGE,
  },
  {
    group: ['**/docs/design/novatech/_ds/**'],
    message: STALE_DS_MESSAGE,
  },
];

/**
 * Every non-module layer in `src/` (docs/claude/TECHNICAL_ARCHITECTURE.md §3). Like modules,
 * these may only reach a module through its barrel. The list is enumerated rather than
 * expressed as `./src` with exclusions: a zone target matches the *importing* file, so a
 * blanket `./src` target would also catch a module importing its own internals.
 *
 * Keep in sync when a new top-level directory is added under `src/`.
 */
const MODULE_CONSUMERS = [
  './src/app',
  './src/api',
  './src/i18n',
  './src/lib',
  './src/mocks',
  './src/models',
  './src/router',
  './src/shared',
  './src/store',
  './src/styles',
  './src/test',
  './src/views',
];

/**
 * Module boundaries are enforced on **resolved paths**, not on import specifiers, so both
 * `@/modules/Cart/components/X` and `../../Cart/components/X` are caught. A specifier-based
 * rule only ever sees the literal text and silently misses the relative spelling.
 */
const moduleBoundaryZones = [
  ...MODULES.flatMap((owner) =>
    [
      ...MODULES.filter((consumer) => consumer !== owner).map((c) => `./src/modules/${c}`),
      ...MODULE_CONSUMERS,
    ].map((target) => ({
      target,
      from: `./src/modules/${owner}`,
      except: ['./index.ts'],
      message: BARREL_ONLY_MESSAGE,
    })),
  ),
  { target: './src/modules', from: './src/views', message: VIEWS_MESSAGE },
];

const noRestrictedImports = [
  'error',
  { paths: bannedPackagePaths, patterns: bannedPackagePatterns },
];

export default defineConfig(
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
      // Reference material, not project source. docs/design/novatech/** vendors the stale
      // casinoshka design system, which CLAUDE.md rule 2 forbids importing from at all.
      'docs/**',
    ],
  },

  js.configs.recommended,
  ...tseslintConfigs.recommended,
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat['jsx-runtime'],
  reactHooks.configs.flat['recommended-latest'],
  jsxA11y.flatConfigs.recommended,
  importPlugin.flatConfigs.recommended,
  importPlugin.flatConfigs.typescript,

  {
    files: ['**/*.{js,jsx,mjs,cjs,mts,cts,ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
    },
    settings: {
      react: { version: 'detect' },
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: true,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          pathGroups: [{ pattern: '@/**', group: 'internal', position: 'before' }],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import/no-duplicates': 'error',
      // styled-components exports `styled` as both its default and a named export, so the
      // canonical `import styled from 'styled-components'` trips this rule on every styled
      // file. TypeScript already catches a genuine default/named mix-up at the use site.
      'import/no-named-as-default': 'off',
      'import/no-restricted-paths': ['error', { zones: moduleBoundaryZones }],
      'no-restricted-imports': noRestrictedImports,
    },
  },

  // TypeScript resolves identifiers itself, so `no-undef` only yields false positives there.
  // It stays ON for plain JS/ESM config files, which `tsconfig.json` does not typecheck.
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: { 'no-undef': 'off' },
  },

  // Next.js core-web-vitals rules apply to the app itself, not to root config files.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },

  // `src/pages/` must never exist — Next.js would activate the Pages Router (CLAUDE.md rule 1).
  // Import restrictions alone cannot catch this, so any file placed here fails lint outright.
  {
    files: ['src/pages/**/*.{js,jsx,ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', { selector: 'Program', message: PAGES_ROUTER_MESSAGE }],
    },
  },

  // Root config files and build scripts are Node ESM and legitimately use process/console.
  {
    files: ['*.{js,mjs,cjs}', 'scripts/**/*.{js,mjs,cjs}'],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly' },
    },
    rules: {
      'import/no-default-export': 'off',
    },
  },

  // eslint-config-prettier must stay last so formatting rules never fight Prettier.
  prettierConfig,
);
