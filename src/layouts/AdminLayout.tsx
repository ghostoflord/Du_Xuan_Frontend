import { NavLink, Outlet } from 'react-router-dom'
import './layouts.css'

export function AdminLayout() {
	return (
		<div className="dx-admin">
			<aside className="dx-admin__sidebar">
				<NavLink to="/" className="dx-brand">
					Du Xuân Admin
				</NavLink>
				<nav className="dx-admin__nav">
					<NavLink to="/admin">Dashboard</NavLink>
					<span>User, tỉnh/thành, địa điểm sẽ làm ở giai đoạn sau</span>
				</nav>
			</aside>
			<section className="dx-admin__content">
				<Outlet />
			</section>
		</div>
	)
}
