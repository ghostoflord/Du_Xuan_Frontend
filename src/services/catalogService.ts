import type { PageResponse } from '../types/user'
import type {
	AdminCategoryQuery,
	AdminProvinceQuery,
	Category,
	CategoryPayload,
	Province,
	ProvincePayload,
	ProvinceStatus,
} from '../types/catalog'
import { apiRequest } from './apiClient'

export function getPublicProvinces(q?: string) {
	const params = new URLSearchParams()
	if (q) params.set('q', q)
	const suffix = params.toString() ? `?${params.toString()}` : ''
	return apiRequest<Province[]>(`/api/provinces${suffix}`)
}

export function getPublicCategories(q?: string) {
	const params = new URLSearchParams()
	if (q) params.set('q', q)
	const suffix = params.toString() ? `?${params.toString()}` : ''
	return apiRequest<Category[]>(`/api/categories${suffix}`)
}

export function getAdminProvinces(query: AdminProvinceQuery) {
	const params = new URLSearchParams()
	if (query.q) params.set('q', query.q)
	if (query.status) params.set('status', query.status)
	params.set('page', String(query.page ?? 1))
	params.set('size', String(query.size ?? 10))
	return apiRequest<PageResponse<Province>>(`/api/admin/provinces?${params.toString()}`)
}

export function createProvince(payload: ProvincePayload) {
	return apiRequest<Province>('/api/admin/provinces', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function updateProvince(id: number, payload: ProvincePayload) {
	return apiRequest<Province>(`/api/admin/provinces/${id}`, {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}

export function updateProvinceStatus(id: number, status: ProvinceStatus) {
	return apiRequest<Province>(`/api/admin/provinces/${id}/status`, {
		method: 'PATCH',
		body: JSON.stringify({ status }),
	})
}

export function getAdminCategories(query: AdminCategoryQuery) {
	const params = new URLSearchParams()
	if (query.q) params.set('q', query.q)
	params.set('page', String(query.page ?? 1))
	params.set('size', String(query.size ?? 10))
	return apiRequest<PageResponse<Category>>(`/api/admin/categories?${params.toString()}`)
}

export function createCategory(payload: CategoryPayload) {
	return apiRequest<Category>('/api/admin/categories', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function updateCategory(id: number, payload: CategoryPayload) {
	return apiRequest<Category>(`/api/admin/categories/${id}`, {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}

export function deleteCategory(id: number) {
	return apiRequest<null>(`/api/admin/categories/${id}`, {
		method: 'DELETE',
	})
}
