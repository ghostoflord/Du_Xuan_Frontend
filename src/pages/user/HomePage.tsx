import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublicDestinations } from '../../services/destinationService'
import type { DestinationSummary } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import './home.css'
import './explore.css'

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
			<p className="dx-home__eyebrow">Giai đoạn 5 · Địa điểm, lễ hội và lịch trình</p>
			<h1>Du Xuân</h1>
			<p>Khám phá địa điểm miền Bắc và lễ hội đã được công bố. Tìm kiếm và lọc thêm ở trang khám phá.</p>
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
						<Link key={item.id} to={`/destinations/${item.id}`} className="dx-explore__card">
							{item.thumbnailUrl ? (
								<img src={resolveMediaUrl(item.thumbnailUrl)} alt={item.name} />
							) : (
								<div className="dx-explore__placeholder">Chưa có ảnh</div>
							)}
							<strong>{item.name}</strong>
							<span>{item.provinceName}</span>
						</Link>
					))}
				</div>
			)}
		</section>
	)
}
