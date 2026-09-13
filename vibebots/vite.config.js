import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration for Vibebots
// - React plugin enables JSX/Fast Refresh
// - Server runs on port 5173 by default
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
