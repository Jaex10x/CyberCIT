import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Accounts need the Django server (the backend branch) on port 8000. While you work on
// the site, requests to /api go there. Without it the site runs without accounts.
const proxy = { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } }

// Set BASE_PATH when the site is not served from the root of a domain, for example
// BASE_PATH=/static/ behind Django.
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, process.cwd(), '').BASE_PATH || '/',
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
}))
