import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // This handles everything. No PostCSS config needed.
  ],
  server: {
    port: 5173,
    strictPort: true,
    // This allows Vite to accept requests from any subdomain on localhost
    allowedHosts: [
      '.localhost',
      'localhost'
    ],
    cors: true
  }
})