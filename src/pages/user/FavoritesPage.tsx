import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { useAuth } from '../../features/auth/useAuth'
import { useFavorites } from '../../features/favorites/favoritesContext'
import { AddToItinerary } from '../../features/itineraries/AddToItinerary'
import { useToast } from '../../features/toast/useToast'
import { getFavorites, type Favorite } from '../../services/favoriteService'
import { itineraryError } from '../../services/itineraryService'
import type { PageResponse } from '../../types/user'
import { formatDate } from '../../utils/dates'
import { resolveMediaUrl } from '../../utils/media'
import './explore.css'
import './itineraries.css'

export function FavoritesPage() {
	const { user } = useAuth()
	return <FavoritesContent key={user?.id} />
}

function FavoritesContent() {
	const favorites = useFavorites()
	const toast = useToast()
	const [page, setPage] = useState(1)
	const [retry, setRetry] = useState(0)
	const [result, setResult] = useState<{ key: string; data?: PageResponse<Favorite>; error?: string } | null>(null)
	const key = `${page}:${retry}:${favorites.revision}`

	useEffect(() => {
		let cancelled = false
		getFavorites(page, 12)
			.then((data) => {
				if (cancelled) return
				if (page > 1 && page > data.totalPages) {
					setPage(Math.max(1, data.totalPages))
					return
				}
				setResult({ key, data })
			})
			.catch((err: unknown) => {
				if (!cancelled) {
					setResult({ key, error: itineraryError(err, 'Không tải được địa điểm yêu thích') })
				}
			})
		return () => {
			cancelled = true
		}
	}, [page, key])

	async function remove(favorite: Favorite) {
		try {
			await favorites.change(favorite.destinationId, false)
			toast.success('Đã bỏ lưu địa điểm')
		} catch (err) {
			toast.error(itineraryError(err, 'Không bỏ lưu được địa điểm'))
		}
	}

	const current = result?.key === key ? result : null
	const data = current?.data

	return (
		<section className="dx-trips">
			<div className="dx-trips__header">
				<div>
					<h1>Địa điểm yêu thích</h1>
					<p>{data ? `${data.totalItems} địa điểm đã lưu` : 'Các địa điểm bạn đã lưu để xem lại.'}</p>
				</div>
				<Link to="/explore">Khám phá thêm địa điểm</Link>
			</div>

			{!current && <p role="status">Đang tải địa điểm yêu thích...</p>}
			{current?.error && (
				<div className="dx-trips__panel">
					<p className="dx-trips__error" role="alert">{current.error}</p>
					<div>
						<Button type="button" variant="secondary" onClick={() => setRetry((value) => value + 1)}>
							Thử lại
						</Button>
					</div>
				</div>
			)}
			{data && data.items.length === 0 && (
				<div className="dx-trips__panel">
					<p>Bạn chưa lưu địa điểm yêu thích nào.</p>
					<div><Link to="/explore">Tìm địa điểm để lưu</Link></div>
				</div>
			)}
			{data && data.items.length > 0 && (
				<div className="dx-explore__grid">
					{data.items.map((favorite) => {
						const destination = favorite.destination
						return (
							<article key={favorite.id} className="dx-explore__card dx-explore__card--itinerary">
								{favorite.available && destination ? (
									<Link to={`/destinations/${destination.id}`} className="dx-explore__card-link">
										{destination.thumbnailUrl ? (
											<img src={resolveMediaUrl(destination.thumbnailUrl)} alt={destination.name} />
										) : (
											<ImagePlaceholder />
										)}
										<strong>{destination.name}</strong>
										<span>{destination.provinceName}</span>
										<span>{destination.categoryNames.join(', ')}</span>
									</Link>
								) : (
									<div className="dx-explore__card-link">
										<ImagePlaceholder label="Không còn hiển thị" />
										<strong>Địa điểm hiện không còn được công bố</strong>
									</div>
								)}
								<span className="dx-muted">Đã lưu ngày {formatDate(favorite.createdAt.slice(0, 10))}</span>
								<div className="dx-trips__actions">
									{favorite.available && destination && (
										<AddToItinerary destinationId={destination.id} destinationName={destination.name} />
									)}
									<Button type="button" size="sm" variant="secondary"
										disabled={favorites.pending.includes(favorite.destinationId)}
										aria-label={`Bỏ lưu ${destination?.name ?? 'địa điểm không còn được công bố'}`}
										onClick={() => void remove(favorite)}>
										Bỏ lưu
									</Button>
								</div>
							</article>
						)
					})}
				</div>
			)}
			{data && data.totalPages > 1 && (
				<div className="dx-trips__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1}
						onClick={() => setPage(page - 1)}>Trước</Button>
					<span>Trang {page}/{data.totalPages}</span>
					<Button type="button" variant="secondary" size="sm" disabled={page >= data.totalPages}
						onClick={() => setPage(page + 1)}>Sau</Button>
				</div>
			)}
		</section>
	)
}
