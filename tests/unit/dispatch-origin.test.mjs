import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeDispatchOrigin, resolveDispatchOrigin } from '../../lib/dispatch-origin.mjs'

const netlify = { URL: 'https://vesna.example', DEPLOY_PRIME_URL: 'https://deploy-preview-3--vesna.example' }
const vercel = { VERCEL_PROJECT_PRODUCTION_URL: 'vesna-seven.vercel.app' }

test('origin resolution prefers the explicit override, then Netlify, then Vercel, then the public site URL', () => {
  assert.equal(resolveDispatchOrigin({ ...netlify, ...vercel, DISPATCH_SITE_URL: 'https://dispatch.example' }), 'https://dispatch.example')
  assert.equal(resolveDispatchOrigin({ ...netlify, ...vercel }), 'https://deploy-preview-3--vesna.example')
  assert.equal(resolveDispatchOrigin({ URL: 'https://vesna.example', ...vercel }), 'https://vesna.example')
  assert.equal(resolveDispatchOrigin(vercel), 'https://vesna-seven.vercel.app')
  assert.equal(resolveDispatchOrigin({ ...vercel, NEXT_PUBLIC_SITE_URL: 'https://public.example' }), 'https://vesna-seven.vercel.app')
  assert.equal(resolveDispatchOrigin({ NEXT_PUBLIC_SITE_URL: 'https://public.example' }), 'https://public.example')
  assert.equal(resolveDispatchOrigin({}), null)
})

test('a Vercel production domain without a scheme still resolves as HTTPS', () => {
  assert.equal(resolveDispatchOrigin({ VERCEL_PROJECT_PRODUCTION_URL: 'vesna-seven.vercel.app' }), 'https://vesna-seven.vercel.app')
})

test('normalization strips trailing slashes and paths and rejects unparseable or insecure origins', () => {
  assert.equal(normalizeDispatchOrigin('https://vesna.example/'), 'https://vesna.example')
  assert.equal(normalizeDispatchOrigin('https://vesna.example/path?q=1#top'), 'https://vesna.example')
  assert.equal(normalizeDispatchOrigin('  vesna.example  '), 'https://vesna.example')
  assert.equal(normalizeDispatchOrigin('http://localhost:3000'), 'http://localhost:3000')
  assert.equal(normalizeDispatchOrigin('http://vesna.example'), null)
  assert.equal(normalizeDispatchOrigin('javascript:alert(1)'), null)
  assert.equal(normalizeDispatchOrigin('not a url'), null)
  assert.equal(normalizeDispatchOrigin(''), null)
  assert.equal(normalizeDispatchOrigin(undefined), null)
})
