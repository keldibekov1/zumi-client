import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    /**
     * shadcn/ui fayllari CLI tomonidan generatsiya qilinadi va yangilanadi.
     * Ular komponent bilan birga variant/hook eksport qiladi — react-refresh
     * qoidasi shuni ogohlantiradi, lekin bu ularning odatiy tuzilishi va
     * biz bu fayllarni qo'lda tahrirlamaymiz.
     *
     * Bu blok oxirida turishi shart: ESLint flat config'da keyingi
     * obyekt oldingisining qoidasini bekor qiladi.
     */
    files: ['src/components/ui/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
