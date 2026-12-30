export type UserStatus = 'ACTIVE' | 'BLOCKED'

export type UserProfile = {
	id: number
	fullName: string
	email: string
	avatarUrl: string | null
	phone: string | null
	status: UserStatus
	roles: string[]
	createdAt: string
	updatedAt: string
}

export type PageResponse<T> = {
	items: T[]
	page: number
	size: number
	totalItems: number
	totalPages: number
}

export type LoginPayload = {
	email: string
	password: string
}

export type RegisterPayload = {
	fullName: string
	email: string
	password: string
	phone?: string
}

export type AdminCreateUserPayload = {
	fullName: string
	email: string
	password: string
	phone?: string
	role?: string
}

export type UpdateProfilePayload = {
	fullName: string
	phone?: string
	avatarUrl?: string
}

export type AdminUserQuery = {
	q?: string
	status?: UserStatus | ''
	role?: string
	page?: number
	size?: number
}
