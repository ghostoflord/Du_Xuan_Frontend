import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { getPublicFestival } from '../../services/festivalService'
import type { FestivalDetail } from '../../types/festival'
import { formatDateRange } from '../../utils/dates'
import { resolveMediaUrl } from '../../utils/media'
import './festivals.css'

export function FestivalDetailPage() {
	const { id } = useParams()
	const [detail, setDetail] = useState<FestivalDetail | null>(null)
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		let cancelled = false
		getPublicFestival(Number(id))
			.then((response) => {
				if (!cancelled) setDetail(response.data ?? null)
			})
			.catch((err: unknown) => {
				if (!cancelled) {
					setDetail(null)
					setError(err instanceof Error ? err.message : 'Không tải được lễ hội')
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [id])

	if (loading) return <p>Đang tải lễ hội...</p>
	if (error || !detail) {
		return (
			<section className="dx-festival-detail">
				<p className="dx-festival-detail__error">{error || 'Không tìm thấy lễ hội'}</p>
				<Link to="/festivals">Quay lại danh sách lễ hội</Link>
			</section>
		)
	}

	return (
		<article className="dx-festival-detail">
			<p className="dx-festival-detail__eyebrow">Lễ hội</p>
			<h1>{detail.name}</h1>
			<p>Thời gian tham khảo: {formatDateRange(detail.startDate, detail.endDate)}</p>
			<p>Thời gian tổ chức có thể thay đổi; cần đối chiếu thông tin chính thức trước khi đi.</p>

			{detail.imageUrl ? (
				<img src={resolveMediaUrl(detail.imageUrl)} alt={detail.name} />
			) : (
				<ImagePlaceholder size="detail" label="Chưa có ảnh cho lễ hội này" />
			)}

			<section>
				<h2>Mô tả</h2>
				<p>{detail.description || 'Chưa có mô tả.'}</p>
			</section>
			<section>
				<h2>Địa điểm tổ chức</h2>
				{detail.destinations.length === 0 ? (
					<p>Chưa liên kết địa điểm công bố.</p>
				) : (
					<div className="dx-festival-detail__destinations">
						{detail.destinations.map((destination) => (
							<Link key={destination.id} to={`/destinations/${destination.id}`}>
								{destination.name} · {destination.provinceName}
							</Link>
						))}
					</div>
				)}
			</section>
			<Link to="/festivals">Quay lại danh sách lễ hội</Link>
		</article>
	)
}
