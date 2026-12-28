import type { Expense, ExpenseFilter, ExpensePayload, ExpenseSummary } from '../types/expense'
import { apiRequest } from './apiClient'

async function getData<T>(path: string): Promise<T> {
	const response = await apiRequest<T>(path)
	if (response.data == null) throw new Error('Phản hồi API không có dữ liệu')
	return response.data
}

function query(filter: ExpenseFilter) {
	const params = new URLSearchParams()
	if (filter.expenseType) params.set('expenseType', filter.expenseType)
	if (filter.category) params.set('category', filter.category)
	const value = params.toString()
	return value ? `?${value}` : ''
}

export const getExpenses = (itineraryId: number, filter: ExpenseFilter) =>
	getData<Expense[]>(`/api/itineraries/${itineraryId}/expenses${query(filter)}`)

export const getExpenseSummary = (itineraryId: number, filter: ExpenseFilter) =>
	getData<ExpenseSummary>(`/api/itineraries/${itineraryId}/expenses/summary${query(filter)}`)

export const saveExpense = (itineraryId: number, payload: ExpensePayload, expenseId?: number) =>
	apiRequest<Expense>(
		`/api/itineraries/${itineraryId}/expenses${expenseId == null ? '' : `/${expenseId}`}`,
		{ method: expenseId == null ? 'POST' : 'PUT', body: JSON.stringify(payload) },
	)

export const deleteExpense = (itineraryId: number, expenseId: number) =>
	apiRequest<null>(`/api/itineraries/${itineraryId}/expenses/${expenseId}`, { method: 'DELETE' })
