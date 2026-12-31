'use client'
import { useState } from 'react'
import locations from '@/lib/locations.json'

export default function LocationPicker({onChange}: {onChange: (id:string)=>void}) {
    const [province, select] = useState('')
    const [ward, choose] = useState('')
    const current = locations.find(p=> p.id === Number(province))
    function change(id:string) {
        choose(id)
        onChange(id)
    }
    return <div className="grid gap-3 sm:grid-cols-2">
        <label className="field-label">Lọc theo tỉnh (không bắt buộc)
        <select aria-label="Tỉnh, thành phố" className="field-select" value={province}
            onChange={e=>{select(e.target.value); change('')}}>
            <option value="">Chọn tỉnh, thành phố</option>
            {locations.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select></label>
        <label className="field-label">Lọc theo phường (không bắt buộc)
        <select aria-label="Phường, xã, đặc khu" disabled={!current} className="field-select" value={ward}
            onChange={e=>change(e.target.value)}>
            <option value="">Chọn phường, xã, đặc khu</option>
            {Object.entries(current?.wards || {}).map(([id,name])=><option key={id} value={id}>{String(name)}</option>)}
        </select></label>
    </div>
}
