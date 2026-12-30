import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { FavoriteButton } from '../../features/favorites/FavoriteButton'
import { getPublicDestinations } from '../../services/destinationService'
import type { DestinationSummary } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import './home.css'
import './explore.css'
import './itineraries.css'

export function HomePage() {
	const [items, setItems] = useState<DestinationSummary[]>([])
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		let cancelled = false
		getPublicDestinations({ page: 1, size: 6 })
			.then((response) => {
				if (!cancelled) setItems(response.data?.items ?? [])
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được địa điểm nổi bật')
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [])

	return (
		<section className="dx-home">
			<p className="dx-home__eyebrow">Địa điểm, lễ hội, lịch trình và bản đồ</p>
			<h1>Du Xuân</h1>
			<p>Khám phá địa điểm và lễ hội đã được công bố. Tìm kiếm và lọc thêm ở trang khám phá.</p>
			<p>
				<Link to="/explore">Đi tới trang khám phá</Link>
				{' · '}
				<Link to="/festivals">Xem lễ hội</Link>
				{' · '}
				<Link to="/itineraries">Lịch trình của tôi</Link>
			</p>

			{loading && <p>Đang tải địa điểm...</p>}
			{error && <p className="dx-home__error">{error}</p>}
			{!loading && !error && items.length === 0 && <p>Chưa có địa điểm công bố.</p>}
			{items.length > 0 && (
				<div className="dx-explore__grid">
					{items.map((item) => (
						<article key={item.id} className="dx-explore__card dx-explore__card--itinerary">
							<Link to={`/destinations/${item.id}`} className="dx-explore__card-link">
								{item.thumbnailUrl ? (
									<img src={resolveMediaUrl(item.thumbnailUrl)} alt={item.name} />
								) : (
									<ImagePlaceholder />
								)}
								<strong>{item.name}</strong>
								<span>{item.provinceName}</span>
							</Link>
							<div className="dx-trips__actions">
								<FavoriteButton destinationId={item.id} destinationName={item.name} />
							</div>
						</article>
					))}
				</div>
			)}
		</section>
	)
}
