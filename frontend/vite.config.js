import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Requests starting with /api are forwarded to the backend.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
