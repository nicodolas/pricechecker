type ServerEnv = { DATABASE_URL: string; UPSTASH_REDIS_REST_URL?: string; UPSTASH_REDIS_REST_TOKEN?: string }
let cached: ServerEnv | undefined
export function getEnv(): ServerEnv {
  if (cached) return cached
  const DATABASE_URL = process.env.DATABASE_URL?.trim()
  if (!DATABASE_URL) throw new Error('DATABASE_URL is not configured')
  return (cached = { DATABASE_URL, UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL?.trim(), UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN?.trim() })
}
export function hasRedisConfig() { const e = getEnv(); return Boolean(e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN) }
