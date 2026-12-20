import { ImageResponse } from 'next/og'
import { readPublishedStories } from '@/lib/journal-server'

export const alt = 'A story from the Vesna Journal'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 300

/** Article share card; falls back to the Journal masthead when a lookup fails. */
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = (await readPublishedStories()).find((story) => story.slug === slug)
  const title = article?.title ?? 'The Vesna Journal'
  const shortTitle = title.length > 110 ? `${title.slice(0, 107).trimEnd()}…` : title
  const fontSize = shortTitle.length > 70 ? 46 : shortTitle.length > 40 ? 56 : 64

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#1b5a45',
          color: '#f1ece2',
          padding: '72px 80px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, letterSpacing: '0.3em', color: '#c3aa7b' }}>
          <div style={{ display: 'flex' }}>THE VESNA JOURNAL</div>
          <div style={{ display: 'flex' }}>{article?.categoryLabel?.toUpperCase() ?? ''}</div>
        </div>
        <div style={{ display: 'flex', fontSize, lineHeight: 1.2 }}>{shortTitle}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', width: 64, height: 4, background: '#c3aa7b' }} />
          <div style={{ display: 'flex', fontSize: 26, color: '#d8d2c4' }}>{article ? `By ${article.author || 'Vesna'}` : 'Curated Living'}</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
