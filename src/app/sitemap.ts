import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
    const base = process.env.NEXT_PUBLIC_APP_URL || 'https://pricechecker.nekovibecoder.site'
    return [{ url: base, changeFrequency: 'daily', priority: 1 }]
}
