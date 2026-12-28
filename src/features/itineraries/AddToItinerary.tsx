import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { addItineraryItem, getMyItineraries, itineraryError } from '../../services/itineraryService'
import type { ItinerarySummary } from '../../types/itinerary'
import type { PageResponse } from '../../types/user'
import { formatDateRange } from '../../utils/dates'
import { useAuth } from '../auth/useAuth'
import '../../pages/user/itineraries.css'

type Props = {
	destinationId: number
	destinationName: string
}

export function AddToItinerary({ destinationId, destinationName }: Props) {
	const { user, loading } = useAuth()
	const navigate = useNavigate()
	const location = useLocation()
	const [open, setOpen] = useState(false)

	return (
		<>
			<Button
				type="button"
				size="sm"
				variant="secondary"
				disabled={loading}
				aria-label={`Thêm ${destinationName} vào lịch trình`}
				onClick={() => {
					if (!user) {
						navigate('/login', { state: { from: location.pathname + location.search } })
						return
					}
					setOpen(true)
				}}
			>
				Thêm vào lịch trình
			</Button>
			{open && (
				<AddDialog
					destinationId={destinationId}
					destinationName={destinationName}
					onClose={() => setOpen(false)}
				/>
			)}
		</>
	)
}

function AddDialog({ destinationId, destinationName, onClose }: Props & { onClose: () => void }) {
	const [page, setPage] = useState(1)
	const [retry, setRetry] = useState(0)
	const [data, setData] = useState<PageResponse<ItinerarySummary> | null>(null)
	const [loading, setLoading] = useState(true)
	const [loadError, setLoadError] = useState('')
	const [selectedId, setSelectedId] = useState('')
	const [visitDate, setVisitDate] = useState('')
	const [note, setNote] = useState('')
	const [error, setError] = useState('')
	const [saving, setSaving] = useState(false)
	const [savedId, setSavedId] = useState<number | null>(null)

	useEffect(() => {
		let cancelled = false
		getMyItineraries(page, 20)
			.then((result) => {
				if (cancelled) return
				setData(result)
				const first = result.items[0]
				setSelectedId(first ? String(first.id) : '')
				setVisitDate(first?.startDate ?? '')
				setLoadError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setLoadError(itineraryError(err, 'Không tải được lịch trình'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [page, retry])

	const selected = data?.items.find((trip) => String(trip.id) === selectedId)

	async function submit(event: FormEvent) {
		event.preventDefault()
		if (!selected || saving) return
		if (!visitDate || visitDate < selected.startDate || visitDate > selected.endDate) {
			setError('Ngày tham quan phải nằm trong thời gian chuyến đi')
			return
		}
		setSaving(true)
		setError('')
		try {
			await addItineraryItem(selected.id, {
				destinationId,
				visitDate,
				plannedStartTime: null,
				plannedDuration: null,
				note,
			})
			setSavedId(selected.id)
		} catch (err) {
			setError(itineraryError(err, 'Không thêm được địa điểm'))
		} finally {
			setSaving(false)
		}
	}

	return (
		<Modal title="Thêm vào lịch trình" open onClose={() => {
			if (!saving) onClose()
		}}>
			<div className="dx-trips__form">
				<p>Địa điểm: <strong>{destinationName}</strong></p>
				{savedId !== null ? (
					<>
						<p className="dx-trips__success" role="status">Đã thêm địa điểm vào lịch trình.</p>
						<div className="dx-trips__actions">
							<Link to={`/itineraries/${savedId}`}>Xem lịch trình</Link>
							<Button type="button" variant="secondary" onClick={onClose}>Tiếp tục khám phá</Button>
						</div>
					</>
				) : (
					<>
						{loading && <p>Đang tải lịch trình...</p>}
						{!loading && loadError && (
							<div>
								<p className="dx-trips__error" role="alert">{loadError}</p>
								<Button type="button" variant="secondary" onClick={() => {
									setLoading(true)
									setRetry((value) => value + 1)
								}}>Thử lại</Button>
							</div>
						)}
						{!loading && !loadError && data?.items.length === 0 && (
							<p>Bạn chưa có chuyến đi nào. Hãy tạo chuyến đi mới để thêm địa điểm này.</p>
						)}
						{!loading && !loadError && data && data.items.length > 0 && (
							<form className="dx-trips__form" onSubmit={(event) => void submit(event)}>
								<Select
									label="Chuyến đi"
									name="add-itinerary"
									value={selectedId}
									onChange={(event) => {
										const value = event.target.value
										setSelectedId(value)
										const trip = data.items.find((item) => String(item.id) === value)
										setVisitDate(trip?.startDate ?? '')
										setError('')
									}}
								>
									{data.items.map((trip) => (
										<option key={trip.id} value={String(trip.id)}>
											{`${trip.name} (${formatDateRange(trip.startDate, trip.endDate)})`}
										</option>
									))}
								</Select>
								{data.totalPages > 1 && (
									<div className="dx-trips__pager">
										<Button type="button" size="sm" variant="secondary" disabled={page <= 1 || saving}
											onClick={() => {
												setLoading(true)
												setPage(page - 1)
											}}>Trước</Button>
										<span>Trang {page}/{data.totalPages}</span>
										<Button type="button" size="sm" variant="secondary" disabled={page >= data.totalPages || saving}
											onClick={() => {
												setLoading(true)
												setPage(page + 1)
											}}>Sau</Button>
									</div>
								)}
								<Input
									label="Ngày tham quan"
									name="add-itinerary-date"
									type="date"
									required
									min={selected?.startDate}
									max={selected?.endDate}
									value={visitDate}
									onChange={(event) => setVisitDate(event.target.value)}
								/>
								<Textarea
									label="Ghi chú"
									name="add-itinerary-note"
									rows={3}
									maxLength={5000}
									value={note}
									onChange={(event) => setNote(event.target.value)}
								/>
								{error && <p className="dx-trips__error" role="alert">{error}</p>}
								<div className="dx-trips__actions">
									<Button type="submit" disabled={saving || !selected}>{saving ? 'Đang thêm...' : 'Thêm địa điểm'}</Button>
								</div>
							</form>
						)}
						<Link to={`/itineraries/new?destinationId=${destinationId}`}>Tạo chuyến đi mới với địa điểm này</Link>
					</>
				)}
			</div>
		</Modal>
	)
}
