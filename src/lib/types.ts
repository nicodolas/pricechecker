import { sourceConfig, type SourceId } from './sources'

export type AppName = SourceId

export interface AppPrice {
    app: AppName
    appLabel: string
    price: number | null
    originalPrice?: number | null
    dishName: string
    deepLink: string | null
    imageUrl?: string | null
    lastScrapedAt: string | null
    isStale: boolean // true nếu dữ liệu > 1 giờ
}

export interface DishComparison {
    canonicalName: string
    restaurantName: string
    restaurantAddress?: string
    prices: AppPrice[]
    cheapestApp: AppName | null
    mappingStatus: 'confirmed' | 'pending'
}

export interface SearchResult {
    dishes: DishComparison[]
    districtName: string
    provinceName: string
    query: string
    generatedAt: string
}

export interface DataStatus {
    status: 'ok' | 'degraded'
    data?: { restaurants: number; dishes: number; latestScrape: string | null }
}

export interface Province {
    id: number
    name: string
    slug: string
}

export interface District {
    id: number
    name: string
    slug: string
    provinceId: number
}

export const APP_CONFIG = new Proxy({}, {
    get: (_target, source: string) => sourceConfig(source),
}) as Record<AppName, ReturnType<typeof sourceConfig>>
