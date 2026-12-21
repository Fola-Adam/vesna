/**
 * Dispatch confirmation links must point at the public deployment origin.
 * This module is shared by next.config.mjs (build-time baking) and the
 * server-only dispatch code, so it stays dependency-free plain ESM.
 */

/**
 * Normalize a deployment URL into a canonical absolute origin.
 * Vercel exposes VERCEL_PROJECT_PRODUCTION_URL without a scheme, so a bare
 * host is treated as HTTPS. Non-HTTPS values are rejected except for local
 * development on localhost. Returns null when the value is not usable.
 *
 * @param {string | undefined} value
 * @returns {string | null}
 */
export function normalizeDispatchOrigin(value) {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) return null
    // origin drops any path, query, credentials and trailing slash.
    return url.origin
  } catch {
    return null
  }
}

/**
 * Resolve the public origin, in order: an explicit DISPATCH_SITE_URL
 * override, Netlify's deployment URLs, the origin baked by next.config.mjs,
 * Vercel's production domain, then the site's public URL.
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {string | null}
 */
export function resolveDispatchOrigin(env = process.env) {
  const candidates = [
    env.DISPATCH_SITE_URL,
    env.DEPLOY_PRIME_URL,
    env.URL,
    env.VESNA_DISPATCH_ORIGIN,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.NEXT_PUBLIC_SITE_URL,
  ]
  for (const candidate of candidates) {
    const origin = normalizeDispatchOrigin(candidate)
    if (origin) return origin
  }
  return null
}
