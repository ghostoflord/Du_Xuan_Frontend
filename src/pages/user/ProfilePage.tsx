import { useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useAuth } from '../../features/auth/useAuth'
import { useToast } from '../../features/toast/useToast'
import { updateCurrentUser } from '../../services/authService'
import type { UserProfile } from '../../types/user'
import './auth.css'

function ProfileForm({ user }: { user: UserProfile }) {
	const { setUser } = useAuth()
	const toast = useToast()
	const [fullName, setFullName] = useState(user.fullName)
	const [phone, setPhone] = useState(user.phone ?? '')
	const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? '')
	const [error, setError] = useState('')
	const [submitting, setSubmitting] = useState(false)

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setSubmitting(true)
		setError('')
		try {
			const response = await updateCurrentUser({ fullName, phone, avatarUrl })
			if (response.data) {
				setUser(response.data)
			}
			toast.success(response.message)
		} catch (err) {
			const nextError = err instanceof Error ? err.message : 'Cập nhật hồ sơ thất bại'
			setError(nextError)
			toast.error(nextError)
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="dx-auth">
			<h1>Hồ sơ cá nhân</h1>
			<p>Email: {user.email}</p>
			<form className="dx-auth__form" onSubmit={(event) => void handleSubmit(event)}>
				<Input label="Họ tên" name="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
				<Input label="Số điện thoại" name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
				<Input
					label="Avatar URL"
					name="avatarUrl"
					value={avatarUrl}
					onChange={(event) => setAvatarUrl(event.target.value)}
					placeholder="https://..."
				/>
				{avatarUrl && <img className="dx-auth__avatar" src={avatarUrl} alt="Avatar" />}
				{error && <p className="dx-auth__error">{error}</p>}
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Đang lưu...' : 'Lưu hồ sơ'}
				</Button>
			</form>
		</section>
	)
}

export function ProfilePage() {
	const { user } = useAuth()
	if (!user) {
		return null
	}
	return <ProfileForm key={user.id} user={user} />
}
