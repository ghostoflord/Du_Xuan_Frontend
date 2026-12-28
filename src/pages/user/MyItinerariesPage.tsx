import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { useToast } from '../../features/toast/useToast'
import { deleteItinerary, getMyItineraries, itineraryError } from '../../services/itineraryService'
import { itineraryStatusLabels, type ItinerarySummary } from '../../types/itinerary'
import type { PageResponse } from '../../types/user'
import { formatDateRange } from '../../utils/dates'
import './itineraries.css'

export function MyItinerariesPage() {
	const toast = useToast()
	const [page, setPage] = useState(1)
	const [reload, setReload] = useState(0)
	const [data, setData] = useState<PageResponse<ItinerarySummary> | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [deleting, setDeleting] = useState<ItinerarySummary | null>(null)
	const [busy, setBusy] = useState(false)

	useEffect(() => {
		let cancelled = false
		getMyItineraries(page)
			.then((result) => {
				if (cancelled) return
				if (result.items.length === 0 && page > 1) {
					setPage(Math.max(1, result.totalPages))
					return
				}
				setData(result)
				setError('')
				setLoading(false)
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(itineraryError(err, 'Không tải được lịch trình'))
				setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [page, reload])

	function load(nextPage: number) {
		setLoading(true)
		setPage(nextPage)
		setReload((value) => value + 1)
	}

	async function confirmDelete() {
		if (!deleting || busy) return
		setBusy(true)
		try {
			await deleteItinerary(deleting.id)
			toast.success('Đã xóa lịch trình')
			setDeleting(null)
			load(page)
		} catch (err) {
			toast.error(itineraryError(err, 'Không xóa được lịch trình'))
			setDeleting(null)
		} finally {
			setBusy(false)
		}
	}

	return (
		<section className="dx-trips">
			<div className="dx-trips__header">
				<div>
					<p className="dx-trips__eyebrow">Giai đoạn 5 · Lịch trình cá nhân</p>
					<h1>Chuyến đi của tôi</h1>
					<p>Lên kế hoạch tham quan theo từng ngày.</p>
				</div>
				<Link className="dx-button dx-button--primary dx-button--md" to="/itineraries/new">
					Tạo chuyến đi
				</Link>
			</div>

			{loading && <p className="dx-trips__panel">Đang tải lịch trình...</p>}
			{!loading && error && (
				<div className="dx-trips__panel">
					<p className="dx-trips__error" role="alert">{error}</p>
					<Button type="button" variant="secondary" onClick={() => load(page)}>Thử lại</Button>
				</div>
			)}
			{!loading && !error && data?.items.length === 0 && (
				<div className="dx-trips__panel">
					<h2>Bạn chưa có chuyến đi nào</h2>
					<p>Tạo chuyến đi đầu tiên hoặc <Link to="/explore">khám phá địa điểm</Link>.</p>
				</div>
			)}
			{!loading && !error && data && data.items.length > 0 && (
				<div className="dx-trips__grid">
					{data.items.map((trip) => (
						<article className="dx-trips__panel dx-trips__card" key={trip.id}>
							<span className="dx-trips__status">{itineraryStatusLabels[trip.status]}</span>
							<h2><Link to={`/itineraries/${trip.id}`}>{trip.name}</Link></h2>
							<p>{formatDateRange(trip.startDate, trip.endDate)}</p>
							<p>{trip.numberOfPeople} người · {trip.itemCount} điểm tham quan</p>
							{trip.description && <p className="dx-trips__text">{trip.description}</p>}
							<div className="dx-trips__actions">
								<Link to={`/itineraries/${trip.id}`}>Xem chi tiết</Link>
								<Link to={`/itineraries/${trip.id}/edit`}>Sửa</Link>
								<Button type="button" size="sm" variant="secondary" onClick={() => setDeleting(trip)}>
									Xóa
								</Button>
							</div>
						</article>
					))}
				</div>
			)}
			{!loading && !error && data && data.totalPages > 1 && (
				<div className="dx-trips__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => load(page - 1)}>
						Trước
					</Button>
					<span>Trang {page}/{data.totalPages}</span>
					<Button type="button" variant="secondary" size="sm" disabled={page >= data.totalPages} onClick={() => load(page + 1)}>
						Sau
					</Button>
				</div>
			)}
			<ConfirmDialog
				open={deleting !== null}
				title="Xóa chuyến đi"
				message={`Bạn có chắc muốn xóa chuyến đi "${deleting?.name ?? ''}" và tất cả điểm tham quan trong đó?`}
				confirmLabel="Xóa chuyến đi"
				onConfirm={() => void confirmDelete()}
				onCancel={() => {
					if (!busy) setDeleting(null)
				}}
			/>
		</section>
	)
}
