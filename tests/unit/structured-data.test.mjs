import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

// The module imports sibling TS modules without extensions (bundler
// resolution), which Node's type stripping cannot follow. Transpile the small
// dependency set to CommonJS in a temp directory, matching the existing
// venus-discovery unit test setup.
const directory = mkdtempSync(join(tmpdir(), 'vesna-structured-data-'))
for (const file of ['structured-data.ts', 'affiliate.ts', 'pricing.ts']) {
  const source = readFileSync(new URL(`../../lib/${file}`, import.meta.url), 'utf8')
  writeFileSync(join(directory, file.replace(/\.ts$/, '.js')), ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } }).outputText)
}
const { absoluteUrl, articleJsonLd, breadcrumbJsonLd, collectionPageJsonLd, organizationJsonLd, productJsonLd, webSiteJsonLd } = createRequire(import.meta.url)(join(directory, 'structured-data.js'))
after(() => rmSync(directory, { recursive: true, force: true }))

const site = 'https://vesna-seven.vercel.app'

const product = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: 'forest-kettle',
  name: 'Forest Kettle',
  description: 'A quiet kettle.',
  price: 120,
  sale_price: 90,
  affiliate_link: 'https://www.example.com/item?ref=vesna',
  image_urls: ['/vesna-imgs/kettle.webp'],
  why_victory: 'Because mornings matter.',
  categories: { name: 'Workspace' },
  item_type: 'product',
  is_featured: false,
  brand: 'Acme',
}

test('relative asset paths resolve against the site origin', () => {
  assert.equal(absoluteUrl('/vesna-imgs/kettle.webp', site), `${site}/vesna-imgs/kettle.webp`)
  assert.equal(absoluteUrl('https://cdn.example.com/x.png', site), 'https://cdn.example.com/x.png')
  assert.equal(absoluteUrl(null, site), null)
})

test('product JSON-LD reports the effective sale price, seller and stock', () => {
  const data = productJsonLd(product, site)
  assert.equal(data['@type'], 'Product')
  assert.equal(data.name, 'Forest Kettle')
  assert.equal(data.category, 'Workspace')
  assert.deepEqual(data.image, [`${site}/vesna-imgs/kettle.webp`])
  assert.equal(data.offers.price, '90')
  assert.equal(data.offers.priceCurrency, 'USD')
  assert.equal(data.offers.availability, 'https://schema.org/InStock')
  assert.equal(data.offers.seller.name, 'example.com')
  assert.equal(data.offers.url, `${site}/shop/forest-kettle`)
})

test('product JSON-LD never claims availability it does not have', () => {
  const archived = productJsonLd({ ...product, item_type: 'archive' }, site)
  assert.equal(archived.offers.availability, 'https://schema.org/Discontinued')
  assert.equal(archived.offers.seller, undefined)

  const unlinked = productJsonLd({ ...product, affiliate_link: null }, site)
  assert.equal(unlinked.offers.availability, 'https://schema.org/OutOfStock')

  const unpriced = productJsonLd({ ...product, price: null, sale_price: null }, site)
  assert.equal(unpriced.offers, undefined)
})

test('article JSON-LD carries dates, author, publisher and canonical page', () => {
  const data = articleJsonLd({
    slug: 'a-better-question', title: 'A better question', category: 'curator', categoryLabel: 'Curator’s notes',
    excerpt: 'Ask better questions.', image: '/vesna-imgs/curated-novels.webp', readTime: '2 min read',
    author: 'Victory Ebenezer', published_at: '2026-10-02T09:30:00.000Z', updated_at: '2026-10-03T10:00:00.000Z', sections: [],
  }, site)
  assert.equal(data['@type'], 'Article')
  assert.equal(data.headline, 'A better question')
  assert.equal(data.datePublished, '2026-10-02T09:30:00.000Z')
  assert.equal(data.dateModified, '2026-10-03T10:00:00.000Z')
  assert.equal(data.author.name, 'Victory Ebenezer')
  assert.equal(data.publisher.name, 'Vesna')
  assert.equal(data.mainEntityOfPage['@id'], `${site}/journal/a-better-question`)
  assert.equal(data.image, `${site}/vesna-imgs/curated-novels.webp`)
})

test('collection page JSON-LD describes the hub and only the picks it shows', () => {
  const data = collectionPageJsonLd({
    name: 'Audio picks',
    description: 'Audio picks curated by Victory.',
    path: '/picks/audio',
    items: [{ name: 'Forest Kettle', path: '/shop/forest-kettle' }],
  }, site)
  assert.equal(data['@type'], 'CollectionPage')
  assert.equal(data.name, 'Audio picks')
  assert.equal(data.url, `${site}/picks/audio`)
  assert.equal(data.isPartOf['@id'], `${site}/#website`)
  assert.equal(data.mainEntity['@type'], 'ItemList')
  assert.equal(data.mainEntity.numberOfItems, 1)
  assert.equal(data.mainEntity.itemListElement[0].position, 1)
  assert.equal(data.mainEntity.itemListElement[0].item.url, `${site}/shop/forest-kettle`)

  const empty = collectionPageJsonLd({ name: 'Audio picks', description: 'Audio picks.', path: '/picks/audio' }, site)
  assert.equal(empty.mainEntity, undefined)
})

test('breadcrumbs are ordered and absolute', () => {
  const data = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Picks', path: '/picks' },
    { name: 'Forest Kettle', path: '/shop/forest-kettle' },
  ], site)
  assert.equal(data['@type'], 'BreadcrumbList')
  assert.deepEqual(data.itemListElement.map((item) => item.position), [1, 2, 3])
  assert.equal(data.itemListElement[2].item, `${site}/shop/forest-kettle`)
})

test('site identity JSON-LD points at the public origin', () => {
  const organization = organizationJsonLd(site)
  assert.equal(organization['@type'], 'Organization')
  assert.equal(organization.url, site)
  assert.equal(organization.logo, `${site}/brand/venus-mark.png`)

  const website = webSiteJsonLd(site)
  assert.equal(website['@type'], 'WebSite')
  assert.equal(website.url, site)
  assert.equal(website.potentialAction.target.urlTemplate, `${site}/picks?q={search_term_string}`)
})
