import { NextResponse, type NextRequest } from 'next/server'
import { getPicksCategory } from '@/lib/categories'
import { updateSession } from '@/lib/supabase/middleware'

/**
 * `/picks?category=audio` and `/picks/audio` show the same category, so the
 * query form is a 308 to the hub while the category is the only filter.
 * With a search, budget, sort or saved flag alongside it the interactive
 * browser is the page, and `/picks` stays its canonical (see picks/page.tsx).
 * `_rsc` is Next's own cache-busting param on client navigations, not a filter.
 */
function picksCategoryRedirect(request: NextRequest): NextResponse | null {
  const { pathname, searchParams } = request.nextUrl
  if (pathname !== '/picks') return null
  if (searchParams.getAll('category').length !== 1) return null
  const category = getPicksCategory(searchParams.get('category') ?? '')
  if (!category) return null
  if ([...searchParams.keys()].some((key) => key !== 'category' && key !== '_rsc')) return null
  const url = request.nextUrl.clone()
  url.pathname = `/picks/${category.slug}`
  url.search = ''
  return NextResponse.redirect(url, 308)
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/picks') {
    // Auth cookies are not needed for the public picks pages; skip session refresh.
    return picksCategoryRedirect(request) ?? NextResponse.next()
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
