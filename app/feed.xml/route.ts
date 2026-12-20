import { buildJournalFeed } from '@/lib/feed'
import { readPublishedStories } from '@/lib/journal-server'
import { getSiteUrl } from '@/lib/site'

/** Cached like the Journal pages; a Supabase outage yields an empty valid feed. */
export const revalidate = 300

export async function GET() {
  const origin = (getSiteUrl() ?? new URL('https://vesna-seven.vercel.app')).origin
  const stories = await readPublishedStories()
  return new Response(buildJournalFeed({ stories, siteUrl: origin, feedUrl: `${origin}/feed.xml` }), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
