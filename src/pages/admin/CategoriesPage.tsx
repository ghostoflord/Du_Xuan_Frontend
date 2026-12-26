import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Textarea } from '../../components/common/Textarea'
import { useToast } from '../../features/toast/useToast'
import { createCategory, deleteCategory, getAdminCategories, updateCategory } from '../../services/catalogService'
import type { Category } from '../../types/catalog'
import './catalog.css'

type LoadState = 'loading' | 'success' | 'error'

function slugify(value: string) {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'd')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
}

export function CategoriesPage() {
	const [q, setQ] = useState('')
	const [page, setPage] = useState(1)
	const [items, setItems] = useState<Category[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const toast = useToast()
	const [formOpen, setFormOpen] = useState(false)
	const [editing, setEditing] = useState<Category | null>(null)
	const [name, setName] = useState('')
	const [slug, setSlug] = useState('')
	const [slugTouched, setSlugTouched] = useState(false)
	const [description, setDescription] = useState('')
	const [formError, setFormError] = useState('')
	const [pendingDelete, setPendingDelete] = useState<Category | null>(null)

	async function loadItems(nextPage = page, nextQ = q) {
		setState('loading')
		setError('')
		try {
			const response = await getAdminCategories({ q: nextQ, page: nextPage, size: 10 })
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách danh mục')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false

		getAdminCategories({ q: '', page: 1, size: 10 })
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
				setError(err instanceof Error ? err.message : 'Không tải được danh sách danh mục')
				setState('error')
			})

		return () => {
			cancelled = true
		}
	}, [])

	function openCreate() {
		setEditing(null)
		setName('')
		setSlug('')
		setSlugTouched(false)
		setDescription('')
		setFormError('')
		setFormOpen(true)
	}

	function openEdit(category: Category) {
		setEditing(category)
		setName(category.name)
		setSlug(category.slug)
		setSlugTouched(true)
		setDescription(category.description ?? '')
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
		if (!name.trim() || !slug.trim()) {
			setFormError('Tên danh mục và slug không được để trống')
			return
		}
		setError('')
		try {
			const payload = { name: name.trim(), slug: slug.trim(), description: description.trim() }
			const response = editing ? await updateCategory(editing.id, payload) : await createCategory(payload)
			toast.success(response.message)
			setFormOpen(false)
			if (editing) {
				await loadItems(page)
			} else {
				setQ('')
				await loadItems(1, '')
			}
		} catch (err) {
			const nextError = err instanceof Error ? err.message : 'Lưu danh mục thất bại'
			setFormError(nextError)
			toast.error(nextError)
		}
	}

	async function confirmDelete() {
		if (!pendingDelete) return
		setError('')
		try {
			const response = await deleteCategory(pendingDelete.id)
			toast.success(response.message)
			setPendingDelete(null)
			await loadItems(page)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Xóa danh mục thất bại')
			setPendingDelete(null)
		}
	}

	return (
		<section className="dx-catalog">
			<div className="dx-catalog__toolbar">
				<h1>Quản lý danh mục</h1>
				<Button type="button" onClick={openCreate}>
					Thêm danh mục
				</Button>
			</div>
			<form className="dx-catalog__filters dx-catalog__filters--single" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên hoặc slug" />
				<Button type="submit">Lọc</Button>
			</form>

			{error && <p className="dx-catalog__error">{error}</p>}
			{state === 'loading' && <p className="dx-catalog__state">Đang tải danh sách...</p>}
			{state === 'success' && items.length === 0 && <p className="dx-catalog__state">Không có danh mục phù hợp.</p>}
			{state === 'success' && items.length > 0 && (
				<div className="dx-catalog__table-wrap">
					<table className="dx-catalog__table">
						<thead>
							<tr>
								<th>Tên</th>
								<th>Slug</th>
								<th>Mô tả</th>
								<th>Thao tác</th>
							</tr>
						</thead>
						<tbody>
							{items.map((category) => (
								<tr key={category.id}>
									<td>{category.name}</td>
									<td>{category.slug}</td>
									<td>{category.description || '—'}</td>
									<td className="dx-catalog__actions">
										<Button type="button" variant="secondary" size="sm" onClick={() => openEdit(category)}>
											Sửa
										</Button>
										<Button type="button" variant="danger" size="sm" onClick={() => setPendingDelete(category)}>
											Xóa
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

			<Modal title={editing ? 'Sửa danh mục' : 'Thêm danh mục'} open={formOpen} onClose={() => setFormOpen(false)}>
				<form className="dx-catalog__form" onSubmit={(event) => void handleSubmit(event)}>
					<Input
						label="Tên danh mục"
						name="name"
						value={name}
						onChange={(event) => {
							const nextName = event.target.value
							setName(nextName)
							if (!slugTouched) {
								setSlug(slugify(nextName))
							}
						}}
						required
						maxLength={100}
					/>
					<Input
						label="Slug"
						name="slug"
						value={slug}
						onChange={(event) => {
							setSlugTouched(true)
							setSlug(event.target.value)
						}}
						required
						maxLength={120}
					/>
					<Textarea label="Mô tả" name="description" value={description} onChange={(event) => setDescription(event.target.value)} />
					{formError && <p className="dx-catalog__error">{formError}</p>}
					<Button type="submit">Lưu</Button>
				</form>
			</Modal>

			<ConfirmDialog
				open={Boolean(pendingDelete)}
				title="Xóa danh mục"
				message={pendingDelete ? `Bạn có chắc muốn xóa danh mục ${pendingDelete.name}?` : ''}
				confirmLabel="Xóa"
				onConfirm={() => void confirmDelete()}
				onCancel={() => setPendingDelete(null)}
			/>
		</section>
	)
}
