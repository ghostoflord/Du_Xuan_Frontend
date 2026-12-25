import type { HealthStatus } from '../types/api'
import { apiRequest } from './apiClient'

export function getHealth() {
	return apiRequest<HealthStatus>('/api/health')
}
