const test = require('node:test')
const assert = require('node:assert/strict')
const { validate } = require('../scraper/import-menu.cjs')

test('normalizes verified menus from arbitrary sources', () => {
  const result = validate({
    source: 'iLoka',
    restaurant: { name: 'Quán A', address: '12 Đường A, Phường Bến Thành, TP.HCM', url: 'https://example.test/menu' },
    items: [{ name: ' Món A ', price: 45000, originalPrice: 50000 }, { name: 'Hết hàng', price: 0 }],
  })
  assert.equal(result.source, 'iloka')
  assert.deepEqual(result.items, [['Món A', 45000, 50000]])
})

test('rejects unverified imports without restaurant identity', () => {
  assert.throws(() => validate({ source: 'iloka', restaurant: {}, items: [] }), /required|valid menu/i)
})
