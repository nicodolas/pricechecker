// Import a verified menu export from any delivery source.
// Usage: node scraper/import-menu.cjs path/to/menu.json
const fs = require('node:fs/promises')
const { save } = require('./menu.cjs')

function validate(payload) {
    if (!payload || typeof payload !== 'object') throw Error('Menu payload must be an object')
    const source = String(payload.source || '').trim().toLowerCase()
    const restaurant = payload.restaurant || {}
    const items = Array.isArray(payload.items) ? payload.items : []
    if (!/^[a-z0-9_-]{2,40}$/.test(source)) throw Error('Invalid source id')
    if (!restaurant.name || !restaurant.address || !restaurant.url) throw Error('Restaurant name, address and url are required')
    const cleanItems = items
        .map(item => [String(item?.name || '').trim(), Number(item?.price), item?.originalPrice == null ? null : Number(item.originalPrice)])
        .filter(([name, price]) => name && Number.isSafeInteger(price) && price > 0)
        .map(([name, price, originalPrice]) => [name, price, Number.isSafeInteger(originalPrice) && originalPrice > price ? originalPrice : null])
    if (!cleanItems.length) throw Error('No valid menu items')
    return { source, restaurant, items: cleanItems }
}

async function main(file) {
    if (!file) throw Error('Usage: node scraper/import-menu.cjs path/to/menu.json')
    const payload = validate(JSON.parse(await fs.readFile(file, 'utf8')))
    await save(payload.source, payload.restaurant.url, payload.restaurant.name, payload.restaurant.address, payload.items)
    console.log(`Imported ${payload.items.length} verified items from ${payload.source}`)
}

module.exports = { validate }
if (require.main === module) main(process.argv[2]).catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
