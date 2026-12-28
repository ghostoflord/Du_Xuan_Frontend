import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Textarea } from '../../components/common/Textarea'
import { getPublicDestination, getPublicDestinations } from '../../services/destinationService'
import {
	addItineraryItem,
	itineraryError,
	updateItineraryItem,
} from '../../services/itineraryService'
import type { DestinationSummary } from '../../types/destination'
import type { ItineraryDetail, ItineraryItem } from '../../types/itinerary'

type Props = {
	itinerary: ItineraryDetail
	item?: ItineraryItem
	initialDate: string
	initialDestinationId?: number
	onClose: () => void
	onSaved: (detail: ItineraryDetail) => void
}

type SelectedDestination = {
	id: number
	name: string
}

export function ItemEditor({
	itinerary,
	item,
	initialDate,
	initialDestinationId,
	onClose,
	onSaved,
}: Props) {
	const [selected, setSelected] = useState<SelectedDestination | null>(
		item ? { id: item.destinationId, name: item.destinationName } : null,
	)
	const [choosing, setChoosing] = useState(!item && !initialDestinationId)
	const [visitDate, setVisitDate] = useState(item?.visitDate ?? initialDate)
	const [time, setTime] = useState(item?.plannedStartTime?.slice(0, 5) ?? '')
	const [duration, setDuration] = useState(item?.plannedDuration != null ? String(item.plannedDuration) : '')
	const [note, setNote] = useState(item?.note ?? '')
	const [query, setQuery] = useState('')
	const [search, setSearch] = useState({ q: '', page: 1, retry: 0 })
	const [destinations, setDestinations] = useState<DestinationSummary[]>([])
	const [totalPages, setTotalPages] = useState(0)
	const [loading, setLoading] = useState(!item && !initialDestinationId)
	const [searchError, setSearchError] = useState('')
	const [error, setError] = useState('')
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		if (!initialDestinationId || item) return
		let cancelled = false
		getPublicDestination(initialDestinationId)
			.then((response) => {
				if (cancelled) return
				if (response.data) {
					setSelected({ id: response.data.id, name: response.data.name })
				}
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(itineraryError(err, 'Không tải được địa điểm'))
				setChoosing(true)
			})
		return () => {
			cancelled = true
		}
	}, [initialDestinationId, item])

	useEffect(() => {
		if (!choosing) return
		let cancelled = false
		getPublicDestinations({ q: search.q, page: search.page, size: 8 })
			.then((response) => {
				if (cancelled) return
				setDestinations(response.data?.items ?? [])
				setTotalPages(response.data?.totalPages ?? 0)
				setSearchError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setSearchError(itineraryError(err, 'Không tải được địa điểm'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [choosing, search])

	function changeSearch(q: string, page: number) {
		setLoading(true)
		setSearch((current) => ({ q, page, retry: current.retry + 1 }))
	}

	async function submit(event: FormEvent) {
		event.preventDefault()
		if (saving) return
		setError('')
		if (!selected) {
			setError('Vui lòng chọn địa điểm')
			return
		}
		if (!visitDate || visitDate < itinerary.startDate || visitDate > itinerary.endDate) {
			setError('Ngày tham quan phải nằm trong thời gian chuyến đi')
			return
		}
		const minutes = duration.trim() === '' ? null : Number(duration)
		if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 2147483647)) {
			setError('Thời lượng phải là số nguyên lớn hơn 0 phút')
			return
		}
		setSaving(true)
		try {
			const payload = {
				destinationId: selected.id,
				visitDate,
				plannedStartTime: time || null,
				plannedDuration: minutes,
				note,
			}
			const saved = item
				? await updateItineraryItem(itinerary.id, item.id, payload)
				: await addItineraryItem(itinerary.id, payload)
			onSaved(saved)
		} catch (err) {
			setError(itineraryError(err, 'Không lưu được điểm tham quan'))
		} finally {
			setSaving(false)
		}
	}

	return (
		<Modal
			title={item ? 'Sửa điểm tham quan' : 'Thêm điểm tham quan'}
			open
			onClose={() => {
				if (!saving) onClose()
			}}
		>
			<form className="dx-trips__form" onSubmit={(event) => void submit(event)}>
				{selected && (
					<div className="dx-trips__selected">
						<span>Địa điểm: <strong>{selected.name}</strong></span>
						<Button type="button" size="sm" variant="secondary" onClick={() => {
							if (!choosing) setLoading(true)
							setChoosing(!choosing)
						}}>
							{choosing ? 'Giữ địa điểm này' : 'Đổi địa điểm'}
						</Button>
					</div>
				)}
				{choosing && (
					<div className="dx-trips__picker">
						<div className="dx-trips__search">
							<Input
								label="Tìm địa điểm"
								name="itinerary-destination-search"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								onKeyDown={(event) => {
									if (event.key === 'Enter') {
										event.preventDefault()
										changeSearch(query, 1)
									}
								}}
							/>
							<Button type="button" variant="secondary" onClick={() => changeSearch(query, 1)}>Tìm</Button>
						</div>
						{loading && <p>Đang tải địa điểm...</p>}
						{!loading && searchError && (
							<div>
								<p className="dx-trips__error" role="alert">{searchError}</p>
								<Button type="button" size="sm" variant="secondary" onClick={() => changeSearch(search.q, search.page)}>
									Thử lại
								</Button>
							</div>
						)}
						{!loading && !searchError && destinations.length === 0 && <p>Không có địa điểm phù hợp.</p>}
						{!loading && !searchError && (
							<div className="dx-trips__choices">
								{destinations.map((destination) => (
									<button
										type="button"
										key={destination.id}
										className="dx-trips__choice"
										onClick={() => {
											setSelected({ id: destination.id, name: destination.name })
											setChoosing(false)
										}}
									>
										<strong>{destination.name}</strong>
										<span>{destination.provinceName}</span>
									</button>
								))}
							</div>
						)}
						{!loading && totalPages > 1 && (
							<div className="dx-trips__pager">
								<Button type="button" size="sm" variant="secondary" disabled={search.page <= 1}
									onClick={() => changeSearch(search.q, search.page - 1)}>Trước</Button>
								<span>Trang {search.page}/{totalPages}</span>
								<Button type="button" size="sm" variant="secondary" disabled={search.page >= totalPages}
									onClick={() => changeSearch(search.q, search.page + 1)}>Sau</Button>
							</div>
						)}
					</div>
				)}
				<div className="dx-trips__fields">
					<Input
						label="Ngày tham quan"
						name="item-date"
						type="date"
						required
						min={itinerary.startDate}
						max={itinerary.endDate}
						value={visitDate}
						onChange={(event) => setVisitDate(event.target.value)}
					/>
					<Input
						label="Giờ dự kiến"
						name="item-time"
						type="time"
						value={time}
						onChange={(event) => setTime(event.target.value)}
					/>
					<Input
						label="Thời lượng (phút)"
						name="item-duration"
						type="number"
						min={1}
						max={2147483647}
						step={1}
						value={duration}
						onChange={(event) => setDuration(event.target.value)}
					/>
				</div>
				<Textarea
					label="Ghi chú"
					name="item-note"
					rows={3}
					maxLength={5000}
					value={note}
					onChange={(event) => setNote(event.target.value)}
				/>
				{error && <p className="dx-trips__error" role="alert">{error}</p>}
				<div className="dx-trips__actions">
					<Button type="submit" disabled={saving || !selected}>{saving ? 'Đang lưu...' : 'Lưu điểm tham quan'}</Button>
					<Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Hủy</Button>
				</div>
			</form>
		</Modal>
	)
}
