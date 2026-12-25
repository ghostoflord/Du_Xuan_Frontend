import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { useAuth } from '../../features/auth/useAuth'
import './auth.css'

export function RegisterPage() {
	const { register } = useAuth()
	const navigate = useNavigate()
	const [fullName, setFullName] = useState('')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [submitting, setSubmitting] = useState(false)

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setSubmitting(true)
		setError('')
		try {
			await register({ fullName, email, password, phone })
			navigate('/profile', { replace: true })
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Đăng ký thất bại')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<section className="dx-auth">
			<h1>Đăng ký</h1>
			<form className="dx-auth__form" onSubmit={(event) => void handleSubmit(event)}>
				<Input label="Họ tên" name="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
				<Input label="Email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
				<Input label="Số điện thoại" name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
				<Input
					label="Mật khẩu"
					name="password"
					type="password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					minLength={8}
					required
				/>
				{error && <p className="dx-auth__error">{error}</p>}
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Đang đăng ký...' : 'Đăng ký'}
				</Button>
			</form>
			<p>
				Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
			</p>
		</section>
	)
}
