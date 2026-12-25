import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useAuth } from '../../features/auth/useAuth'
import './auth.css'

export function LoginPage() {
	const { login } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const from = (location.state as { from?: string } | null)?.from ?? '/'
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [submitting, setSubmitting] = useState(false)

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setSubmitting(true)
		setError('')
		try {
			await login({ email, password })
			navigate(from, { replace: true })
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="dx-auth">
			<h1>Đăng nhập</h1>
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
					{submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
				</Button>
			</form>
			<p>
				Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
			</p>
		</section>
	)
}
