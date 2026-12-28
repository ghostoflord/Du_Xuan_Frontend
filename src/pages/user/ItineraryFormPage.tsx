import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { useToast } from '../../features/toast/useToast'
import {
	createItinerary,
	getItinerary,
	itineraryError,
	updateItinerary,
} from '../../services/itineraryService'
import { itineraryStatusLabels, type ItineraryPayload, type ItineraryStatus } from '../../types/itinerary'
import './itineraries.css'

export function ItineraryFormPage() {
	const { id } = useParams()
	return <ItineraryForm key={id ?? 'new'} id={id} />
}

function ItineraryForm({ id }: { id?: string }) {
	const navigate = useNavigate()
	const toast = useToast()
	const [searchParams] = useSearchParams()
	const destinationId = searchParams.get('destinationId')
	const [form, setForm] = useState<ItineraryPayload>({
		name: '',
		description: '',
		startDate: '',
		endDate: '',
		numberOfPeople: 1,
		status: 'DRAFT',
	})
	const [people, setPeople] = useState('1')
	const [loading, setLoading] = useState(Boolean(id))
	const [loadError, setLoadError] = useState('')
	const [error, setError] = useState('')
	const [saving, setSaving] = useState(false)
	const [reload, setReload] = useState(0)

	useEffect(() => {
		if (!id) return
		let cancelled = false
		getItinerary(Number(id))
			.then((trip) => {
				if (cancelled) return
				setForm({
					name: trip.name,
					description: trip.description ?? '',
					startDate: trip.startDate,
					endDate: trip.endDate,
					numberOfPeople: trip.numberOfPeople,
					status: trip.status,
				})
				setPeople(String(trip.numberOfPeople))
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
	}, [id, reload])

	async function submit(event: FormEvent) {
		event.preventDefault()
		if (saving) return
		setError('')
		const count = Number(people)
		if (!form.name.trim()) {
			setError('Tên chuyến đi không được để trống')
			return
		}
		if (!form.startDate || !form.endDate) {
			setError('Vui lòng chọn ngày đi và ngày về')
			return
		}
		if (form.endDate < form.startDate) {
			setError('Ngày về không được trước ngày đi')
			return
		}
		if (!Number.isInteger(count) || count < 1 || count > 2147483647) {
			setError('Số người phải là số nguyên lớn hơn 0')
			return
		}
		setSaving(true)
		try {
			const payload = { ...form, name: form.name.trim(), numberOfPeople: count }
			const saved = id
				? await updateItinerary(Number(id), payload)
				: await createItinerary(payload)
			toast.success(id ? 'Đã cập nhật chuyến đi' : 'Đã tạo chuyến đi')
			const suffix = !id && destinationId ? `?addDestination=${encodeURIComponent(destinationId)}` : ''
			navigate(`/itineraries/${saved.id}${suffix}`, { replace: true })
		} catch (err) {
			setError(itineraryError(err, 'Không lưu được lịch trình'))
		} finally {
			setSaving(false)
		}
	}

	if (loading) return <p>Đang tải lịch trình...</p>
	if (loadError) {
		return (
			<section className="dx-trips">
				<p className="dx-trips__error" role="alert">{loadError}</p>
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

	return (
		<section className="dx-trips">
			<Link to={id ? `/itineraries/${id}` : '/itineraries'}>Quay lại</Link>
			<h1>{id ? 'Sửa chuyến đi' : 'Tạo chuyến đi'}</h1>
			<form className="dx-trips__panel dx-trips__form" onSubmit={(event) => void submit(event)}>
				<Input
					label="Tên chuyến đi"
					name="trip-name"
					value={form.name}
					maxLength={200}
					required
					onChange={(event) => setForm({ ...form, name: event.target.value })}
				/>
				<div className="dx-trips__fields">
					<Input
						label="Ngày đi"
						name="trip-start"
						type="date"
						min="1000-01-01"
						max="9999-12-31"
						required
						value={form.startDate}
						onChange={(event) => {
							const startDate = event.target.value
							setForm({ ...form, startDate, endDate: form.endDate || startDate })
						}}
					/>
					<Input
						label="Ngày về"
						name="trip-end"
						type="date"
						min={form.startDate || '1000-01-01'}
						max="9999-12-31"
						required
						value={form.endDate}
						onChange={(event) => setForm({ ...form, endDate: event.target.value })}
					/>
					<Input
						label="Số người"
						name="trip-people"
						type="number"
						min={1}
						max={2147483647}
						step={1}
						required
						value={people}
						onChange={(event) => setPeople(event.target.value)}
					/>
					<Select
						label="Trạng thái"
						name="trip-status"
						value={form.status}
						onChange={(event) => setForm({ ...form, status: event.target.value as ItineraryStatus })}
					>
						{Object.entries(itineraryStatusLabels).map(([value, label]) => (
							<option key={value} value={value}>{label}</option>
						))}
					</Select>
				</div>
				<Textarea
					label="Mô tả"
					name="trip-description"
					rows={4}
					maxLength={5000}
					value={form.description}
					onChange={(event) => setForm({ ...form, description: event.target.value })}
				/>
				{error && <p className="dx-trips__error" role="alert">{error}</p>}
				<div className="dx-trips__actions">
					<Button type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu chuyến đi'}</Button>
					<Link to={id ? `/itineraries/${id}` : '/itineraries'}>Hủy</Link>
				</div>
			</form>
		</section>
	)
}
