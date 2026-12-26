export type ProvinceStatus = 'ACTIVE' | 'INACTIVE'

export type Province = {
	id: number
	code: string
	name: string
	description: string | null
	status: ProvinceStatus
}

export type Category = {
	id: number
	name: string
	slug: string
	description: string | null
}

export type ProvincePayload = {
	code: string
	name: string
	description?: string
}

export type CategoryPayload = {
	name: string
	slug: string
	description?: string
}

export type AdminProvinceQuery = {
	q?: string
	status?: ProvinceStatus | ''
	page?: number
	size?: number
}

export type AdminCategoryQuery = {
	q?: string
	page?: number
	size?: number
}
