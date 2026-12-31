const test=require('node:test')
const assert=require('node:assert/strict')
const {wardOf,branch,offers}=require('../scraper/catalog.cjs')
test('all 168 HCMC locations resolve uniquely',()=>{
 for(const [id,name] of Object.entries(require('../src/lib/locations.json').find(p=>p.id===79).wards))
    assert.equal(wardOf('12 Đường A, '+name+', TP.HCM')?.id,id)
 assert.equal(wardOf('81 Song Hành, Phường An Phú, Thành phố Thủ Đức, Hồ Chí Minh'),undefined)
 assert.equal(wardOf('Bến Thành, Quận 1'),undefined)
 assert.equal(wardOf('Phường Bến Thành Đông, TP.HCM'),undefined)
})
test('same branch across providers, distinct street numbers',()=>{
 const a=branch('CoCo Ichibanya - Bến Thành','254-256 Lê Thánh Tôn, P. Bến Thành, Quận 1, TP. HCM')
 assert.equal(a,branch('CoCo Ichibanya - Lê Thánh Tôn','Lầu 5-6, 254-256 Lê Thánh Tôn phường Bến Thành quận 1, TPHCM'))
 assert.notEqual(a,branch('CoCo Ichibanya','255 Lê Thánh Tôn, Phường Bến Thành'))
})
test('Shopee menu ignores sold out dishes',()=>{
 assert.deepEqual(offers('shopee',{reply:{menu_infos:[{dishes:[{name:'A',price:{value:34000}},{name:'B',is_available:false,price:{value:50000}}]}]}}),[['A',34000]])
})
test('Grab menu uses VND only',()=>{
 assert.deepEqual(offers('grab',{menu:{categories:[{items:[{name:'C',priceInMinorUnit:35000}]}]},currency:{code:'VND',exponent:0}}),[['C',35000]])
})
