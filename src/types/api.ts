export type ApiError = {
	code: string
	details: string[]
}

export type ApiResponse<T> = {
	success: boolean
	message: string
	data?: T
	error?: ApiError
}

export type HealthStatus = {
	status: string
	database: string
}
