const test = require('node:test')
const assert = require('node:assert/strict')
const { parseMenu } = require('../scraper/lotus.cjs')

test('parses verified Lotus menu names and VND prices', () => {
  const html = '<div class="pro-loop"><a class="btn-addcart" data-link="/products/a">Cà-ri A</a><span class="pro-loop-price">132,300₫</span></div>'
  assert.deepEqual(parseMenu(html), [['Cà-ri A', 132300, null, null]])
})
