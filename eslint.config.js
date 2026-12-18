import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'stitch_*/**', 'src/figma/**'] },
  { files: ['src/home/**/*.{ts,tsx}'], extends: [js.configs.recommended, ...tseslint.configs.recommended], rules: { '@typescript-eslint/no-non-null-assertion': 'off' } },
);
