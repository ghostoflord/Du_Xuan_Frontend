import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { UserLayout } from '../layouts/UserLayout'
import { DashboardPage } from '../pages/admin/DashboardPage'
import { HomePage } from '../pages/user/HomePage'

export const router = createBrowserRouter([
	{
		path: '/',
		element: <UserLayout />,
		children: [{ index: true, element: <HomePage /> }],
	},
	{
		path: '/admin',
		element: <AdminLayout />,
		children: [{ index: true, element: <DashboardPage /> }],
	},
])
