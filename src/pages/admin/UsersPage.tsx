import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import { getAdminUser, getAdminUsers, updateAdminUser, updateAdminUserStatus } from '../../services/adminUserService'
import type { UserProfile, UserStatus } from '../../types/user'
import './users.css'

type LoadState = 'loading' | 'success' | 'error'

export function UsersPage() {
	const [q, setQ] = useState('')
	const [status, setStatus] = useState<UserStatus | ''>('')
	const [role, setRole] = useState('')
	const [page, setPage] = useState(1)
	const [users, setUsers] = useState<UserProfile[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const [message, setMessage] = useState('')
	const [viewUser, setViewUser] = useState<UserProfile | null>(null)
	const [editUser, setEditUser] = useState<UserProfile | null>(null)
	const [editFullName, setEditFullName] = useState('')
	const [editPhone, setEditPhone] = useState('')
	const [editAvatarUrl, setEditAvatarUrl] = useState('')
	const [pendingStatusUser, setPendingStatusUser] = useState<UserProfile | null>(null)

	async function loadUsers(nextPage = page) {
		setState('loading')
		setError('')
		try {
			const response = await getAdminUsers({ q, status, role, page: nextPage, size: 10 })
			setUsers(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setUsers([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách người dùng')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false

		getAdminUsers({ q: '', status: '', role: '', page: 1, size: 10 })
			.then((response) => {
				if (cancelled) {
					return
				}
				setUsers(response.data?.items ?? [])
				setTotalPages(response.data?.totalPages ?? 0)
				setPage(response.data?.page ?? 1)
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) {
					return
				}
				setUsers([])
				setError(err instanceof Error ? err.message : 'Không tải được danh sách người dùng')
				setState('error')
			})

		return () => {
			cancelled = true
		}
	}, [])

	async function handleSearch(event: FormEvent) {
		event.preventDefault()
		await loadUsers(1)
	}

	async function openView(id: number) {
		const response = await getAdminUser(id)
		setViewUser(response.data ?? null)
	}

	function openEdit(user: UserProfile) {
		setEditUser(user)
		setEditFullName(user.fullName)
		setEditPhone(user.phone ?? '')
		setEditAvatarUrl(user.avatarUrl ?? '')
	}

	async function handleEditSubmit(event: FormEvent) {
		event.preventDefault()
		if (!editUser) return
		setMessage('')
		setError('')
		try {
			const response = await updateAdminUser(editUser.id, {
				fullName: editFullName,
				phone: editPhone,
				avatarUrl: editAvatarUrl,
			})
			setMessage(response.message)
			setEditUser(null)
			await loadUsers(page)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Cập nhật thất bại')
		}
	}

	async function confirmStatusChange() {
		if (!pendingStatusUser) return
		const nextStatus: UserStatus = pendingStatusUser.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
		setMessage('')
		setError('')
		try {
			const response = await updateAdminUserStatus(pendingStatusUser.id, nextStatus)
			setMessage(response.message)
			setPendingStatusUser(null)
			await loadUsers(page)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPendingStatusUser(null)
		}
	}

	return (
		<section className="dx-users">
			<h1>Quản lý người dùng</h1>
			<form className="dx-users__filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên hoặc email" />
				<Select label="Trạng thái" name="status" value={status} onChange={(event) => setStatus(event.target.value as UserStatus | '')}>
					<option value="">Tất cả</option>
					<option value="ACTIVE">ACTIVE</option>
					<option value="BLOCKED">BLOCKED</option>
				</Select>
				<Select label="Vai trò" name="role" value={role} onChange={(event) => setRole(event.target.value)}>
					<option value="">Tất cả</option>
					<option value="USER">USER</option>
					<option value="ADMIN">ADMIN</option>
				</Select>
				<Button type="submit">Lọc</Button>
			</form>

			{message && <p className="dx-users__success">{message}</p>}
			{error && <p className="dx-users__error">{error}</p>}
			{state === 'loading' && <p className="dx-users__state">Đang tải danh sách...</p>}
			{state === 'success' && users.length === 0 && <p className="dx-users__state">Không có người dùng phù hợp.</p>}
			{state === 'success' && users.length > 0 && (
				<div className="dx-users__table-wrap">
					<table className="dx-users__table">
						<thead>
							<tr>
								<th>Họ tên</th>
								<th>Email</th>
								<th>Vai trò</th>
								<th>Trạng thái</th>
								<th>Thao tác</th>
							</tr>
						</thead>
						<tbody>
							{users.map((user) => (
								<tr key={user.id}>
									<td>{user.fullName}</td>
									<td>{user.email}</td>
									<td>
										<span className="dx-users__badge dx-users__badge--role">{user.roles.join(', ')}</span>
									</td>
									<td>
										<span className={`dx-users__badge dx-users__badge--${user.status === 'ACTIVE' ? 'active' : 'blocked'}`}>
											{user.status}
										</span>
									</td>
									<td className="dx-users__actions">
										<Button type="button" variant="secondary" size="sm" onClick={() => void openView(user.id)}>
											Xem
										</Button>
										<Button type="button" variant="secondary" size="sm" onClick={() => openEdit(user)}>
											Sửa
										</Button>
										<Button
											type="button"
											variant={user.status === 'ACTIVE' ? 'danger' : 'primary'}
											size="sm"
											onClick={() => setPendingStatusUser(user)}
										>
											{user.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
										</Button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{totalPages > 1 && (
				<div className="dx-users__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => void loadUsers(page - 1)}>
						Trước
					</Button>
					<span>
						Trang {page}/{totalPages}
					</span>
					<Button type="button" variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => void loadUsers(page + 1)}>
						Sau
					</Button>
				</div>
			)}

			<Modal title="Chi tiết người dùng" open={Boolean(viewUser)} onClose={() => setViewUser(null)}>
				{viewUser && (
					<table className="dx-users__detail-table">
						<tbody>
							<tr>
								<th>Họ tên</th>
								<td>{viewUser.fullName}</td>
							</tr>
							<tr>
								<th>Email</th>
								<td>{viewUser.email}</td>
							</tr>
							<tr>
								<th>SĐT</th>
								<td>{viewUser.phone || '—'}</td>
							</tr>
							<tr>
								<th>Avatar</th>
								<td>{viewUser.avatarUrl || '—'}</td>
							</tr>
							<tr>
								<th>Vai trò</th>
								<td>{viewUser.roles.join(', ')}</td>
							</tr>
							<tr>
								<th>Trạng thái</th>
								<td>{viewUser.status}</td>
							</tr>
						</tbody>
					</table>
				)}
			</Modal>

			<Modal title="Chỉnh sửa người dùng" open={Boolean(editUser)} onClose={() => setEditUser(null)}>
				<form className="dx-users__edit" onSubmit={(event) => void handleEditSubmit(event)}>
					<Input label="Họ tên" name="editFullName" value={editFullName} onChange={(event) => setEditFullName(event.target.value)} required />
					<Input label="Số điện thoại" name="editPhone" value={editPhone} onChange={(event) => setEditPhone(event.target.value)} />
					<Input label="Avatar URL" name="editAvatarUrl" value={editAvatarUrl} onChange={(event) => setEditAvatarUrl(event.target.value)} />
					<Button type="submit">Lưu</Button>
				</form>
			</Modal>

			<ConfirmDialog
				open={Boolean(pendingStatusUser)}
				title={pendingStatusUser?.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
				message={
					pendingStatusUser
						? `Bạn có chắc muốn ${pendingStatusUser.status === 'ACTIVE' ? 'khóa' : 'mở khóa'} ${pendingStatusUser.email}?`
						: ''
				}
				confirmLabel={pendingStatusUser?.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
				onConfirm={() => void confirmStatusChange()}
				onCancel={() => setPendingStatusUser(null)}
			/>
		</section>
	)
}
