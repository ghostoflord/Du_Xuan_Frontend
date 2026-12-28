import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Select } from '../../components/common/Select'
import { itineraryError } from '../../services/itineraryService'
import { getItineraryMap, type MapPoint } from '../../services/itineraryMapService'
import type { ItineraryDetail } from '../../types/itinerary'
import { formatDate } from '../../utils/dates'
import { dayIndex } from './days'

type LocatedPoint = MapPoint & { latitude: number; longitude: number; label: string }
type DisplayPoint = MapPoint & { label: string }

function located(point: DisplayPoint): point is LocatedPoint {
	return point.available
		&& point.latitude != null && point.longitude != null
		&& Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude))
		&& Math.abs(Number(point.latitude)) <= 90 && Math.abs(Number(point.longitude)) <= 180
}

export function ItineraryMap({ trip }: { trip: ItineraryDetail }) {
	const [points, setPoints] = useState<DisplayPoint[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [retry, setRetry] = useState(0)
	const [filter, setFilter] = useState('')

	useEffect(() => {
		let cancelled = false
		getItineraryMap(trip.id)
			.then((result) => {
				if (cancelled) return
				const counts = new Map<string, number>()
				setPoints(result.map((point) => {
					const order = (counts.get(point.visitDate) ?? 0) + 1
					counts.set(point.visitDate, order)
					return {
						...point,
						label: `${dayIndex(trip.startDate, point.visitDate) + 1}.${order}`,
					}
				}))
				setError('')
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(itineraryError(err, 'Không tải được bản đồ'))
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [trip, retry])

	const dates = useMemo(() => [...new Set(points.map((point) => point.visitDate))], [points])
	const activeFilter = dates.includes(filter) ? filter : ''
	const visible = points.filter((point) => !activeFilter || point.visitDate === activeFilter)
	const mapped = useMemo(
		() => points.filter((point) => !activeFilter || point.visitDate === activeFilter).filter(located),
		[points, activeFilter],
	)
	const markers = useRef(new Map<number, { map: L.Map; marker: L.Marker }>())

	return (
		<section className="dx-trips__panel" id="itinerary-map">
			<div className="dx-trips__header">
				<div>
					<h2>Bản đồ chuyến đi</h2>
					<p>Mỗi điểm đánh dấu theo ngày và thứ tự tham quan, ví dụ 1.2 là điểm thứ hai của ngày 1.</p>
				</div>
				{dates.length > 0 && (
					<div className="dx-map-filter">
						<Select label="Hiển thị bản đồ" name="map-day" value={activeFilter}
							onChange={(event) => setFilter(event.target.value)}>
							<option value="">Tất cả các ngày</option>
							{dates.map((date) => (
								<option key={date} value={date}>
									{`Ngày ${dayIndex(trip.startDate, date) + 1} · ${formatDate(date)}`}
								</option>
							))}
						</Select>
					</div>
				)}
			</div>
			{loading && <p role="status">Đang tải bản đồ...</p>}
			{!loading && error && (
				<div className="dx-trips__actions">
					<p className="dx-trips__error" role="alert">{error}</p>
					<Button type="button" size="sm" variant="secondary" onClick={() => {
						setLoading(true)
						setRetry((value) => value + 1)
					}}>Thử lại</Button>
				</div>
			)}
			{!loading && !error && (
				<>
					{visible.length === 0 && (
						<p className="dx-trips__empty">Thêm điểm tham quan để xem vị trí trên bản đồ.</p>
					)}
					{mapped.length > 0 && <MapCanvas points={mapped} markers={markers} />}
					{visible.length > 0 && mapped.length === 0 && (
						<p className="dx-trips__empty">Các điểm tham quan hiện chưa có tọa độ hợp lệ để hiển thị bản đồ.</p>
					)}
					{visible.length > 0 && (
						<ul className="dx-map-list">
							{visible.map((point) => (
								<li key={point.itemId}>
									<span className="dx-map-list__number">{point.label}</span>
									<div>
										{point.available
											? <Link to={`/destinations/${point.destinationId}`}>{point.destinationName}</Link>
											: <span>{point.destinationName}</span>}
										<span className="dx-muted"> · {formatDate(point.visitDate)}</span>
									</div>
									{located(point) ? (
										<Button type="button" size="sm" variant="secondary" onClick={() => {
											const entry = markers.current.get(point.itemId)
											if (entry) {
												entry.map.panTo(entry.marker.getLatLng())
												entry.marker.openPopup()
											}
										}}>Xem trên bản đồ</Button>
									) : (
										<span className="dx-muted">
											{point.available ? 'Chưa có tọa độ hợp lệ' : 'Không hiển thị trên bản đồ'}
										</span>
									)}
								</li>
							))}
						</ul>
					)}
				</>
			)}
		</section>
	)
}

function MapCanvas({ points, markers }: {
	points: LocatedPoint[]
	markers: RefObject<Map<number, { map: L.Map; marker: L.Marker }>>
}) {
	const navigate = useNavigate()
	const containerRef = useRef<HTMLDivElement>(null)
	const [tileError, setTileError] = useState(false)

	useEffect(() => {
		if (!containerRef.current) return
		const container = containerRef.current
		const map = L.map(container, { scrollWheelZoom: false })
		const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '&copy; OpenStreetMap',
		}).addTo(map)
		tiles.on('tileerror', () => setTileError(true))

		const groups = new Map<string, LocatedPoint[]>()
		for (const point of points) {
			const key = `${Number(point.latitude)},${Number(point.longitude)}`
			groups.set(key, [...(groups.get(key) ?? []), point])
		}

		const registry = markers.current
		registry.clear()
		const positions: L.LatLngTuple[] = []
		for (const group of groups.values()) {
			const first = group[0]
			const position: L.LatLngTuple = [Number(first.latitude), Number(first.longitude)]
			positions.push(position)

			const iconElement = document.createElement('span')
			iconElement.textContent = group.length > 1 ? `${first.label} +${group.length - 1}` : first.label
			const icon = L.divIcon({
				className: 'dx-map-marker',
				html: iconElement,
				iconSize: [44, 32],
				iconAnchor: [22, 16],
				popupAnchor: [0, -16],
			})

			const popup = document.createElement('div')
			popup.className = 'dx-map-popup'
			for (const point of group) {
				const entry = document.createElement('div')
				const link = document.createElement('a')
				link.href = `/destinations/${point.destinationId}`
				link.textContent = `${point.label} · ${point.destinationName}`
				link.addEventListener('click', (event) => {
					if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
					event.preventDefault()
					navigate(`/destinations/${point.destinationId}`)
				})
				const date = document.createElement('div')
				date.textContent = formatDate(point.visitDate)
				entry.append(link, date)
				popup.append(entry)
			}

			const marker = L.marker(position, {
				icon,
				title: group.map((point) => point.destinationName).join(', '),
				alt: group.map((point) => point.destinationName).join(', '),
			}).addTo(map).bindPopup(popup, { maxWidth: 240 })
			for (const point of group) registry.set(point.itemId, { map, marker })
		}

		if (positions.length === 1) {
			map.setView(positions[0], 14)
		} else {
			map.fitBounds(L.latLngBounds(positions), { padding: [40, 40], maxZoom: 15 })
		}

		const observer = new ResizeObserver(() => map.invalidateSize())
		observer.observe(container)
		return () => {
			observer.disconnect()
			registry.clear()
			map.remove()
		}
	}, [points, markers, navigate])

	return (
		<>
			{tileError && (
				<p className="dx-trips__error" role="status">
					Một phần nền bản đồ chưa tải được. Bạn vẫn có thể xem danh sách điểm tham quan bên dưới.
				</p>
			)}
			<div ref={containerRef} className="dx-itinerary-map" role="region" aria-label="Bản đồ các điểm tham quan" />
		</>
	)
}
