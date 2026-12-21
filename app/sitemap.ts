import type { MetadataRoute } from 'next'
import { PICKS_CATEGORIES } from '@/lib/categories'
import { getProducts } from '@/lib/data'
import { readPublishedStories } from '@/lib/journal-server'
import { getSiteUrl } from '@/lib/site'

/**
 * Static pages always ship; catalog and Journal entries are added when
 * Supabase is reachable. Both readers degrade to empty results on failure, so
 * an outage (or missing env) produces a valid static sitemap instead of a
 * failed build or a 500.
 */
export const revalidate = 300

const STATIC_PATHS: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/picks', priority: 0.9, changeFrequency: 'weekly' },
  ...PICKS_CATEGORIES.map((category) => ({
    path: `/picks/${category.slug}`,
    priority: 0.7,
    changeFrequency: 'weekly' as const,
  })),
  { path: '/journal', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/archive', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/affiliate', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/shipping', priority: 0.3, changeFrequency: 'yearly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).origin
  const [products, stories] = await Promise.all([getProducts(), readPublishedStories()])

  return [
    ...STATIC_PATHS.map(({ path, priority, changeFrequency }) => ({
      url: new URL(path, origin).toString(),
      changeFrequency,
      priority,
    })),
    ...products.map((product) => ({
      url: new URL(`/shop/${product.slug}`, origin).toString(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...stories.map((story) => ({
      url: new URL(`/journal/${story.slug}`, origin).toString(),
      lastModified: story.updated_at ?? story.published_at ?? undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
