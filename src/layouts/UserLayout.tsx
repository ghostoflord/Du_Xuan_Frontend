import { useState, type FormEvent, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import headerDao from '../assets/header-dao.png'
import { useAuth } from '../features/auth/useAuth'
import { resolveMediaUrl } from '../utils/media'
import './layouts.css'

function NavIcon({ children }: { children: ReactNode }) {
	return (
		<span className="dx-nav__icon" aria-hidden="true">
			{children}
		</span>
	)
}

export function UserLayout() {
	const { user, isAdmin, logout } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const [menuOpen, setMenuOpen] = useState(false)
	const [accountOpen, setAccountOpen] = useState(false)
	const isHome = location.pathname === '/'

	async function handleLogout() {
		setAccountOpen(false)
		await logout()
		navigate('/')
	}

	function handleHeaderSearch(event: FormEvent) {
		event.preventDefault()
		navigate('/explore')
		setMenuOpen(false)
	}

	return (
		<div className="dx-shell">
			<header className="dx-header">
				<NavLink to="/" className="dx-brand" onClick={() => setMenuOpen(false)}>
					<img className="dx-header__dao" src={headerDao} alt="" />
					<span className="dx-brand__mark" aria-hidden="true">
						<svg viewBox="0 0 48 48">
							<circle cx="24" cy="24" r="6" fill="#e0a21a" />
							<ellipse cx="24" cy="12" rx="6" ry="8" fill="#ffe27a" />
							<ellipse cx="24" cy="36" rx="6" ry="8" fill="#f6d35a" />
							<ellipse cx="12" cy="24" rx="8" ry="6" fill="#ffe89a" />
							<ellipse cx="36" cy="24" rx="8" ry="6" fill="#efc43f" />
							<ellipse cx="15.5" cy="15.5" rx="6.5" ry="5" fill="#ffe9a0" transform="rotate(-40 15.5 15.5)" />
							<ellipse cx="32.5" cy="15.5" rx="6.5" ry="5" fill="#f8d768" transform="rotate(40 32.5 15.5)" />
							<ellipse cx="15.5" cy="32.5" rx="6.5" ry="5" fill="#f0c14b" transform="rotate(40 15.5 32.5)" />
							<ellipse cx="32.5" cy="32.5" rx="6.5" ry="5" fill="#e8b42e" transform="rotate(-40 32.5 32.5)" />
						</svg>
					</span>
					<span>
						<strong>Du Xuân</strong>
						<small>Khám phá đất Việt dịp Tết</small>
					</span>
				</NavLink>

				<button
					type="button"
					className="dx-header__menu"
					aria-expanded={menuOpen}
					aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
					onClick={() => setMenuOpen((open) => !open)}
				>
					<span />
					<span />
					<span />
				</button>

				<nav className={`dx-nav${menuOpen ? ' is-open' : ''}`}>
					<NavLink to="/" end onClick={() => setMenuOpen(false)}>
						<NavIcon>
							<svg viewBox="0 0 24 24">
								<path d="M4 11.5 12 5l8 6.5V20H4z" fill="none" stroke="currentColor" strokeWidth="1.8" />
							</svg>
						</NavIcon>
						Trang chủ
					</NavLink>
					<NavLink to="/explore" onClick={() => setMenuOpen(false)}>
						<NavIcon>
							<svg viewBox="0 0 24 24">
								<path d="M12 21s-6.5-6-6.5-10.2A6.5 6.5 0 0 1 18.5 10.8C18.5 15 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
							</svg>
						</NavIcon>
						Địa điểm
					</NavLink>
					<NavLink to="/festivals" onClick={() => setMenuOpen(false)}>
						<NavIcon>
							<svg viewBox="0 0 24 24">
								<path d="M12 4v2M8 8h8l1 3v6l-1 3H8L7 17V11z" fill="none" stroke="currentColor" strokeWidth="1.8" />
							</svg>
						</NavIcon>
						Lễ hội
					</NavLink>
					<NavLink to="/itineraries" onClick={() => setMenuOpen(false)}>
						<NavIcon>
							<svg viewBox="0 0 24 24">
								<path d="M12 20s-5.5-4.8-5.5-8.6A5.5 5.5 0 0 1 17.5 11.4C17.5 15.2 12 20 12 20Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
								<circle cx="12" cy="11.2" r="1.6" fill="currentColor" />
							</svg>
						</NavIcon>
						Gợi ý hành trình
					</NavLink>
					{user && (
						<NavLink to="/favorites" onClick={() => setMenuOpen(false)}>
							<NavIcon>
								<svg viewBox="0 0 24 24">
									<path d="M12 19s-7-4.4-7-9.1A3.9 3.9 0 0 1 12 7.2a3.9 3.9 0 0 1 7 2.7C19 14.6 12 19 12 19Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
								</svg>
							</NavIcon>
							Yêu thích
						</NavLink>
					)}
				</nav>

				<div className="dx-header__tools">
					<button type="button" className="dx-header__icon" aria-label="Tìm kiếm" onClick={handleHeaderSearch}>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
							<path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
						</svg>
					</button>
					<div className="dx-header__account">
						<button
							type="button"
							className="dx-header__avatar"
							aria-expanded={accountOpen}
							aria-label="Tài khoản"
							onClick={() => setAccountOpen((open) => !open)}
						>
							{user?.avatarUrl ? <img src={resolveMediaUrl(user.avatarUrl)} alt="" /> : <span>{user ? user.fullName.slice(0, 1) : 'K'}</span>}
							<small>▾</small>
						</button>
						{accountOpen && (
							<div className="dx-header__dropdown">
								{user ? (
									<>
										<p>{user.fullName}</p>
										<NavLink to="/profile" onClick={() => setAccountOpen(false)}>
											Hồ sơ
										</NavLink>
										<NavLink to="/itineraries" onClick={() => setAccountOpen(false)}>
											Lịch trình của tôi
										</NavLink>
										<NavLink to="/favorites" onClick={() => setAccountOpen(false)}>
											Yêu thích
										</NavLink>
										{isAdmin && (
											<NavLink to="/admin" onClick={() => setAccountOpen(false)}>
												Quản trị
											</NavLink>
										)}
										<button type="button" onClick={() => void handleLogout()}>
											Đăng xuất
										</button>
									</>
								) : (
									<>
										<NavLink to="/login" onClick={() => setAccountOpen(false)}>
											Đăng nhập
										</NavLink>
										<NavLink to="/register" onClick={() => setAccountOpen(false)}>
											Đăng ký
										</NavLink>
									</>
								)}
							</div>
						)}
					</div>
				</div>
			</header>
			<main className={`dx-main${isHome ? ' dx-main--home' : ''}`}>
				<Outlet />
			</main>
			<footer className="dx-footer">Nền tảng khám phá địa điểm và lập kế hoạch du lịch Việt Nam</footer>
		</div>
	)
}
