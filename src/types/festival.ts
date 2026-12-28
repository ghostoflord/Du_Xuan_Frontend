export type FestivalStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED'

export type FestivalDestination = {
	id: number
	name: string
	slug: string
	provinceName: string
	status: 'DRAFT' | 'PUBLISHED' | 'INACTIVE'
}

export type FestivalSummary = {
	id: number
	name: string
	startDate: string
	endDate: string
	imageUrl: string | null
	status: FestivalStatus
}

export type FestivalDetail = {
	id: number
	name: string
	description: string | null
	startDate: string
	endDate: string
	imageUrl: string | null
	status: FestivalStatus
	destinations: FestivalDestination[]
}

export type FestivalPayload = {
	name: string
	description?: string
	startDate: string
	endDate: string
	destinationIds: number[]
}

export type FestivalQuery = {
	q?: string
	status?: FestivalStatus | ''
	page?: number
	size?: number
}
