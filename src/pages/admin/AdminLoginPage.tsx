import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useAuth } from '../../features/auth/useAuth'
import '../user/auth.css'
import './admin.css'

export function AdminLoginPage() {
	const { login, logout } = useAuth()
	const navigate = useNavigate()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [submitting, setSubmitting] = useState(false)

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setSubmitting(true)
		setError('')
		try {
			const user = await login({ email, password })
			if (!user.roles.includes('ADMIN')) {
				await logout()
				setError('Tài khoản không có quyền quản trị')
				return
			}
			navigate('/admin', { replace: true })
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<div className="dx-admin-login">
			<section className="dx-auth dx-auth--admin">
				<p className="dx-admin-login__eyebrow">Khu vực quản trị</p>
				<h1>Đăng nhập quản trị</h1>
				<p className="dx-admin-login__lead">Chào xuân mới. Đăng nhập để biên tập dữ liệu Du Xuân.</p>
				<form className="dx-auth__form" onSubmit={(event) => void handleSubmit(event)}>
					<Input label="Email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
					<Input
						label="Mật khẩu"
						name="password"
						type="password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						required
					/>
					{error && <p className="dx-auth__error">{error}</p>}
					<Button type="submit" disabled={submitting}>
						{submitting ? 'Đang đăng nhập...' : 'Đăng nhập Admin'}
					</Button>
				</form>
				<p>
					<Link to="/">Về trang người dùng</Link>
				</p>
			</section>
		</div>
	)
}
