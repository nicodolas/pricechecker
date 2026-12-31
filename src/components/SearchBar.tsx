'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'

interface Props {
    onSearch: (query: string) => void
    disabled?: boolean
    placeholder?: string
}

export default function SearchBar({ onSearch, disabled, placeholder }: Props) {
    const [value, setValue] = useState('')
    const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        if (debounce.current) clearTimeout(debounce.current)
        if (disabled || value.trim().length < 2) return
        debounce.current = setTimeout(() => onSearch(value.trim()), 450)
        return () => { if (debounce.current) clearTimeout(debounce.current) }
    }, [value, disabled, onSearch])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (value.trim()) onSearch(value.trim())
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2" role="search">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={placeholder || 'Tìm món ăn, nhà hàng...'}
                    disabled={disabled}
                    aria-label="Tên món ăn cần tìm"
                    className="search-input w-full pl-10 pr-4 py-3 text-sm focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                />
            </div>
            <button
                type="submit"
                disabled={disabled || !value.trim()}
                className="search-button px-5 py-3 text-white rounded-xl font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Tìm
            </button>
        </form>
    )
}
