import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/useAuth'
import './auth-festive.css'

type AuthMode = 'login' | 'register'

type FieldIcon = 'user' | 'email' | 'phone' | 'lock'

function Icon({ name }: { name: FieldIcon | 'eye' | 'eye-off' | 'flower' }) {
	if (name === 'user') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
				<path d="M5.5 18.2c1.4-3 3.7-4.4 6.5-4.4s5.1 1.4 6.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			</svg>
		)
	}
	if (name === 'email') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<rect x="3.5" y="6" width="17" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
				<path d="M4.5 7.5 12 13l7.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
			</svg>
		)
	}
	if (name === 'phone') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path
					d="M7.2 4.8h2.3l1.1 3.2-1.6 1.1a11.4 11.4 0 0 0 5.9 5.9l1.1-1.6 3.2 1.1v2.3c0 .8-.6 1.5-1.4 1.6-6.6.8-13.3-5.9-12.5-12.5.1-.8.8-1.4 1.6-1.4z"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinejoin="round"
				/>
			</svg>
		)
	}
	if (name === 'lock') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<rect x="5.5" y="11" width="13" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
				<path d="M8.5 11V8.4a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" strokeWidth="1.8" />
			</svg>
		)
	}
	if (name === 'flower') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="12" r="2.1" fill="currentColor" />
				<circle cx="12" cy="6.4" r="2.5" fill="currentColor" opacity="0.9" />
				<circle cx="17.3" cy="10.2" r="2.5" fill="currentColor" opacity="0.9" />
				<circle cx="15.3" cy="16.4" r="2.5" fill="currentColor" opacity="0.9" />
				<circle cx="8.7" cy="16.4" r="2.5" fill="currentColor" opacity="0.9" />
				<circle cx="6.7" cy="10.2" r="2.5" fill="currentColor" opacity="0.9" />
			</svg>
		)
	}
	if (name === 'eye') {
		return (
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z" fill="none" stroke="currentColor" strokeWidth="1.8" />
				<circle cx="12" cy="12" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
			</svg>
		)
	}
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M3 4.5 20.5 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
			<path d="M9.2 6.6A9.6 9.6 0 0 1 12 6c5.8 0 9.2 6 9.2 6a16 16 0 0 1-3.2 3.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
			<path d="M6.1 8.3A16 16 0 0 0 2.8 12s3.4 6 9.2 6c1.2 0 2.3-.2 3.3-.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
		</svg>
	)
}

function AuthField({
	id,
	label,
	icon,
	trailing,
	children,
}: {
	id: string
	label: string
	icon: FieldIcon
	trailing?: ReactNode
	children: ReactNode
}) {
	return (
		<label className="dx-auth-field" htmlFor={id}>
			<span className="dx-auth-field__label">
				<Icon name={icon} />
				{label}
			</span>
			<span className="dx-auth-field__control">
				<span className="dx-auth-field__icon">
					<Icon name={icon} />
				</span>
				{children}
				{trailing}
			</span>
		</label>
	)
}

function RegisterCard() {
	const { register } = useAuth()
	const navigate = useNavigate()
	const [fullName, setFullName] = useState('')
	const [email, setEmail] = useState('')
	const [phone, setPhone] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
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
		<section className="dx-auth-card dx-auth-card--register" aria-labelledby="register-title">
			<h1 id="register-title">
				<span className="dx-auth-card__flourish" />
				Đăng ký
				<span className="dx-auth-card__flourish dx-auth-card__flourish--right" />
			</h1>
			<form className="dx-auth-card__form" onSubmit={(event) => void handleSubmit(event)}>
				<AuthField id="register-fullName" label="Họ tên" icon="user">
					<input
						id="register-fullName"
						name="fullName"
						value={fullName}
						onChange={(event) => setFullName(event.target.value)}
						placeholder="Nhập họ tên của bạn..."
						autoComplete="name"
						required
					/>
				</AuthField>
				<AuthField id="register-email" label="Email" icon="email">
					<input
						id="register-email"
						name="email"
						type="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder="Nhập email của bạn..."
						autoComplete="email"
						required
					/>
				</AuthField>
				<AuthField id="register-phone" label="Số điện thoại" icon="phone">
					<input
						id="register-phone"
						name="phone"
						type="tel"
						value={phone}
						onChange={(event) => setPhone(event.target.value)}
						placeholder="Nhập số điện thoại..."
						autoComplete="tel"
					/>
				</AuthField>
				<AuthField
					id="register-password"
					label="Mật khẩu"
					icon="lock"
					trailing={
						<button
							className="dx-auth-field__toggle"
							type="button"
							onClick={() => setShowPassword((value) => !value)}
							aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
						>
							<Icon name={showPassword ? 'eye-off' : 'eye'} />
						</button>
					}
				>
					<input
						id="register-password"
						name="password"
						type={showPassword ? 'text' : 'password'}
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						placeholder="Nhập mật khẩu..."
						autoComplete="new-password"
						minLength={8}
						required
					/>
				</AuthField>
				{error && <p className="dx-auth-card__error">{error}</p>}
				<button className="dx-auth-card__submit" type="submit" disabled={submitting}>
					<Icon name="flower" />
					{submitting ? 'Đang đăng ký...' : 'Đăng ký'}
				</button>
			</form>
			<p className="dx-auth-card__switch">
				Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
			</p>
		</section>
	)
}

function LoginCard() {
	const { login } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const from = (location.state as { from?: string } | null)?.from ?? '/'
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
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
		<section className="dx-auth-card dx-auth-card--login" aria-labelledby="login-title">
			<h1 id="login-title">
				<span className="dx-auth-card__flourish" />
				Đăng nhập
				<span className="dx-auth-card__flourish dx-auth-card__flourish--right" />
			</h1>
			<form className="dx-auth-card__form" onSubmit={(event) => void handleSubmit(event)}>
				<AuthField id="login-email" label="Email" icon="email">
					<input
						id="login-email"
						name="email"
						type="email"
						value={email}
						onChange={(event) => setEmail(event.target.value)}
						placeholder="Nhập email của bạn..."
						autoComplete="email"
						required
					/>
				</AuthField>
				<AuthField
					id="login-password"
					label="Mật khẩu"
					icon="lock"
					trailing={
						<button
							className="dx-auth-field__toggle"
							type="button"
							onClick={() => setShowPassword((value) => !value)}
							aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
						>
							<Icon name={showPassword ? 'eye-off' : 'eye'} />
						</button>
					}
				>
					<input
						id="login-password"
						name="password"
						type={showPassword ? 'text' : 'password'}
						value={password}
						onChange={(event) => setPassword(event.target.value)}
						placeholder="Nhập mật khẩu..."
						autoComplete="current-password"
						required
					/>
				</AuthField>
				{error && <p className="dx-auth-card__error">{error}</p>}
				<button className="dx-auth-card__submit" type="submit" disabled={submitting}>
					<Icon name="flower" />
					{submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
				</button>
			</form>
			<p className="dx-auth-card__switch">
				Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
			</p>
		</section>
	)
}

export function AuthFestivePage({ mode }: { mode: AuthMode }) {
	const { user, loading } = useAuth()

	if (loading) {
		return (
			<div className="dx-auth-scene dx-auth-scene--loading">
				<p role="status">Đang kiểm tra đăng nhập...</p>
			</div>
		)
	}

	if (user) {
		return <Navigate to={mode === 'register' ? '/profile' : '/'} replace />
	}

	return (
		<div className={`dx-auth-scene dx-auth-scene--${mode}`}>
			<Link to="/" className="dx-auth-scene__home">
				Du Xuân
			</Link>
			<div className="dx-auth-scene__cards">
				{mode === 'register' ? <RegisterCard /> : <LoginCard />}
			</div>
			<footer className="dx-auth-scene__footer">Du Xuân – Khám phá nét đẹp Tết Việt</footer>
		</div>
	)
}
