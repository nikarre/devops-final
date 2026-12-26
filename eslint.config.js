export default [
  { ignores: ['node_modules/**', 'evidence/**'] },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly', fetch: 'readonly', Buffer: 'readonly', setTimeout: 'readonly', AbortSignal: 'readonly' }
    },
    rules: { 'no-unused-vars': 'error', 'no-undef': 'error', 'no-unreachable': 'error', 'eqeqeq': 'error' }
  }
];
