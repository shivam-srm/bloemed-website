import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: { assetsDir: 'bundles', copyPublicDir: true },
  server: { port: 5173 },
})
