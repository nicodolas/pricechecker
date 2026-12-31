'use client'

import { useRef, useState } from 'react'
import LocationPicker from '@/components/LocationPicker'
import SearchBar from '@/components/SearchBar'
import SearchResults from '@/components/SearchResults'
import type { SearchResult } from '@/lib/types'

export default function HomePage() {
    const [wardId, setWardId] = useState('')
    const active = useRef<AbortController | null>(null)
    const [result, setResult] = useState<SearchResult | null>(null)
    const [loading, setLoading] = useState(false)
    const [thinkingStep, setThinkingStep] = useState(0)
    const [error, setError] = useState<string | null>(null)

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

            {/* Results */}
            <SearchResults result={result} loading={loading} thinkingStep={thinkingStep} error={error} />
        </div>
    )
}
