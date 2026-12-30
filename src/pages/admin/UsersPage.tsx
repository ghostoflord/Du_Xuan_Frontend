import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import { useToast } from '../../features/toast/useToast'
import {
	createAdminUser,
	getAdminUser,
	getAdminUsers,
	updateAdminUser,
	updateAdminUserStatus,
	uploadAdminUserAvatar,
} from '../../services/adminUserService'
import type { UserProfile, UserStatus } from '../../types/user'
import { resolveMediaUrl } from '../../utils/media'
import { userStatusLabels } from '../../utils/statusLabels'
import './users.css'

type LoadState = 'loading' | 'success' | 'error'

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const AVATAR_MAX_BYTES = 5 * 1024 * 1024

function validateAvatarFile(file: File) {
	if (!AVATAR_TYPES.includes(file.type)) {
		return 'Chỉ nhận ảnh JPEG, PNG hoặc WEBP'
	}
	if (file.size > AVATAR_MAX_BYTES) {
		return 'Ảnh tối đa 5MB'
	}
	return ''
}

function replaceObjectUrl(currentUrl: string, file: File | null) {
	if (currentUrl) {
		URL.revokeObjectURL(currentUrl)
	}
	return file ? URL.createObjectURL(file) : ''
}

function AvatarPreview({ src, label }: { src?: string; label: string }) {
	if (src) {
		return <img className="dx-users__avatar" src={src} alt={label} />
	}
	return <ImagePlaceholder label="Chưa có ảnh" size="card" />
}

export function UsersPage() {
	const [q, setQ] = useState('')
	const [status, setStatus] = useState<UserStatus | ''>('')
	const [role, setRole] = useState('')
	const [page, setPage] = useState(1)
	const [users, setUsers] = useState<UserProfile[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')
	const toast = useToast()
	const [viewUser, setViewUser] = useState<UserProfile | null>(null)
	const [editUser, setEditUser] = useState<UserProfile | null>(null)
	const [editFullName, setEditFullName] = useState('')
	const [editPhone, setEditPhone] = useState('')
	const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null)
	const [createOpen, setCreateOpen] = useState(false)
	const [createFullName, setCreateFullName] = useState('')
	const [createEmail, setCreateEmail] = useState('')
	const [createPassword, setCreatePassword] = useState('')
	const [createPhone, setCreatePhone] = useState('')
	const [createRole, setCreateRole] = useState('USER')
	const [createAvatarFile, setCreateAvatarFile] = useState<File | null>(null)
	const [createPreviewUrl, setCreatePreviewUrl] = useState('')
	const [editPreviewUrl, setEditPreviewUrl] = useState('')
	const [saving, setSaving] = useState(false)
	const [pendingStatusUser, setPendingStatusUser] = useState<UserProfile | null>(null)
	const createFileInputRef = useRef<HTMLInputElement>(null)
	const editFileInputRef = useRef<HTMLInputElement>(null)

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
		setEditAvatarFile(null)
		setEditPreviewUrl((currentUrl) => replaceObjectUrl(currentUrl, null))
	}

	function resetCreateForm() {
		setCreateFullName('')
		setCreateEmail('')
		setCreatePassword('')
		setCreatePhone('')
		setCreateRole('USER')
		setCreateAvatarFile(null)
		setCreatePreviewUrl((currentUrl) => replaceObjectUrl(currentUrl, null))
		if (createFileInputRef.current) {
			createFileInputRef.current.value = ''
		}
	}

	function closeCreate() {
		setCreateOpen(false)
		resetCreateForm()
	}

	function closeEdit() {
		setEditUser(null)
		setEditAvatarFile(null)
		setEditPreviewUrl((currentUrl) => replaceObjectUrl(currentUrl, null))
		if (editFileInputRef.current) {
			editFileInputRef.current.value = ''
		}
	}

	function pickAvatarFile(fileList: FileList | null, onValid: (file: File) => void) {
		const file = fileList?.[0]
		if (!file) {
			return
		}
		const message = validateAvatarFile(file)
		if (message) {
			toast.error(message)
			return
		}
		onValid(file)
	}

	async function handleCreateSubmit(event: FormEvent) {
		event.preventDefault()
		setSaving(true)
		setError('')
		try {
			const created = await createAdminUser({
				fullName: createFullName,
				email: createEmail,
				password: createPassword,
				phone: createPhone,
				role: createRole,
			})
			if (createAvatarFile && created.data?.id) {
				await uploadAdminUserAvatar(created.data.id, createAvatarFile)
			}
			toast.success(created.message)
			closeCreate()
			await loadUsers(1)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Tạo người dùng thất bại')
		} finally {
			setSaving(false)
		}
	}

	async function handleEditSubmit(event: FormEvent) {
		event.preventDefault()
		if (!editUser) return
		setSaving(true)
		setError('')
		try {
			const response = await updateAdminUser(editUser.id, {
				fullName: editFullName,
				phone: editPhone,
				avatarUrl: editUser.avatarUrl ?? '',
			})
			if (editAvatarFile) {
				await uploadAdminUserAvatar(editUser.id, editAvatarFile)
			}
			toast.success(editAvatarFile ? 'Cập nhật người dùng thành công' : response.message)
			closeEdit()
			await loadUsers(page)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật thất bại')
		} finally {
			setSaving(false)
		}
	}

	async function confirmStatusChange() {
		if (!pendingStatusUser) return
		const nextStatus: UserStatus = pendingStatusUser.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
		setError('')
		try {
			const response = await updateAdminUserStatus(pendingStatusUser.id, nextStatus)
			toast.success(response.message)
			setPendingStatusUser(null)
			await loadUsers(page)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPendingStatusUser(null)
		}
	}

	return (
		<section className="dx-users">
			<div className="dx-users__toolbar">
				<h1>Quản lý người dùng</h1>
				<Button type="button" onClick={() => setCreateOpen(true)}>
					Thêm người dùng
				</Button>
			</div>
			<form className="dx-users__filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Tìm kiếm" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên hoặc email" />
				<Select label="Trạng thái" name="status" value={status} onChange={(event) => setStatus(event.target.value as UserStatus | '')}>
					<option value="">Tất cả</option>
					<option value="ACTIVE">{userStatusLabels.ACTIVE}</option>
					<option value="BLOCKED">{userStatusLabels.BLOCKED}</option>
				</Select>
				<Select label="Vai trò" name="role" value={role} onChange={(event) => setRole(event.target.value)}>
					<option value="">Tất cả</option>
					<option value="USER">USER</option>
					<option value="ADMIN">ADMIN</option>
				</Select>
				<Button type="submit">Lọc</Button>
			</form>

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
											{userStatusLabels[user.status]}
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

			<Pagination
				page={page}
				totalPages={totalPages}
				disabled={state === 'loading'}
				onPageChange={(nextPage) => void loadUsers(nextPage)}
			/>

			<Modal title="Thêm người dùng" open={createOpen} onClose={closeCreate}>
				<form className="dx-users__edit" onSubmit={(event) => void handleCreateSubmit(event)}>
					<Input label="Họ tên" name="createFullName" value={createFullName} onChange={(event) => setCreateFullName(event.target.value)} required />
					<Input label="Email" name="createEmail" type="email" value={createEmail} onChange={(event) => setCreateEmail(event.target.value)} required />
					<Input
						label="Mật khẩu"
						name="createPassword"
						type="password"
						value={createPassword}
						onChange={(event) => setCreatePassword(event.target.value)}
						minLength={8}
						maxLength={72}
						required
					/>
					<Input label="Số điện thoại" name="createPhone" value={createPhone} onChange={(event) => setCreatePhone(event.target.value)} />
					<Select label="Vai trò" name="createRole" value={createRole} onChange={(event) => setCreateRole(event.target.value)}>
						<option value="USER">USER</option>
						<option value="ADMIN">ADMIN</option>
					</Select>
					<div className="dx-users__avatar-field">
						<p>Ảnh đại diện</p>
						<AvatarPreview src={createPreviewUrl} label="Ảnh đại diện mới" />
						<p className="dx-users__hint">Tải ảnh JPEG/PNG/WEBP, tối đa 5MB. Có thể bỏ trống.</p>
						<div className="dx-users__upload">
							<input
								ref={createFileInputRef}
								className="dx-users__file"
								type="file"
								accept="image/jpeg,image/png,image/webp"
								onChange={(event) => {
									pickAvatarFile(event.target.files, (file) => {
										setCreateAvatarFile(file)
										setCreatePreviewUrl((currentUrl) => replaceObjectUrl(currentUrl, file))
									})
									event.target.value = ''
								}}
							/>
							<Button type="button" variant="secondary" onClick={() => createFileInputRef.current?.click()}>
								Chọn ảnh
							</Button>
						</div>
					</div>
					<Button type="submit" disabled={saving}>
						{saving ? 'Đang lưu...' : 'Lưu'}
					</Button>
				</form>
			</Modal>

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
								<th>Ảnh đại diện</th>
								<td>
									<AvatarPreview src={resolveMediaUrl(viewUser.avatarUrl)} label={viewUser.fullName} />
								</td>
							</tr>
							<tr>
								<th>Vai trò</th>
								<td>{viewUser.roles.join(', ')}</td>
							</tr>
							<tr>
								<th>Trạng thái</th>
								<td>{userStatusLabels[viewUser.status]}</td>
							</tr>
						</tbody>
					</table>
				)}
			</Modal>

			<Modal title="Chỉnh sửa người dùng" open={Boolean(editUser)} onClose={closeEdit}>
				{editUser && (
					<form className="dx-users__edit" onSubmit={(event) => void handleEditSubmit(event)}>
						<Input label="Họ tên" name="editFullName" value={editFullName} onChange={(event) => setEditFullName(event.target.value)} required />
						<Input label="Số điện thoại" name="editPhone" value={editPhone} onChange={(event) => setEditPhone(event.target.value)} />
						<div className="dx-users__avatar-field">
							<p>Ảnh đại diện</p>
							<AvatarPreview
								src={editPreviewUrl || resolveMediaUrl(editUser.avatarUrl)}
								label={editUser.fullName}
							/>
							<p className="dx-users__hint">Tải ảnh JPEG/PNG/WEBP, tối đa 5MB để thay ảnh hiện tại.</p>
							<div className="dx-users__upload">
								<input
									ref={editFileInputRef}
									className="dx-users__file"
									type="file"
									accept="image/jpeg,image/png,image/webp"
									onChange={(event) => {
										pickAvatarFile(event.target.files, (file) => {
											setEditAvatarFile(file)
											setEditPreviewUrl((currentUrl) => replaceObjectUrl(currentUrl, file))
										})
										event.target.value = ''
									}}
								/>
								<Button type="button" variant="secondary" onClick={() => editFileInputRef.current?.click()}>
									Chọn ảnh
								</Button>
							</div>
						</div>
						<Button type="submit" disabled={saving}>
							{saving ? 'Đang lưu...' : 'Lưu'}
						</Button>
					</form>
				)}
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
