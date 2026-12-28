import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { ItineraryExpenses } from '../../features/expenses/ItineraryExpenses'
import { ItineraryMap } from '../../features/itineraries/ItineraryMap'
import { dayIndex, shiftDay } from '../../features/itineraries/days'
import { ItemEditor } from '../../features/itineraries/ItemEditor'
import { useToast } from '../../features/toast/useToast'
import {
	deleteItinerary,
	deleteItineraryItem,
	getItinerary,
	itineraryError,
	reorderItineraryItems,
} from '../../services/itineraryService'
import { itineraryStatusLabels, type ItineraryDetail, type ItineraryItem } from '../../types/itinerary'
import { formatDate, formatDateRange } from '../../utils/dates'
import './itineraries.css'

export function ItineraryDetailPage() {
	const { id } = useParams()
	return <ItineraryDetailContent key={id} id={Number(id)} />
}

function ItineraryDetailContent({ id }: { id: number }) {
	const navigate = useNavigate()
	const toast = useToast()
	const [searchParams, setSearchParams] = useSearchParams()
	const addDestination = Number(searchParams.get('addDestination')) || undefined
	const [trip, setTrip] = useState<ItineraryDetail | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [actionError, setActionError] = useState('')
	const [reload, setReload] = useState(0)
	const [selectedDay, setSelectedDay] = useState('')
	const daysRef = useRef<HTMLDivElement>(null)
	const [busy, setBusy] = useState(false)
	const [editor, setEditor] = useState<{ item?: ItineraryItem } | null>(null)
	const [confirm, setConfirm] = useState<{ type: 'trip' } | { type: 'item'; item: ItineraryItem } | null>(null)

	useEffect(() => {
		let cancelled = false
		getItinerary(id)
			.then((result) => {
				if (cancelled) return
				setTrip(result)
				setSelectedDay(result.startDate)
				setError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(itineraryError(err, 'Không tải được lịch trình'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [id, reload])

	useEffect(() => {
		const container = daysRef.current
		const active = container?.querySelector<HTMLElement>('.dx-trips__day.is-active')
		if (!container || !active) return
		const outer = container.getBoundingClientRect()
		const inner = active.getBoundingClientRect()
		if (inner.left < outer.left) {
			container.scrollLeft -= outer.left - inner.left
		} else if (inner.right > outer.right) {
			container.scrollLeft += inner.right - outer.right
		}
	}, [selectedDay, loading])

	if (loading) return <p>Đang tải lịch trình...</p>
	if (error || !trip) {
		return (
			<section className="dx-trips">
				<p className="dx-trips__error" role="alert">{error || 'Không tìm thấy lịch trình'}</p>
				<div className="dx-trips__actions">
					<Button type="button" variant="secondary" onClick={() => {
						setLoading(true)
						setReload((value) => value + 1)
					}}>Thử lại</Button>
					<Link to="/itineraries">Về danh sách chuyến đi</Link>
				</div>
			</section>
		)
	}

	const currentTrip = trip
	const day = selectedDay || currentTrip.startDate
	const items = currentTrip.items
		.filter((item) => item.visitDate === day)
		.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
	const totalDays = dayIndex(currentTrip.startDate, currentTrip.endDate) + 1
	const currentIndex = dayIndex(currentTrip.startDate, day)
	const windowStart = Math.max(0, Math.min(currentIndex - 3, totalDays - 7))
	const visibleDays = Array.from(
		{ length: Math.min(7, totalDays) },
		(_, index) => shiftDay(currentTrip.startDate, windowStart + index),
	)
	const totalMinutes = items.reduce((sum, item) => sum + (item.plannedDuration ?? 0), 0)

	function closeEditor() {
		setEditor(null)
		if (addDestination) setSearchParams({}, { replace: true })
	}

	async function mutate(action: () => Promise<ItineraryDetail>, message: string) {
		if (busy) return
		setBusy(true)
		setActionError('')
		try {
			const result = await action()
			setTrip(result)
			toast.success(message)
		} catch (err) {
			setActionError(itineraryError(err, 'Không cập nhật được lịch trình'))
		} finally {
			setBusy(false)
		}
	}

	function move(index: number, offset: number) {
		const target = index + offset
		if (target < 0 || target >= items.length) return
		const ids = items.map((item) => item.id)
		;[ids[index], ids[target]] = [ids[target], ids[index]]
		void mutate(() => reorderItineraryItems(currentTrip.id, day, ids), 'Đã cập nhật thứ tự tham quan')
	}

	async function confirmDelete() {
		if (!confirm || busy) return
		if (confirm.type === 'item') {
			const itemId = confirm.item.id
			setConfirm(null)
			await mutate(() => deleteItineraryItem(currentTrip.id, itemId), 'Đã xóa điểm tham quan')
			return
		}
		setBusy(true)
		setActionError('')
		try {
			await deleteItinerary(currentTrip.id)
			toast.success('Đã xóa lịch trình')
			navigate('/itineraries', { replace: true })
		} catch (err) {
			setActionError(itineraryError(err, 'Không xóa được lịch trình'))
			setConfirm(null)
			setBusy(false)
		}
	}

	return (
		<section className="dx-trips">
			<Link to="/itineraries">← Chuyến đi của tôi</Link>
			<div className="dx-trips__panel">
				<div className="dx-trips__header">
					<div>
						<span className="dx-trips__status">{itineraryStatusLabels[trip.status]}</span>
						<h1>{trip.name}</h1>
						<p>{formatDateRange(trip.startDate, trip.endDate)} · {trip.numberOfPeople} người · {trip.items.length} điểm tham quan</p>
					</div>
					<div className="dx-trips__actions">
						<Link className="dx-button dx-button--secondary dx-button--md" to={`/itineraries/${trip.id}/edit`}>
							Sửa chuyến đi
						</Link>
						<Button type="button" variant="danger" disabled={busy} onClick={() => setConfirm({ type: 'trip' })}>
							Xóa chuyến đi
						</Button>
					</div>
				</div>
				{trip.description && <p className="dx-trips__text">{trip.description}</p>}
				<div className="dx-trips__actions">
					<a href="#itinerary-map" onClick={(event) => {
						event.preventDefault()
						document.getElementById('itinerary-map')?.scrollIntoView({ behavior: 'smooth' })
					}}>Xem bản đồ</a>
					<a href="#itinerary-expenses" onClick={(event) => {
						event.preventDefault()
						document.getElementById('itinerary-expenses')?.scrollIntoView({ behavior: 'smooth' })
					}}>Xem chi phí</a>
				</div>
			</div>

			<div className="dx-trips__panel">
				<h2>Lịch trình theo ngày</h2>
				<div ref={daysRef} className="dx-trips__days" role="group" aria-label="Chọn ngày tham quan">
					{visibleDays.map((date) => {
						const count = trip.items.filter((item) => item.visitDate === date).length
						return (
							<button
								type="button"
								key={date}
								className={`dx-trips__day${date === day ? ' is-active' : ''}`}
								aria-pressed={date === day}
								onClick={() => setSelectedDay(date)}
							>
								<strong>Ngày {dayIndex(trip.startDate, date) + 1}</strong>
								<span>{formatDate(date)}</span>
								<span>{count} điểm</span>
							</button>
						)
					})}
				</div>
				{totalDays > 7 && (
					<div className="dx-trips__day-picker">
						<Input
							label="Đi tới ngày"
							name="itinerary-jump-date"
							type="date"
							min={trip.startDate}
							max={trip.endDate}
							value={day}
							onChange={(event) => {
								const value = event.target.value
								if (value >= trip.startDate && value <= trip.endDate) setSelectedDay(value)
							}}
						/>
					</div>
				)}
			</div>

			<div className="dx-trips__panel">
				<div className="dx-trips__header">
					<div>
						<h2>Ngày {currentIndex + 1} · {formatDate(day)}</h2>
						<p>{items.length} điểm tham quan{totalMinutes > 0 ? ` · Tổng thời lượng dự kiến ${totalMinutes} phút` : ''}</p>
					</div>
					<Button type="button" disabled={busy} onClick={() => setEditor({})}>Thêm điểm tham quan</Button>
				</div>

				{actionError && <p className="dx-trips__error" role="alert">{actionError}</p>}
				{busy && <p role="status">Đang lưu thay đổi...</p>}
				{items.length === 0 && (
					<p className="dx-trips__empty">
						Ngày này chưa có điểm tham quan. Bạn có thể thêm tại đây hoặc từ <Link to="/explore">trang khám phá</Link>.
					</p>
				)}
				{items.length > 0 && (
					<ol className="dx-trips__items">
						{items.map((item, index) => (
							<li key={item.id} className="dx-trips__item">
								<span className="dx-trips__order">{index + 1}</span>
								<div className="dx-trips__item-body">
									<h3>
										{item.available
											? <Link to={`/destinations/${item.destinationId}`}>{item.destinationName}</Link>
											: item.destinationName}
									</h3>
									{item.available && (
										<p>{[item.address, item.provinceName].filter(Boolean).join(' · ')}</p>
									)}
									<p>
										{item.plannedStartTime ? `Giờ dự kiến: ${item.plannedStartTime.slice(0, 5)}` : 'Chưa đặt giờ'}
										{item.plannedDuration != null ? ` · ${item.plannedDuration} phút` : ''}
									</p>
									{item.note && <p className="dx-trips__text dx-trips__note">{item.note}</p>}
									<div className="dx-trips__actions">
										<Button type="button" size="sm" variant="secondary" disabled={busy || index === 0}
											aria-label={`Chuyển ${item.destinationName} lên trên`} onClick={() => move(index, -1)}>
											Lên
										</Button>
										<Button type="button" size="sm" variant="secondary" disabled={busy || index === items.length - 1}
											aria-label={`Chuyển ${item.destinationName} xuống dưới`} onClick={() => move(index, 1)}>
											Xuống
										</Button>
										<Button type="button" size="sm" variant="secondary" disabled={busy}
											onClick={() => setEditor({ item })}>
											Sửa
										</Button>
										<Button type="button" size="sm" variant="secondary" disabled={busy}
											onClick={() => setConfirm({ type: 'item', item })}>
											Xóa
										</Button>
									</div>
								</div>
							</li>
						))}
					</ol>
				)}
				{totalDays > 1 && (
					<div className="dx-trips__pager">
						<Button type="button" variant="secondary" size="sm" disabled={day <= trip.startDate}
							onClick={() => setSelectedDay(shiftDay(day, -1))}>Ngày trước</Button>
						<Button type="button" variant="secondary" size="sm" disabled={day >= trip.endDate}
							onClick={() => setSelectedDay(shiftDay(day, 1))}>Ngày sau</Button>
					</div>
				)}
			</div>

			<ItineraryMap trip={trip} />
			<ItineraryExpenses trip={trip} selectedDay={day} />

			{(editor || addDestination) && (
				<ItemEditor
					itinerary={trip}
					item={editor?.item}
					initialDate={day}
					initialDestinationId={editor ? undefined : addDestination}
					onClose={closeEditor}
					onSaved={(saved) => {
						setTrip(saved)
						closeEditor()
						toast.success('Đã lưu điểm tham quan')
						if (editor?.item) {
							const updated = saved.items.find((item) => item.id === editor.item?.id)
							if (updated) setSelectedDay(updated.visitDate)
						} else {
							const previous = new Set(trip.items.map((item) => item.id))
							const added = saved.items.find((item) => !previous.has(item.id))
							if (added) setSelectedDay(added.visitDate)
						}
					}}
				/>
			)}

			<ConfirmDialog
				open={confirm !== null}
				title={confirm?.type === 'trip' ? 'Xóa chuyến đi' : 'Xóa điểm tham quan'}
				message={
					confirm?.type === 'trip'
						? `Bạn có chắc muốn xóa chuyến đi "${trip.name}" cùng tất cả điểm tham quan và khoản chi trong đó?`
						: `Bạn có chắc muốn xóa "${confirm?.item.destinationName ?? ''}" khỏi lịch trình?`
				}
				confirmLabel="Xóa"
				onConfirm={() => void confirmDelete()}
				onCancel={() => {
					if (!busy) setConfirm(null)
				}}
			/>
		</section>
	)
}
