export type PageItem = number | 'gap'

export function buildPageItems(page: number, totalPages: number): PageItem[] {
	if (totalPages < 1) {
		return []
	}

	const current = Math.min(Math.max(page, 1), totalPages)

	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, index) => index + 1)
	}

	const pages = new Set<number>()

	if (current <= 4) {
		for (let value = 1; value <= Math.max(3, current + 1); value += 1) {
			pages.add(value)
		}
		pages.add(totalPages - 1)
		pages.add(totalPages)
	} else if (current >= totalPages - 3) {
		pages.add(1)
		pages.add(2)
		for (let value = Math.min(totalPages - 2, current - 1); value <= totalPages; value += 1) {
			pages.add(value)
		}
	} else {
		pages.add(1)
		pages.add(2)
		pages.add(current - 1)
		pages.add(current)
		pages.add(current + 1)
		pages.add(totalPages - 1)
		pages.add(totalPages)
	}

	const sorted = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((left, right) => left - right)
	const items: PageItem[] = []

	for (let index = 0; index < sorted.length; index += 1) {
		const value = sorted[index]
		if (index > 0 && value - sorted[index - 1] > 1) {
			items.push('gap')
		}
		items.push(value)
	}

	return items
}
