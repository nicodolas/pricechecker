import {getDb, dishes, restaurants, districts, provinces} from '@/db'
import locations from '@/lib/locations.json'
import {getRedis} from '@/lib/redis'
import {or,isNull,and,eq,ilike,inArray,sql,desc} from 'drizzle-orm'
import type {DishComparison, AppPrice, AppName, SearchResult} from '@/lib/types'

export async function GET(req:Request) {
    const params = new URL(req.url).searchParams
    const query = params.get('q')?.trim().normalize()
    const id = params.get('wardId') || ''
    const province = locations.find(p=>Object.hasOwn(p.wards,id))
    if (!province || !query || query.length>100 || /[%_\\\x00]/.test(query))
        return Response.json({error:'Kiểm tra tên món và khu vực'}, {status:400})
    const ward = Object.entries(province.wards).find(([code])=>code===id)?.[1]
    if (!ward) return Response.json({error:'Phường không hợp lệ'}, {status:400})
    const key = 'ward:v2:'+id+':'+query
    try {
        const cached = await getRedis()?.get<SearchResult>(key)
        if (cached) return Response.json(cached)
    } catch { console.warn('Cache unavailable') }
    try {
        const rows = await getDb().select({dishes,restaurants}).from(dishes)
            .innerJoin(restaurants,eq(dishes.restaurantId,restaurants.id))
            .leftJoin(districts,eq(restaurants.districtId,districts.id))
            .leftJoin(provinces,eq(districts.provinceId,provinces.id))
            .where(and(
                or(eq(restaurants.wardCode,id),and(isNull(restaurants.wardCode),ilike(provinces.name,'%'+province.name),
                sql`lower(${ward}) = ANY(regexp_split_to_array(lower(trim(${restaurants.address})), '[[:space:]]*,[[:space:]]*'))`)),
                eq(restaurants.isActive,true),eq(dishes.isAvailable,true),
                inArray(restaurants.app,['grab','shopee','be']),
                ilike(dishes.name,'%'+query+'%')
            )).orderBy(desc(dishes.lastScrapedAt),dishes.id).limit(100)
        const result:SearchResult = {
            query, provinceName:province.name, districtName:ward, generatedAt:new Date().toISOString(),
            dishes:buildComparisons(rows.map(r=>r.dishes),Object.fromEntries(rows.map(r=>[r.restaurants.id,r.restaurants])))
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

        const key = JSON.stringify([restaurant.branchKey || restaurant.id,dish.name.normalize().trim().toLowerCase()])
        const app = restaurant.app as AppName
        const lastScraped = dish.lastScrapedAt ? new Date(dish.lastScrapedAt) : null
        const isStale = lastScraped ? now.getTime() - lastScraped.getTime() > FIFTEEN_MIN : true

        const price: AppPrice = {
            app,
            appLabel: app === 'grab' ? 'GrabFood' : app === 'shopee' ? 'ShopeeFood' : 'beFood',
            price: dish.price,
            originalPrice: dish.originalPrice,
            dishName: dish.name,
            deepLink: dish.deepLink,
            lastScrapedAt: dish.lastScrapedAt?.toISOString?.() || null,
            isStale,
        }

        if (grouped.has(key)) {
            if (!grouped.get(key)!.prices.some(p=>p.app===app)) grouped.get(key)!.prices.push(price)
        } else {
            grouped.set(key, {
                canonicalName: dish.name,
                restaurantName: restaurant.name,
                restaurantAddress: restaurant.address,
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
