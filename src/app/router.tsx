import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { RequireAdmin } from '../features/auth/RequireAdmin'
import { RequireAuth } from '../features/auth/RequireAuth'
import { AdminLayout } from '../layouts/AdminLayout'
import { UserLayout } from '../layouts/UserLayout'
const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage').then((module) => ({ default: module.AdminLoginPage })))
const CategoriesPage = lazy(() => import('../pages/admin/CategoriesPage').then((module) => ({ default: module.CategoriesPage })))
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const DestinationFormPage = lazy(() => import('../pages/admin/DestinationFormPage').then((module) => ({ default: module.DestinationFormPage })))
const DestinationsPage = lazy(() => import('../pages/admin/DestinationsPage').then((module) => ({ default: module.DestinationsPage })))
const FestivalFormPage = lazy(() => import('../pages/admin/FestivalFormPage').then((module) => ({ default: module.FestivalFormPage })))
const AdminFestivalsPage = lazy(() => import('../pages/admin/FestivalsPage').then((module) => ({ default: module.FestivalsPage })))
const ProvincesPage = lazy(() => import('../pages/admin/ProvincesPage').then((module) => ({ default: module.ProvincesPage })))
const UsersPage = lazy(() => import('../pages/admin/UsersPage').then((module) => ({ default: module.UsersPage })))
const DestinationDetailPage = lazy(() => import('../pages/user/DestinationDetailPage').then((module) => ({ default: module.DestinationDetailPage })))
const ExplorePage = lazy(() => import('../pages/user/ExplorePage').then((module) => ({ default: module.ExplorePage })))
const FavoritesPage = lazy(() => import('../pages/user/FavoritesPage').then((module) => ({ default: module.FavoritesPage })))
const FestivalDetailPage = lazy(() => import('../pages/user/FestivalDetailPage').then((module) => ({ default: module.FestivalDetailPage })))
const FestivalsPage = lazy(() => import('../pages/user/FestivalsPage').then((module) => ({ default: module.FestivalsPage })))
const HomePage = lazy(() => import('../pages/user/HomePage').then((module) => ({ default: module.HomePage })))
const ItineraryDetailPage = lazy(() => import('../pages/user/ItineraryDetailPage').then((module) => ({ default: module.ItineraryDetailPage })))
const ItineraryFormPage = lazy(() => import('../pages/user/ItineraryFormPage').then((module) => ({ default: module.ItineraryFormPage })))
const LoginPage = lazy(() => import('../pages/user/LoginPage').then((module) => ({ default: module.LoginPage })))
const MyItinerariesPage = lazy(() => import('../pages/user/MyItinerariesPage').then((module) => ({ default: module.MyItinerariesPage })))
const ProfilePage = lazy(() => import('../pages/user/ProfilePage').then((module) => ({ default: module.ProfilePage })))
const RegisterPage = lazy(() => import('../pages/user/RegisterPage').then((module) => ({ default: module.RegisterPage })))


function Lazy({ children }: { children: ReactNode }) {
	return <Suspense fallback={<p role="status">Đang tải trang...</p>}>{children}</Suspense>
}

function NotFoundPage() {
	return (
		<section>
			<h1>Không tìm thấy trang</h1>
			<p>Đường dẫn bạn truy cập không tồn tại.</p>
			<Link to="/">Về trang chủ</Link>
		</section>
	)
}

function RouteErrorPage() {
	const error = useRouteError()
	const missing = isRouteErrorResponse(error) && error.status === 404
	return (
		<section style={{ padding: '2rem' }}>
			<h1>{missing ? 'Không tìm thấy trang' : 'Không tải được trang'}</h1>
			<p>{missing ? 'Đường dẫn bạn truy cập không tồn tại.' : 'Vui lòng kiểm tra kết nối và tải lại trang.'}</p>
			<button type="button" onClick={() => window.location.reload()}>Tải lại trang</button>
			{' '}
			<a href="/">Về trang chủ</a>
		</section>
	)
}

export const router = createBrowserRouter([
	{
		path: '/',
		element: <UserLayout />,
		errorElement: <RouteErrorPage />,
		children: [
			{ index: true, element: <Lazy><HomePage /></Lazy> },
			{ path: 'explore', element: <Lazy><ExplorePage /></Lazy> },
			{ path: 'destinations/:id', element: <Lazy><DestinationDetailPage /></Lazy> },
			{ path: 'festivals', element: <Lazy><FestivalsPage /></Lazy> },
			{ path: 'festivals/:id', element: <Lazy><FestivalDetailPage /></Lazy> },
			{
				path: 'itineraries',
				element: (
					<RequireAuth>
						<Lazy><MyItinerariesPage /></Lazy>
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/new',
				element: (
					<RequireAuth>
						<Lazy><ItineraryFormPage /></Lazy>
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/:id',
				element: (
					<RequireAuth>
						<Lazy><ItineraryDetailPage /></Lazy>
					</RequireAuth>
				),
			},
			{
				path: 'itineraries/:id/edit',
				element: (
					<RequireAuth>
						<Lazy><ItineraryFormPage /></Lazy>
					</RequireAuth>
				),
			},
			{
				path: 'favorites',
				element: (
					<RequireAuth>
						<Lazy><FavoritesPage /></Lazy>
					</RequireAuth>
				),
			},
			{ path: '*', element: <NotFoundPage /> },
			{
				path: 'profile',
				element: (
					<RequireAuth>
						<Lazy><ProfilePage /></Lazy>
					</RequireAuth>
				),
			},
		],
	},
	{ path: '/login', element: <Lazy><LoginPage /></Lazy>, errorElement: <RouteErrorPage /> },
	{ path: '/register', element: <Lazy><RegisterPage /></Lazy>, errorElement: <RouteErrorPage /> },
	{ path: '/admin/login', element: <Lazy><AdminLoginPage /></Lazy>, errorElement: <RouteErrorPage /> },
	{
		path: '/admin',
		errorElement: <RouteErrorPage />,
		element: (
			<RequireAdmin>
				<AdminLayout />
			</RequireAdmin>
		),
		children: [
			{ index: true, element: <Lazy><DashboardPage /></Lazy> },
			{ path: 'users', element: <Lazy><UsersPage /></Lazy> },
			{ path: 'provinces', element: <Lazy><ProvincesPage /></Lazy> },
			{ path: 'categories', element: <Lazy><CategoriesPage /></Lazy> },
			{ path: 'destinations', element: <Lazy><DestinationsPage /></Lazy> },
			{ path: 'destinations/new', element: <Lazy><DestinationFormPage /></Lazy> },
			{ path: 'destinations/:id', element: <Lazy><DestinationFormPage /></Lazy> },
			{ path: 'festivals', element: <Lazy><AdminFestivalsPage /></Lazy> },
			{ path: 'festivals/new', element: <Lazy><FestivalFormPage /></Lazy> },
			{ path: 'festivals/:id', element: <Lazy><FestivalFormPage /></Lazy> },
			{ path: '*', element: <NotFoundPage /> },
		],
	},
])
