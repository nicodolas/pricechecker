'use client'

import { useEffect, useRef, useState } from 'react'
import LocationPicker from '@/components/LocationPicker'
import SearchBar from '@/components/SearchBar'
import SearchResults from '@/components/SearchResults'
import type { DataStatus, SearchResult } from '@/lib/types'
import { FOOD_SUGGESTIONS } from '@/lib/suggestions'

export default function HomePage() {
    const [wardId, setWardId] = useState('')
    const active = useRef<AbortController | null>(null)
    const [result, setResult] = useState<SearchResult | null>(null)
    const [loading, setLoading] = useState(false)
    const [thinkingStep, setThinkingStep] = useState(0)
    const [error, setError] = useState<string | null>(null)
    const [dataStatus, setDataStatus] = useState<DataStatus | null>(null)

    useEffect(() => {
        fetch('/api/health')
            .then(response => response.json())
            .then(setDataStatus)
            .catch(() => setDataStatus(null))
    }, [])

    const handleSearch = async (query: string) => {
        if (!wardId) return
        active.current?.abort()
        const request = new AbortController()
        active.current = request
        setLoading(true)
        setThinkingStep(0)
        setError(null)
        const thinking = window.setInterval(() => setThinkingStep(step => Math.min(step + 1, 3)), 1800)

        try {
            const res = await fetch(
                `/api/search?q=${encodeURIComponent(query)}&wardId=${wardId}`, { signal: request.signal }
            )
            if (!res.ok) throw new Error('Lỗi tìm kiếm')
            const data = await res.json()
            if (!request.signal.aborted) setResult(data)
        } catch (err) {
            if (!request.signal.aborted) setError('Không thể tải kết quả. Vui lòng thử lại.')
        } finally {
            window.clearInterval(thinking)
            if (!request.signal.aborted) setLoading(false)
        }
    }

    return (
        <div className="space-y-5">
            {/* Hero */}
            <div className="text-center py-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    Tìm app giao đồ ăn rẻ nhất 🎯
                </h2>
                <p className="text-gray-500 mt-2 text-sm">
                    So sánh giá niêm yết trên GrabFood, ShopeeFood và beFood
                </p>
            </div>

            {/* Controls */}
            <div className="bg-white border rounded-2xl p-4 space-y-3 shadow-sm">
                <LocationPicker onChange={id=>{
                    active.current?.abort()
                    setWardId(id)
                    setLoading(false)
                    setThinkingStep(0)
                    setResult(null)
                    setError(null)
                }} />
                <SearchBar
                    onSearch={handleSearch}
                    disabled={!wardId}
                    placeholder={wardId ? 'Nhập tên món ăn' : 'Chọn khu vực trước'}
                />
            </div>

            {dataStatus?.data && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600" role="status">
                    <span><strong className="text-slate-900">{dataStatus.data.dishes.toLocaleString('vi-VN')}</strong> món đang theo dõi</span>
                    <span><strong className="text-slate-900">{dataStatus.data.restaurants.toLocaleString('vi-VN')}</strong> quán</span>
                    <span className={dataStatus.data.latestScrape ? 'text-emerald-700' : 'text-amber-700'}>
                        {dataStatus.data.latestScrape
                            ? `Cập nhật ${new Date(dataStatus.data.latestScrape).toLocaleString('vi-VN')}`
                            : 'Chưa có lượt cập nhật dữ liệu'}
                    </span>
                </div>
            )}

            <section aria-labelledby="suggestions-title" className="space-y-2">
                <div className="flex items-center justify-between">
                    <h3 id="suggestions-title" className="text-sm font-semibold text-gray-800">Gợi ý món phổ biến</h3>
                    <span className="text-xs text-gray-400">Chọn để tìm nhanh</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {FOOD_SUGGESTIONS.map((suggestion) => (
                        <button
                            key={suggestion.slug}
                            type="button"
                            disabled={!wardId || loading}
                            onClick={() => void handleSearch(suggestion.query)}
                            className="rounded-full border border-orange-100 bg-orange-50 px-3 py-2 text-sm text-gray-700 transition hover:border-orange-300 hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span aria-hidden="true">{suggestion.emoji}</span> {suggestion.label}
                        </button>
                    ))}
                </div>
            </section>

            {/* Results */}
            <SearchResults result={result} loading={loading} thinkingStep={thinkingStep} error={error} />
        </div>
    )
}
