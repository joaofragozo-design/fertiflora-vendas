import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'

/**
 * O FertiVendas roda dentro do portal (fertiflora.vercel.app/vendas). O portal repassa /vendas/*
 * para este projeto, então tudo aqui mora debaixo de /vendas.
 *
 * O endereço antigo (fertiflora-vendas.vercel.app) continua respondendo:
 * - telas e links antigos redirecionam para o portal;
 * - /api/* sem o prefixo continua funcionando (reescrito para este próprio projeto, que é o único
 *   jeito que o Next aceita reescrever fora do basePath).
 */
const BASE = '/vendas'
// PORTAL_URL só existe na produção da Vercel (e num teste local do portal): no desenvolvimento e
// nas prévias da Vercel o app funciona sozinho no próprio endereço, sem redirecionar para o portal.
const PORTAL = process.env.PORTAL_URL ?? ''
const PROPRIO = process.env.APP_URL_PROPRIA ?? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'fertiflora-vendas.vercel.app'}`

const nextConfig: NextConfig = {
  basePath: BASE,
  env: { NEXT_PUBLIC_BASE_PATH: BASE, NEXT_PUBLIC_PORTAL_URL: PORTAL },
  experimental: {
    serverActions: { allowedOrigins: ['fertiflora.vercel.app', 'fertiflora-vendas.vercel.app', ...(PORTAL ? [new URL(PORTAL).host] : [])] },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
  async redirects() {
    if (!PORTAL) return []
    return [
      {
        source: '/:caminho((?!vendas(?:/|$)|api/|_next/).*)',
        destination: `${PORTAL}${BASE}/:caminho`,
        basePath: false,
        permanent: false,
      },
    ]
  },
  async rewrites() {
    if (!PORTAL) return []
    return {
      beforeFiles: [{ source: '/api/:caminho*', destination: `${PROPRIO}${BASE}/api/:caminho*`, basePath: false }],
      afterFiles: [],
      fallback: [],
    }
  },
}

export default withSentryConfig(nextConfig, {
  silent: true,
  // Sem org/project configurados, o wizard de upload de source maps não roda -- só o
  // runtime de captura de erro fica ativo (suficiente enquanto não há conta Sentry ligada).
})
