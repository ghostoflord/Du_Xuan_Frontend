import type { ApiResponse } from '../types/api'
import type {
	ItineraryDetail,
	ItineraryItemPayload,
	ItineraryPayload,
	ItinerarySummary,
} from '../types/itinerary'
import type { PageResponse } from '../types/user'
import { ApiClientError, apiRequest } from './apiClient'

async function detailRequest(path: string, method = 'GET', body?: unknown): Promise<ItineraryDetail> {
	const response: ApiResponse<ItineraryDetail> = await apiRequest<ItineraryDetail>(path, {
		method,
		...(body === undefined ? {} : { body: JSON.stringify(body) }),
	})
	if (!response.data) throw new Error('Phản hồi API không có dữ liệu lịch trình')
	return response.data
}

export async function getMyItineraries(page = 1, size = 12) {
	const response = await apiRequest<PageResponse<ItinerarySummary>>(
		`/api/itineraries/my?page=${page}&size=${size}`,
	)
	if (!response.data) throw new Error('Phản hồi API không có dữ liệu lịch trình')
	return response.data
}

export const getItinerary = (id: number) => detailRequest(`/api/itineraries/${id}`)

export const createItinerary = (payload: ItineraryPayload) =>
	detailRequest('/api/itineraries', 'POST', payload)

export const updateItinerary = (id: number, payload: ItineraryPayload) =>
	detailRequest(`/api/itineraries/${id}`, 'PUT', payload)

export const deleteItinerary = (id: number) =>
	apiRequest<null>(`/api/itineraries/${id}`, { method: 'DELETE' })

export const addItineraryItem = (id: number, payload: ItineraryItemPayload) =>
	detailRequest(`/api/itineraries/${id}/items`, 'POST', payload)

export const updateItineraryItem = (id: number, itemId: number, payload: ItineraryItemPayload) =>
	detailRequest(`/api/itineraries/${id}/items/${itemId}`, 'PUT', payload)

export const deleteItineraryItem = (id: number, itemId: number) =>
	detailRequest(`/api/itineraries/${id}/items/${itemId}`, 'DELETE')

export const reorderItineraryItems = (id: number, visitDate: string, itemIds: number[]) =>
	detailRequest(`/api/itineraries/${id}/items/order`, 'PUT', { visitDate, itemIds })

export function itineraryError(error: unknown, fallback: string) {
	if (error instanceof TypeError) {
		return 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.'
	}
	if (error instanceof ApiClientError) {
		const details = error.payload?.error?.details
		if (details && details.length > 0) {
			return details.map((detail) => detail.replace(/^[a-zA-Z]+(?:\[\d+\])?(?:\.[a-zA-Z]+)?: /, '')).join('. ')
		}
	}
	return error instanceof Error ? error.message : fallback
}
