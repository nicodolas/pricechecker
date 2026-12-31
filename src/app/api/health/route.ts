import { NextResponse } from 'next/server'
import { getDb } from '@/db'
import { sql } from 'drizzle-orm'
import { getRedis } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks: Record<string, string> = { redis: 'disabled' }
  let data: { restaurants: number; dishes: number; latestScrape: string | null } | undefined
  try {
    const rows = await getDb().execute(sql`
      select
        (select count(*)::int from restaurants where is_active = true) as restaurants,
        (select count(*)::int from dishes where is_available = true) as dishes,
        (select max(last_scraped_at)::text from dishes) as latest_scrape
    `)
    const result = rows as unknown as {
      rows?: Array<{ restaurants?: number; dishes?: number; latest_scrape?: string | null }>
    }
    const row = result.rows?.[0]
    data = {
      restaurants: row?.restaurants ?? 0,
      dishes: row?.dishes ?? 0,
      latestScrape: row?.latest_scrape ?? null,
    }
    checks.database = 'ok'
  } catch {
    checks.database = 'error'
  }

  const redis = process.env.DATABASE_URL ? getRedis() : null
  if (redis) {
    try {
      await redis.ping()
      checks.redis = 'ok'
    } catch {
      checks.redis = 'error'
    }
  }

  const healthy = checks.database === 'ok'
  return NextResponse.json(
    { status: healthy ? 'ok' : 'degraded', checks, data, timestamp: new Date().toISOString() },
    { status: healthy ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
