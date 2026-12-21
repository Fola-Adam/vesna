import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

// picks-redirect.ts imports ./categories (type-free), so both transpile standalone.
const directory = mkdtempSync(join(tmpdir(), 'vesna-picks-redirect-'))
for (const name of ['categories', 'picks-redirect']) {
  writeFileSync(join(directory, `${name}.js`), ts.transpileModule(
    readFileSync(new URL(`../../lib/${name}.ts`, import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } },
  ).outputText)
}
const { picksCategoryRedirectTarget } = createRequire(import.meta.url)(join(directory, 'picks-redirect.js'))
after(() => rmSync(directory, { recursive: true, force: true }))

const target = (path) => {
  const url = new URL(path, 'https://vesna.example')
  return picksCategoryRedirectTarget(url.pathname, url.searchParams)
}

test('a sole category redirects to its hub, canonicalised', () => {
  assert.equal(target('/picks?category=audio'), '/picks/audio')
  assert.equal(target('/picks?category=Audio'), '/picks/audio')
  assert.equal(target('/picks?category=%20workspace%20'), '/picks/workspace')
})

test("Next's _rsc cache-buster does not count as a filter", () => {
  assert.equal(target('/picks?category=tech&_rsc=abc123'), '/picks/tech')
})

test('any real filter alongside the category keeps the browser page', () => {
  for (const query of ['q=x', 'maxPrice=50', 'sort=new', 'saved=1', 'collection=desk', 'category=audio']) {
    assert.equal(target(`/picks?category=audio&${query}`), null, query)
  }
})

test('unknown categories, duplicate keys and other paths do not redirect', () => {
  assert.equal(target('/picks?category=nope'), null)
  assert.equal(target('/picks?category='), null)
  assert.equal(target('/picks?category=audio&category=tech'), null)
  assert.equal(target('/picks'), null)
  assert.equal(target('/picks/audio'), null)
  assert.equal(target('/shortlist?category=audio'), null)
})
