import { appConfig } from '../app/config'
import type { ApiResponse } from '../types/api'
import { notifySessionExpired, shouldNotifyUnauthorized } from '../utils/sessionEvents'

export class ApiClientError extends Error {
	status: number
	payload?: ApiResponse<unknown>

	constructor(message: string, status: number, payload?: ApiResponse<unknown>) {
		super(message)
		this.name = 'ApiClientError'
		this.status = status
		this.payload = payload
	}
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
	const headers = new Headers(init?.headers)
	if (!(init?.body instanceof FormData) && !headers.has('Content-Type')) {
		headers.set('Content-Type', 'application/json')
	}

	const response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
		...init,
		credentials: 'include',
		headers,
	})

	let payload: ApiResponse<T> | undefined
	try {
		payload = (await response.json()) as ApiResponse<T>
	} catch {
		throw new ApiClientError('Phản hồi API không hợp lệ', response.status)
	}

	if (!response.ok || !payload.success) {
		if (response.status === 401 && shouldNotifyUnauthorized(path)) {
			notifySessionExpired()
		}
		throw new ApiClientError(payload.message || 'Không gọi được API', response.status, payload)
	}

	return payload
}
