import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  'frame-src https://www.google.com https://maps.google.com',
  "connect-src 'self' https://lcobwrefrmtvowqmqoea.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
}

// CSP via <meta> somente no build (o dev server do React usa script inline para HMR).
const cspMeta = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
}

export default defineConfig({
  plugins: [react(), cspMeta],
  server: { port: 5173, headers: securityHeaders },
  preview: { port: 4173, headers: securityHeaders },
  build: {
    sourcemap: false,
    // Duas páginas: o site (index.html) e o painel do lojista (admin.html → /admin)
    rollupOptions: { input: { site: 'index.html', admin: 'admin.html' } },
  },
})
