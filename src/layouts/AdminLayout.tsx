import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { useAuth } from '../features/auth/useAuth'
import './layouts.css'

function MenuIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
		</svg>
	)
}

function UserIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" />
			<path
				d="M5.2 19c1.5-3.1 3.9-4.6 6.8-4.6s5.3 1.5 6.8 4.6"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	)
}

export function AdminLayout() {
	const { user, logout } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const userMenuRef = useRef<HTMLDivElement>(null)
	const [sidebarOpen, setSidebarOpen] = useState(true)
	const [userMenuOpen, setUserMenuOpen] = useState(false)

	async function handleLogout() {
		setUserMenuOpen(false)
		await logout()
		navigate('/admin/login')
	}

	useEffect(() => {
		function handlePointerDown(event: MouseEvent) {
			if (!userMenuRef.current?.contains(event.target as Node)) {
				setUserMenuOpen(false)
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') {
				setUserMenuOpen(false)
			}
		}

		document.addEventListener('mousedown', handlePointerDown)
		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('mousedown', handlePointerDown)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [])

	return (
		<div className={`dx-admin${sidebarOpen ? '' : ' dx-admin--collapsed'}`}>
			<div className="dx-admin__backdrop" aria-hidden="true" />
			<aside className="dx-admin__sidebar" id="dx-admin-sidebar" aria-hidden={!sidebarOpen} inert={!sidebarOpen}>
				<div className="dx-admin__brand-block">
					<span className="dx-admin__seal" aria-hidden="true">
						Xuân
					</span>
					<div className="dx-admin__brand-text">
						<NavLink to="/admin" end className="dx-brand">
							Du Xuân Admin
						</NavLink>
						<p className="dx-admin__tagline">Quản trị mùa xuân</p>
					</div>
					<button
						type="button"
						className="dx-admin__icon-btn dx-admin__menu-btn"
						aria-label={sidebarOpen ? 'Thu gọn menu' : 'Mở rộng menu'}
						aria-expanded={sidebarOpen}
						aria-controls="dx-admin-sidebar"
						onClick={() => setSidebarOpen((open) => !open)}
					>
						<MenuIcon />
					</button>
				</div>
				<nav className="dx-admin__nav">
					<NavLink to="/admin" end>
						Dashboard
					</NavLink>
					<NavLink to="/admin/users">Người dùng</NavLink>
					<NavLink to="/admin/provinces">Tỉnh/thành</NavLink>
					<NavLink to="/admin/categories">Danh mục</NavLink>
					<NavLink to="/admin/destinations">Địa điểm</NavLink>
					<NavLink to="/admin/festivals">Lễ hội</NavLink>
					<NavLink to="/">Về trang User</NavLink>
				</nav>
			</aside>
			<section className="dx-admin__content">
				<header className="dx-admin__topbar">
					{!sidebarOpen && (
						<button
							type="button"
							className="dx-admin__icon-btn dx-admin__menu-btn dx-admin__menu-btn--topbar"
							aria-label="Mở rộng menu"
							aria-expanded={false}
							aria-controls="dx-admin-sidebar"
							onClick={() => setSidebarOpen(true)}
						>
							<MenuIcon />
						</button>
					)}
					<p>Chúc mừng năm mới · Không khí xuân trên trang quản trị</p>
					<div className="dx-admin__user" ref={userMenuRef}>
						<button
							type="button"
							className="dx-admin__icon-btn dx-admin__user-btn"
							aria-label="Thông tin tài khoản"
							aria-expanded={userMenuOpen}
							aria-haspopup="dialog"
							onClick={() => setUserMenuOpen((open) => !open)}
						>
							<UserIcon />
						</button>
						{userMenuOpen && (
							<div className="dx-admin__user-menu" role="dialog" aria-label="Tài khoản quản trị">
								<p className="dx-admin__account-label">Đang đăng nhập</p>
								<p className="dx-admin__user-name">{user?.fullName}</p>
								{user?.email && <p className="dx-admin__user-email">{user.email}</p>}
								<Button type="button" variant="ghost" onClick={() => void handleLogout()}>
									Đăng xuất
								</Button>
							</div>
						)}
					</div>
				</header>
				<div key={location.pathname} className="dx-admin__page">
					<Outlet />
				</div>
			</section>
		</div>
	)
}
