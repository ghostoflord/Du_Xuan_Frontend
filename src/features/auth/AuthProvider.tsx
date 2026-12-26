import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { getCurrentUser, login as loginRequest, logout as logoutRequest, register as registerRequest } from '../../services/authService'
import type { UserProfile } from '../../types/user'
import { SESSION_EXPIRED_EVENT } from '../../utils/sessionEvents'
import { AuthContext, type AuthContextValue } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<UserProfile | null>(null)
	const [loading, setLoading] = useState(true)

	async function refresh() {
		try {
			const response = await getCurrentUser()
			setUser(response.data ?? null)
		} catch {
			setUser(null)
		}
	}

	useEffect(() => {
		let cancelled = false

		getCurrentUser()
			.then((response) => {
				if (!cancelled) {
					setUser(response.data ?? null)
				}
			})
			.catch(() => {
				if (!cancelled) {
					setUser(null)
				}
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false)
				}
			})

		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		function handleSessionExpired() {
			setUser(null)
		}

		window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
		return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
	}, [])

	const value = useMemo<AuthContextValue>(
		() => ({
			user,
			loading,
			isAdmin: Boolean(user?.roles.includes('ADMIN')),
			async login(payload) {
				const response = await loginRequest(payload)
				const nextUser = response.data ?? null
				setUser(nextUser)
				if (!nextUser) {
					throw new Error('Đăng nhập không trả về thông tin tài khoản')
				}
				return nextUser
			},
			async register(payload) {
				const response = await registerRequest(payload)
				const nextUser = response.data ?? null
				setUser(nextUser)
				if (!nextUser) {
					throw new Error('Đăng ký không trả về thông tin tài khoản')
				}
				return nextUser
			},
			async logout() {
				try {
					await logoutRequest()
				} finally {
					setUser(null)
				}
			},
			refresh,
			setUser,
		}),
		[user, loading],
	)

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
