export function formatDate(value?: string | null) {
	if (!value) return ''
	const [year, month, day] = value.split('-')
	if (!year || !month || !day) return value
	return `${day}/${month}/${year}`
}

export function formatDateRange(startDate?: string | null, endDate?: string | null) {
	const start = formatDate(startDate)
	const end = formatDate(endDate)
	if (start && end) return `${start} – ${end}`
	return start || end
}
