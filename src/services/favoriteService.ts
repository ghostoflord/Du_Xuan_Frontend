import type { DestinationSummary } from '../types/destination'
import type { PageResponse } from '../types/user'
import { apiRequest } from './apiClient'

async function getData<T>(path: string): Promise<T> {
	const response = await apiRequest<T>(path)
	if (response.data == null) throw new Error('Phản hồi API không có dữ liệu')
	return response.data
}

export type Favorite = {
	id: number
	destinationId: number
	available: boolean
	destination: DestinationSummary | null
	createdAt: string
}

export const getFavorites = (page = 1, size = 12) =>
	getData<PageResponse<Favorite>>(`/api/favorites?page=${page}&size=${size}`)

export const getFavoriteIds = () => getData<number[]>('/api/favorites/ids')

export const setFavorite = (destinationId: number, saved: boolean) =>
	apiRequest<Favorite | null>(`/api/favorites/${destinationId}`, {
		method: saved ? 'POST' : 'DELETE',
	})
