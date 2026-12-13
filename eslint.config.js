import globals from 'globals'
import js from '@eslint/js'
export default [
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: js.configs.recommended.rules,
  },
]
