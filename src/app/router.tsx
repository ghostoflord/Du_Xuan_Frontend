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
import { FestivalFormPage } from '../pages/admin/FestivalFormPage'
import { FestivalsPage as AdminFestivalsPage } from '../pages/admin/FestivalsPage'
import { ProvincesPage } from '../pages/admin/ProvincesPage'
import { UsersPage } from '../pages/admin/UsersPage'
import { DestinationDetailPage } from '../pages/user/DestinationDetailPage'
import { ExplorePage } from '../pages/user/ExplorePage'
import { FavoritesPage } from '../pages/user/FavoritesPage'
import { FestivalDetailPage } from '../pages/user/FestivalDetailPage'
import { FestivalsPage } from '../pages/user/FestivalsPage'
import { HomePage } from '../pages/user/HomePage'
import { ItineraryDetailPage } from '../pages/user/ItineraryDetailPage'
import { ItineraryFormPage } from '../pages/user/ItineraryFormPage'
import { LoginPage } from '../pages/user/LoginPage'
import { MyItinerariesPage } from '../pages/user/MyItinerariesPage'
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
			{ path: 'festivals', element: <FestivalsPage /> },
			{ path: 'festivals/:id', element: <FestivalDetailPage /> },
			{ path: 'login', element: <LoginPage /> },
			{ path: 'register', element: <RegisterPage /> },
			{
				path: 'itineraries',
				element: (
					<RequireAuth>
						<MyItinerariesPage />
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/new',
				element: (
					<RequireAuth>
						<ItineraryFormPage />
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/:id',
				element: (
					<RequireAuth>
						<ItineraryDetailPage />
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/:id/edit',
				element: (
					<RequireAuth>
						<ItineraryFormPage />
					</RequireAuth>
				),
			},
			{
				path: 'favorites',
				element: (
					<RequireAuth>
						<FavoritesPage />
					</RequireAuth>
				),
			},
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
			{ path: 'festivals', element: <AdminFestivalsPage /> },
			{ path: 'festivals/new', element: <FestivalFormPage /> },
			{ path: 'festivals/:id', element: <FestivalFormPage /> },
		],
	},
])
