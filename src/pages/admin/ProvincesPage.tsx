import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { useToast } from '../../features/toast/useToast'
import {
	createProvince,
	getAdminProvinces,
	updateProvince,
	updateProvinceStatus,
} from '../../services/catalogService'
import type { Province, ProvinceStatus } from '../../types/catalog'
import './catalog.css'

type LoadState = 'loading' | 'success' | 'error'

export function ProvincesPage() {
	const [q, setQ] = useState('')
	const [status, setStatus] = useState<ProvinceStatus | ''>('')
	const [page, setPage] = useState(1)
	const [items, setItems] = useState<Province[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const toast = useToast()
	const [formOpen, setFormOpen] = useState(false)
	const [editing, setEditing] = useState<Province | null>(null)
	const [code, setCode] = useState('')
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [formError, setFormError] = useState('')
	const [pendingStatus, setPendingStatus] = useState<Province | null>(null)

	async function loadItems(nextPage = page, nextQ = q, nextStatus = status) {
		setState('loading')
		setError('')
		try {
			const response = await getAdminProvinces({ q: nextQ, status: nextStatus, page: nextPage, size: 10 })
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách tỉnh/thành')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false

		getAdminProvinces({ q: '', status: '', page: 1, size: 10 })
			.then((response) => {
				if (cancelled) return
				setItems(response.data?.items ?? [])
				setTotalPages(response.data?.totalPages ?? 0)
				setPage(response.data?.page ?? 1)
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setItems([])
				setError(err instanceof Error ? err.message : 'Không tải được danh sách tỉnh/thành')
				setState('error')
			})

		return () => {
			cancelled = true
		}
	}, [])

	function openCreate() {
		setEditing(null)
		setCode('')
		setName('')
		setDescription('')
		setFormError('')
		setFormOpen(true)
	}

	function openEdit(province: Province) {
		setEditing(province)
		setCode(province.code)
		setName(province.name)
		setDescription(province.description ?? '')
		setFormError('')
		setFormOpen(true)
	}

	async function handleSearch(event: FormEvent) {
		event.preventDefault()
		await loadItems(1)
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setFormError('')
		if (!code.trim() || !name.trim()) {
			setFormError('Mã tỉnh và tên tỉnh không được để trống')
			return
		}
		setError('')
		try {
			const payload = { code: code.trim(), name: name.trim(), description: description.trim() }
			const response = editing ? await updateProvince(editing.id, payload) : await createProvince(payload)
			toast.success(response.message)
			setFormOpen(false)
			if (editing) {
				await loadItems(page)
			} else {
				setQ('')
				setStatus('')
				await loadItems(1, '', '')
			}
		} catch (err) {
			const nextError = err instanceof Error ? err.message : 'Lưu tỉnh/thành thất bại'
			setFormError(nextError)
			toast.error(nextError)
		}
	}

	async function confirmStatusChange() {
		if (!pendingStatus) return
		const nextStatus: ProvinceStatus = pendingStatus.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
		setError('')
		try {
			const response = await updateProvinceStatus(pendingStatus.id, nextStatus)
			toast.success(response.message)
			setPendingStatus(null)
			await loadItems(page)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPendingStatus(null)
		}
	}

	return (
		<section className="dx-catalog">
			<div className="dx-catalog__toolbar">
				<h1>Quản lý tỉnh/thành</h1>
				<Button type="button" onClick={openCreate}>
					Thêm tỉnh/thành
				</Button>
			</div>
			<form className="dx-catalog__filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên hoặc mã tỉnh" />
				<Select label="Trạng thái" name="status" value={status} onChange={(event) => setStatus(event.target.value as ProvinceStatus | '')}>
					<option value="">Tất cả</option>
					<option value="ACTIVE">ACTIVE</option>
					<option value="INACTIVE">INACTIVE</option>
				</Select>
				<Button type="submit">Lọc</Button>
			</form>

			{error && <p className="dx-catalog__error">{error}</p>}
			{state === 'loading' && <p className="dx-catalog__state">Đang tải danh sách...</p>}
			{state === 'success' && items.length === 0 && (
				<p className="dx-catalog__state">Chưa có tỉnh/thành. Thêm dữ liệu nền trước khi nhập địa điểm.</p>
			)}
			{state === 'success' && items.length > 0 && (
				<div className="dx-catalog__table-wrap">
					<table className="dx-catalog__table">
						<thead>
							<tr>
								<th>Mã</th>
								<th>Tên</th>
								<th>Mô tả</th>
								<th>Trạng thái</th>
								<th>Thao tác</th>
							</tr>
						</thead>
						<tbody>
							{items.map((province) => (
								<tr key={province.id}>
									<td>{province.code}</td>
									<td>{province.name}</td>
									<td>{province.description || '—'}</td>
									<td>
										<span className={`dx-catalog__badge dx-catalog__badge--${province.status === 'ACTIVE' ? 'active' : 'inactive'}`}>
											{province.status}
										</span>
									</td>
									<td className="dx-catalog__actions">
										<Button type="button" variant="secondary" size="sm" onClick={() => openEdit(province)}>
											Sửa
										</Button>
										<Button
											type="button"
											variant={province.status === 'ACTIVE' ? 'danger' : 'primary'}
											size="sm"
											onClick={() => setPendingStatus(province)}
										>
											{province.status === 'ACTIVE' ? 'Ẩn' : 'Hiện'}
										</Button>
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

			<Modal title={editing ? 'Sửa tỉnh/thành' : 'Thêm tỉnh/thành'} open={formOpen} onClose={() => setFormOpen(false)}>
				<form className="dx-catalog__form" onSubmit={(event) => void handleSubmit(event)}>
					<Input label="Mã tỉnh" name="code" value={code} onChange={(event) => setCode(event.target.value)} required maxLength={20} />
					<Input label="Tên tỉnh/thành" name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} />
					<Textarea label="Mô tả" name="description" value={description} onChange={(event) => setDescription(event.target.value)} />
					{formError && <p className="dx-catalog__error">{formError}</p>}
					<Button type="submit">Lưu</Button>
				</form>
			</Modal>

			<ConfirmDialog
				open={Boolean(pendingStatus)}
				title={pendingStatus?.status === 'ACTIVE' ? 'Ẩn tỉnh/thành' : 'Hiện tỉnh/thành'}
				message={
					pendingStatus
						? `Bạn có chắc muốn ${pendingStatus.status === 'ACTIVE' ? 'ẩn' : 'hiện lại'} ${pendingStatus.name}?`
						: ''
				}
				confirmLabel={pendingStatus?.status === 'ACTIVE' ? 'Ẩn' : 'Hiện'}
				onConfirm={() => void confirmStatusChange()}
				onCancel={() => setPendingStatus(null)}
			/>
		</section>
	)
}
