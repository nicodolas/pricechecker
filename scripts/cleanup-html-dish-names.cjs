const { neon } = require('@neondatabase/serverless')

async function main() {
    const sql = neon(process.env.DATABASE_URL)
    const rows = await sql`select id, name, image_url from dishes where name like '<img %'`
    let cleaned = 0
    for (const row of rows) {
        const name = row.name.match(/alt="([^"]+)"/)?.[1]?.trim()
        const rawImage = row.name.match(/src="([^"]+)"/)?.[1]
        if (!name) continue
        const image = row.image_url || (rawImage ? (rawImage.startsWith('//') ? `https:${rawImage}` : rawImage) : null)
        const duplicate = await sql`select id from dishes where restaurant_id = (select restaurant_id from dishes where id=${row.id}) and name=${name} and id <> ${row.id} limit 1`
        if (duplicate.length) {
            await sql`update dishes set image_url=coalesce(${image}, image_url) where id=${duplicate[0].id}`
            await sql`delete from price_history where dish_id=${row.id}`
            await sql`delete from dishes where id=${row.id}`
        } else {
            await sql`update dishes set name=${name}, image_url=coalesce(${image}, image_url) where id=${row.id}`
        }
        cleaned++
    }
    console.log(`Cleaned ${cleaned}/${rows.length} HTML dish names`)
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
