import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const AUTH_COOKIE_NAME = 'gsc_erp_session';
const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'gsc_default_development_secret_key_change_in_production_32chars'
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  let session: any = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      session = payload;
    } catch {
      session = null;
    }
  }

  // 1. If accessing login page while authenticated, redirect to appropriate dashboard
  if (pathname === '/login' && session) {
    if (session.role === 'CORE_ADMIN') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    if (session.role === 'CLUB_HEAD') {
      return NextResponse.redirect(new URL('/club-head/dashboard', request.url));
    }
  }

  // 2. Protect /admin routes (Requires CORE_ADMIN)
  if (pathname.startsWith('/admin')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== 'CORE_ADMIN') {
      // If a club head tries to enter admin area, bounce them to club-head dashboard
      return NextResponse.redirect(new URL('/club-head/dashboard', request.url));
    }
  }

  // 3. Protect /club-head routes (Requires CLUB_HEAD or CORE_ADMIN)
  if (pathname.startsWith('/club-head')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== 'CLUB_HEAD' && session.role !== 'CORE_ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/club-head/:path*', '/login'],
};
