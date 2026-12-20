import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildJournalFeed, escapeXml } from '../../lib/feed.ts'

const site = 'https://vesna-seven.vercel.app'

const stories = [
  {
    slug: 'a-better-question', title: 'A better question than “Is it trending?”', category: 'curator', categoryLabel: 'Curator’s notes',
    excerpt: 'Ask what an object will make easier & more useful.', image: '/vesna-imgs/curated-novels.webp', readTime: '2 min read',
    author: 'Victory Ebenezer', published_at: '2026-10-02T09:30:00.000Z', updated_at: '2026-10-03T10:00:00.000Z', sections: [],
  },
  {
    slug: 'what-a-useful-object-earns', title: 'What a useful object has to earn', category: 'objects', categoryLabel: 'Objects & use',
    excerpt: 'Good design is more than a silhouette.', image: '/vesna-imgs/premium-fountain-pen.webp', readTime: '2 min read',
    author: 'Victory Ebenezer', published_at: '2026-09-14T08:00:00.000Z', updated_at: '2026-09-14T08:00:00.000Z', sections: [],
  },
]

test('XML text is escaped and invalid control characters are dropped', () => {
  assert.equal(escapeXml(`A & B <C> "D" 'E'`), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;')
  assert.equal(escapeXml('keep\x00drop\u0007'), 'keepdrop')
})

test('feed is RSS 2.0 with absolute item links and dates', () => {
  const xml = buildJournalFeed({ stories, siteUrl: site, feedUrl: `${site}/feed.xml` })
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/)
  assert.match(xml, /<rss version="2\.0"/)
  assert.match(xml, /<title>The Vesna Journal<\/title>/)
  assert.match(xml, /<atom:link href="https:\/\/vesna-seven\.vercel\.app\/feed\.xml" rel="self" type="application\/rss\+xml" \/>/)
  assert.match(xml, /<link>https:\/\/vesna-seven\.vercel\.app\/journal\/a-better-question<\/link>/)
  assert.match(xml, /<pubDate>Fri, 02 Oct 2026 09:30:00 GMT<\/pubDate>/)
  assert.match(xml, /<lastBuildDate>Sat, 03 Oct 2026 10:00:00 GMT<\/lastBuildDate>/)
  assert.match(xml, /A better question than “Is it trending\?”/)
  assert.match(xml, /Ask what an object will make easier &amp; more useful\./)
  assert.equal((xml.match(/<item>/g) ?? []).length, 2)
})

test('feed stays valid when there are no stories', () => {
  const xml = buildJournalFeed({ stories: [], siteUrl: site, feedUrl: `${site}/rss.xml` })
  assert.match(xml, /<channel>/)
  assert.doesNotMatch(xml, /<item>/)
  assert.doesNotMatch(xml, /<lastBuildDate>/)
  assert.match(xml, /<\/rss>\n$/)
})
