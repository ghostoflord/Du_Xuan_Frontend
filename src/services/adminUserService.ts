import type { AdminCreateUserPayload, AdminUserQuery, PageResponse, UpdateProfilePayload, UserProfile, UserStatus } from '../types/user'
import { apiRequest } from './apiClient'

export function getAdminUsers(query: AdminUserQuery) {
	const params = new URLSearchParams()
	if (query.q) params.set('q', query.q)
	if (query.status) params.set('status', query.status)
	if (query.role) params.set('role', query.role)
	params.set('page', String(query.page ?? 1))
	params.set('size', String(query.size ?? 10))
	return apiRequest<PageResponse<UserProfile>>(`/api/admin/users?${params.toString()}`)
}

export function getAdminUser(id: number) {
	return apiRequest<UserProfile>(`/api/admin/users/${id}`)
}

export function createAdminUser(payload: AdminCreateUserPayload) {
	return apiRequest<UserProfile>('/api/admin/users', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function uploadAdminUserAvatar(id: number, file: File) {
	const body = new FormData()
	body.append('file', file)
	return apiRequest<UserProfile>(`/api/admin/users/${id}/avatar`, {
		method: 'POST',
		body,
	})
}

export function updateAdminUser(id: number, payload: UpdateProfilePayload) {
	return apiRequest<UserProfile>(`/api/admin/users/${id}`, {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}

export function updateAdminUserStatus(id: number, status: UserStatus) {
	return apiRequest<UserProfile>(`/api/admin/users/${id}/status`, {
		method: 'PATCH',
		body: JSON.stringify({ status }),
	})
}
