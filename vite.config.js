import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (
            id.includes('node_modules/react-leaflet') ||
            id.includes('node_modules/leaflet') ||
            id.includes('node_modules/@react-leaflet')
          ) {
            return 'vendor-leaflet'
          }
          if (id.includes('node_modules/@supabase')) return 'vendor-supabase'
          if (id.includes('node_modules/lucide-react')) return 'vendor-icons'
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/scheduler') ||
            id.includes('node_modules/react-dom')
          ) {
            return 'vendor-react'
          }
          return 'vendor'
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.js', 'src/**/*.test.jsx', 'src/**/*.spec.js', 'src/**/*.spec.jsx'],
    exclude: ['node_modules', 'dist', 'src/test'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: [
        'src/services/**/*.js',
        'src/components/**/*.{js,jsx}',
        'src/contexts/**/*.{js,jsx}',
        'src/utils/**/*.js',
      ],
      exclude: ['src/main.jsx', 'src/App.jsx', 'src/test', '**/*.test.{js,jsx}'],
      // Regression gates — baseline after the test-coverage push: 80.4% stmts,
      // 75.2% branches, 81.1% funcs, 83.9% lines. Fail the run if coverage drops.
      thresholds: {
        statements: 78,
        branches: 73,
        functions: 78,
        lines: 81,
      },
    },
  },
})
