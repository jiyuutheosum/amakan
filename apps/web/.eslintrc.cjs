module.exports = {
  extends: [
    '../../packages/config/eslint-base.cjs',
    'plugin:react-hooks/recommended',
  ],
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  },
  env: { browser: true, es2022: true },
};
