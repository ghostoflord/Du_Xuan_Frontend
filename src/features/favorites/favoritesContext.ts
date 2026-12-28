import { createContext, useContext } from 'react'

export type FavoritesContextValue = {
	ids: number[]
	loading: boolean
	error: string
	pending: number[]
	revision: number
	reload: () => void
	change: (destinationId: number, saved: boolean) => Promise<void>
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function useFavorites() {
	const context = useContext(FavoritesContext)
	if (!context) throw new Error('useFavorites phải được dùng trong FavoritesProvider')
	return context
}
