import { NextResponse } from 'next/server'
import { getDb } from '@/db'
import { sql } from 'drizzle-orm'
import { getRedis } from '@/lib/redis'

export const dynamic = 'force-dynamic'

export async function GET() {
  const checks: Record<string, string> = { redis: 'disabled' }
  try {
    await getDb().execute(sql`select 1`)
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
    { status: healthy ? 'ok' : 'degraded', checks, timestamp: new Date().toISOString() },
    { status: healthy ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
