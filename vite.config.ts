import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  root: 'src/fe',
  plugins: [react()],
  build: {
    outDir: '../../dist/fe',
    emptyOutDir: true,
  },
  server: {
    host: true,
  },
})
