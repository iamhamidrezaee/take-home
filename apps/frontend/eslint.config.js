import { reactConfig } from '@anvara/eslint-config';

export default [
  ...reactConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // TypeScript compiler handles undefined-variable checks far better than
      // ESLint's no-undef (which can't resolve TS types like RequestInit).
      'no-undef': 'off',
    },
  },
];
