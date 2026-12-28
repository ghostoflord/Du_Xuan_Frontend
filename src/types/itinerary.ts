export type ItineraryStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

export const itineraryStatusLabels: Record<ItineraryStatus, string> = {
	DRAFT: 'Nháp',
	ACTIVE: 'Đang thực hiện',
	COMPLETED: 'Đã hoàn thành',
	CANCELLED: 'Đã hủy',
}

export type ItineraryPayload = {
	name: string
	description: string
	startDate: string
	endDate: string
	numberOfPeople: number
	status: ItineraryStatus
}

export type ItinerarySummary = ItineraryPayload & {
	id: number
	itemCount: number
	createdAt: string
	updatedAt: string
}

export type ItineraryItem = {
	id: number
	destinationId: number
	destinationName: string
	provinceName: string | null
	address: string | null
	available: boolean
	visitDate: string
	sortOrder: number
	plannedStartTime: string | null
	plannedDuration: number | null
	note: string | null
}

export type ItineraryDetail = ItineraryPayload & {
	id: number
	createdAt: string
	updatedAt: string
	items: ItineraryItem[]
}

export type ItineraryItemPayload = {
	destinationId: number
	visitDate: string
	plannedStartTime: string | null
	plannedDuration: number | null
	note: string
}
