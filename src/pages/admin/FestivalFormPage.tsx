import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { useToast } from '../../features/toast/useToast'
import { getAdminDestinations } from '../../services/destinationService'
import {
	createFestival,
	getAdminFestival,
	updateFestival,
	updateFestivalStatus,
	uploadFestivalImage,
} from '../../services/festivalService'
import type { DestinationSummary } from '../../types/destination'
import type { FestivalDetail, FestivalStatus } from '../../types/festival'
import { formatDateRange } from '../../utils/dates'
import { resolveMediaUrl } from '../../utils/media'
import { destinationStatusLabels, festivalStatusLabels } from '../../utils/statusLabels'
import './festival-form.css'
import './catalog.css'

export function FestivalFormPage() {
	const { id } = useParams()
	const isNew = !id
	const navigate = useNavigate()
	const toast = useToast()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [destinations, setDestinations] = useState<DestinationSummary[]>([])
	const [detail, setDetail] = useState<FestivalDetail | null>(null)
	const [name, setName] = useState('')
	const [description, setDescription] = useState('')
	const [startDate, setStartDate] = useState('')
	const [endDate, setEndDate] = useState('')
	const [destinationIds, setDestinationIds] = useState<number[]>([])
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)
	const [pendingStatus, setPendingStatus] = useState<FestivalStatus | null>(null)

	useEffect(() => {
		let cancelled = false
		async function load() {
			try {
				const loadedDestinations: DestinationSummary[] = []
				let nextPage = 1
				let totalPages = 1
				do {
					const response = await getAdminDestinations({ page: nextPage, size: 50 })
					loadedDestinations.push(...(response.data?.items ?? []))
					totalPages = response.data?.totalPages ?? 1
					nextPage += 1
				} while (nextPage <= totalPages)
				if (cancelled) return
				setDestinations(loadedDestinations)
				if (id) {
					const response = await getAdminFestival(Number(id))
					if (cancelled || !response.data) return
					const data = response.data
					setDetail(data)
					setName(data.name)
					setDescription(data.description ?? '')
					setStartDate(data.startDate)
					setEndDate(data.endDate)
					setDestinationIds(data.destinations.map((item) => item.id))
				}
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof Error ? err.message : 'Không tải được form lễ hội')
				}
			} finally {
				if (!cancelled) setLoading(false)
			}
		}
		void load()
		return () => {
			cancelled = true
		}
	}, [id])

	function toggleDestination(destinationId: number) {
		setDestinationIds((current) =>
			current.includes(destinationId) ? current.filter((item) => item !== destinationId) : [...current, destinationId],
		)
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setError('')
		if (!name.trim() || !startDate || !endDate) {
			setError('Tên lễ hội, ngày bắt đầu và ngày kết thúc không được để trống')
			return
		}
		if (endDate < startDate) {
			setError('Ngày kết thúc không được trước ngày bắt đầu')
			return
		}
		const payload = {
			name: name.trim(),
			description: description.trim(),
			startDate,
			endDate,
			destinationIds,
		}
		try {
			if (isNew) {
				const response = await createFestival(payload)
				toast.success(response.message)
				if (response.data) {
					navigate(`/admin/festivals/${response.data.id}`, { replace: true })
				}
			} else {
				const response = await updateFestival(Number(id), payload)
				toast.success(response.message)
				setDetail(response.data ?? null)
			}
		} catch (err) {
			const nextError = err instanceof Error ? err.message : 'Lưu lễ hội thất bại'
			setError(nextError)
			toast.error(nextError)
		}
	}

	async function handleUpload(fileList: FileList | null) {
		if (!detail || !fileList?.[0]) return
		try {
			const file = fileList[0]
			if (file.size > 5 * 1024 * 1024) {
				throw new Error('Ảnh tối đa 5MB')
			}
			if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
				throw new Error('Chỉ nhận ảnh JPEG, PNG hoặc WEBP')
			}
			const response = await uploadFestivalImage(detail.id, file)
			toast.success(response.message)
			setDetail(response.data ?? null)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Tải ảnh thất bại')
		} finally {
			if (fileInputRef.current) {
				fileInputRef.current.value = ''
			}
		}
	}

	async function confirmStatusChange() {
		if (!detail || !pendingStatus) return
		try {
			const response = await updateFestivalStatus(detail.id, pendingStatus)
			toast.success(response.message)
			setPendingStatus(null)
			setDetail(response.data ?? null)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPendingStatus(null)
		}
	}

	if (loading) {
		return <p>Đang tải form lễ hội...</p>
	}

	const pickerDestinations = destinations.filter(
		(destination) => destination.status !== 'INACTIVE' || destinationIds.includes(destination.id),
	)
	const selectedDestinations = destinations.filter((item) => destinationIds.includes(item.id))

	return (
		<section className="dx-festival-form">
			<div className="dx-festival-form__toolbar">
				<h1>{isNew ? 'Thêm lễ hội' : 'Sửa lễ hội'}</h1>
				<Link to="/admin/festivals">Quay lại danh sách</Link>
			</div>
			{detail && (
				<section className="dx-festival-form__status">
					<p>
						Trạng thái hiện tại: <strong>{festivalStatusLabels[detail.status]}</strong>
						{detail.status === 'PUBLISHED' && (
							<>
								{' '}
								· <Link to={`/festivals/${detail.id}`}>Xem trang công khai</Link>
							</>
						)}
					</p>
					<div className="dx-festival-form__status-actions">
						{detail.status !== 'DRAFT' && (
							<Button type="button" variant="secondary" onClick={() => setPendingStatus('DRAFT')}>
								Chuyển nháp
							</Button>
						)}
						{detail.status !== 'PUBLISHED' && (
							<Button type="button" onClick={() => setPendingStatus('PUBLISHED')}>
								Xuất bản
							</Button>
						)}
						{detail.status !== 'CANCELLED' && (
							<Button type="button" variant="danger" onClick={() => setPendingStatus('CANCELLED')}>
								Ẩn
							</Button>
						)}
					</div>
				</section>
			)}
			<form className="dx-festival-form__grid" onSubmit={(event) => void handleSubmit(event)}>
				<Input label="Tên lễ hội" name="name" value={name} onChange={(event) => setName(event.target.value)} required />
				<Input
					label="Ngày bắt đầu"
					name="startDate"
					type="date"
					value={startDate}
					onChange={(event) => setStartDate(event.target.value)}
					required
				/>
				<Input
					label="Ngày kết thúc"
					name="endDate"
					type="date"
					value={endDate}
					onChange={(event) => setEndDate(event.target.value)}
					required
				/>
				<div className="dx-festival-form__full">
					<Textarea label="Mô tả" name="description" value={description} onChange={(event) => setDescription(event.target.value)} />
				</div>
				<fieldset className="dx-festival-form__full dx-festival-form__destinations">
					<legend>Địa điểm tổ chức</legend>
					{pickerDestinations.length === 0 && <p>Chưa có địa điểm để liên kết.</p>}
					{pickerDestinations.map((destination) => (
						<label key={destination.id}>
							<input
								type="checkbox"
								checked={destinationIds.includes(destination.id)}
								onChange={() => toggleDestination(destination.id)}
							/>
							{destination.name} · {destination.provinceName} ({destinationStatusLabels[destination.status]})
						</label>
					))}
				</fieldset>
				{error && <p className="dx-catalog__error dx-festival-form__full">{error}</p>}
				<div className="dx-festival-form__full">
					<Button type="submit">Lưu</Button>
				</div>
			</form>

			<section className="dx-festival-form__preview">
				<h2>Xem trước trước khi công bố</h2>
				<p>
					<strong>{name || 'Chưa có tên'}</strong>
				</p>
				<p>Thời gian: {formatDateRange(startDate, endDate) || 'Chưa chọn thời gian'}</p>
				<p>{description || 'Chưa có mô tả.'}</p>
				<p>
					Địa điểm:{' '}
					{selectedDestinations.length > 0
						? selectedDestinations.map((item) => item.name).join(', ')
						: 'Chưa liên kết địa điểm'}
				</p>
				{detail?.imageUrl ? (
					<img src={resolveMediaUrl(detail.imageUrl)} alt={name || 'Lễ hội'} />
				) : (
					<ImagePlaceholder size="detail" label="Chưa có ảnh lễ hội" />
				)}
			</section>

			{detail && (
				<section className="dx-festival-form__image">
					<h2>Hình ảnh</h2>
					<p>Tải ảnh JPEG/PNG/WEBP, tối đa 5MB. Mỗi lễ hội lưu một ảnh.</p>
					<input
						ref={fileInputRef}
						type="file"
						aria-label="Tải ảnh lễ hội"
						accept="image/jpeg,image/png,image/webp"
						onChange={(event) => void handleUpload(event.target.files)}
					/>
					{detail.imageUrl ? (
						<img src={resolveMediaUrl(detail.imageUrl)} alt={detail.name} />
					) : (
						<ImagePlaceholder size="detail" />
					)}
				</section>
			)}

			<ConfirmDialog
				open={Boolean(pendingStatus)}
				title={
					pendingStatus === 'PUBLISHED'
						? 'Xuất bản lễ hội'
						: pendingStatus === 'DRAFT'
							? 'Chuyển về nháp'
							: 'Ẩn lễ hội'
				}
				message={`Bạn có chắc muốn ${
					pendingStatus === 'PUBLISHED' ? 'xuất bản' : pendingStatus === 'DRAFT' ? 'chuyển về nháp' : 'ẩn'
				} lễ hội này?`}
				confirmLabel={pendingStatus === 'PUBLISHED' ? 'Xuất bản' : pendingStatus === 'DRAFT' ? 'Nháp' : 'Ẩn'}
				onConfirm={() => void confirmStatusChange()}
				onCancel={() => setPendingStatus(null)}
			/>
		</section>
	)
}
