import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { appConfig } from '../app/config'
import { Button } from '../components/common/Button'
import { useAuth } from '../features/auth/useAuth'
import './layouts.css'

export function UserLayout() {
	const { user, isAdmin, logout } = useAuth()
	const navigate = useNavigate()

	async function handleLogout() {
		await logout()
		navigate('/')
	}

	return (
		<div className="dx-shell">
			<header className="dx-header">
				<NavLink to="/" className="dx-brand">
					{appConfig.name}
				</NavLink>
				<nav className="dx-nav">
					<NavLink to="/">Trang chủ</NavLink>
					<NavLink to="/explore">Khám phá</NavLink>
					<NavLink to="/festivals">Lễ hội</NavLink>
					{user ? (
						<>
							<NavLink to="/itineraries">Lịch trình của tôi</NavLink>
							<NavLink to="/favorites">Yêu thích</NavLink>
							<NavLink to="/profile">{user.fullName}</NavLink>
							{isAdmin && <NavLink to="/admin">Quản trị</NavLink>}
							<Button type="button" variant="secondary" onClick={() => void handleLogout()}>
								Đăng xuất
							</Button>
						</>
					) : (
						<>
							<NavLink to="/login">Đăng nhập</NavLink>
							<NavLink to="/register">Đăng ký</NavLink>
						</>
					)}
				</nav>
			</header>
			<main className="dx-main">
				<Outlet />
			</main>
			<footer className="dx-footer">Nền tảng khám phá địa điểm và lập kế hoạch du lịch Việt Nam</footer>
		</div>
	)
}
