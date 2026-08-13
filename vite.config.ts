import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/group-ride-finder/' : '/',
  plugins: [react()],
  server: {
    watch: {
      ignored: ['**/dist/**', '**/landing/**', '**/node_modules/**'],
    },
  },
})