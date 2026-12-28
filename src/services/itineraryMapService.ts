import { apiRequest } from './apiClient'

export type MapPoint = {
	itemId: number
	destinationId: number
	destinationName: string
	available: boolean
	visitDate: string
	sortOrder: number
	latitude: number | null
	longitude: number | null
}

export async function getItineraryMap(itineraryId: number) {
	const response = await apiRequest<MapPoint[]>(`/api/itineraries/${itineraryId}/map`)
	if (!response.data) throw new Error('Phản hồi API không có dữ liệu bản đồ')
	return response.data
}
