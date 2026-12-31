import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { FavoriteButton } from '../../features/favorites/FavoriteButton'
import { AddToItinerary } from '../../features/itineraries/AddToItinerary'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { getPublicCategories, getPublicProvinces } from '../../services/catalogService'
import { getPublicDestinations } from '../../services/destinationService'
import type { Category, Province } from '../../types/catalog'
import type { DestinationSummary } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import './explore.css'

type LoadState = 'loading' | 'success' | 'error'

export function ExplorePage() {
	const [searchParams] = useSearchParams()
	const queryKey = searchParams.toString()
	const [provinces, setProvinces] = useState<Province[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [q, setQ] = useState(searchParams.get('q') ?? '')
	const [provinceId, setProvinceId] = useState(searchParams.get('provinceId') ?? '')
	const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') ?? '')
	const [appliedQuery, setAppliedQuery] = useState(queryKey)
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(0)
	const [items, setItems] = useState<DestinationSummary[]>([])
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')

	async function loadDestinations(nextPage = 1, nextQ = q, nextProvinceId = provinceId, nextCategoryId = categoryId) {
		setState('loading')
		setError('')
		try {
			const response = await getPublicDestinations({
				q: nextQ,
				provinceId: nextProvinceId,
				categoryId: nextCategoryId,
				page: nextPage,
				size: 12,
			})
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách địa điểm')
			setState('error')
		}
	}

	if (queryKey !== appliedQuery) {
		setAppliedQuery(queryKey)
		setQ(searchParams.get('q') ?? '')
		setProvinceId(searchParams.get('provinceId') ?? '')
		setCategoryId(searchParams.get('categoryId') ?? '')
	}

	useEffect(() => {
		let cancelled = false
		const nextQ = searchParams.get('q') ?? ''
		const nextProvinceId = searchParams.get('provinceId') ?? ''
		const nextCategoryId = searchParams.get('categoryId') ?? ''
		Promise.all([
			getPublicProvinces(),
			getPublicCategories(),
			getPublicDestinations({
				q: nextQ,
				provinceId: nextProvinceId,
				categoryId: nextCategoryId,
				page: 1,
				size: 12,
			}),
		])
			.then(([provinceResponse, categoryResponse, destinationResponse]) => {
				if (cancelled) return
				setProvinces(provinceResponse.data ?? [])
				setCategories(categoryResponse.data ?? [])
				setItems(destinationResponse.data?.items ?? [])
				setTotalPages(destinationResponse.data?.totalPages ?? 0)
				setPage(destinationResponse.data?.page ?? 1)
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(err instanceof Error ? err.message : 'Không tải được trang khám phá')
				setState('error')
			})
		return () => {
			cancelled = true
		}
	}, [searchParams])

	async function handleSearch(event: FormEvent) {
		event.preventDefault()
		await loadDestinations(1)
	}

	return (
		<section className="dx-explore">
			<p className="dx-explore__eyebrow">Địa điểm</p>
			<h1>Khám phá địa điểm</h1>
			<p>Tìm theo tên, lọc theo tỉnh/thành và danh mục. Chỉ hiện địa điểm đã công bố.</p>

			<form className="dx-explore__filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Từ khóa" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên địa điểm" />
				<Select label="Tỉnh/thành" name="provinceId" value={provinceId} onChange={(event) => setProvinceId(event.target.value)}>
					<option value="">Tất cả tỉnh/thành</option>
					{provinces.map((province) => (
						<option key={province.id} value={String(province.id)}>
							{province.name}
						</option>
					))}
				</Select>
				<Select label="Danh mục" name="categoryId" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
					<option value="">Tất cả danh mục</option>
					{categories.map((category) => (
						<option key={category.id} value={String(category.id)}>
							{category.name}
						</option>
					))}
				</Select>
				<Button type="submit">Tìm</Button>
			</form>

			{state === 'loading' && <p className="dx-explore__state">Đang tải địa điểm...</p>}
			{state === 'error' && <p className="dx-explore__error">{error}</p>}
			{state === 'success' && items.length === 0 && (
				<div className="dx-explore__empty">
					<h2>Không có địa điểm</h2>
					<p>Chưa có địa điểm công bố phù hợp với bộ lọc hiện tại.</p>
				</div>
			)}
			{state === 'success' && items.length > 0 && (
				<div className="dx-explore__grid">
					{items.map((item) => (
						<article key={item.id} className="dx-explore__card dx-explore__card--itinerary">
							<Link to={`/destinations/${item.id}`} className="dx-explore__card-link">
								{item.thumbnailUrl ? (
									<img src={resolveMediaUrl(item.thumbnailUrl)} alt={item.name} />
								) : (
									<ImagePlaceholder />
								)}
								<strong>{item.name}</strong>
								<span>{item.provinceName}</span>
								<span>{item.categoryNames.join(', ')}</span>
							</Link>
							<div className="dx-trips__actions">
								<AddToItinerary destinationId={item.id} destinationName={item.name} />
								<FavoriteButton destinationId={item.id} destinationName={item.name} />
							</div>
						</article>
					))}
				</div>
			)}

			{totalPages > 1 && (
				<div className="dx-explore__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => void loadDestinations(page - 1)}>
						Trước
					</Button>
					<span>
						Trang {page}/{totalPages}
					</span>
					<Button
						type="button"
						variant="secondary"
						size="sm"
						disabled={page >= totalPages}
						onClick={() => void loadDestinations(page + 1)}
					>
						Sau
					</Button>
				</div>
			)}
		</section>
	)
}
