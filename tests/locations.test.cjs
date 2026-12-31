const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const data=fs.existsSync('src/lib/locations.json')?require('../src/lib/locations.json'):[]
test('34 provinces, 3321 distinct wards',()=>{
 assert.equal(new Set(data.map(p=>p.id)).size,34)
 assert.equal(new Set(data.flatMap(p=>Object.keys(p.wards))).size,3321)
 assert.ok(data.every(p=>Object.keys(p.wards).length))
})
test('Hanoi and HCMC have distinct wards',()=>{
 assert.ok(Object.values(data.find(p=>p.id===1)?.wards||{}).includes('Phường Hoàn Kiếm'))
 assert.ok(Object.values(data.find(p=>p.id===79)?.wards||{}).includes('Phường Bến Thành'))
})
