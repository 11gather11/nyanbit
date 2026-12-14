import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: {
    printWidth: 100,
    semi: false,
    singleQuote: true,
    sortImports: true,
    ignorePatterns: ['**/dist/**', '**/test-results/**', 'CHANGELOG.md'],
  },
  lint: { ignorePatterns: ['**/dist/**', '**/test-results/**'] },
})
