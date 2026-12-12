import { cwd, env } from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': `http://127.0.0.1:${env.FINWISE_BACKEND_PORT || loadEnv(mode, cwd(), 'FINWISE_').FINWISE_BACKEND_PORT || '8080'}`,
    },
  },
}))
