import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site'

/**
 * Crawlers may read every public page. Only administration and API endpoints
 * are disallowed; noindex pages (/member, /shortlist, /unsubscribe, ...) are
 * intentionally left crawlable so their `noindex` meta tag can actually be
 * seen and honoured.
 */
export default function robots(): MetadataRoute.Robots {
  const origin = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).origin
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/login'] }],
    sitemap: `${origin}/sitemap.xml`,
  }
}
