import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
    const configured = process.env.NEXT_PUBLIC_APP_URL
    const base = configured && !configured.includes('localhost') ? configured : 'https://pricechecker.nekovibecoder.site'
    return [{ url: base, changeFrequency: 'daily', priority: 1 }]
}
