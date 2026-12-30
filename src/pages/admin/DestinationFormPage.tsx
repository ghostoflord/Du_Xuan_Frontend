import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { DestinationMap } from '../../components/destination/DestinationMap'
import { useToast } from '../../features/toast/useToast'
import { getAdminCategories, getAdminProvinces } from '../../services/catalogService'
import {
	createDestination,
	deleteDestinationImage,
	getAdminDestination,
	updateDestination,
	updateDestinationImage,
	updateDestinationStatus,
	uploadDestinationImage,
} from '../../services/destinationService'
import type { Category, Province } from '../../types/catalog'
import type { DestinationDetail, DestinationImage, DestinationStatus } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import { destinationStatusLabels } from '../../utils/statusLabels'
import './destination-form.css'

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function slugify(value: string) {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'd')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
}

export function DestinationFormPage() {
	const { id } = useParams()
	const isNew = !id
	const navigate = useNavigate()
	const toast = useToast()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [provinces, setProvinces] = useState<Province[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [detail, setDetail] = useState<DestinationDetail | null>(null)
	const [provinceId, setProvinceId] = useState('')
	const [name, setName] = useState('')
	const [slug, setSlug] = useState('')
	const [slugTouched, setSlugTouched] = useState(false)
	const [address, setAddress] = useState('')
	const [description, setDescription] = useState('')
	const [latitude, setLatitude] = useState('')
	const [longitude, setLongitude] = useState('')
	const [openingHours, setOpeningHours] = useState('')
	const [ticketPrice, setTicketPrice] = useState('')
	const [categoryIds, setCategoryIds] = useState<number[]>([])
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)
	const [pendingDelete, setPendingDelete] = useState<DestinationImage | null>(null)
	const [pendingStatus, setPendingStatus] = useState<DestinationStatus | null>(null)
	const [uploading, setUploading] = useState(false)

	useEffect(() => {
		let cancelled = false
		async function load() {
			try {
				const loadedProvinces: Province[] = []
				let provincePage = 0
				let provincePages = 1
				while (provincePage < provincePages) {
					provincePage += 1
					const provinceResponse = await getAdminProvinces({ page: provincePage, size: 50 })
					loadedProvinces.push(...(provinceResponse.data?.items ?? []))
					provincePages = provinceResponse.data?.totalPages ?? provincePage
				}

				const loadedCategories: Category[] = []
				let categoryPage = 0
				let categoryPages = 1
				while (categoryPage < categoryPages) {
					categoryPage += 1
					const categoryResponse = await getAdminCategories({ page: categoryPage, size: 50 })
					loadedCategories.push(...(categoryResponse.data?.items ?? []))
					categoryPages = categoryResponse.data?.totalPages ?? categoryPage
				}

				if (cancelled) return
				setProvinces(loadedProvinces)
				setCategories(loadedCategories)
				if (id) {
					const response = await getAdminDestination(Number(id))
					if (cancelled || !response.data) return
					const data = response.data
					setDetail(data)
					setProvinceId(String(data.provinceId))
					setName(data.name)
					setSlug(data.slug)
					setSlugTouched(true)
					setAddress(data.address ?? '')
					setDescription(data.description ?? '')
					setLatitude(data.latitude == null ? '' : String(data.latitude))
					setLongitude(data.longitude == null ? '' : String(data.longitude))
					setOpeningHours(data.openingHours ?? '')
					setTicketPrice(data.ticketPrice == null ? '' : String(data.ticketPrice))
					setCategoryIds(data.categories.map((item) => item.id))
				}
			} catch (err) {
				if (!cancelled) {
					setError(err instanceof Error ? err.message : 'Không tải được form địa điểm')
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

	function toggleCategory(categoryId: number) {
		setCategoryIds((current) =>
			current.includes(categoryId) ? current.filter((item) => item !== categoryId) : [...current, categoryId],
		)
	}

	async function reloadDetail(destinationId: number) {
		const response = await getAdminDestination(destinationId)
		setDetail(response.data ?? null)
	}

	async function handleSubmit(event: FormEvent) {
		event.preventDefault()
		setError('')
		if (!provinceId || !name.trim() || !slug.trim()) {
			setError('Tỉnh/thành, tên và slug không được để trống')
			return
		}
		const payload = {
			provinceId: Number(provinceId),
			name: name.trim(),
			slug: slug.trim(),
			address: address.trim(),
			description: description.trim(),
			latitude: latitude ? Number(latitude) : null,
			longitude: longitude ? Number(longitude) : null,
			openingHours: openingHours.trim(),
			ticketPrice: ticketPrice ? Number(ticketPrice) : null,
			categoryIds,
		}
		try {
			if (isNew) {
				const response = await createDestination(payload)
				toast.success(response.message)
				if (response.data) {
					navigate(`/admin/destinations/${response.data.id}`, { replace: true })
				}
			} else {
				const response = await updateDestination(Number(id), payload)
				toast.success(response.message)
				setDetail(response.data ?? null)
			}
		} catch (err) {
			const nextError = err instanceof Error ? err.message : 'Lưu địa điểm thất bại'
			setError(nextError)
			toast.error(nextError)
		}
	}

	async function handleUpload(fileList: FileList | null) {
		if (!detail || !fileList?.length) return
		const files = Array.from(fileList)
		const invalid = files.find((file) => !ALLOWED_IMAGE_TYPES.has(file.type) || file.size > MAX_IMAGE_BYTES)
		if (invalid) {
			toast.error(
				!ALLOWED_IMAGE_TYPES.has(invalid.type)
					? 'Chỉ nhận ảnh JPEG, PNG hoặc WEBP'
					: 'Ảnh tối đa 5MB',
			)
			if (fileInputRef.current) {
				fileInputRef.current.value = ''
			}
			return
		}

		setUploading(true)
		try {
			for (const file of files) {
				await uploadDestinationImage(detail.id, file)
			}
			toast.success(files.length === 1 ? 'Tải ảnh thành công' : `Đã tải ${files.length} ảnh`)
			await reloadDetail(detail.id)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Tải ảnh thất bại')
			await reloadDetail(detail.id)
		} finally {
			setUploading(false)
			if (fileInputRef.current) {
				fileInputRef.current.value = ''
			}
		}
	}

	async function markThumbnail(image: DestinationImage) {
		if (!detail) return
		try {
			const response = await updateDestinationImage(detail.id, image.id, { thumbnail: true })
			toast.success(response.message)
			await reloadDetail(detail.id)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Không đặt được ảnh đại diện')
		}
	}

	async function saveCaption(image: DestinationImage, caption: string) {
		if (!detail || (image.caption ?? '') === caption) return
		try {
			const response = await updateDestinationImage(detail.id, image.id, { caption })
			toast.success(response.message)
			await reloadDetail(detail.id)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Không lưu được chú thích')
		}
	}

	async function moveImage(image: DestinationImage, direction: -1 | 1) {
		if (!detail) return
		const images = [...detail.images].sort((left, right) => left.displayOrder - right.displayOrder || left.id - right.id)
		const index = images.findIndex((item) => item.id === image.id)
		const swapWith = images[index + direction]
		if (index < 0 || !swapWith) return
		try {
			await updateDestinationImage(detail.id, image.id, { displayOrder: swapWith.displayOrder })
			await updateDestinationImage(detail.id, swapWith.id, { displayOrder: image.displayOrder })
			toast.success('Đã cập nhật thứ tự ảnh')
			await reloadDetail(detail.id)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Không đổi được thứ tự ảnh')
		}
	}

	async function confirmDeleteImage() {
		if (!detail || !pendingDelete) return
		try {
			const response = await deleteDestinationImage(detail.id, pendingDelete.id)
			toast.success(response.message)
			setPendingDelete(null)
			await reloadDetail(detail.id)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Xóa ảnh thất bại')
			setPendingDelete(null)
		}
	}

	async function confirmStatusChange() {
		if (!detail || !pendingStatus) return
		try {
			const response = await updateDestinationStatus(detail.id, pendingStatus)
			toast.success(response.message)
			setPendingStatus(null)
			setDetail(response.data ?? null)
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại')
			setPendingStatus(null)
		}
	}

	if (loading) {
		return <p>Đang tải form địa điểm...</p>
	}

	const previewLat = latitude ? Number(latitude) : null
	const previewLng = longitude ? Number(longitude) : null
	const galleryImages = detail
		? [...detail.images].sort((left, right) => left.displayOrder - right.displayOrder || left.id - right.id)
		: []

	return (
		<section className="dx-destination-form">
			<div className="dx-destination-form__toolbar">
				<h1>{isNew ? 'Thêm địa điểm' : 'Sửa địa điểm'}</h1>
				<Link to="/admin/destinations">Quay lại danh sách</Link>
			</div>
			{detail && (
				<section className="dx-destination-form__status">
					<p>
						Trạng thái hiện tại: <strong>{destinationStatusLabels[detail.status]}</strong>
						{detail.status === 'PUBLISHED' && (
							<>
								{' '}
								· <Link to={`/destinations/${detail.id}`}>Xem trang công khai</Link>
							</>
						)}
					</p>
					<div className="dx-destination-form__status-actions">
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
						{detail.status !== 'INACTIVE' && (
							<Button type="button" variant="danger" onClick={() => setPendingStatus('INACTIVE')}>
								Ẩn
							</Button>
						)}
					</div>
				</section>
			)}
			<form className="dx-destination-form__grid" onSubmit={(event) => void handleSubmit(event)}>
				<Select label="Tỉnh/thành" name="provinceId" value={provinceId} onChange={(event) => setProvinceId(event.target.value)}>
					<option value="">Chọn tỉnh/thành</option>
					{provinces.map((province) => (
						<option key={province.id} value={String(province.id)}>
							{province.name} ({province.code})
						</option>
					))}
				</Select>
				<Input
					label="Tên địa điểm"
					name="name"
					value={name}
					onChange={(event) => {
						setName(event.target.value)
						if (!slugTouched) setSlug(slugify(event.target.value))
					}}
					required
				/>
				<Input
					label="Slug"
					name="slug"
					value={slug}
					onChange={(event) => {
						setSlugTouched(true)
						setSlug(event.target.value)
					}}
					required
				/>
				<Input label="Địa chỉ" name="address" value={address} onChange={(event) => setAddress(event.target.value)} />
				<Input label="Vĩ độ" name="latitude" value={latitude} onChange={(event) => setLatitude(event.target.value)} />
				<Input label="Kinh độ" name="longitude" value={longitude} onChange={(event) => setLongitude(event.target.value)} />
				<Input
					label="Giờ hoạt động tham khảo"
					name="openingHours"
					value={openingHours}
					onChange={(event) => setOpeningHours(event.target.value)}
				/>
				<Input label="Giá vé tham khảo" name="ticketPrice" value={ticketPrice} onChange={(event) => setTicketPrice(event.target.value)} />
				<div className="dx-destination-form__full">
					<Textarea label="Mô tả" name="description" value={description} onChange={(event) => setDescription(event.target.value)} />
				</div>
				<fieldset className="dx-destination-form__full dx-destination-form__categories">
					<legend>Danh mục</legend>
					{categories.map((category) => (
						<label key={category.id}>
							<input
								type="checkbox"
								checked={categoryIds.includes(category.id)}
								onChange={() => toggleCategory(category.id)}
							/>
							{category.name}
						</label>
					))}
				</fieldset>
				{error && <p className="dx-catalog__error dx-destination-form__full">{error}</p>}
				<div className="dx-destination-form__full">
					<Button type="submit">Lưu</Button>
				</div>
			</form>

			<section className="dx-destination-form__preview">
				<h2>Xem trước trước khi công bố</h2>
				<p>
					<strong>{name || 'Chưa có tên'}</strong>
				</p>
				<p>{provinces.find((item) => String(item.id) === provinceId)?.name || 'Chưa chọn tỉnh/thành'}</p>
				<p>{address || 'Chưa có địa chỉ'}</p>
				<p>{description || 'Chưa có mô tả.'}</p>
				<p>Giờ tham quan: {openingHours || 'Chưa xác minh'}</p>
				<p>Giá vé: {ticketPrice ? `${Number(ticketPrice).toLocaleString('vi-VN')} đ` : 'Chưa xác minh'}</p>
				{detail && detail.images.length === 0 && <ImagePlaceholder size="detail" />}
				{previewLat != null && previewLng != null && Number.isFinite(previewLat) && Number.isFinite(previewLng) ? (
					<DestinationMap latitude={previewLat} longitude={previewLng} label={name || 'Địa điểm'} />
				) : (
					<p>Chưa có tọa độ để xem trước bản đồ.</p>
				)}
			</section>

			{detail && (
				<section className="dx-destination-form__images">
					<div className="dx-destination-form__images-head">
						<div>
							<h2>Hình ảnh</h2>
							<p>Tải ảnh JPEG/PNG/WEBP, tối đa 5MB mỗi ảnh. Có thể chọn nhiều ảnh cùng lúc. Ảnh đầu tiên sẽ là ảnh đại diện.</p>
						</div>
						<div className="dx-destination-form__upload">
							<input
								ref={fileInputRef}
								className="dx-destination-form__file"
								type="file"
								accept="image/jpeg,image/png,image/webp"
								multiple
								disabled={uploading}
								onChange={(event) => void handleUpload(event.target.files)}
							/>
							<Button type="button" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
								{uploading ? 'Đang tải ảnh...' : 'Chọn ảnh'}
							</Button>
						</div>
					</div>
					{galleryImages.length === 0 && <p className="dx-destination-form__images-empty">Chưa có ảnh. Chọn ảnh để thêm vào album.</p>}
					<div className="dx-destination-form__gallery">
						{galleryImages.map((image, index) => (
							<article key={image.id}>
								<div className="dx-destination-form__thumb">
									<img src={resolveMediaUrl(image.imageUrl)} alt={image.caption || detail.name} />
									{image.thumbnail && <span>Ảnh đại diện</span>}
								</div>
								<p className="dx-destination-form__order">Thứ tự {index + 1}</p>
								<Input
									label="Chú thích"
									name={`caption-${image.id}`}
									defaultValue={image.caption ?? ''}
									onBlur={(event) => void saveCaption(image, event.target.value)}
								/>
								<div className="dx-destination-form__image-actions">
									<Button
										type="button"
										variant="secondary"
										size="sm"
										disabled={image.thumbnail || uploading}
										onClick={() => void markThumbnail(image)}
									>
										Đặt đại diện
									</Button>
									<div className="dx-destination-form__image-order">
										<Button
											type="button"
											variant="secondary"
											size="sm"
											disabled={index === 0 || uploading}
											onClick={() => void moveImage(image, -1)}
										>
											Lên
										</Button>
										<Button
											type="button"
											variant="secondary"
											size="sm"
											disabled={index === galleryImages.length - 1 || uploading}
											onClick={() => void moveImage(image, 1)}
										>
											Xuống
										</Button>
										<Button type="button" variant="danger" size="sm" disabled={uploading} onClick={() => setPendingDelete(image)}>
											Xóa
										</Button>
									</div>
								</div>
							</article>
						))}
					</div>
				</section>
			)}

			<ConfirmDialog
				open={Boolean(pendingDelete)}
				title="Xóa ảnh"
				message="Bạn có chắc muốn xóa ảnh này?"
				confirmLabel="Xóa"
				onConfirm={() => void confirmDeleteImage()}
				onCancel={() => setPendingDelete(null)}
			/>
			<ConfirmDialog
				open={Boolean(pendingStatus)}
				title={
					pendingStatus === 'PUBLISHED'
						? 'Xuất bản địa điểm'
						: pendingStatus === 'DRAFT'
							? 'Chuyển về nháp'
							: 'Ẩn địa điểm'
				}
				message={`Bạn có chắc muốn ${
					pendingStatus === 'PUBLISHED' ? 'xuất bản' : pendingStatus === 'DRAFT' ? 'chuyển về nháp' : 'ẩn'
				} địa điểm này?`}
				confirmLabel={pendingStatus === 'PUBLISHED' ? 'Xuất bản' : pendingStatus === 'DRAFT' ? 'Nháp' : 'Ẩn'}
				onConfirm={() => void confirmStatusChange()}
				onCancel={() => setPendingStatus(null)}
			/>
		</section>
	)
}
