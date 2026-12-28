export function shiftDay(date: string, offset: number) {
	const value = new Date(`${date}T00:00:00Z`)
	value.setUTCDate(value.getUTCDate() + offset)
	return value.toISOString().slice(0, 10)
}

export function dayIndex(start: string, date: string) {
	return Math.round(
		(Date.parse(`${date}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000,
	)
}
