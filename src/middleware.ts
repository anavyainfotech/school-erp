import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const session = request.cookies.get('session')?.value;
  
  // Public routes (login/reset-password) - do not touch them
  if (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/reset-password')) {
    if (session) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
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
      if (path.startsWith('/admin') && payload.role !== 'school_admin') return NextResponse.redirect(new URL('/login', request.url));
      if (path.startsWith('/teacher') && payload.role !== 'teacher') return NextResponse.redirect(new URL('/login', request.url));
      if (path.startsWith('/student') && payload.role !== 'student') return NextResponse.redirect(new URL('/login', request.url));
      if (path.startsWith('/accountant') && payload.role !== 'accountant') return NextResponse.redirect(new URL('/login', request.url));
      
      return NextResponse.next();
    } catch (error) {
      // Invalid session
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/teacher/:path*', '/student/:path*', '/accountant/:path*', '/login', '/reset-password'],
};
