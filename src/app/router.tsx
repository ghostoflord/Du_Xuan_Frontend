import { createBrowserRouter } from 'react-router-dom'
import { RequireAdmin } from '../features/auth/RequireAdmin'
import { RequireAuth } from '../features/auth/RequireAuth'
import { AdminLayout } from '../layouts/AdminLayout'
import { UserLayout } from '../layouts/UserLayout'
import { AdminLoginPage } from '../pages/admin/AdminLoginPage'
import { CategoriesPage } from '../pages/admin/CategoriesPage'
import { DashboardPage } from '../pages/admin/DashboardPage'
import { DestinationFormPage } from '../pages/admin/DestinationFormPage'
import { DestinationsPage } from '../pages/admin/DestinationsPage'
import { ProvincesPage } from '../pages/admin/ProvincesPage'
import { UsersPage } from '../pages/admin/UsersPage'
import { DestinationDetailPage } from '../pages/user/DestinationDetailPage'
import { ExplorePage } from '../pages/user/ExplorePage'
import { HomePage } from '../pages/user/HomePage'
import { LoginPage } from '../pages/user/LoginPage'
import { ProfilePage } from '../pages/user/ProfilePage'
import { RegisterPage } from '../pages/user/RegisterPage'

export const router = createBrowserRouter([
	{
		path: '/',
		element: <UserLayout />,
		children: [
			{ index: true, element: <HomePage /> },
			{ path: 'explore', element: <ExplorePage /> },
			{ path: 'destinations/:id', element: <DestinationDetailPage /> },
			{ path: 'login', element: <LoginPage /> },
			{ path: 'register', element: <RegisterPage /> },
			{
				path: 'profile',
				element: (
					<RequireAuth>
						<ProfilePage />
					</RequireAuth>
				),
			},
		],
	},
	{ path: '/admin/login', element: <AdminLoginPage /> },
	{
		path: '/admin',
		element: (
			<RequireAdmin>
				<AdminLayout />
			</RequireAdmin>
		),
		children: [
			{ index: true, element: <DashboardPage /> },
			{ path: 'users', element: <UsersPage /> },
			{ path: 'provinces', element: <ProvincesPage /> },
			{ path: 'categories', element: <CategoriesPage /> },
			{ path: 'destinations', element: <DestinationsPage /> },
			{ path: 'destinations/new', element: <DestinationFormPage /> },
			{ path: 'destinations/:id', element: <DestinationFormPage /> },
		],
	},
])
