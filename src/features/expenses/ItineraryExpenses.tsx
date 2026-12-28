import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import {
	deleteExpense,
	getExpenses,
	getExpenseSummary,
	saveExpense,
} from '../../services/expenseService'
import { itineraryError } from '../../services/itineraryService'
import {
	expenseCategoryLabels,
	expenseTypeLabels,
	formatMoney,
	type Expense,
	type ExpenseCategory,
	type ExpenseFilter,
	type ExpenseSummary,
	type ExpenseType,
} from '../../types/expense'
import type { ItineraryDetail } from '../../types/itinerary'
import { formatDate } from '../../utils/dates'
import { useToast } from '../toast/useToast'

const categories = Object.keys(expenseCategoryLabels) as ExpenseCategory[]
const types = Object.keys(expenseTypeLabels) as ExpenseType[]

export function ItineraryExpenses({ trip, selectedDay }: { trip: ItineraryDetail; selectedDay: string }) {
	const toast = useToast()
	const [filter, setFilter] = useState<ExpenseFilter>({ expenseType: '', category: '' })
	const [data, setData] = useState<{ expenses: Expense[]; summary: ExpenseSummary } | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [deleteError, setDeleteError] = useState('')
	const [reload, setReload] = useState(0)
	const [editor, setEditor] = useState<{ expense?: Expense } | null>(null)
	const [deleting, setDeleting] = useState<Expense | null>(null)
	const [busy, setBusy] = useState(false)

	useEffect(() => {
		let cancelled = false
		Promise.all([getExpenses(trip.id, filter), getExpenseSummary(trip.id, filter)])
			.then(([expenses, summary]) => {
				if (cancelled) return
				setData({ expenses, summary })
				setError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(itineraryError(err, 'Không tải được chi phí'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [trip.id, filter, reload])

	function refresh() {
		setLoading(true)
		setReload((value) => value + 1)
	}

	function changeFilter(next: ExpenseFilter) {
		setLoading(true)
		setFilter(next)
	}

	async function remove() {
		if (!deleting || busy) return
		setBusy(true)
		setDeleteError('')
		try {
			await deleteExpense(trip.id, deleting.id)
			toast.success('Đã xóa khoản chi')
			refresh()
		} catch (err) {
			setDeleteError(itineraryError(err, 'Không xóa được khoản chi'))
		} finally {
			setDeleting(null)
			setBusy(false)
		}
	}

	const filtered = Boolean(filter.expenseType || filter.category)

	return (
		<section className="dx-trips__panel" id="itinerary-expenses">
			<div className="dx-trips__header">
				<div>
					<h2>Chi phí chuyến đi</h2>
					<p>Theo dõi riêng chi phí dự kiến và chi phí thực tế.</p>
				</div>
				<Button type="button" disabled={busy} onClick={() => setEditor({})}>Thêm khoản chi</Button>
			</div>

			{deleteError && <p className="dx-trips__error" role="alert">{deleteError}</p>}

			{!loading && !error && data && (
				<>
					<div className="dx-expense-totals">
						<div>
							<span>Tổng dự kiến</span>
							<strong>{formatMoney(data.summary.plannedTotal)}</strong>
						</div>
						<div>
							<span>Tổng thực tế</span>
							<strong>{formatMoney(data.summary.actualTotal)}</strong>
						</div>
					</div>
					<div className="dx-expense-table-wrap">
						<table className="dx-expense-table">
							<caption>Chi phí toàn chuyến theo nhóm</caption>
							<thead>
								<tr>
									<th scope="col">Nhóm</th>
									<th scope="col">Dự kiến</th>
									<th scope="col">Thực tế</th>
								</tr>
							</thead>
							<tbody>
								{data.summary.categories.map((row) => (
									<tr key={row.category}>
										<th scope="row">{expenseCategoryLabels[row.category]}</th>
										<td>{formatMoney(row.planned)}</td>
										<td>{formatMoney(row.actual)}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</>
			)}

			<div className="dx-expense-filters">
				<Select label="Lọc theo loại chi phí" name="expense-filter-type" value={filter.expenseType}
					onChange={(event) => changeFilter({ ...filter, expenseType: event.target.value as ExpenseType | '' })}>
					<option value="">Tất cả loại</option>
					{types.map((type) => <option key={type} value={type}>{expenseTypeLabels[type]}</option>)}
				</Select>
				<Select label="Lọc theo nhóm chi phí" name="expense-filter-category" value={filter.category}
					onChange={(event) => changeFilter({ ...filter, category: event.target.value as ExpenseCategory | '' })}>
					<option value="">Tất cả nhóm</option>
					{categories.map((category) => (
						<option key={category} value={category}>{expenseCategoryLabels[category]}</option>
					))}
				</Select>
			</div>

			{loading && <p role="status">Đang tải chi phí...</p>}
			{!loading && error && (
				<div className="dx-trips__actions">
					<p className="dx-trips__error" role="alert">{error}</p>
					<Button type="button" size="sm" variant="secondary" onClick={refresh}>Thử lại</Button>
				</div>
			)}
			{!loading && !error && data && (
				<>
					{filtered && (
						<p className="dx-trips__success">
							{filter.expenseType
								? `Tổng theo bộ lọc: ${formatMoney(data.summary.filteredTotal)}`
								: `Theo nhóm đã lọc: dự kiến ${formatMoney(data.summary.categories.find((row) => row.category === filter.category)?.planned ?? 0)} · thực tế ${formatMoney(data.summary.categories.find((row) => row.category === filter.category)?.actual ?? 0)}`}
						</p>
					)}
					{data.expenses.length === 0 ? (
						<p className="dx-trips__empty">
							{filtered ? 'Không có khoản chi phù hợp với bộ lọc.' : 'Chuyến đi chưa có khoản chi nào.'}
						</p>
					) : (
						<ul className="dx-trips__items">
							{data.expenses.map((expense) => (
								<li key={expense.id} className="dx-trips__item">
									<div className="dx-trips__item-body">
										<div className="dx-expense-row">
											<h3>{expense.name}</h3>
											<strong>{formatMoney(expense.amount)}</strong>
										</div>
										<p>
											{expenseCategoryLabels[expense.category]} · {expenseTypeLabels[expense.expenseType]} · {formatDate(expense.expenseDate)}
										</p>
										{expense.note && <p className="dx-trips__text dx-trips__note">{expense.note}</p>}
										<div className="dx-trips__actions">
											<Button type="button" size="sm" variant="secondary" disabled={busy}
												aria-label={`Sửa khoản chi ${expense.name}`}
												onClick={() => setEditor({ expense })}>Sửa</Button>
											<Button type="button" size="sm" variant="secondary" disabled={busy}
												aria-label={`Xóa khoản chi ${expense.name}`}
												onClick={() => setDeleting(expense)}>Xóa</Button>
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</>
			)}

			{editor && (
				<ExpenseEditor
					trip={trip}
					expense={editor.expense}
					initialDate={selectedDay}
					onClose={() => setEditor(null)}
					onSaved={() => {
						setEditor(null)
						toast.success('Đã lưu khoản chi')
						if (filtered) changeFilter({ expenseType: '', category: '' })
						else refresh()
					}}
				/>
			)}
			<ConfirmDialog
				open={deleting !== null}
				title="Xóa khoản chi"
				message={`Bạn có chắc muốn xóa khoản chi "${deleting?.name ?? ''}"?`}
				confirmLabel="Xóa"
				onConfirm={() => void remove()}
				onCancel={() => {
					if (!busy) setDeleting(null)
				}}
			/>
		</section>
	)
}

function ExpenseEditor({ trip, expense, initialDate, onClose, onSaved }: {
	trip: ItineraryDetail
	expense?: Expense
	initialDate: string
	onClose: () => void
	onSaved: () => void
}) {
	const [name, setName] = useState(expense?.name ?? '')
	const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? 'FOOD')
	const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
	const [date, setDate] = useState(expense?.expenseDate ?? initialDate)
	const [type, setType] = useState<ExpenseType>(expense?.expenseType ?? 'PLANNED')
	const [note, setNote] = useState(expense?.note ?? '')
	const [error, setError] = useState('')
	const [saving, setSaving] = useState(false)

	async function submit(event: FormEvent) {
		event.preventDefault()
		if (saving) return
		setError('')
		if (!name.trim()) {
			setError('Vui lòng nhập tên khoản chi')
			return
		}
		const value = amount.trim().replace(',', '.')
		if (!/^\d{1,10}(\.\d{1,2})?$/.test(value)) {
			setError('Số tiền phải từ 0 trở lên, tối đa 10 chữ số phần nguyên và 2 chữ số thập phân')
			return
		}
		if (!date || Number(date.slice(0, 4)) < 1000) {
			setError('Vui lòng chọn ngày chi hợp lệ')
			return
		}
		setSaving(true)
		try {
			await saveExpense(trip.id, {
				name: name.trim(),
				category,
				amount: Number(value),
				expenseDate: date,
				expenseType: type,
				note: note.trim() || null,
			}, expense?.id)
			onSaved()
		} catch (err) {
			setError(itineraryError(err, 'Không lưu được khoản chi'))
			setSaving(false)
		}
	}

	return (
		<Modal title={expense ? 'Sửa khoản chi' : 'Thêm khoản chi'} open onClose={() => {
			if (!saving) onClose()
		}}>
			<form className="dx-trips__form" noValidate onSubmit={(event) => void submit(event)}>
				<Input label="Tên khoản chi" name="expense-name" required maxLength={200}
					value={name} onChange={(event) => setName(event.target.value)} />
				<div className="dx-trips__fields">
					<Select label="Nhóm chi phí" name="expense-category" value={category}
						onChange={(event) => setCategory(event.target.value as ExpenseCategory)}>
						{categories.map((item) => <option key={item} value={item}>{expenseCategoryLabels[item]}</option>)}
					</Select>
					<Input label="Số tiền (VNĐ)" name="expense-amount" type="number" required
						min={0} max={9999999999.99} step="0.01" inputMode="decimal"
						value={amount} onChange={(event) => setAmount(event.target.value)} />
					<Input label="Ngày chi" name="expense-date" type="date" required
						min="1000-01-01" max="9999-12-31"
						value={date} onChange={(event) => setDate(event.target.value)} />
					<Select label="Loại chi phí" name="expense-type" value={type}
						onChange={(event) => setType(event.target.value as ExpenseType)}>
						{types.map((item) => <option key={item} value={item}>{expenseTypeLabels[item]}</option>)}
					</Select>
				</div>
				<p className="dx-muted">Bạn có thể nhập ngày trước chuyến đi nếu đã đặt vé hoặc đặt phòng trước.</p>
				<Textarea label="Ghi chú" name="expense-note" rows={3} maxLength={5000}
					value={note} onChange={(event) => setNote(event.target.value)} />
				{error && <p className="dx-trips__error" role="alert">{error}</p>}
				<div className="dx-trips__actions">
					<Button type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu khoản chi'}</Button>
					<Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Hủy</Button>
				</div>
			</form>
		</Modal>
	)
}
