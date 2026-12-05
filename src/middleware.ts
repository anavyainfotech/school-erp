import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

function getDashboardForRole(role: unknown): string {
  switch (role) {
    case 'school_admin':
    case 'branch_admin':
      return '/admin/dashboard';
    case 'teacher':
      return '/teacher/dashboard';
    case 'student':
      return '/student/dashboard';
    case 'accountant':
      return '/accountant/dashboard';
    default:
      return '/login';
  }
}

export async function middleware(request: NextRequest) {
  const session = request.cookies.get('session')?.value;

  // Public routes (login/reset-password)
  if (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/reset-password')) {
    if (request.nextUrl.pathname === '/login' && request.nextUrl.searchParams.get('reauth') === '1') {
      const response = NextResponse.next();
      response.cookies.delete('session');
      response.cookies.delete('active_branch');
      return response;
    }
    if (session) {
      try {
        const payload = await decrypt(session);
        const target = getDashboardForRole(payload.role);
        if (target !== '/login') {
          return NextResponse.redirect(new URL(target, request.url));
        }
      } catch {
        const response = NextResponse.next();
        response.cookies.delete('session');
        return response;
      }
    }
    return NextResponse.next();
  }

  // Admin and protected routes
  if (request.nextUrl.pathname.startsWith('/admin') || 
      request.nextUrl.pathname.startsWith('/teacher') || 
      request.nextUrl.pathname.startsWith('/student') || 
      request.nextUrl.pathname.startsWith('/accountant')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const payload = await decrypt(session);
      
      // Role-based route protection
      const path = request.nextUrl.pathname;
      if (path.startsWith('/admin') && payload.role !== 'school_admin' && payload.role !== 'branch_admin') return NextResponse.redirect(new URL(getDashboardForRole(payload.role), request.url));
      if (path.startsWith('/teacher') && payload.role !== 'teacher') return NextResponse.redirect(new URL(getDashboardForRole(payload.role), request.url));
      if (path.startsWith('/student') && payload.role !== 'student') return NextResponse.redirect(new URL(getDashboardForRole(payload.role), request.url));
      if (path.startsWith('/accountant') && payload.role !== 'accountant') return NextResponse.redirect(new URL(getDashboardForRole(payload.role), request.url));
      
      return NextResponse.next();
    } catch {
      // Invalid or expired session: clear cookie and redirect to login
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('session');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/student/:path*', '/accountant/:path*', '/login', '/reset-password'],
};
