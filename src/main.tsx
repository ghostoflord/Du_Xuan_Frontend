import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { AuthProvider } from './features/auth/AuthProvider'
import { FavoritesProvider } from './features/favorites/FavoritesProvider'
import { ToastProvider } from './features/toast/ToastProvider'
import './index.css'
import './features/expenses/phase6.css'

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<AuthProvider>
			<ToastProvider>
				<FavoritesProvider>
					<RouterProvider router={router} />
				</FavoritesProvider>
			</ToastProvider>
		</AuthProvider>
	</StrictMode>,
)
