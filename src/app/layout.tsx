import type { Metadata } from 'next'
import './globals.css'
import { CheckCircle2, Utensils } from 'lucide-react'



export const metadata: Metadata = {
    title: 'PriceChecker | Tìm giá món ăn tốt nhất',
    description: 'So sánh các nguồn giá đồ ăn đã xác minh tại khu vực của bạn',
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL?.includes('localhost') ? 'https://pricechecker.nekovibecoder.site' : (process.env.NEXT_PUBLIC_APP_URL || 'https://pricechecker.nekovibecoder.site')),
    icons: { icon: '/logo.svg', apple: '/logo.svg' },
    openGraph: {
        title: 'PriceChecker | Tìm giá món ăn tốt nhất',
        description: 'Tìm và so sánh giá món ăn từ các nguồn đã xác minh.',
        type: 'website',
        images: ['/logo.svg'],
    },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="vi">
            <body className="font-sans bg-stone-50">
                <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur sticky top-0 z-10">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
                        <div className="brand-mark" aria-hidden="true"><Utensils className="w-4 h-4" /></div>
                        <div>
                            <h1 className="font-bold tracking-tight text-slate-900">PriceChecker</h1>
                            <p className="hidden sm:block text-[11px] text-slate-500">Giá tốt, nguồn rõ ràng</p>
                        </div>
                        <div className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Nguồn đã xác minh
                        </div>
                    </div>
                </header>
                <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
                    {children}
                </main>
            </body>
        </html>
    )
}
