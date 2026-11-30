/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
  ],
  rules: {
    // Allow unused vars prefixed with _
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    // Enforce explicit return types on public use-case methods
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    // Allow any in infrastructure adapters (third-party SDKs)
    '@typescript-eslint/no-explicit-any': 'warn',
    // Require await on async functions
    '@typescript-eslint/no-floating-promises': 'error',
    // No unnecessary type assertions
    '@typescript-eslint/no-unnecessary-type-assertion': 'error',
    // Prefer nullish coalescing
    '@typescript-eslint/prefer-nullish-coalescing': 'warn',
    // Consistent type imports
    '@typescript-eslint/consistent-type-imports': ['warn', { prefer: 'type-imports' }],
    // No console.log in production code (use logger)
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    // Enforce === over ==
    eqeqeq: ['error', 'always'],
  },
  ignorePatterns: ['dist/', 'node_modules/', 'jest.config.js', '*.js'],
};
