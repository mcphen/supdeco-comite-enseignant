import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'

// Vite dev server sometimes reports "Outdated Optimize Dep" for @vueform/multiselect
// when its prebundled cache becomes stale. Excluding it from optimizeDeps avoids
// loading it via /node_modules/.vite/deps and uses the package's ESM directly.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  optimizeDeps: {
    exclude: ['@vueform/multiselect']
  }
})
