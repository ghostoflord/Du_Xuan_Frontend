import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { Input } from '../../components/common/Input'
import { getPublicFestivals } from '../../services/festivalService'
import type { FestivalSummary } from '../../types/festival'
import { formatDateRange } from '../../utils/dates'
import { resolveMediaUrl } from '../../utils/media'
import '../admin/festival-form.css'
import './explore.css'
import './festivals.css'

type LoadState = 'loading' | 'success' | 'error'

export function FestivalsPage() {
	const [q, setQ] = useState('')
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(0)
	const [items, setItems] = useState<FestivalSummary[]>([])
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')

	async function loadFestivals(nextPage = 1, nextQ = q) {
		setState('loading')
		setError('')
		try {
			const response = await getPublicFestivals({ q: nextQ, page: nextPage, size: 12 })
			setItems(response.data?.items ?? [])
			setTotalPages(response.data?.totalPages ?? 0)
			setPage(response.data?.page ?? nextPage)
			setState('success')
		} catch (err) {
			setItems([])
			setError(err instanceof Error ? err.message : 'Không tải được danh sách lễ hội')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false
		getPublicFestivals({ page: 1, size: 12 })
			.then((response) => {
				if (cancelled) return
				setItems(response.data?.items ?? [])
				setTotalPages(response.data?.totalPages ?? 0)
				setPage(response.data?.page ?? 1)
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(err instanceof Error ? err.message : 'Không tải được trang lễ hội')
				setState('error')
			})
		return () => {
			cancelled = true
		}
	}, [])

	async function handleSearch(event: FormEvent) {
		event.preventDefault()
		await loadFestivals(1)
	}

	return (
		<section className="dx-festivals">
			<p className="dx-festivals__eyebrow">Lễ hội</p>
			<h1>Lễ hội</h1>
			<p>Xem danh sách lễ hội đã công bố. Thời gian tổ chức là thông tin tham khảo, cần đối chiếu khi đi.</p>

			<form className="dx-festivals__filters" onSubmit={(event) => void handleSearch(event)}>
				<Input label="Từ khóa" name="q" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Tên lễ hội" />
				<Button type="submit">Tìm</Button>
			</form>

			{state === 'loading' && <p className="dx-explore__state">Đang tải lễ hội...</p>}
			{state === 'error' && <p className="dx-explore__error">{error}</p>}
			{state === 'success' && items.length === 0 && (
				<div className="dx-explore__empty">
					<h2>Không có lễ hội</h2>
					<p>Chưa có lễ hội công bố phù hợp với bộ lọc hiện tại.</p>
				</div>
			)}
			{state === 'success' && items.length > 0 && (
				<div className="dx-explore__grid">
					{items.map((item) => (
						<Link key={item.id} to={`/festivals/${item.id}`} className="dx-explore__card">
							{item.imageUrl ? (
								<img src={resolveMediaUrl(item.imageUrl)} alt={item.name} />
							) : (
								<ImagePlaceholder />
							)}
							<strong>{item.name}</strong>
							<span>{formatDateRange(item.startDate, item.endDate)}</span>
						</Link>
					))}
				</div>
			)}

			{totalPages > 1 && (
				<div className="dx-explore__pager">
					<Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => void loadFestivals(page - 1)}>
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
						onClick={() => void loadFestivals(page + 1)}
					>
						Sau
					</Button>
				</div>
			)}
		</section>
	)
}
