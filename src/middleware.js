import { NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

export async function middleware(request) {
  const token = request.cookies.get('token')?.value;
  
  // Protect /dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    const payload = await decrypt(token);
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const path = request.nextUrl.pathname;
    const role = payload.role;

    if (path.startsWith('/dashboard/admin') && role !== 'Admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    
    if (path.startsWith('/dashboard/team') && role === 'Employee') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if ((path === '/dashboard/goals' || path.startsWith('/dashboard/goals/create') || path.startsWith('/dashboard/checkins')) && role === 'Admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Role-based routing (Optional, can just pass payload downstream)
    // Add custom headers so the page can read user info if needed
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-role', payload.role);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }
  
  // Redirect logged-in users away from /login
  if (request.nextUrl.pathname.startsWith('/login') && token) {
    const payload = await decrypt(token);
    if (payload) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
