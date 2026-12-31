import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const configured = process.env.NEXT_PUBLIC_APP_URL
    const base = configured && !configured.includes('localhost') ? configured : 'https://pricechecker.nekovibecoder.site'
    return { rules: { userAgent: '*', allow: '/' }, sitemap: `${base}/sitemap.xml` }
}
