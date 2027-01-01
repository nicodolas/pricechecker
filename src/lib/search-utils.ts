export function normalizeSearchText(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim()
}

/**
 * Providers often localize the same dish differently. Prefer the English
 * alias in parentheses when present (for example, "Cà-ri Gà Chiên Xù
 * (Chicken Cutlet Curry)") so verified menus can be compared safely.
 */
export function comparisonDishKey(value: string) {
    const aliases = [...value.matchAll(/\(([^()]*)\)/g)]
        .map(match => match[1]?.trim())
        .filter(Boolean)
    return normalizeSearchText(aliases.at(-1) || value)
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
}
