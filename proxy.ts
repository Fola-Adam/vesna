import { NextResponse, type NextRequest } from 'next/server'
import { picksCategoryRedirectTarget } from '@/lib/picks-redirect'
import { updateSession } from '@/lib/supabase/middleware'

/**
 * `/picks?category=audio` and `/picks/audio` show the same category, so the
 * query form is a 308 to the hub while the category is the only filter.
 * The decision itself lives in lib/picks-redirect.ts so it is unit-tested.
 */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/picks') {
    // Auth cookies are not needed for the public picks pages; skip session refresh.
    const target = picksCategoryRedirectTarget(request.nextUrl.pathname, request.nextUrl.searchParams)
    if (target) {
      const url = request.nextUrl.clone()
      url.pathname = target
      url.search = ''
      return NextResponse.redirect(url, 308)
    }
    return NextResponse.next()
  }
  return await updateSession(request)
}

export const config = {
  matcher: [
    { source: '/picks', has: [{ type: 'query', key: 'category' }] },
    '/admin/:path*',
    '/member/:path*',
    '/shortlist/:path*',
    '/api/member/shortlist',
  ],
}
