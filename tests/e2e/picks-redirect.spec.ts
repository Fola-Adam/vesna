import { test, expect } from '@playwright/test'

// The /picks?category= form is a 308 to the hub only while the category is the
// sole filter. These requests go through the real proxy matcher, so a matcher
// or proxy regression fails here even though the pages themselves stay 200.
const cases = [
  { path: '/picks?category=audio', status: 308, location: '/picks/audio' },
  { path: '/picks?category=tech&_rsc=abc123', status: 308, location: '/picks/tech' },
  { path: '/picks?category=audio&q=x', status: 200 },
  { path: '/picks?category=audio&maxPrice=50', status: 200 },
  { path: '/picks?category=audio&sort=new', status: 200 },
  { path: '/picks?category=nope', status: 200 },
  { path: '/picks/audio', status: 200 },
]

for (const { path, status, location } of cases) {
  test(`${path} responds ${status}`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status()).toBe(status)
    if (location) expect(new URL(response.headers().location, 'http://127.0.0.1').pathname).toBe(location)
  })
}
