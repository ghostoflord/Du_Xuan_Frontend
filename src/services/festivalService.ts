import type {
	FestivalDetail,
	FestivalPayload,
	FestivalQuery,
	FestivalStatus,
	FestivalSummary,
} from '../types/festival'
import type { PageResponse } from '../types/user'
import { apiRequest } from './apiClient'

function toParams(query: FestivalQuery) {
	const params = new URLSearchParams()
	if (query.q) params.set('q', query.q)
	if (query.status) params.set('status', query.status)
	params.set('page', String(query.page ?? 1))
	params.set('size', String(query.size ?? 12))
	return params.toString()
}

export function getPublicFestivals(query: FestivalQuery) {
	return apiRequest<PageResponse<FestivalSummary>>(`/api/festivals?${toParams(query)}`)
}

export function getPublicFestival(id: number) {
	return apiRequest<FestivalDetail>(`/api/festivals/${id}`)
}

export function getAdminFestivals(query: FestivalQuery) {
	return apiRequest<PageResponse<FestivalSummary>>(
		`/api/admin/festivals?${toParams({ ...query, size: query.size ?? 10 })}`,
	)
}

export function getAdminFestival(id: number) {
	return apiRequest<FestivalDetail>(`/api/admin/festivals/${id}`)
}

export function createFestival(payload: FestivalPayload) {
	return apiRequest<FestivalDetail>('/api/admin/festivals', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function updateFestival(id: number, payload: FestivalPayload) {
	return apiRequest<FestivalDetail>(`/api/admin/festivals/${id}`, {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}

export function updateFestivalStatus(id: number, status: FestivalStatus) {
	return apiRequest<FestivalDetail>(`/api/admin/festivals/${id}/status`, {
		method: 'PATCH',
		body: JSON.stringify({ status }),
	})
}

export function uploadFestivalImage(id: number, file: File) {
	const body = new FormData()
	body.append('file', file)
	return apiRequest<FestivalDetail>(`/api/admin/festivals/${id}/image`, {
		method: 'POST',
		body,
	})
}
