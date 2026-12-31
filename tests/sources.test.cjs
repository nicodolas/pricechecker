const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')

test('source registry includes major and local food platforms', () => {
  const source = fs.readFileSync('src/lib/sources.ts', 'utf8')
  for (const id of ['grab', 'shopee', 'be', 'xanhsm', 'iloka', 'hoatoc247', 'lotus']) {
    assert.match(source, new RegExp("id: '" + id + "'"))
  }
})
