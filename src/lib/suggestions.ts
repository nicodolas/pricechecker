export interface FoodSuggestion {
    slug: string
    label: string
    query: string
    emoji: string
}

export const FOOD_SUGGESTIONS: readonly FoodSuggestion[] = [
    { slug: 'bun-bo', label: 'Bún bò', query: 'bún bò', emoji: '🍜' },
    { slug: 'com-tam', label: 'Cơm tấm', query: 'cơm tấm', emoji: '🍚' },
    { slug: 'pho', label: 'Phở', query: 'phở', emoji: '🥣' },
    { slug: 'banh-mi', label: 'Bánh mì', query: 'bánh mì', emoji: '🥖' },
    { slug: 'tra-sua', label: 'Trà sữa', query: 'trà sữa', emoji: '🧋' },
    { slug: 'ga-ran', label: 'Gà rán', query: 'gà rán', emoji: '🍗' },
    { slug: 'an-sang', label: 'Đồ ăn sáng', query: 'đồ ăn sáng', emoji: '🍳' },
    { slug: 'duoi-50k', label: 'Dưới 50.000đ', query: 'dưới 50k', emoji: '💸' },
]
