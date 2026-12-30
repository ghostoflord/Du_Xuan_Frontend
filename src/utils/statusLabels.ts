import type { ProvinceStatus } from '../types/catalog'
import type { DestinationStatus } from '../types/destination'
import type { FestivalStatus } from '../types/festival'
import type { UserStatus } from '../types/user'

export const userStatusLabels: Record<UserStatus, string> = {
	ACTIVE: 'Đang hoạt động',
	BLOCKED: 'Đã khóa',
}

export const provinceStatusLabels: Record<ProvinceStatus, string> = {
	ACTIVE: 'Đang hiện',
	INACTIVE: 'Đã ẩn',
}

export const destinationStatusLabels: Record<DestinationStatus, string> = {
	DRAFT: 'Nháp',
	PUBLISHED: 'Đã công bố',
	INACTIVE: 'Đã ẩn',
}

export const festivalStatusLabels: Record<FestivalStatus, string> = {
	DRAFT: 'Nháp',
	PUBLISHED: 'Đã công bố',
	CANCELLED: 'Đã hủy',
}
