import { NextResponse, type NextRequest } from 'next/server'
import { verifyToken } from './lib/jwt'
import {
  extractSubdomain,
  isCustomDomain,
  ROOT_DOMAIN,
} from './lib/tenant'

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function isStaticOrInternal(pathname: string): boolean {
  return (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/') ||
    pathname === '/favicon.ico' ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf)$/.test(pathname)
  )
}

// ─────────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hostname = request.headers.get('host') ?? ''

  // ── /sistema: acesso direto sem interferência ──────────────────────────
  if (pathname.startsWith('/sistema')) {
    return NextResponse.next()
  }

  // ── Arquivos estáticos e API: passa direto ─────────────────────────────
  if (isStaticOrInternal(pathname)) {
    return NextResponse.next()
  }

  // ── Detecção de tenant ─────────────────────────────────────────────────
  const subdomain = extractSubdomain(hostname)
  const customDomain = isCustomDomain(hostname)

  // ── Roteamento multi-tenant via subdomínio ─────────────────────────────
  if (subdomain) {
    // Rewrite transparente: slug.pekyshop.store/* → /loja/slug/*
    // A store page existente já trata notFound() caso a loja não exista.
    const rewritePath = pathname === '/' ? `/loja/${subdomain}` : `/loja/${subdomain}${pathname}`

    const url = request.nextUrl.clone()
    url.pathname = rewritePath

    const response = NextResponse.rewrite(url)

    // Passa o slug via header para server components (metadata SEO, etc.)
    response.headers.set('x-tenant-slug', subdomain)
    response.headers.set('x-tenant-source', 'subdomain')
    response.headers.set('x-forwarded-host', hostname)

    return response
  }

  // ── Roteamento via domínio customizado ─────────────────────────────────
  if (customDomain && !hostname.includes('localhost') && !hostname.includes('vercel.app')) {
    // Lookup do slug via custom_domain é feito pela store page
    // passamos o host original via header para o componente resolver
    const url = request.nextUrl.clone()
    url.pathname = pathname === '/' ? '/loja/_custom' : `/loja/_custom${pathname}`

    const response = NextResponse.rewrite(url)
    response.headers.set('x-tenant-source', 'custom_domain')
    response.headers.set('x-custom-domain', hostname)
    response.headers.set('x-forwarded-host', hostname)

    return response
  }

  // ── Autenticação JWT ───────────────────────────────────────────────────
  const token = request.cookies.get('session')?.value
  let user = null

  if (token) {
    try {
      user = await verifyToken(token)
    } catch {
      // token inválido — ignora
    }
  }

  // Proteção de rotas admin
  if (
    pathname.startsWith('/admin') &&
    pathname !== '/admin/login'
  ) {
    if (!user || user.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  // Proteção de rotas seller
  if (pathname.startsWith('/seller')) {
    if (!user || !['seller', 'admin'].includes(user.role)) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Redirecionar usuários autenticados para seus dashboards
  if (user) {
    if (pathname === '/login') {
      if (user.role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url))
      if (user.role === 'seller') return NextResponse.redirect(new URL('/seller/dashboard', request.url))
    }
    if (pathname === '/admin/login' && user.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Aplica middleware em todos os paths EXCETO:
     * - _next/static  (assets estáticos)
     * - _next/image   (otimização de imagem)
     * - favicon.ico
     * - arquivos com extensões de imagem/fonte
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?|ttf)$).*)',
  ],
}
