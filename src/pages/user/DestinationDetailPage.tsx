import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { DestinationMap } from '../../components/destination/DestinationMap'
import { FavoriteButton } from '../../features/favorites/FavoriteButton'
import { AddToItinerary } from '../../features/itineraries/AddToItinerary'
import { getPublicDestination } from '../../services/destinationService'
import type { DestinationDetail } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import './destination-detail.css'

export function DestinationDetailPage() {
	const { id } = useParams()
	const [detail, setDetail] = useState<DestinationDetail | null>(null)
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		let cancelled = false
		getPublicDestination(Number(id))
			.then((response) => {
				if (!cancelled) setDetail(response.data ?? null)
			})
			.catch((err: unknown) => {
				if (!cancelled) {
					setDetail(null)
					setError(err instanceof Error ? err.message : 'Không tải được địa điểm')
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [id])

	if (loading) return <p>Đang tải địa điểm...</p>
	if (error || !detail) {
		return (
			<section className="dx-destination-detail">
				<p className="dx-destination-detail__error">{error || 'Không tìm thấy địa điểm'}</p>
				<Link to="/explore">Quay lại khám phá</Link>
			</section>
		)
	}

	return (
		<article className="dx-destination-detail">
			<p className="dx-destination-detail__eyebrow">{detail.provinceName}</p>
			<h1>{detail.name}</h1>
			<p>{detail.address || 'Chưa có địa chỉ'}</p>
			<p>{detail.categories.map((item) => item.name).join(' · ') || 'Chưa phân loại'}</p>
			<div className="dx-trips__actions">
				<AddToItinerary destinationId={detail.id} destinationName={detail.name} />
				<FavoriteButton destinationId={detail.id} destinationName={detail.name} />
			</div>

			{detail.images.length > 0 ? (
				<div className="dx-destination-detail__gallery">
					{detail.images.map((image) => (
						<img key={image.id} src={resolveMediaUrl(image.imageUrl)} alt={image.caption || detail.name} />
					))}
				</div>
			) : (
				<ImagePlaceholder size="detail" label="Chưa có ảnh cho địa điểm này" />
			)}

			<section>
				<h2>Mô tả</h2>
				<p>{detail.description || 'Chưa có mô tả.'}</p>
			</section>
			<section>
				<h2>Thông tin tham khảo</h2>
				<p>Giờ tham quan: {detail.openingHours || 'Chưa xác minh'}</p>
				<p>Giá vé: {detail.ticketPrice == null ? 'Chưa xác minh' : `${detail.ticketPrice.toLocaleString('vi-VN')} đ`}</p>
			</section>
			{detail.latitude != null && detail.longitude != null
				&& Number.isFinite(Number(detail.latitude)) && Number.isFinite(Number(detail.longitude))
				&& Math.abs(Number(detail.latitude)) <= 90 && Math.abs(Number(detail.longitude)) <= 180 ? (
				<DestinationMap latitude={detail.latitude} longitude={detail.longitude} label={detail.name} />
			) : (
				<p>Chưa có tọa độ để hiển thị bản đồ.</p>
			)}
			<Link to="/explore">Quay lại khám phá</Link>
		</article>
	)
}
