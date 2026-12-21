import type { JournalArticle } from './journal-data'
import type { ProductRow } from './data'
import { sellerDetails } from './affiliate'
import { effectivePricing } from './pricing'

/**
 * JSON-LD builders for schema.org structured data.
 *
 * Pure functions (no Next imports) so they can be unit-tested directly with
 * `node --test`. Every URL is absolute; consumers pass the site origin from
 * lib/site.ts. Empty/unknown values are omitted rather than emitted as null so
 * crawlers never see placeholder claims.
 */

export const SITE_NAME = 'Vesna'

/** Resolves a stored (possibly relative) asset path against the public site URL. */
export function absoluteUrl(value: string | null | undefined, siteUrl: string): string | null {
  if (!value) return null
  try {
    return new URL(value, siteUrl).toString()
  } catch {
    return null
  }
}

function withoutEmpty(value: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined && entry !== null && entry !== ''))
}

export function organizationJsonLd(siteUrl: string) {
  const origin = new URL(siteUrl).origin
  return withoutEmpty({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    url: origin,
    logo: absoluteUrl('/brand/venus-mark.png', origin),
    founder: { '@type': 'Person', name: 'Victory Ebenezer' },
  })
}

export function webSiteJsonLd(siteUrl: string) {
  const origin = new URL(siteUrl).origin
  return withoutEmpty({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: SITE_NAME,
    url: origin,
    description: 'Curated objects with purpose, selected by Victory Ebenezer.',
    publisher: { '@id': `${origin}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${origin}/picks?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  })
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], siteUrl: string) {
  const origin = new URL(siteUrl).origin
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, origin).toString(),
    })),
  }
}

/**
 * Product with an Offer. `price` is the effective (sale-aware) USD price, and
 * availability is only claimed from what the page actually shows: a working
 * seller link means InStock, an archive piece is Discontinued, and a pick
 * without a seller destination is OutOfStock.
 */
export function productJsonLd(product: ProductRow, siteUrl: string) {
  const origin = new URL(siteUrl).origin
  const pageUrl = new URL(`/shop/${product.slug}`, origin).toString()
  const { price } = effectivePricing(product)
  const seller = product.item_type !== 'archive' ? sellerDetails(product.affiliate_link) : null
  const images = (product.image_urls ?? []).map((image) => absoluteUrl(image, origin)).filter((image): image is string => image !== null)
  const availability = product.item_type === 'archive'
    ? 'https://schema.org/Discontinued'
    : seller ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
  return withoutEmpty({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.why_victory ?? product.description ?? undefined,
    image: images.length ? images : undefined,
    category: product.categories?.name ?? undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    offers: price == null ? undefined : withoutEmpty({
      '@type': 'Offer',
      url: pageUrl,
      price: String(price),
      priceCurrency: 'USD',
      availability,
      seller: seller ? { '@type': 'Organization', name: seller.name } : undefined,
    }),
  })
}

/**
 * CollectionPage for a category hub. The ItemList is only emitted when the hub
 * actually shows picks, so an empty category makes no claims about its contents.
 */
export function collectionPageJsonLd(
  page: { name: string; description: string; path: string; items?: { name: string; path: string }[] },
  siteUrl: string,
) {
  const origin = new URL(siteUrl).origin
  const pageUrl = new URL(page.path, origin).toString()
  return withoutEmpty({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page.name,
    description: page.description,
    url: pageUrl,
    isPartOf: { '@id': `${origin}/#website` },
    mainEntity: page.items?.length ? {
      '@type': 'ItemList',
      numberOfItems: page.items.length,
      itemListElement: page.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': 'Product', name: item.name, url: new URL(item.path, origin).toString() },
      })),
    } : undefined,
  })
}

/** Article for a published Journal story. */
export function articleJsonLd(article: JournalArticle, siteUrl: string) {
  const origin = new URL(siteUrl).origin
  const pageUrl = new URL(`/journal/${article.slug}`, origin).toString()
  return withoutEmpty({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: absoluteUrl(article.image, origin) ?? undefined,
    datePublished: article.published_at ?? undefined,
    dateModified: article.updated_at ?? article.published_at ?? undefined,
    articleSection: article.categoryLabel,
    author: { '@type': 'Person', name: article.author || SITE_NAME },
    publisher: withoutEmpty({
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/venus-mark.png', origin) },
    }),
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  })
}
