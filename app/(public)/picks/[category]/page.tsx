import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CatalogProductCard from '@/components/CatalogProductCard'
import JsonLd from '@/components/JsonLd'
import { categorySlug, getPicksCategory, PICKS_CATEGORIES, relatedStories } from '@/lib/categories'
import { getProducts } from '@/lib/data'
import { readPublishedStories } from '@/lib/journal-server'
import { getSiteUrl } from '@/lib/site'
import { breadcrumbJsonLd, collectionPageJsonLd } from '@/lib/structured-data'

/** ISR: catalog and Journal refresh every 5 min, matching /picks and /shop/[slug]. */
export const revalidate = 300

// The six known hubs are pre-rendered; anything else renders on demand and 404s.
export function generateStaticParams() {
  return PICKS_CATEGORIES.map((category) => ({ category: category.slug }))
}

// Only the six hub slugs exist; unknown paths 404 at the router instead of
// rendering (and getting cached) as a soft 404 behind the streaming layout.
export const dynamicParams = false

type PageProps = { params: Promise<{ category: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const category = getPicksCategory((await params).category)
  if (!category) return { title: 'Category not found — Vesna' }
  return {
    title: `${category.name} picks — Vesna`,
    description: category.description,
    alternates: { canonical: `/picks/${category.slug}` },
    openGraph: {
      title: `${category.name} picks`,
      description: category.description,
      type: 'website',
    },
  }
}

export default async function PicksCategoryPage({ params }: PageProps) {
  const category = getPicksCategory((await params).category)
  if (!category) notFound()

  const [catalog, stories] = await Promise.all([getProducts(), readPublishedStories()])
  const picks = catalog.filter((product) => categorySlug(product.categories?.name ?? '') === category.slug)
  const journal = relatedStories(category, stories)
  const siteUrl = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).toString()

  return (
    <main className="min-h-screen bg-paper text-ink">
      <JsonLd data={[
        collectionPageJsonLd({
          name: `${category.name} picks`,
          description: category.description,
          path: `/picks/${category.slug}`,
          items: picks.map((product) => ({ name: product.name, path: `/shop/${product.slug}` })),
        }, siteUrl),
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Picks', path: '/picks' },
          { name: category.name, path: `/picks/${category.slug}` },
        ], siteUrl),
      ]} />
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 font-button-label text-xs uppercase tracking-wider text-ink-muted">
          <Link href="/" className="transition-colors hover:text-primary-ink focus-ring">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/picks" className="transition-colors hover:text-primary-ink focus-ring">Picks</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-ink">{category.name}</span>
        </nav>

        <header className="mb-8 max-w-3xl sm:mb-10">
          <p className="font-section-header mb-3 text-ink-muted">The collection</p>
          <h1 className="mb-4 break-words font-display-hero text-[clamp(2.25rem,7.5vw,3.75rem)] leading-tight">{category.name}</h1>
          <p className="max-w-2xl font-body-main text-base leading-relaxed text-ink-muted sm:text-lg">{category.intro}</p>
        </header>

        {picks.length > 0
          ? <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {picks.map((product) => <CatalogProductCard key={product.id} product={product} />)}
            </div>
          : <div className="border-y border-ink/15 py-16 text-center">
              <h2 className="mb-3 font-display-hero text-2xl">No {category.name.toLowerCase()} picks yet</h2>
              <p className="mb-5 text-ink-muted">Nothing in this category is published right now. The rest of the collection is still worth a look.</p>
              <Link href="/picks" className="text-primary-ink underline underline-offset-4 focus-ring">Browse all picks</Link>
            </div>}

        {journal.length > 0 && <section aria-labelledby="journal-heading" className="mt-14 border-t border-ink/15 pt-8">
          <h2 id="journal-heading" className="mb-1 font-display-hero text-3xl">From the Journal</h2>
          <p className="mb-6 text-sm text-ink-muted">Stories that touch on {category.name.toLowerCase()}.</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {journal.map((story) => (
              <li key={story.slug}>
                <Link href={`/journal/${story.slug}`} className="group flex h-full flex-col border border-ink/15 bg-paper-raised p-5 transition-colors hover:border-primary-ink/40 focus-ring">
                  <span className="mb-2 font-section-header text-ink-muted">{story.categoryLabel}</span>
                  <span className="font-display-hero text-xl leading-snug text-ink transition-colors group-hover:text-primary-ink">{story.title}</span>
                  <span className="mt-3 line-clamp-2 font-body-main text-sm leading-relaxed text-ink-muted">{story.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>}
      </div>
    </main>
  )
}
