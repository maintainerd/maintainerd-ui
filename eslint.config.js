import { readFileSync } from 'node:fs'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

// Same list the test enforces. Lint is the fast feedback loop; the test in
// tests/dependency-policy.test.ts is the authority, because an eslint-disable
// comment can silence a rule and cannot silence a failing assertion.
const policy = JSON.parse(readFileSync(new URL('./dependency-policy.json', import.meta.url), 'utf8'))

const bannedImports = [
  ...policy.banned.map((name) => ({
    name,
    message: `${name} is banned: @maintainerd/maintainerd-ui is presentational. See dependency-policy.json.`,
  })),
  {
    name: policy.optionalPeer,
    message: `${policy.optionalPeer} is an OPTIONAL peer — import it only from ${policy.optionalPeerAllowedPrefix}, which ships as a separate entry point.`,
  },
]

export default defineConfig([
  // dist, coverage and harness-dist are build output.
  globalIgnores(['dist', 'harness-dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs['recommended-latest']],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'no-restricted-imports': ['error', { paths: bannedImports, patterns: policy.banned.map((n) => `${n}/*`) }],
    },
  },
  {
    // The RHF entry point is the one place the optional peer is allowed.
    files: [`${policy.optionalPeerAllowedPrefix}**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: bannedImports.filter((entry) => entry.name !== policy.optionalPeer) },
      ],
    },
  },
  {
    // The primitives are verbatim ports of the auth console's shadcn layer.
    // only-export-components fires on the shadcn idiom of exporting a component
    // and its cva variants from one file (Button + buttonVariants); "fixing" it
    // would change the public surface for no visual gain, and fidelity to auth
    // outranks a rule that only exists to protect an app's HMR boundary.
    files: ['src/components/ui/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // The harness IS a Vite app, so the react-refresh rules apply there.
    files: ['harness/**/*.{ts,tsx}'],
    extends: [reactRefresh.configs.vite],
  },
  {
    files: ['vite.config.ts', 'vite.harness.config.ts', 'scripts/**/*.mjs', 'tests/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
])
