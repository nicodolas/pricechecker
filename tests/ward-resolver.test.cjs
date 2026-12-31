const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')

test('Python scraper writes ward_code instead of relying only on legacy district_id', () => {
  const source = fs.readFileSync('scraper/base_worker.py', 'utf8')
  assert.match(source, /resolve_ward_code\(dish\.address\)/)
  assert.match(source, /ward_code, address/)
})
