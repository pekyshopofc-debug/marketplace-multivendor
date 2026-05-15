/**
 * Multi-tenant resolution utilities.
 *
 * Subdomains map 1:1 to store slugs:
 *   techstore.pekyshop.store  →  slug = "techstore"
 *
 * Custom domains are resolved via the stores.custom_domain column.
 */

export const ROOT_DOMAIN =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'pekyshop.store'

/** Subdomínios reservados que nunca são tratados como lojas */
export const RESERVED_SUBDOMAINS = new Set([
  'www',
  'api',
  'admin',
  'app',
  'mail',
  'smtp',
  'ftp',
  'cdn',
  'static',
  'assets',
  'media',
  'img',
  'images',
  'blog',
  'docs',
  'help',
  'support',
  'status',
  'painel',
  'dashboard',
  'seller',
])

export type TenantSource = 'subdomain' | 'custom_domain' | 'none'

export interface TenantInfo {
  slug: string
  source: TenantSource
}

/**
 * Extrai o subdomínio de um hostname.
 * Retorna null quando o host é o domínio raiz, www, ou um subdomínio reservado.
 *
 * Exemplos:
 *   "techstore.pekyshop.store"  → "techstore"
 *   "pekyshop.store"            → null
 *   "www.pekyshop.store"        → null
 *   "admin.pekyshop.store"      → null  (reservado)
 *   "localhost:3000"            → null
 */
export function extractSubdomain(hostname: string): string | null {
  const host = hostname.split(':')[0].toLowerCase()

  if (!host.endsWith(`.${ROOT_DOMAIN}`)) return null

  const sub = host.slice(0, host.length - ROOT_DOMAIN.length - 1)

  // Somente subdomínios de um único nível (sem pontos aninhados)
  if (!sub || sub.includes('.')) return null

  if (RESERVED_SUBDOMAINS.has(sub)) return null

  return sub
}

/**
 * Determina o contexto de tenant a partir do hostname.
 * Ordem de prioridade:
 *   1. Subdomínio wildcard (slug.pekyshop.store)
 *   2. Domínio customizado (meusite.com.br) — requer lookup no banco
 *
 * Para (2) esta função retorna null — o lookup é feito em
 * `resolveTenantFromCustomDomain` para evitar imports de supabase no edge.
 */
export function getTenantFromHost(hostname: string): TenantInfo | null {
  const sub = extractSubdomain(hostname)
  if (sub) return { slug: sub, source: 'subdomain' }
  return null
}

/**
 * Verifica se um hostname é um domínio customizado (não é o ROOT_DOMAIN nem subdomínio dele).
 */
export function isCustomDomain(hostname: string): boolean {
  const host = hostname.split(':')[0].toLowerCase()

  // IPs nunca são domínios customizados
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return false

  // Hostnames sem ponto (ex: nomes de container Docker, "localhost") não são domínios
  if (!host.includes('.')) return false

  return (
    host !== ROOT_DOMAIN &&
    host !== `www.${ROOT_DOMAIN}` &&
    !host.endsWith(`.${ROOT_DOMAIN}`) &&
    !host.includes('localhost') &&
    !host.includes('127.0.0.1') &&
    !host.includes('vercel.app')
  )
}

/**
 * Monta a URL canônica de uma loja dado seu slug.
 * Em produção usa subdomínio; em dev usa path.
 */
export function storeCanonicalUrl(slug: string, path = ''): string {
  if (process.env.NODE_ENV === 'development') {
    return `/loja/${slug}${path}`
  }
  const protocol = 'https'
  return `${protocol}://${slug}.${ROOT_DOMAIN}${path || '/'}`
}
