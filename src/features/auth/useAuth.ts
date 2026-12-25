import { createContext, useContext } from 'react'
import type { LoginPayload, RegisterPayload, UserProfile } from '../../types/user'

export type AuthContextValue = {
	user: UserProfile | null
	loading: boolean
	isAdmin: boolean
	login: (payload: LoginPayload) => Promise<UserProfile>
	register: (payload: RegisterPayload) => Promise<UserProfile>
	logout: () => Promise<void>
	refresh: () => Promise<void>
	setUser: (user: UserProfile | null) => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
	const context = useContext(AuthContext)
	if (!context) {
		throw new Error('useAuth phải được dùng trong AuthProvider')
	}
	return context
}
