import { buildJournalFeed } from '@/lib/feed'
import { readPublishedStories } from '@/lib/journal-server'
import { getSiteUrl } from '@/lib/site'

/** Alias of /feed.xml for readers that expect the conventional RSS path. */
export const revalidate = 300

export async function GET() {
  const origin = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).origin
  const stories = await readPublishedStories()
  return new Response(buildJournalFeed({ stories, siteUrl: origin, feedUrl: `${origin}/rss.xml` }), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
