import { getPicksCategory } from './categories'

/**
 * Where `/picks` should permanently redirect, or null when the interactive
 * browser is the right page.
 *
 * `/picks?category=audio` and `/picks/audio` show the same category, so the
 * query form is a 308 to the hub while the category is the only filter. With a
 * search, budget, sort or saved flag alongside it the browser stays canonical.
 * `_rsc` is Next's own cache-busting param on client navigations, not a filter.
 *
 * Kept free of Next imports so it can be unit-tested directly; proxy.ts turns
 * the returned path into the actual redirect.
 */
export function picksCategoryRedirectTarget(
  pathname: string,
  searchParams: URLSearchParams,
): string | null {
  if (pathname !== '/picks') return null
  if (searchParams.getAll('category').length !== 1) return null
  const category = getPicksCategory(searchParams.get('category') ?? '')
  if (!category) return null
  for (const key of searchParams.keys()) {
    if (key !== 'category' && key !== '_rsc') return null
  }
  return `/picks/${category.slug}`
}
