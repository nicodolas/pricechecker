import { Redis } from '@upstash/redis'
import { getEnv, hasRedisConfig } from './env'

let client: Redis | null | undefined
export function getRedis(): Redis | null {
    if (client !== undefined) return client
    if (!hasRedisConfig()) return (client = null)
    const env = getEnv()
    return (client = new Redis({ url: env.UPSTASH_REDIS_REST_URL!, token: env.UPSTASH_REDIS_REST_TOKEN! }))
}

// TTL 30 phút
export const CACHE_TTL = 60 * 30

// Key patterns
export const cacheKeys = {
    // Giá theo quận + tên món
    searchResults: (districtId: number, query: string) =>
        `search:v2:${districtId}:${encodeURIComponent(query.toLowerCase().trim())}`,

    // Danh sách quận theo tỉnh
    districts: (provinceId: number) =>
        `districts:${provinceId}`,

    // Danh sách tỉnh
    provinces: () => `provinces:all`,

    // Scraper status của app theo quận
    scraperStatus: (app: string, districtId: number) =>
        `scraper:status:${app}:${districtId}`,
}
