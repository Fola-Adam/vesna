import { ImageResponse } from 'next/og'

export const alt = 'Vesna — curated objects with purpose'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Brand share card for every page that does not provide its own OG image. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#f1ece2',
          color: '#292720',
          padding: '72px 80px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: '0.32em', color: '#1b5a45' }}>CURATED LIVING</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 168, letterSpacing: '0.14em', color: '#1b5a45', lineHeight: 1 }}>VESNA</div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 44, color: '#292720' }}>Curated objects with purpose.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', width: 64, height: 4, background: '#c3aa7b' }} />
          <div style={{ display: 'flex', fontSize: 26, color: '#5f5b50' }}>Selected by Victory Ebenezer</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
