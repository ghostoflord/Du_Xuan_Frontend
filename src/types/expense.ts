export const expenseCategoryLabels = {
	TRANSPORT: 'Di chuyển',
	FOOD: 'Ăn uống',
	TICKET: 'Vé tham quan',
	HOTEL: 'Lưu trú',
	OTHER: 'Khác',
} as const

export const expenseTypeLabels = {
	PLANNED: 'Dự kiến',
	ACTUAL: 'Thực tế',
} as const

export type ExpenseCategory = keyof typeof expenseCategoryLabels
export type ExpenseType = keyof typeof expenseTypeLabels

export type ExpensePayload = {
	name: string
	category: ExpenseCategory
	amount: number
	expenseDate: string
	expenseType: ExpenseType
	note: string | null
}

export type Expense = ExpensePayload & {
	id: number
	itineraryId: number
}

export type ExpenseFilter = {
	expenseType: ExpenseType | ''
	category: ExpenseCategory | ''
}

export type ExpenseSummary = {
	plannedTotal: number
	actualTotal: number
	filteredTotal: number
	categories: {
		category: ExpenseCategory
		planned: number
		actual: number
	}[]
}

export function formatMoney(value: number) {
	return `${Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} đ`
}
