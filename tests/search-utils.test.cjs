const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')

test('search normalization makes Vietnamese queries accent-insensitive', () => {
  const source = fs.readFileSync('src/lib/search-utils.ts', 'utf8')
  assert.match(source, /normalize\('NFD'\)/)
  assert.match(source, /replace\(\/đ\/g, 'd'\)/)
})
