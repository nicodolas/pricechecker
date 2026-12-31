const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')

test('food suggestions have unique slugs and usable search queries', () => {
  const source = fs.readFileSync('src/lib/suggestions.ts', 'utf8')
  const entries = [...source.matchAll(/slug: '([^']+)', label: '([^']+)', query: '([^']+)'/g)]
  assert.equal(entries.length, 8)
  assert.equal(new Set(entries.map(([, slug]) => slug)).size, entries.length)
  assert.ok(entries.every(([, , query]) => query.trim().length > 0))
})
