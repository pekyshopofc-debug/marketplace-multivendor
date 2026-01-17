import { NextResponse, type NextRequest } from 'next/server';
import { verifyToken } from './lib/jwt';

export async function middleware(request: NextRequest) {
  // /sistema é rota de acesso direto ao admin, sem interferência do middleware
  if (request.nextUrl.pathname.startsWith('/sistema')) {
    return NextResponse.next();
  }

  const token = request.cookies.get('session')?.value;

  let user = null;
  if (token) {
    try {
      user = await verifyToken(token);
    } catch {
      // Ignora token inválido
    }
  }

  // Proteção de rotas admin
  if (request.nextUrl.pathname.startsWith('/admin') && request.nextUrl.pathname !== '/admin/login') {
    if (!user || user.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Proteção de rotas seller
  if (request.nextUrl.pathname.startsWith('/seller')) {
    if (!user || !['seller', 'admin'].includes(user.role)) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Redirecionar usuários autenticados
  if (user) {
    if (request.nextUrl.pathname === '/login') {
      if (user.role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      if (user.role === 'seller') return NextResponse.redirect(new URL('/seller/dashboard', request.url));
    }
    if (request.nextUrl.pathname === '/admin/login' && user.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
