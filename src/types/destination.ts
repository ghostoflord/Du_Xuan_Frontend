export type DestinationStatus = 'DRAFT' | 'PUBLISHED' | 'INACTIVE'

export type DestinationImage = {
	id: number
	imageUrl: string
	caption: string | null
	thumbnail: boolean
	displayOrder: number
}

export type DestinationSummary = {
	id: number
	name: string
	slug: string
	address: string | null
	provinceId: number
	provinceName: string
	categoryNames: string[]
	thumbnailUrl: string | null
	ticketPrice: number | null
	status: DestinationStatus
}

export type DestinationCategory = {
	id: number
	name: string
	slug: string
	description: string | null
}

export type DestinationDetail = {
	id: number
	provinceId: number
	provinceName: string
	name: string
	slug: string
	address: string | null
	description: string | null
	latitude: number | null
	longitude: number | null
	openingHours: string | null
	ticketPrice: number | null
	status: DestinationStatus
	categories: DestinationCategory[]
	images: DestinationImage[]
	createdAt: string
	updatedAt: string
}

export type DestinationPayload = {
	provinceId: number
	name: string
	slug: string
	address?: string
	description?: string
	latitude?: number | null
	longitude?: number | null
	openingHours?: string
	ticketPrice?: number | null
	categoryIds: number[]
}

export type DestinationQuery = {
	q?: string
	provinceId?: string
	categoryId?: string
	status?: DestinationStatus | ''
	page?: number
	size?: number
}
