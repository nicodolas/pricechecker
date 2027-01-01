import {getDb, dishes, restaurants, districts, provinces} from '@/db'
import locations from '@/lib/locations.json'
import {getRedis} from '@/lib/redis'
import {or,isNull,and,eq,ilike,sql,desc} from 'drizzle-orm'
import type {DishComparison, AppPrice, AppName, SearchResult} from '@/lib/types'
import { sourceConfig } from '@/lib/sources'
import { comparisonDishKey, normalizeSearchText } from '@/lib/search-utils'

const RATE_LIMIT = 30
const BLOCK_SECONDS = 15 * 60

async function enforceRateLimit(request: Request) {
    const redis = getRedis()
    if (!redis) return null
    // Prefer platform-controlled headers. A client can spoof x-forwarded-for.
    const platformIp = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-real-ip')
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const ip = platformIp?.trim() || forwarded || 'unknown'
    const blockKey = `search:v2:block:${ip}`
    if (await redis.get(blockKey)) return Response.json({ error: 'Bạn tìm kiếm quá nhanh. Thử lại sau 15 phút.' }, { status: 429, headers: { 'Retry-After': String(BLOCK_SECONDS) } })
    const countKey = `search:v2:rate:${ip}`
    const count = await redis.incr(countKey)
    if (count === 1) await redis.expire(countKey, 60)
    if (count > RATE_LIMIT) {
        await redis.set(blockKey, '1', { ex: BLOCK_SECONDS })
        return Response.json({ error: 'Bạn tìm kiếm quá nhanh. Thử lại sau 15 phút.' }, { status: 429, headers: { 'Retry-After': String(BLOCK_SECONDS) } })
    }
    return null
}

export async function GET(req:Request) {
    const params = new URL(req.url).searchParams
    const rawQuery = params.get('q')?.trim().normalize()
    const query = rawQuery ? normalizeSearchText(rawQuery) : ''
    const id = params.get('wardId') || ''
    const province = id ? locations.find(p=>Object.hasOwn(p.wards,id)) : undefined
    if (!query || query.length>100 || /[%_\\\x00]/.test(query))
        return Response.json({error:'Nhập tên món ăn hợp lệ'}, {status:400})
    try {
        const limited = await enforceRateLimit(req)
        if (limited) return limited
    } catch { console.warn('Rate limit unavailable') }
    if (id && !province) return Response.json({error:'Khu vực không hợp lệ'}, {status:400})
    const ward = province ? Object.entries(province.wards).find(([code])=>code===id)?.[1] : undefined
    const key = 'search:v3:'+id+':'+query
    try {
        const cached = await getRedis()?.get<SearchResult>(key)
        if (cached) return Response.json(cached)
    } catch { console.warn('Cache unavailable') }
    try {
        const locationFilter = id && province && ward
            ? or(eq(restaurants.wardCode,id),and(isNull(restaurants.wardCode),ilike(provinces.name,'%'+province.name),
                sql`lower(${ward}) = ANY(regexp_split_to_array(lower(trim(${restaurants.address})), '[[:space:]]*,[[:space:]]*'))`))
            : undefined
        const rows = await getDb().select({dishes,restaurants}).from(dishes)
            .innerJoin(restaurants,eq(dishes.restaurantId,restaurants.id))
            .leftJoin(districts,eq(restaurants.districtId,districts.id))
            .leftJoin(provinces,eq(districts.provinceId,provinces.id))
            .where(and(
                locationFilter,
                eq(restaurants.isActive,true),eq(dishes.isAvailable,true),
                sql`unaccent(lower(${dishes.name})) LIKE ${'%' + query + '%'}`
            )).orderBy(desc(dishes.lastScrapedAt),dishes.id).limit(100)
        const result:SearchResult = {
            query, provinceName:province?.name || 'Việt Nam', districtName:ward || 'Tất cả khu vực', generatedAt:new Date().toISOString(),
            dishes:buildComparisons(rows.map(r=>r.dishes),Object.fromEntries(rows.map(r=>[r.restaurants.id,r.restaurants])))
                .sort((a, b) => b.prices.length - a.prices.length)
        }
        try { await getRedis()?.set(key,result,{ex:60}) } catch { console.warn('Cache write failed') }
        return Response.json(result)
    } catch {
        return Response.json({error:'Không tải được giá'}, {status:503})
    }
}

function buildComparisons(dishList: any[], restaurantMap: Record<string, any>): DishComparison[] {
    const now = new Date()
    const FIFTEEN_MIN = 15 * 60 * 1000
    const grouped = new Map<string, DishComparison>()

    for (const dish of dishList) {
        const restaurant = restaurantMap[dish.restaurantId]
        if (!restaurant) continue

        const key = JSON.stringify([restaurant.branchKey || restaurant.id, comparisonDishKey(dish.name)])
        const app = restaurant.app as AppName
        const lastScraped = dish.lastScrapedAt ? new Date(dish.lastScrapedAt) : null
        const isStale = lastScraped ? now.getTime() - lastScraped.getTime() > FIFTEEN_MIN : true

        const price: AppPrice = {
            app,
            appLabel: sourceConfig(app).label,
            price: dish.price,
            originalPrice: dish.originalPrice,
            dishName: dish.name,
            deepLink: safeHttpUrl(dish.deepLink),
            imageUrl: safeHttpUrl(dish.imageUrl),
            lastScrapedAt: dish.lastScrapedAt?.toISOString?.() || null,
            isStale,
        }

        if (grouped.has(key)) {
            if (!grouped.get(key)!.prices.some(p=>p.app===app)) grouped.get(key)!.prices.push(price)
        } else {
            grouped.set(key, {
                canonicalName: dish.name,
                restaurantName: restaurant.name,
                restaurantAddress: displayAddress(restaurant.address),
                prices: [price],
                cheapestApp: null,
                mappingStatus: 'confirmed',
            })
        }
    }

    for (const comparison of Array.from(grouped.values())) {
        const validPrices = comparison.prices.filter((p: AppPrice) => p.price !== null && !p.isStale)
        if (new Set(validPrices.map(p=>p.app)).size > 1) {
            const min = Math.min(...validPrices.map((p: AppPrice) => p.price!))
            comparison.cheapestApp = validPrices.find((p: AppPrice) => p.price === min)?.app || null
        }
    }

    return Array.from(grouped.values())
}

function safeHttpUrl(value: unknown): string | null {
    if (typeof value !== 'string' || !value.trim()) return null
    try {
        const url = new URL(value.trim(), 'https://invalid.local')
        if (url.origin === 'https://invalid.local' && !/^https?:\/\//i.test(value.trim())) return null
        return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null
    } catch {
        return null
    }
}

function displayAddress(address: string | null) {
    if (!address) return undefined
    return address
        .replace(/,\s*(quận|huyện|thành phố thủ đức)\s+[^,]+/gi, '')
        .replace(/,\s*(TP\.?\s*HCM|TP\.?\s*Hồ Chí Minh|Thành phố Hồ Chí Minh)\s*$/i, ', Hồ Chí Minh')
        .replace(/\s*,\s*,/g, ',')
        .trim()
}
