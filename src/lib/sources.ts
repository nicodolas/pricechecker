export type SourceId = string

export interface SourceConfig {
    id: SourceId
    label: string
    color: string
    logo?: string
    availability: string
}

export const SOURCES: readonly SourceConfig[] = [
    { id: 'grab', label: 'GrabFood', color: '#00B14F', logo: '/logos/grab.svg', availability: 'Nhiều tỉnh thành' },
    { id: 'shopee', label: 'ShopeeFood', color: '#EE4D2D', logo: '/logos/shopee.svg', availability: 'Toàn quốc' },
    { id: 'be', label: 'beFood', color: '#F5A623', logo: '/logos/be.svg', availability: 'Nhiều tỉnh thành' },
    { id: 'xanhsm', label: 'Xanh SM Ngon', color: '#16A34A', availability: 'Một số tỉnh thành' },
    { id: 'iloka', label: 'iLoka Food', color: '#2563EB', availability: 'Long Khánh & lân cận' },
    { id: 'hoatoc247', label: 'Hỏa Tốc 247', color: '#DC2626', availability: 'Vĩnh Phúc & một số tỉnh' },
    { id: 'lotus', label: 'Lotus Delivery', color: '#7C3AED', availability: 'Nhà hàng đối tác' },
]

export const SOURCE_CONFIG: Record<string, SourceConfig> = Object.fromEntries(
    SOURCES.map(source => [source.id, source]),
)

export function sourceConfig(id: string): SourceConfig {
    return SOURCE_CONFIG[id] || { id, label: id, color: '#64748B', availability: 'Nguồn đã xác minh' }
}
