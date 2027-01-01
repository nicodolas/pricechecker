'use client'

import { Clock, AlertCircle, ChevronDown, ExternalLink, MapPin } from 'lucide-react'
import { useState } from 'react'
import type { DishComparison, AppName } from '@/lib/types'
import { APP_CONFIG } from '@/lib/types'
import { clsx } from 'clsx'

interface Props {
    dish: DishComparison
}

function formatPrice(price: number | null) {
    if (price === null) return '—'
    return price.toLocaleString('vi-VN') + 'đ'
}

function timeAgo(isoString: string | null) {
    if (!isoString) return 'Không rõ'
    const diff = Date.now() - new Date(isoString).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Vừa xong'
    if (mins < 60) return `${mins} phút trước`
    const hrs = Math.floor(mins / 60)
    return `${hrs} giờ trước`
}

export default function PriceCard({ dish }: Props) {
    const [imageFailed, setImageFailed] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const priceMap = Object.fromEntries(dish.prices.map((p) => [p.app, p]))
    const appOrder = dish.prices.map((price) => price.app)

    return (
        <div className="border rounded-2xl bg-white overflow-hidden shadow-sm hover:shadow-md transition">
            {/* Header */}
            <div className="px-4 pt-4 pb-3 border-b bg-gray-50">
                {dish.prices.find(price => price.imageUrl)?.imageUrl && !imageFailed && (
                    <img
                        src={dish.prices.find(price => price.imageUrl)?.imageUrl || ''}
                        alt={dish.canonicalName}
                        loading="lazy"
                        className="mb-3 h-32 w-full rounded-xl object-cover bg-slate-100"
                        onError={() => setImageFailed(true)}
                    />
                )}
                <h3 className="font-semibold text-gray-900 text-base">{dish.canonicalName}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{dish.restaurantName}</p>
                {dish.restaurantAddress && (
                    <p className="text-xs text-gray-400 mt-0.5">{dish.restaurantAddress}</p>
                )}
                {dish.mappingStatus === 'pending' && (
                    <span className="inline-flex items-center gap-1 mt-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3 h-3" />
                        Chờ xác nhận mapping
                    </span>
                )}
            </div>

            {/* Price columns */}
            <div className={`grid divide-x ${appOrder.length === 2 ? 'grid-cols-2' : appOrder.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
                {appOrder.map((appKey) => {
                    const config = APP_CONFIG[appKey]
                    const priceData = priceMap[appKey]
                    const isCheapest = dish.cheapestApp === appKey
                    const hasData = !!priceData

                    return (
                        <div
                            key={appKey}
                            className={clsx(
                                'flex flex-col items-center gap-1 px-2 py-3 relative',
                                isCheapest && 'bg-green-50'
                            )}
                        >
                            {/* Badge rẻ nhất */}
                            {isCheapest && (
                                <span className="absolute top-2 right-2 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full font-medium">
                                    Rẻ nhất
                                </span>
                            )}

                            {/* App label */}
                            <span
                                className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                                style={{ background: config.color }}
                            >
                                {config.label}
                            </span>

                            {hasData ? (
                                <>
                                    <span className={clsx('text-lg font-bold', isCheapest ? 'text-green-700' : 'text-gray-800')}>
                                        {formatPrice(priceData.price)}
                                    </span>

                                    {priceData.originalPrice && priceData.originalPrice > (priceData.price || 0) && (
                                        <>
                                            <span className="text-xs text-gray-400 line-through">
                                                {formatPrice(priceData.originalPrice)}
                                            </span>
                                            <span className="text-xs font-medium text-red-600">
                                                Giảm {Math.round((1 - priceData.price! / priceData.originalPrice) * 100)}%
                                            </span>
                                        </>
                                    )}

                                    <span className={clsx(
                                        'flex items-center gap-0.5 text-xs',
                                        priceData.isStale ? 'text-amber-500' : 'text-gray-400'
                                    )}>
                                        <Clock className="w-3 h-3" />
                                        {timeAgo(priceData.lastScrapedAt)}
                                        {priceData.isStale && ' ⚠️'}
                                    </span>
                                </>
                            ) : (
                                <span className="text-sm text-gray-400 mt-1">Không có</span>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="border-t border-slate-100 bg-white px-4 py-2">
                <button
                    type="button"
                    aria-expanded={detailsOpen}
                    onClick={() => setDetailsOpen(open => !open)}
                    className="inline-flex min-h-10 w-full items-center justify-between text-left text-sm font-semibold text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 rounded-lg"
                >
                    <span>{detailsOpen ? 'Ẩn chi tiết' : 'Xem chi tiết món và nguồn giá'}</span>
                    <ChevronDown className={clsx('h-4 w-4 transition-transform', detailsOpen && 'rotate-180')} aria-hidden="true" />
                </button>
                {detailsOpen && (
                    <div className="space-y-3 pb-2 pt-2 text-sm text-slate-600">
                        {dish.restaurantAddress && (
                            <p className="flex items-start gap-2 text-xs"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />{dish.restaurantAddress}</p>
                        )}
                        <div className="grid gap-2 sm:grid-cols-2">
                            {dish.prices.map(price => (
                                <div key={`${price.app}-${price.dishName}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-slate-800">{price.appLabel}</span>
                                        {price.deepLink && (
                                            <a href={price.deepLink} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-orange-700 hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
                                                Mở nguồn <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                            </a>
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">{price.dishName}</p>
                                    <p className="mt-2 text-xs text-slate-400">Cập nhật: {timeAgo(price.lastScrapedAt)}{price.isStale ? ' · Có thể đã cũ' : ''}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
