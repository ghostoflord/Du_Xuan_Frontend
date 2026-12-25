import type { LoginPayload, RegisterPayload, UpdateProfilePayload, UserProfile } from '../types/user'
import { apiRequest } from './apiClient'

export function login(payload: LoginPayload) {
	return apiRequest<UserProfile>('/api/auth/login', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function register(payload: RegisterPayload) {
	return apiRequest<UserProfile>('/api/auth/register', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function logout() {
	return apiRequest<null>('/api/auth/logout', {
		method: 'POST',
	})
}

export function getCurrentUser() {
	return apiRequest<UserProfile>('/api/users/me')
}

export function updateCurrentUser(payload: UpdateProfilePayload) {
	return apiRequest<UserProfile>('/api/users/me', {
		method: 'PUT',
		body: JSON.stringify(payload),
	})
}
