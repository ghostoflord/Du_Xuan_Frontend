import type { PageResponse } from '../types/user'
import type {
	DestinationDetail,
	DestinationImage,
	DestinationPayload,
	DestinationQuery,
	DestinationStatus,
	DestinationSummary,
} from '../types/destination'
import { apiRequest } from './apiClient'

function toParams(query: DestinationQuery) {
	const params = new URLSearchParams()
	if (query.q) params.set('q', query.q)
	if (query.provinceId) params.set('provinceId', query.provinceId)
	if (query.categoryId) params.set('categoryId', query.categoryId)
	if (query.status) params.set('status', query.status)
	params.set('page', String(query.page ?? 1))
	params.set('size', String(query.size ?? 12))
	return params.toString()
}

export function getPublicDestinations(query: DestinationQuery) {
	return apiRequest<PageResponse<DestinationSummary>>(`/api/destinations?${toParams(query)}`)
}

export function getPublicDestination(id: number) {
	return apiRequest<DestinationDetail>(`/api/destinations/${id}`)
}

export function getAdminDestinations(query: DestinationQuery) {
	return apiRequest<PageResponse<DestinationSummary>>(`/api/admin/destinations?${toParams({ ...query, size: query.size ?? 10 })}`)
}

export function getAdminDestination(id: number) {
	return apiRequest<DestinationDetail>(`/api/admin/destinations/${id}`)
}

export function createDestination(payload: DestinationPayload) {
	return apiRequest<DestinationDetail>('/api/admin/destinations', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function updateDestination(id: number, payload: DestinationPayload) {
	return apiRequest<DestinationDetail>(`/api/admin/destinations/${id}`, {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}

export function updateDestinationStatus(id: number, status: DestinationStatus) {
	return apiRequest<DestinationDetail>(`/api/admin/destinations/${id}/status`, {
		method: 'PATCH',
		body: JSON.stringify({ status }),
	})
}

export function uploadDestinationImage(id: number, file: File, caption?: string) {
	const body = new FormData()
	body.append('file', file)
	const suffix = caption ? `?caption=${encodeURIComponent(caption)}` : ''
	return apiRequest<DestinationImage>(`/api/admin/destinations/${id}/images${suffix}`, {
		method: 'POST',
		body,
	})
}

export function updateDestinationImage(
	destinationId: number,
	imageId: number,
	payload: { caption?: string; thumbnail?: boolean; displayOrder?: number },
) {
	return apiRequest<DestinationImage>(`/api/admin/destinations/${destinationId}/images/${imageId}`, {
		method: 'PATCH',
		body: JSON.stringify(payload),
	})
}

export function deleteDestinationImage(destinationId: number, imageId: number) {
	return apiRequest<null>(`/api/admin/destinations/${destinationId}/images/${imageId}`, {
		method: 'DELETE',
	})
}
