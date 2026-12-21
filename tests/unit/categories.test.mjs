import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

// categories.ts only has a type-only import, so it transpiles standalone.
const directory = mkdtempSync(join(tmpdir(), 'vesna-categories-'))
writeFileSync(join(directory, 'categories.js'), ts.transpileModule(
  readFileSync(new URL('../../lib/categories.ts', import.meta.url), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } },
).outputText)
const { PICKS_CATEGORIES, categorySlug, getPicksCategory, relatedStories, storyMatchesCategory } = createRequire(import.meta.url)(join(directory, 'categories.js'))
after(() => rmSync(directory, { recursive: true, force: true }))

const story = (overrides) => ({
  slug: 'a-story', title: 'A story', category: 'objects', categoryLabel: 'Objects & use',
  excerpt: '', image: '', readTime: '2 min read', sections: [], ...overrides,
})

test('the six hub slugs are unique and cover the seeded catalog categories', () => {
  const slugs = PICKS_CATEGORIES.map((category) => category.slug)
  assert.deepEqual(slugs.sort(), ['audio', 'home', 'lifestyle', 'tech', 'travel', 'workspace'])
  assert.equal(new Set(slugs).size, slugs.length)
})

test('category lookup tolerates display-name casing and padding', () => {
  assert.equal(categorySlug(' Workspace '), 'workspace')
  assert.equal(getPicksCategory('Audio')?.name, 'Audio')
  assert.equal(getPicksCategory(' unknown '), undefined)
})

test('stories relate on whole words, not fragments', () => {
  const workspace = getPicksCategory('workspace')
  assert.equal(storyMatchesCategory(story({ title: 'A considered desk setup' }), workspace), true)
  assert.equal(storyMatchesCategory(story({ title: 'Technically speaking' }), getPicksCategory('tech')), false)
  assert.equal(storyMatchesCategory(story({ excerpt: 'Everyday routines' }), getPicksCategory('lifestyle')), true)
})

test('related stories keep order, hide when empty, and respect the limit', () => {
  const home = getPicksCategory('home')
  const matching = [
    story({ slug: 'one', title: 'A room is shaped by what you keep' }),
    story({ slug: 'two', title: 'The kitchen table' }),
    story({ slug: 'three', title: 'A home office' }),
    story({ slug: 'four', title: 'Another room' }),
  ]
  const unrelated = story({ slug: 'five', title: 'Trail notes' })
  assert.deepEqual(relatedStories(home, [...matching, unrelated]).map((item) => item.slug), ['one', 'two', 'three'])
  assert.deepEqual(relatedStories(home, [unrelated]), [])
})
