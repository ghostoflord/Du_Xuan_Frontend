import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { useToast } from '../../features/toast/useToast'
import { getAdminFestivals, updateFestivalStatus } from '../../services/festivalService'
import type { FestivalStatus, FestivalSummary } from '../../types/festival'
import { formatDateRange } from '../../utils/dates'
import './catalog.css'
import './festival-form.css'

type LoadState = 'loading' | 'success' | 'error'

export function FestivalsPage() {
	const toast = useToast()
	const [q, setQ] = useState('')
	const [status, setStatus] = useState<FestivalStatus | ''>('')
	const [page, setPage] = useState(1)
	const [items, setItems] = useState<FestivalSummary[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const [pending, setPending] = useState<FestivalSummary | null>(null)
	const [nextStatus, setNextStatus] = useState<FestivalStatus>('PUBLISHED')

	async function loadItems(nextPage = page) {
		setState('loading')
		setError('')
		try {
			const response = await getAdminFestivals({ q, status, page: nextPage, size: 10 })
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách lễ hội')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false
		getAdminFestivals({ page: 1, size: 10 })
			.then((response) => {
				if (cancelled) return
				setItems(response.data?.items ?? [])
				setTotalPages(response.data?.totalPages ?? 0)
				setPage(response.data?.page ?? 1)
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(err instanceof Error ? err.message : 'Không tải được danh sách lễ hội')
				setState('error')
			})
		return () => {
			cancelled = true
		}
	}, [])

	async function handleSearch(event: FormEvent) {
		event.preventDefault()
		await loadItems(1)
	}

	async function confirmStatusChange() {
		if (!pending) return
		try {
			const response = await updateFestivalStatus(pending.id, nextStatus)
			toast.success(response.message)
			setPending(null)
			await loadItems(page)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPending(null)
		}
	}

	return (
		<section className="dx-catalog">
			<div className="dx-catalog__toolbar">
				<h1>Quản lý lễ hội</h1>
				<Link to="/admin/festivals/new">
					<Button type="button">Thêm lễ hội</Button>
				</Link>
			</div>
			<form className="dx-catalog__filters dx-festival-filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên lễ hội" />
				<Select
					label="Trạng thái"
					name="status"
					value={status}
					onChange={(event) => setStatus(event.target.value as FestivalStatus | '')}
				>
					<option value="">Tất cả</option>
					<option value="DRAFT">DRAFT</option>
					<option value="PUBLISHED">PUBLISHED</option>
					<option value="CANCELLED">CANCELLED</option>
				</Select>
				<Button type="submit">Lọc</Button>
			</form>

			{error && <p className="dx-catalog__error">{error}</p>}
			{state === 'loading' && <p className="dx-catalog__state">Đang tải danh sách...</p>}
			{state === 'success' && items.length === 0 && <p className="dx-catalog__state">Không có lễ hội phù hợp.</p>}
			{state === 'success' && items.length > 0 && (
				<div className="dx-catalog__table-wrap">
					<table className="dx-catalog__table">
						<thead>
							<tr>
								<th>Tên</th>
								<th>Thời gian</th>
								<th>Trạng thái</th>
								<th>Thao tác</th>
							</tr>
						</thead>
						<tbody>
							{items.map((item) => (
								<tr key={item.id}>
									<td>{item.name}</td>
									<td>{formatDateRange(item.startDate, item.endDate)}</td>
									<td>
										<span className={`dx-catalog__badge dx-catalog__badge--${item.status === 'PUBLISHED' ? 'active' : 'inactive'}`}>
											{item.status}
										</span>
									</td>
									<td className="dx-catalog__actions">
										<Link to={`/admin/festivals/${item.id}`}>
											<Button type="button" variant="secondary" size="sm">
												Sửa
											</Button>
										</Link>
										{item.status !== 'DRAFT' && (
											<Button
												type="button"
												variant="secondary"
												size="sm"
												onClick={() => {
													setPending(item)
													setNextStatus('DRAFT')
												}}
											>
												Nháp
											</Button>
										)}
										{item.status !== 'PUBLISHED' && (
											<Button
												type="button"
												size="sm"
												onClick={() => {
													setPending(item)
													setNextStatus('PUBLISHED')
												}}
											>
												Xuất bản
											</Button>
										)}
										{item.status !== 'CANCELLED' && (
											<Button
												type="button"
												variant="danger"
												size="sm"
												onClick={() => {
													setPending(item)
													setNextStatus('CANCELLED')
												}}
											>
												Ẩn
											</Button>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{totalPages > 1 && (
				<div className="dx-catalog__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => void loadItems(page - 1)}>
						Trước
					</Button>
					<span>
						Trang {page}/{totalPages}
					</span>
					<Button type="button" variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => void loadItems(page + 1)}>
						Sau
					</Button>
				</div>
			)}

			<ConfirmDialog
				open={Boolean(pending)}
				title={nextStatus === 'PUBLISHED' ? 'Xuất bản lễ hội' : nextStatus === 'DRAFT' ? 'Chuyển về nháp' : 'Ẩn lễ hội'}
				message={
					pending
						? `Bạn có chắc muốn ${
								nextStatus === 'PUBLISHED' ? 'xuất bản' : nextStatus === 'DRAFT' ? 'chuyển về nháp' : 'ẩn'
							} ${pending.name}?`
						: ''
				}
				confirmLabel={nextStatus === 'PUBLISHED' ? 'Xuất bản' : nextStatus === 'DRAFT' ? 'Nháp' : 'Ẩn'}
				onConfirm={() => void confirmStatusChange()}
				onCancel={() => setPending(null)}
			/>
		</section>
	)
}
