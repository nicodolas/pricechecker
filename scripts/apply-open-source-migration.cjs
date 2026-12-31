const { neon } = require('@neondatabase/serverless')

async function main() {
    const sql = neon(process.env.DATABASE_URL)
    await sql`CREATE EXTENSION IF NOT EXISTS unaccent`
    await sql`ALTER TABLE dishes ADD COLUMN IF NOT EXISTS original_price integer`
    await sql`ALTER TABLE restaurants DROP CONSTRAINT IF EXISTS restaurants_app_check`
    await sql`ALTER TABLE restaurants ADD CONSTRAINT restaurants_app_check CHECK (app ~ '^[a-z0-9_-]{2,40}$')`
    console.log('open-source migration applied')
}

main().catch(error => { console.error(error.message); process.exitCode = 1 })
