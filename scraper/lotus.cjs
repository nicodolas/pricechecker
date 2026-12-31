const { save } = require('./menu.cjs')

const SOURCE_URL = 'https://lotusdelivery.vn/pages/coco-ichibanya'
const RESTAURANT = {
    name: 'CoCo Ichibanya - Bến Thành',
    address: '254-256 Lê Thánh Tôn, Phường Bến Thành, Quận 1, TP.HCM',
    url: SOURCE_URL,
}

function parseMenu(html) {
    const items = []
    const pattern = /<div class="pro-loop"[\s\S]*?data-link="([^"]+)"[\s\S]*?<span class="pro-loop-price">([\s\S]*?)<\/span>/g
    for (const match of html.matchAll(pattern)) {
        const block = match[0]
        const rawName = block.match(/class="btn-addcart"[^>]*>([\s\S]*?)<\/a>/)?.[1]
        const name = rawName?.match(/alt="([^"]+)"/)?.[1] || rawName
        const image = rawName?.match(/src="([^"]+)"/)?.[1]
        const price = match[2].replace(/<[^>]+>/g, ' ').match(/[0-9][0-9.,]*\s*₫/)
        if (!name || !price) continue
        const amount = Number(price[0].replace(/[^0-9]/g, ''))
        if (Number.isSafeInteger(amount) && amount > 0) {
            const cleanName = name.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
            const imageUrl = image ? (image.startsWith('//') ? `https:${image}` : image) : null
            if (cleanName) items.push([cleanName, amount, null, imageUrl])
        }
    }
    return items
}

async function run() {
    const response = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(30000) })
    console.log(`Lotus HTTP ${response.status}`)
    if (!response.ok) throw Error(`Lotus HTTP ${response.status}`)
    const items = parseMenu(await response.text())
    console.log(`Lotus parsed ${items.length} items for ${RESTAURANT.address}`)
    if (!items.length) throw Error('Lotus menu is empty or changed')
    await save('lotus', RESTAURANT.url, RESTAURANT.name, RESTAURANT.address, items, '70101065')
    console.log(`Lotus: imported ${items.length} items`)
}

module.exports = { parseMenu }
if (require.main === module) run().catch(error => {
    console.error(error.message)
    process.exitCode = 1
})
