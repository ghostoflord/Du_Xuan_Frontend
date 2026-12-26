import { Link } from 'react-router-dom'
import './admin.css'

export function DashboardPage() {
	return (
		<section className="dx-dashboard">
			<p className="dx-dashboard__eyebrow">Giai đoạn 2 · Dữ liệu nền</p>
			<h1>Dashboard quản trị</h1>
			<p className="dx-dashboard__lead">
				Quản lý người dùng, tỉnh/thành và danh mục. Địa điểm sẽ làm ở giai đoạn sau.
			</p>
			<div className="dx-dashboard__grid">
				<Link to="/admin/users" className="dx-dashboard__card">
					<span>Người dùng</span>
					<strong>Xem, sửa và khóa tài khoản</strong>
				</Link>
				<Link to="/admin/provinces" className="dx-dashboard__card">
					<span>Tỉnh/thành</span>
					<strong>Thêm, sửa và đổi trạng thái</strong>
				</Link>
				<Link to="/admin/categories" className="dx-dashboard__card">
					<span>Danh mục</span>
					<strong>Quản lý tên và slug</strong>
				</Link>
				<Link to="/" className="dx-dashboard__card">
					<span>Trang User</span>
					<strong>Mở giao diện người dùng</strong>
				</Link>
			</div>
		</section>
	)
}
