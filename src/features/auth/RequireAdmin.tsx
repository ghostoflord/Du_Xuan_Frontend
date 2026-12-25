import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from './useAuth'
import '../../layouts/layouts.css'

export function RequireAdmin({ children }: { children: ReactNode }) {
	const { user, loading, isAdmin } = useAuth()

	if (loading) {
		return (
			<div className="dx-admin-loading">
				<p>Đang kiểm tra quyền quản trị...</p>
			</div>
		)
	}

	if (!user) {
		return <Navigate to="/admin/login" replace />
	}

	if (!isAdmin) {
		return <Navigate to="/" replace />
	}

	return children
}
