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

	let response: Response
	try {
		response = await fetch(`${appConfig.apiBaseUrl}${path}`, {
			...init,
			credentials: 'include',
			headers,
		})
	} catch (error) {
		if (error instanceof DOMException && error.name === 'AbortError') throw error
		throw new TypeError('Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.', { cause: error })
	}

	let payload: ApiResponse<T> | undefined
	try {
		payload = (await response.json()) as ApiResponse<T>
	} catch {
		if (response.status === 401 && shouldNotifyUnauthorized(path)) {
			notifySessionExpired()
		}
		const message = response.status === 413
			? 'Ảnh tối đa 5MB'
			: response.status >= 500
				? 'Máy chủ tạm thời không phản hồi. Vui lòng thử lại sau.'
				: 'Phản hồi API không hợp lệ'
		throw new ApiClientError(message, response.status)
	}

	if (!response.ok || !payload.success) {
		if (response.status === 401 && shouldNotifyUnauthorized(path)) {
			notifySessionExpired()
		}
		throw new ApiClientError(payload.message || 'Không gọi được API', response.status, payload)
	}

	return payload
}
