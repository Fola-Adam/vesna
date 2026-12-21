import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import ProductGallery from '@/components/ProductGallery'
import ShortlistButton from '@/components/ShortlistButton'
import VenusTriggerPill from '@/components/VenusTriggerPill'
import VenusProductPrompts from '@/components/VenusProductPrompts'
import JsonLd from '@/components/JsonLd'
import { sellerDetails } from '@/lib/affiliate'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProductBySlug, getProductSlugs, getProducts } from '@/lib/data'
import { formatPrice, effectivePricing } from '@/lib/pricing'
import { getSiteUrl } from '@/lib/site'
import { breadcrumbJsonLd, productJsonLd } from '@/lib/structured-data'
import { readPublishedStories } from '@/lib/journal-server'
import {
  SELECTION_BASES,
  considerationNotes,
  firstSentence,
  specificationEntries,
  type SelectionBasis,
} from '@/lib/product-editorial'

/** ISR: catalog refreshes every 5 min; admin edits land within one revalidation cycle. */
export const revalidate = 300


// Pre-render known product pages at build; new/renamed slugs render on demand + cache.
export async function generateStaticParams() {
  const slugs = await getProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product Not Found — Vesna' }

  const image = product.image_urls?.[0]
  return {
    title: `${product.name} — Vesna Picks`,
    description: product.why_victory ?? product.description ?? `Victory's pick: ${product.name}`,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.why_victory ?? undefined,
      images: image ? [{ url: image }] : undefined,
      type: 'website',
    },
    ...(image ? { twitter: { card: 'summary_large_image' as const, title: product.name, images: [image] } } : {}),
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const { price, strike } = effectivePricing(product)
  const categoryName = product.categories?.name ?? null
  const category = categoryName ?? 'Collection'
  const specs = specificationEntries(product.specifications)
  const notes = considerationNotes(product.considerations)
  const basis = product.selection_basis && product.selection_basis !== 'not_recorded'
    ? SELECTION_BASES[product.selection_basis as SelectionBasis] ?? null : null
  const verdict = firstSentence(product.why_victory)
  const seller = product.item_type !== 'archive' ? sellerDetails(product.affiliate_link) : null
  const siteUrl = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).toString()

  // Alternatives and related links reuse the catalog and journal reads the rest
  // of the site already serves; both are cached per request and degrade to [].
  const catalog = categoryName ? await getProducts() : []
  const alternatives = categoryName
    ? catalog
        .filter((item) => item.id !== product.id && item.categories?.name?.toLowerCase() === categoryName.toLowerCase())
        .slice(0, 3)
    : []
  const stories = await readPublishedStories()
  const latestStory = stories[0] ?? null
  const picksHref = categoryName ? `/picks?category=${encodeURIComponent(categoryName.trim().toLowerCase())}` : null
  const hasProsOrCons = notes.pros.length > 0 || notes.cons.length > 0

  return (
    <main className="min-h-screen bg-paper text-ink">
      <JsonLd data={[
        productJsonLd(product, siteUrl),
        breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Picks', path: '/picks' },
          { name: product.name, path: `/shop/${product.slug}` },
        ], siteUrl),
      ]} />
      <div className="mx-auto max-w-screen-xl px-5 pb-16 pt-4 sm:px-8 sm:pb-20 sm:pt-6 lg:px-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 font-button-label text-xs uppercase tracking-wider text-ink-muted">
          <Link href="/picks" className="transition-colors hover:text-primary-ink focus-ring">Picks</Link>
          <span>/</span>
          <span className="text-ink">{category}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.image_urls} name={product.name} featured={product.is_featured} />

          {/* Details */}
          <div className="flex flex-col justify-center">
            <span className="mb-3 font-section-header text-ink-muted">{category}</span>
            <h1 className="mb-4 break-words font-display-hero text-[clamp(1.875rem,6vw,3rem)] leading-tight">{product.name}</h1>

            <div className="mb-6 flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-2">
              <span className="font-button-label text-xl text-ink">{price == null ? 'Price not listed' : formatPrice(price)}</span>
              {strike != null && (
                <span className="font-body-main text-sm text-ink-muted line-through">{formatPrice(strike)}</span>
              )}
            </div>

            {verdict && <p className="mb-6 border-l-2 border-primary-ink pl-4 font-display-hero text-xl leading-snug text-ink sm:text-2xl">
              <span className="sr-only">The verdict: </span>{verdict}
            </p>}

            {product.why_victory && <section className="mb-6 border-t border-ink/15 pt-6">
              <h2 className="mb-3 font-display-hero text-2xl">Why this pick</h2>
              <p className="font-body-main leading-relaxed text-ink-muted">{product.why_victory}</p>
            </section>}
            {product.description && product.description !== product.why_victory && <section className="mb-6">
              <h2 className="mb-3 font-display-hero text-2xl">About this pick</h2>
              <p className="whitespace-pre-line font-body-main leading-relaxed text-ink-muted">{product.description}</p>
            </section>}
            <div className="mb-8"><VenusTriggerPill productName={product.name} productSlug={product.slug} /></div>
            <div className="mb-6"><ShortlistButton id={product.id} name={product.name} /></div>

            {(product.best_for || notes.skipIf.length > 0) && <section className="mb-8 border-t border-ink/15 pt-6">
              <h2 className="mb-3 font-display-hero text-2xl">Best for / skip if</h2>
              {product.best_for && <div className="mb-4">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-ink">Best for</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{product.best_for}</p>
              </div>}
              {notes.skipIf.length > 0 && <div>
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-ink">Skip if</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink">
                  {notes.skipIf.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              </div>}
            </section>}

            {(hasProsOrCons || notes.rest.length > 0) && <section className="mb-8 border-t border-ink/15 pt-6">
              <h2 className="mb-3 font-display-hero text-2xl">Pros &amp; cons</h2>
              {hasProsOrCons && <div className="mb-4 grid gap-4 sm:grid-cols-2">
                {notes.pros.length > 0 && <div>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-ink">What works</h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink">
                    {notes.pros.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>}
                {notes.cons.length > 0 && <div>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary-ink">What to weigh</h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink">
                    {notes.cons.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>}
              </div>}
              {notes.rest.length > 0 && <p className="whitespace-pre-line text-sm leading-relaxed text-ink-muted">{notes.rest.join('\n')}</p>}
            </section>}

            {specs.length > 0 && <section className="mb-8 border-t border-ink/15 pt-6">
              <h2 className="mb-3 font-display-hero text-2xl">Living with it</h2>
              <dl className="divide-y divide-ink/10">
                {specs.map((spec, index) => <div key={`${spec.label}-${index}`} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-4 py-3 text-sm">
                  <dt className="break-words text-ink-muted">{spec.label}</dt>
                  <dd className="break-words text-ink">{spec.value}</dd>
                </div>)}
              </dl>
            </section>}

            {basis && <section className="mb-8 border-t border-ink/15 pt-6">
              <h2 className="mb-3 font-display-hero text-2xl">How it was chosen</h2>
              <p className="text-sm leading-relaxed text-ink">Selection basis: <span className="font-semibold">{basis}</span>.</p>
            </section>}

            <VenusProductPrompts productName={product.name} productSlug={product.slug} category={categoryName} />

            {seller ? <>
              <a href={`/api/track-click?productId=${encodeURIComponent(product.id)}`} rel="sponsored noopener noreferrer" target="_blank"
                className="block w-full bg-ink py-4 text-center font-button-label text-xs uppercase tracking-wider text-paper transition-colors hover:bg-primary-ink focus-ring">
                Visit seller — {seller.name}
              </a>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">Confirm the current price, availability, and purchase terms with the seller. Vesna may earn a commission from qualifying purchases.</p>
            </> : <div className="border border-ink/15 bg-paper-raised p-5">
              <p className="mb-2 font-display-hero text-xl">{product.item_type === 'archive' ? 'An archive piece' : 'Seller link unavailable'}</p>
              <p className="mb-4 text-sm leading-relaxed text-ink-muted">{product.item_type === 'archive' ? 'This piece is part of the archive and is not offered for sale here.' : 'A seller link has not been added for this pick yet.'}</p>
              <Link href="/picks" className="text-sm text-primary-ink underline underline-offset-4">Explore other picks</Link>
            </div>}
          </div>
        </div>

        {alternatives.length > 0 && <section className="mt-14 border-t border-ink/15 pt-8">
          <h2 className="mb-1 font-display-hero text-3xl">Alternatives</h2>
          <p className="mb-6 text-sm text-ink-muted">Other picks in {category}.</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {alternatives.map((alternative) => {
              const alternativePrice = effectivePricing(alternative).price
              return <li key={alternative.id}>
                <Link href={`/shop/${alternative.slug}`} className="group flex h-full flex-col justify-between border border-ink/15 bg-paper-raised p-5 transition-colors hover:border-primary-ink/40 focus-ring">
                  <span className="font-display-hero text-xl leading-snug text-ink transition-colors group-hover:text-primary-ink">{alternative.name}</span>
                  <span className="mt-3 text-sm text-ink-muted">{alternativePrice == null ? 'Price not listed' : formatPrice(alternativePrice)}</span>
                </Link>
              </li>
            })}
          </ul>
        </section>}

        {(picksHref || latestStory) && <section className="mt-14 border-t border-ink/15 pt-8">
          <h2 className="mb-4 font-display-hero text-3xl">Keep exploring</h2>
          <ul className="flex flex-col gap-2">
            {picksHref && <li>
              <Link href={picksHref} className="inline-flex min-h-11 items-center gap-2 text-sm text-primary-ink underline underline-offset-4 focus-ring">
                {`More ${category} picks`}<ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} />
              </Link>
            </li>}
            {latestStory && <li>
              <Link href={`/journal/${latestStory.slug}`} className="inline-flex min-h-11 items-center gap-2 text-sm text-primary-ink underline underline-offset-4 focus-ring">
                {`From the Journal: ${latestStory.title}`}<ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} />
              </Link>
            </li>}
          </ul>
        </section>}
      </div>
    </main>
  )
}
