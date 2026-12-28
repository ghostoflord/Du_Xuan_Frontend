import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { itineraryError } from '../../services/itineraryService'
import { useAuth } from '../auth/useAuth'
import { useToast } from '../toast/useToast'
import { useFavorites } from './favoritesContext'

export function FavoriteButton({ destinationId, destinationName }: {
	destinationId: number
	destinationName: string
}) {
	const { user, loading: authLoading } = useAuth()
	const favorites = useFavorites()
	const navigate = useNavigate()
	const location = useLocation()
	const toast = useToast()
	const saved = Boolean(user && favorites.ids.includes(destinationId))
	const pending = favorites.pending.includes(destinationId)

	if (user && favorites.error) {
		return (
			<Button type="button" size="sm" variant="secondary" onClick={favorites.reload}
				title={favorites.error}>
				Tải lại yêu thích
			</Button>
		)
	}

	async function toggle() {
		if (!user) {
			navigate('/login', { state: { from: location.pathname + location.search } })
			return
		}
		try {
			await favorites.change(destinationId, !saved)
			toast.success(saved ? 'Đã bỏ lưu địa điểm' : 'Đã lưu địa điểm yêu thích')
		} catch (err) {
			toast.error(itineraryError(err, 'Không cập nhật được địa điểm yêu thích'))
		}
	}

	return (
		<Button
			type="button"
			size="sm"
			variant="secondary"
			className={saved ? 'dx-favorite is-saved' : 'dx-favorite'}
			aria-pressed={saved}
			aria-label={saved ? `Bỏ lưu ${destinationName}` : `Lưu ${destinationName} vào yêu thích`}
			disabled={authLoading || Boolean(user && favorites.loading) || pending}
			onClick={() => void toggle()}
		>
			{pending ? 'Đang lưu...' : saved ? '♥ Đã lưu · Bỏ lưu' : '♡ Lưu yêu thích'}
		</Button>
	)
}
