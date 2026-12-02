import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // The API server (server/index.ts) runs on 8788 during development.
    port: 5174,
    // Fail instead of silently moving to another port, so localhost:5174 is always this app.
    strictPort: true,
    proxy: { '/api': 'http://localhost:8788', '/fleet': 'http://localhost:8788', '/slideshow': 'http://localhost:8788' },
  },
})
