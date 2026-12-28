import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getFavoriteIds, setFavorite } from '../../services/favoriteService'
import { itineraryError } from '../../services/itineraryService'
import { useAuth } from '../auth/useAuth'
import { FavoritesContext } from './favoritesContext'

export function FavoritesProvider({ children }: { children: ReactNode }) {
	const { user } = useAuth()
	return <UserFavorites key={user?.id ?? 'guest'} userId={user?.id}>{children}</UserFavorites>
}

function UserFavorites({ userId, children }: { userId?: number; children: ReactNode }) {
	const [ids, setIds] = useState<number[]>([])
	const [loading, setLoading] = useState(userId != null)
	const [error, setError] = useState('')
	const [pending, setPending] = useState<number[]>([])
	const [retry, setRetry] = useState(0)
	const [revision, setRevision] = useState(0)
	const inFlight = useRef(new Set<number>())

	useEffect(() => {
		if (userId == null) return
		let cancelled = false
		getFavoriteIds()
			.then((result) => {
				if (cancelled) return
				setIds(result)
				setError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(itineraryError(err, 'Không tải được địa điểm yêu thích'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [userId, retry])

	async function change(destinationId: number, saved: boolean) {
		if (userId == null || inFlight.current.has(destinationId)) return
		inFlight.current.add(destinationId)
		setPending([...inFlight.current])
		try {
			await setFavorite(destinationId, saved)
			setIds((current) => saved
				? current.includes(destinationId) ? current : [...current, destinationId]
				: current.filter((id) => id !== destinationId))
			setRevision((value) => value + 1)
		} finally {
			inFlight.current.delete(destinationId)
			setPending([...inFlight.current])
		}
	}

	return (
		<FavoritesContext.Provider
			value={{
				ids,
				loading,
				error,
				pending,
				revision,
				reload: () => {
					setLoading(true)
					setRetry((value) => value + 1)
				},
				change,
			}}
		>
			{children}
		</FavoritesContext.Provider>
	)
}
