import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { DEFAULT_API_URL } from './src/api/config.ts'

export default defineConfig(({ command, mode, isPreview }) => {
  const plugins = [react(), tailwindcss()]
  if (command === 'serve' && !isPreview) {
    return { plugins }
  }

  const { VITE_API_URL } = loadEnv(mode, process.cwd())
  const sameOrigin = 'https://frontend.invalid'
  const api = new URL(VITE_API_URL || DEFAULT_API_URL, sameOrigin)
  const connectSources = api.origin === sameOrigin ? "'self'" : `'self' ${api.origin}`
  const headers = {
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      `connect-src ${connectSources}`,
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  }

  return {
    plugins: [
      ...plugins,
      {
        name: 'production-security-headers',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: '_headers',
            source: [
              '/*',
              ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`),
              '',
            ].join('\n'),
          })
        },
      },
    ],
    preview: { headers },
  }
})
