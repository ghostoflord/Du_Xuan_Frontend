import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import { useToast } from '../../features/toast/useToast'
import { getAdminCategories, getAdminProvinces } from '../../services/catalogService'
import { getAdminDestinations, updateDestinationStatus } from '../../services/destinationService'
import type { Category, Province } from '../../types/catalog'
import type { DestinationStatus, DestinationSummary } from '../../types/destination'
import { destinationStatusLabels } from '../../utils/statusLabels'
import './catalog.css'
import './destination-form.css'

type LoadState = 'loading' | 'success' | 'error'

export function DestinationsPage() {
	const toast = useToast()
	const [q, setQ] = useState('')
	const [status, setStatus] = useState<DestinationStatus | ''>('')
	const [provinceId, setProvinceId] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [page, setPage] = useState(1)
	const [items, setItems] = useState<DestinationSummary[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [provinces, setProvinces] = useState<Province[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const [pending, setPending] = useState<DestinationSummary | null>(null)
	const [nextStatus, setNextStatus] = useState<DestinationStatus>('PUBLISHED')

	async function loadItems(nextPage = page) {
		setState('loading')
		setError('')
		try {
			const response = await getAdminDestinations({ q, status, provinceId, categoryId, page: nextPage, size: 10 })
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách địa điểm')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false
		async function loadFilters() {
			const loadedProvinces: Province[] = []
			let provincePage = 0
			let provincePages = 1
			while (provincePage < provincePages) {
				provincePage += 1
				const provinceResponse = await getAdminProvinces({ page: provincePage, size: 50 })
				loadedProvinces.push(...(provinceResponse.data?.items ?? []))
				provincePages = provinceResponse.data?.totalPages ?? provincePage
			}

			const loadedCategories: Category[] = []
			let categoryPage = 0
			let categoryPages = 1
			while (categoryPage < categoryPages) {
				categoryPage += 1
				const categoryResponse = await getAdminCategories({ page: categoryPage, size: 50 })
				loadedCategories.push(...(categoryResponse.data?.items ?? []))
				categoryPages = categoryResponse.data?.totalPages ?? categoryPage
			}

			const destinationResponse = await getAdminDestinations({ page: 1, size: 10 })
			if (cancelled) return
			setItems(destinationResponse.data?.items ?? [])
			setTotalPages(destinationResponse.data?.totalPages ?? 0)
			setPage(destinationResponse.data?.page ?? 1)
			setProvinces(loadedProvinces)
			setCategories(loadedCategories)
			setState('success')
		}

		void loadFilters().catch((err: unknown) => {
			if (cancelled) return
			setError(err instanceof Error ? err.message : 'Không tải được danh sách địa điểm')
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
			const response = await updateDestinationStatus(pending.id, nextStatus)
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
				<h1>Quản lý địa điểm</h1>
				<Link to="/admin/destinations/new">
					<Button type="button">Thêm địa điểm</Button>
				</Link>
			</div>
			<form className="dx-catalog__filters dx-destination-filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên, địa chỉ hoặc slug" />
				<Select label="Tỉnh/thành" name="provinceId" value={provinceId} onChange={(event) => setProvinceId(event.target.value)}>
					<option value="">Tất cả</option>
					{provinces.map((province) => (
						<option key={province.id} value={String(province.id)}>
							{province.name}
						</option>
					))}
				</Select>
				<Select label="Danh mục" name="categoryId" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
					<option value="">Tất cả</option>
					{categories.map((category) => (
						<option key={category.id} value={String(category.id)}>
							{category.name}
						</option>
					))}
				</Select>
				<Select label="Trạng thái" name="status" value={status} onChange={(event) => setStatus(event.target.value as DestinationStatus | '')}>
					<option value="">Tất cả</option>
					<option value="DRAFT">{destinationStatusLabels.DRAFT}</option>
					<option value="PUBLISHED">{destinationStatusLabels.PUBLISHED}</option>
					<option value="INACTIVE">{destinationStatusLabels.INACTIVE}</option>
				</Select>
				<Button type="submit">Lọc</Button>
			</form>

			{error && <p className="dx-catalog__error">{error}</p>}
			{state === 'loading' && <p className="dx-catalog__state">Đang tải danh sách...</p>}
			{state === 'success' && items.length === 0 && <p className="dx-catalog__state">Không có địa điểm phù hợp.</p>}
			{state === 'success' && items.length > 0 && (
				<div className="dx-catalog__table-wrap">
					<table className="dx-catalog__table">
						<thead>
							<tr>
								<th>Tên</th>
								<th>Tỉnh/thành</th>
								<th>Danh mục</th>
								<th>Trạng thái</th>
								<th>Thao tác</th>
							</tr>
						</thead>
						<tbody>
							{items.map((item) => (
								<tr key={item.id}>
									<td>{item.name}</td>
									<td>{item.provinceName}</td>
									<td>{item.categoryNames.join(', ') || '—'}</td>
									<td>
										<span className={`dx-catalog__badge dx-catalog__badge--${item.status === 'PUBLISHED' ? 'active' : 'inactive'}`}>
											{destinationStatusLabels[item.status]}
										</span>
									</td>
									<td className="dx-catalog__actions">
										<Link to={`/admin/destinations/${item.id}`}>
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
										{item.status !== 'INACTIVE' && (
											<Button
												type="button"
												variant="danger"
												size="sm"
												onClick={() => {
													setPending(item)
													setNextStatus('INACTIVE')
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

			<Pagination
				page={page}
				totalPages={totalPages}
				disabled={state === 'loading'}
				onPageChange={(nextPage) => void loadItems(nextPage)}
			/>

			<ConfirmDialog
				open={Boolean(pending)}
				title={
					nextStatus === 'PUBLISHED'
						? 'Xuất bản địa điểm'
						: nextStatus === 'DRAFT'
							? 'Chuyển về nháp'
							: 'Ẩn địa điểm'
				}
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
