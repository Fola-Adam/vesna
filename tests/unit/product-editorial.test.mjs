import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

// Same setup as tests/unit/structured-data.test.mjs: transpile the TS helper to
// CommonJS in a temp directory so Node can require it directly.
const directory = mkdtempSync(join(tmpdir(), 'vesna-product-editorial-'))
const source = readFileSync(new URL('../../lib/product-editorial.ts', import.meta.url), 'utf8')
writeFileSync(join(directory, 'product-editorial.js'), ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 } }).outputText)
const { considerationNotes, firstSentence, specificationEntries, specificationRows, validSpecifications } = createRequire(import.meta.url)(join(directory, 'product-editorial.js'))
after(() => rmSync(directory, { recursive: true, force: true }))

test('specifications accept key/value lines and ignore unlabeled text', () => {
  assert.deepEqual(specificationRows(null), [])
  assert.deepEqual(specificationRows('Material: stone-washed linen\nWeight: 1.2 kg'), [
    { label: 'Material', value: 'stone-washed linen' },
    { label: 'Weight', value: '1.2 kg' },
  ])
  assert.deepEqual(specificationRows('Waterproof\nMaterial: linen'), [{ label: 'Material', value: 'linen' }])
})

test('specifications accept a JSON object', () => {
  assert.deepEqual(
    specificationEntries('{"Material":"linen","Sizes":["S","M"],"Care":{"wash":"cold","dry":"low"},"Empty":null}'),
    [
      { label: 'Material', value: 'linen' },
      { label: 'Sizes', value: 'S, M' },
      { label: 'Care', value: 'wash: cold, dry: low' },
    ],
  )
})

test('malformed JSON specifications fall back to the line parser', () => {
  assert.deepEqual(specificationEntries('{not json}\nMaterial: linen'), [{ label: 'Material', value: 'linen' }])
  assert.deepEqual(specificationEntries(null), [])
  assert.deepEqual(specificationEntries('   '), [])
})

test('the verdict is the first sentence, capped at 220 characters', () => {
  assert.equal(firstSentence(null), '')
  assert.equal(firstSentence('A quiet kettle. It boils fast.'), 'A quiet kettle.')
  assert.equal(firstSentence('No punctuation at all'), 'No punctuation at all')
  const long = `${'word '.repeat(60)}.`
  const verdict = firstSentence(long)
  assert.ok(verdict.length <= 220)
  assert.ok(verdict.endsWith('…'))
})

test('plain considerations stay one honest paragraph', () => {
  const notes = considerationNotes('It is heavy for travel.\nThe cable is short.')
  assert.deepEqual(notes.pros, [])
  assert.deepEqual(notes.cons, [])
  assert.deepEqual(notes.skipIf, [])
  assert.deepEqual(notes.rest, ['It is heavy for travel.', 'The cable is short.'])
})

test('labelled considerations split into pros, cons and skip-if lists', () => {
  const notes = considerationNotes([
    'Pros:',
    '- Fast setup',
    '- Quiet',
    'Cons - Short cable',
    'Skip if: you need a long cable',
  ].join('\n'))
  assert.deepEqual(notes.pros, ['Fast setup', 'Quiet'])
  assert.deepEqual(notes.cons, ['Short cable'])
  assert.deepEqual(notes.skipIf, ['you need a long cable'])
  assert.deepEqual(notes.rest, [])
})

test('a sentence that merely starts with "Pros" is not treated as a marker', () => {
  const notes = considerationNotes('Pros and cons aside, it is a good kettle.')
  assert.deepEqual(notes.pros, [])
  assert.deepEqual(notes.rest, ['Pros and cons aside, it is a good kettle.'])
})

test('empty considerations record nothing', () => {
  assert.deepEqual(considerationNotes(null), { pros: [], cons: [], skipIf: [], rest: [] })
  assert.deepEqual(considerationNotes('  \n '), { pros: [], cons: [], skipIf: [], rest: [] })
})

test('admin specification validation still requires Label: value lines', () => {
  assert.equal(validSpecifications('Material: linen\nWeight: 1.2 kg'), true)
  assert.equal(validSpecifications('Waterproof'), false)
})
