'use client'

import { useEffect, useRef, useState } from 'react'
import LocationPicker from '@/components/LocationPicker'
import SearchBar from '@/components/SearchBar'
import SearchResults from '@/components/SearchResults'
import type { DataStatus, SearchResult } from '@/lib/types'
import { FOOD_SUGGESTIONS } from '@/lib/suggestions'
import { Database, MapPin, SearchCheck } from 'lucide-react'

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
        <div className="space-y-6">
            {/* Hero */}
            <div className="hero-block">
                <p className="eyebrow"><SearchCheck className="w-4 h-4" aria-hidden="true" /> So sánh giá theo khu vực</p>
                <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-950">
                    Món ngon, giá hợp lý.
                </h2>
                <p className="text-slate-600 mt-3 max-w-xl mx-auto text-sm sm:text-base">
                    So sánh mọi nguồn giá đã xác minh tại khu vực của bạn
                </p>
            </div>

            {/* Controls */}
            <div className="search-panel">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><MapPin className="w-4 h-4 text-orange-500" aria-hidden="true" /> Khu vực và món ăn</div>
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
                <div className="data-strip" role="status">
                    <Database className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    <span><strong className="text-slate-900">{dataStatus.data.dishes.toLocaleString('vi-VN')}</strong> món đang theo dõi</span>
                    <span><strong className="text-slate-900">{dataStatus.data.restaurants.toLocaleString('vi-VN')}</strong> quán</span>
                    <span className={dataStatus.data.latestScrape ? 'text-emerald-700' : 'text-amber-700'}>
                        {dataStatus.data.latestScrape
                            ? `Cập nhật ${new Date(dataStatus.data.latestScrape).toLocaleString('vi-VN')}`
                            : 'Chưa có lượt cập nhật dữ liệu'}
                    </span>
                </div>
            )}

            <section aria-labelledby="suggestions-title" className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 id="suggestions-title" className="text-sm font-semibold text-slate-900">Tìm nhanh</h3>
                    <span className="text-xs text-slate-400">Phổ biến gần đây</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {FOOD_SUGGESTIONS.map((suggestion) => (
                        <button
                            key={suggestion.slug}
                            type="button"
                            disabled={!wardId || loading}
                            onClick={() => void handleSearch(suggestion.query)}
                            className="suggestion-chip"
                        >
                            {suggestion.label}
                        </button>
                    ))}
                </div>
            </section>

            {/* Results */}
            <SearchResults result={result} loading={loading} thinkingStep={thinkingStep} error={error} />
        </div>
    )
}
