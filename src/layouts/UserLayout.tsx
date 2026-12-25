import { NavLink, Outlet } from 'react-router-dom'
import { appConfig } from '../app/config'
import './layouts.css'

export function UserLayout() {
	return (
		<div className="dx-shell">
			<header className="dx-header">
				<NavLink to="/" className="dx-brand">
					{appConfig.name}
				</NavLink>
				<nav className="dx-nav">
					<NavLink to="/">Trang chủ</NavLink>
					<NavLink to="/admin">Quản trị</NavLink>
				</nav>
			</header>
			<main className="dx-main">
				<Outlet />
			</main>
			<footer className="dx-footer">Nền tảng khám phá địa điểm và lập kế hoạch du lịch Việt Nam</footer>
		</div>
	)
}
