import type { JournalArticle } from './journal-data'

/**
 * RSS 2.0 rendering for the Journal. Pure string building so it can be unit
 * tested without Next; both /feed.xml and /rss.xml serve the same document.
 */

const XML_INVALID = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g

export function escapeXml(value: string): string {
  return value
    .replace(XML_INVALID, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildJournalFeed({
  stories,
  siteUrl,
  feedUrl,
}: {
  stories: JournalArticle[]
  siteUrl: string
  feedUrl: string
}): string {
  const journalUrl = new URL('/journal', siteUrl).toString()
  const latest = stories.reduce<string | null>((newest, story) => {
    const date = story.updated_at ?? story.published_at ?? null
    if (!date) return newest
    return !newest || new Date(date) > new Date(newest) ? date : newest
  }, null)

  const items = stories.map((story) => {
    const url = new URL(`/journal/${story.slug}`, siteUrl).toString()
    const lines = [
      '    <item>',
      `      <title>${escapeXml(story.title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <description>${escapeXml(story.excerpt)}</description>`,
      `      <category>${escapeXml(story.categoryLabel)}</category>`,
    ]
    if (story.author) lines.push(`      <dc:creator>${escapeXml(story.author)}</dc:creator>`)
    if (story.published_at) lines.push(`      <pubDate>${new Date(story.published_at).toUTCString()}</pubDate>`)
    lines.push('    </item>')
    return lines.join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    '    <title>The Vesna Journal</title>',
    `    <link>${escapeXml(journalUrl)}</link>`,
    '    <description>Notes on useful objects, thoughtful spaces, and choosing with care.</description>',
    '    <language>en</language>',
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...(latest ? [`    <lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>`] : []),
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
