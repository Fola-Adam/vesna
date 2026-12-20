import 'server-only'
import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import { articleFromRecord, STORY_FIELDS, type JournalRecord } from './journal-publishing'

/**
 * Published journal stories, newest first. Memoized per request.
 *
 * Read failures degrade to an empty list (matching lib/data.ts) so a paused or
 * unreachable Supabase project never takes down the homepage or the Journal
 * shell. The failure is still logged for operators; this is not a silent catch.
 */
export const readPublishedStories = cache(async (signal?: AbortSignal) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    console.error('[journal] Missing Supabase public environment variables; showing no stories.')
    return []
  }
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    let query = client.from('journal_articles').select(STORY_FIELDS).eq('status', 'published').order('published_at', { ascending: false })
    if (signal) query = query.limit(20).abortSignal(signal)
    const { data, error } = await query
    if (error) throw error
    return (data as JournalRecord[]).map(articleFromRecord)
  } catch (e) {
    console.error('[journal] readPublishedStories failed:', (e as Error).message)
    return []
  }
})
