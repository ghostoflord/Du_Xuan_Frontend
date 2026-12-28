import { Link } from 'react-router-dom'
import './admin.css'

export function DashboardPage() {
	return (
		<section className="dx-dashboard">
			<p className="dx-dashboard__eyebrow">Giai đoạn 4 · Lễ hội</p>
			<h1>Dashboard quản trị</h1>
			<p className="dx-dashboard__lead">
				Quản lý người dùng, tỉnh/thành, danh mục, địa điểm và lễ hội.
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
				<Link to="/admin/destinations" className="dx-dashboard__card">
					<span>Địa điểm</span>
					<strong>Biên tập, ảnh và xuất bản</strong>
				</Link>
				<Link to="/admin/festivals" className="dx-dashboard__card">
					<span>Lễ hội</span>
					<strong>Biên tập, thời gian, ảnh và xuất bản</strong>
				</Link>
				<Link to="/" className="dx-dashboard__card">
					<span>Trang User</span>
					<strong>Mở giao diện người dùng</strong>
				</Link>
			</div>
		</section>
	)
}
