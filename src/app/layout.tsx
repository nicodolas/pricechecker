import type { Metadata } from 'next'
import './globals.css'



export const metadata: Metadata = {
    title: 'So Sánh Giá Đồ Ăn | Grab vs ShopeeFood vs beFood',
    description: 'So sánh giá đồ ăn trên Grab, ShopeeFood và beFood để tìm app rẻ nhất cho bạn',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="vi">
            <body className="font-sans bg-stone-50">
                <header className="border-b bg-white sticky top-0 z-10">
                    <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-2">
                        <span className="text-2xl">🍜</span>
                        <h1 className="font-bold text-lg">So Sánh Giá Đồ Ăn</h1>
                        <div className="ml-auto flex gap-1 text-xs">
                            <span className="px-2 py-1 rounded-full text-white font-medium" style={{ background: '#00B14F' }}>Grab</span>
                            <span className="px-2 py-1 rounded-full text-white font-medium" style={{ background: '#EE4D2D' }}>Shopee</span>
                            <span className="px-2 py-1 rounded-full text-white font-medium" style={{ background: '#F5A623' }}>beFood</span>
                        </div>
                    </div>
                </header>
                <main className="max-w-4xl mx-auto px-4 py-6">
                    {children}
                </main>
                <footer className="border-t mt-12 py-6 text-center text-sm text-gray-500">
                    Open source · Dữ liệu từ scraping · Không liên kết chính thức với Grab, ShopeeFood, beFood
                </footer>
            </body>
        </html>
    )
}
