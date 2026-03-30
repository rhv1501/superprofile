import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const ADMIN_DOMAIN = process.env.NEXT_PUBLIC_ADMIN_DOMAIN || 'admin.mithali.com'
const STORE_DOMAIN = process.env.NEXT_PUBLIC_STORE_DOMAIN || 'mithali.com'

export function proxy(request: NextRequest) {
  const hostname = request.headers.get('host') || ''
  const pathname = request.nextUrl.pathname

  // Skip Next.js internals and public files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname.startsWith('/__nextauth')
  ) {
    return NextResponse.next()
  }

  // Detect admin subdomain
  const isAdminDomain =
    hostname === ADMIN_DOMAIN ||
    hostname.startsWith('admin.') ||
    // Local dev: use ?admin=true or the path /admin-app
    (process.env.NODE_ENV === 'development' && (pathname.startsWith('/admin-app') || request.nextUrl.searchParams.get('admin') === 'true'))

  if (isAdminDomain) {
    // Rewrite admin subdomain → /admin-app prefix
    if (!pathname.startsWith('/admin-app')) {
      const url = request.nextUrl.clone()
      url.pathname = `/admin-app${pathname === '/' ? '' : pathname}`
      return NextResponse.rewrite(url)
    }
    return NextResponse.next()
  }

  // Store domain
  const isStoreDomain =
    hostname === STORE_DOMAIN ||
    hostname === `www.${STORE_DOMAIN}` ||
    (process.env.NODE_ENV === 'development' && !hostname.startsWith('admin.'))

  if (isStoreDomain) {
    // Rewrite store domain → /store prefix
    if (!pathname.startsWith('/store') && !pathname.startsWith('/admin-app')) {
      const url = request.nextUrl.clone()
      url.pathname = `/store${pathname === '/' ? '' : pathname}`
      return NextResponse.rewrite(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}

export default proxy
