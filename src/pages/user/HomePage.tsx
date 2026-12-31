import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import heroHoGuom from '../../assets/hero-hoguom-full.jpg'
import sideDao from '../../assets/side-dao.png'
import sideMai from '../../assets/side-mai.png'
import cardHoGuom from '../../assets/card-ho-guom.jpg'
import cardChuaHuong from '../../assets/card-chua-huong.jpg'
import { ImagePlaceholder } from '../../components/common/ImagePlaceholder'
import { FavoriteButton } from '../../features/favorites/FavoriteButton'
import { getPublicCategories, getPublicProvinces } from '../../services/catalogService'
import { getPublicDestinations } from '../../services/destinationService'
import type { Category, Province } from '../../types/catalog'
import type { DestinationSummary } from '../../types/destination'
import { resolveMediaUrl } from '../../utils/media'
import './home.css'

const HERO_SLIDES = [
	{
		title: 'Du Xuân',
		accent: 'Đón Tết',
		subtitle: 'Khám phá những điểm đến đẹp nhất mùa Xuân trên khắp Việt Nam',
		position: '42% 48%',
	},
	{
		title: 'Lễ hội',
		accent: 'mùa Xuân',
		subtitle: 'Xem lễ hội đã công bố và lên lịch trình cho chuyến đi của bạn',
		position: '58% 42%',
	},
	{
		title: 'Hành trình',
		accent: 'riêng bạn',
		subtitle: 'Chọn địa điểm, lưu yêu thích và chuẩn bị chuyến đi dịp Tết',
		position: '28% 52%',
	},
]

const HOME_SHORTCUTS = [
	{ label: 'Địa điểm du xuân', icon: 'mountain', to: '/explore' },
	{ label: 'Lễ hội truyền thống', icon: 'lantern', to: '/festivals' },
	{ label: 'Di tích – Danh thắng', icon: 'temple', categorySlug: 'van-hoa-tam-linh' },
	{ label: 'Trải nghiệm văn hóa', icon: 'fan', categorySlug: 'check-in' },
	{ label: 'Ẩm thực ngày Tết', icon: 'food', categorySlug: 'am-thuc' },
	{ label: 'Gợi ý hành trình', icon: 'map', to: '/itineraries' },
] as const

const PREFERRED_FEATURED = ['Hồ Hoàn Kiếm', 'Chùa Hương']

function CategoryIcon({ name }: { name: (typeof HOME_SHORTCUTS)[number]['icon'] }) {
	if (name === 'lantern') {
		return (
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M24 7v5" stroke="currentColor" strokeWidth="2.2" />
				<rect x="18" y="12" width="12" height="3.2" rx="1" fill="currentColor" />
				<path d="M16 16h16c2 6 2 14 0 20H16c-2-6-2-14 0-20Z" fill="currentColor" />
				<path d="M24 36v5" stroke="currentColor" strokeWidth="2.2" />
			</svg>
		)
	}
	if (name === 'temple') {
		return (
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M8 22 24 9l16 13v3H8z" fill="currentColor" />
				<path d="M12 25h24v13H12z" fill="currentColor" />
				<path d="M20 38v-8h8v8" fill="#8d1717" />
			</svg>
		)
	}
	if (name === 'fan') {
		return (
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M24 35c-11-2-17-11-17-19 9 2 17 9 17 19Zm0 0c11-2 17-11 17-19-9 2-17 9-17 19Z" fill="currentColor" />
				<path d="M24 35v7" stroke="currentColor" strokeWidth="2.4" />
			</svg>
		)
	}
	if (name === 'food') {
		return (
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M11 22h26c0 9-6 15-13 15s-13-6-13-15Z" fill="currentColor" />
				<path d="M17 16c0-3 2-5 2-5M24 15c0-3 2-5 2-5M31 16c0-3 2-5 2-5" fill="none" stroke="currentColor" strokeWidth="2.2" />
			</svg>
		)
	}
	if (name === 'map') {
		return (
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d="M24 39s-11-10-11-17a11 11 0 1 1 22 0c0 7-11 17-11 17Z" fill="currentColor" />
				<circle cx="24" cy="22" r="3.4" fill="#8d1717" />
			</svg>
		)
	}
	return (
		<svg viewBox="0 0 48 48" aria-hidden="true">
			<path d="M7 35 18 15l7 11 5-7 11 16H7Z" fill="currentColor" />
		</svg>
	)
}

function ShortcutShell({ children, onClick, to }: { children: ReactNode; onClick?: () => void; to?: string }) {
	if (to) {
		return <Link to={to}>{children}</Link>
	}
	return (
		<button type="button" onClick={onClick}>
			{children}
		</button>
	)
}

function featuredImage(item: DestinationSummary) {
	if (item.thumbnailUrl) return resolveMediaUrl(item.thumbnailUrl)
	if (item.name === 'Hồ Hoàn Kiếm') return cardHoGuom
	if (item.name === 'Chùa Hương') return cardChuaHuong
	return null
}

function pickFeatured(items: DestinationSummary[]) {
	const picked: DestinationSummary[] = []
	for (const name of PREFERRED_FEATURED) {
		const found = items.find((item) => item.name === name)
		if (found) picked.push(found)
	}
	const rest = items.filter((item) => !picked.some((entry) => entry.id === item.id))
	const withPhoto = rest.filter((item) => item.thumbnailUrl)
	const withoutPhoto = rest.filter((item) => !item.thumbnailUrl)
	return [...picked, ...withPhoto, ...withoutPhoto].slice(0, 4)
}

export function HomePage() {
	const navigate = useNavigate()
	const [items, setItems] = useState<DestinationSummary[]>([])
	const [provinces, setProvinces] = useState<Province[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [q, setQ] = useState('')
	const [provinceId, setProvinceId] = useState('')
	const [slide, setSlide] = useState(0)
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(true)

	const featured = useMemo(() => pickFeatured(items), [items])

	useEffect(() => {
		let cancelled = false
		Promise.all([
			getPublicDestinations({ page: 1, size: 50 }),
			getPublicProvinces(),
			getPublicCategories(),
		])
			.then(([destinationResponse, provinceResponse, categoryResponse]) => {
				if (cancelled) return
				setItems(destinationResponse.data?.items ?? [])
				setProvinces(provinceResponse.data ?? [])
				setCategories(categoryResponse.data ?? [])
			})
			.catch((err: unknown) => {
				if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được trang chủ')
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		const timer = window.setInterval(() => {
			setSlide((current) => (current + 1) % HERO_SLIDES.length)
		}, 7000)
		return () => window.clearInterval(timer)
	}, [])

	function goExplore(next?: { q?: string; provinceId?: string; categoryId?: string }) {
		const params = new URLSearchParams()
		if (next?.q) params.set('q', next.q)
		if (next?.provinceId) params.set('provinceId', next.provinceId)
		if (next?.categoryId) params.set('categoryId', next.categoryId)
		const suffix = params.toString() ? `?${params.toString()}` : ''
		navigate(`/explore${suffix}`)
	}

	function handleSearch(event: FormEvent) {
		event.preventDefault()
		goExplore({ q: q.trim(), provinceId })
	}

	function openShortcut(item: (typeof HOME_SHORTCUTS)[number]) {
		if ('to' in item) return
		const category = categories.find((entry) => entry.slug === item.categorySlug)
		if (category) {
			goExplore({ categoryId: String(category.id) })
			return
		}
		navigate('/explore')
	}

	const currentSlide = HERO_SLIDES[slide]

	return (
		<section className="dx-home">
			<img className="dx-home__side dx-home__side--dao" src={sideDao} alt="" />
			<img className="dx-home__side dx-home__side--mai" src={sideMai} alt="" />

			<div className="dx-home__hero">
				<img className="dx-home__hero-photo" src={heroHoGuom} alt="" style={{ objectPosition: currentSlide.position }} />
				<button
					type="button"
					className="dx-home__hero-nav dx-home__hero-nav--prev"
					aria-label="Slide trước"
					onClick={() => setSlide((current) => (current - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
				>
					‹
				</button>
				<div className="dx-home__hero-copy">
					<h1>
						{currentSlide.title}
						<span>
							{currentSlide.accent}
							<svg className="dx-home__hero-flower" viewBox="0 0 48 48" aria-hidden="true">
								<circle cx="24" cy="24" r="5" fill="#f0c14b" />
								<ellipse cx="24" cy="12" rx="6" ry="8" fill="#ffe27a" />
								<ellipse cx="24" cy="36" rx="6" ry="8" fill="#f6d35a" />
								<ellipse cx="12" cy="24" rx="8" ry="6" fill="#ffe89a" />
								<ellipse cx="36" cy="24" rx="8" ry="6" fill="#efc43f" />
							</svg>
						</span>
					</h1>
					<p>{currentSlide.subtitle}</p>
					<Link to="/explore" className="dx-home__hero-cta">
						Khám phá ngay →
					</Link>
				</div>
				<button
					type="button"
					className="dx-home__hero-nav dx-home__hero-nav--next"
					aria-label="Slide sau"
					onClick={() => setSlide((current) => (current + 1) % HERO_SLIDES.length)}
				>
					›
				</button>
				<div className="dx-home__hero-dots">
					{HERO_SLIDES.map((item, index) => (
						<button
							key={item.title}
							type="button"
							className={index === slide ? 'is-active' : ''}
							aria-label={`Slide ${index + 1}`}
							onClick={() => setSlide(index)}
						/>
					))}
				</div>
			</div>

			<form className="dx-home__search" onSubmit={handleSearch}>
				<label className="dx-home__search-field">
					<span className="dx-home__sr">Tỉnh/thành</span>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M12 21s-6.5-6-6.5-10.2A6.5 6.5 0 0 1 18.5 10.8C18.5 15 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
						<circle cx="12" cy="10.6" r="2.1" fill="currentColor" />
					</svg>
					<select value={provinceId} onChange={(event) => setProvinceId(event.target.value)}>
						<option value="">Chọn tỉnh/thành</option>
						{provinces.map((province) => (
							<option key={province.id} value={String(province.id)}>
								{province.name}
							</option>
						))}
					</select>
				</label>
				<label className="dx-home__search-field dx-home__search-q">
					<span className="dx-home__sr">Từ khóa</span>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
						<path d="M16 16.4 20 20.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
					</svg>
					<input
						value={q}
						onChange={(event) => setQ(event.target.value)}
						placeholder="Tìm địa điểm, lễ hội, trải nghiệm..."
					/>
				</label>
				<button type="submit">
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
						<path d="M16 16.4 20 20.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
					</svg>
					Tìm kiếm
				</button>
			</form>

			<div className="dx-home__shortcuts">
				{HOME_SHORTCUTS.map((item) => (
					<ShortcutShell
						key={item.label}
						to={'to' in item ? item.to : undefined}
						onClick={'to' in item ? undefined : () => openShortcut(item)}
					>
						<span>
							<CategoryIcon name={item.icon} />
						</span>
						{item.label}
					</ShortcutShell>
				))}
			</div>

			<div className="dx-home__featured">
				<div className="dx-home__featured-head">
					<h2>
						<span className="dx-home__fan" aria-hidden="true">
							<svg viewBox="0 0 48 48">
								<path d="M24 36c-10-2-16-10-16-18 8 2 16 8 16 18Zm0 0c10-2 16-10 16-18-8 2-16 8-16 18Z" fill="currentColor" />
								<path d="M24 36v6" stroke="currentColor" strokeWidth="2.4" />
							</svg>
						</span>
						Địa điểm nổi bật mùa Xuân
					</h2>
					<Link to="/explore">Xem tất cả →</Link>
				</div>
				{loading && <p className="dx-home__state">Đang tải địa điểm...</p>}
				{error && <p className="dx-home__error">{error}</p>}
				{!loading && !error && featured.length === 0 && <p className="dx-home__state">Chưa có địa điểm công bố.</p>}
				{featured.length > 0 && (
					<div className="dx-home__grid">
						{featured.map((item) => {
							const image = featuredImage(item)
							return (
								<article key={item.id} className="dx-home__card">
									<Link to={`/destinations/${item.id}`} className="dx-home__card-media">
										{image ? <img src={image} alt={item.name} /> : <ImagePlaceholder />}
										<span className="dx-home__province">
											<svg viewBox="0 0 24 24" aria-hidden="true">
												<path d="M12 21s-6.5-6-6.5-10.2A6.5 6.5 0 0 1 18.5 10.8C18.5 15 12 21 12 21Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
												<circle cx="12" cy="10.6" r="2.1" fill="currentColor" />
											</svg>
											{item.provinceName}
										</span>
									</Link>
									<div className="dx-home__card-fav">
										<FavoriteButton destinationId={item.id} destinationName={item.name} />
									</div>
									<div className="dx-home__card-body">
										<Link to={`/destinations/${item.id}`}>
											<strong>{item.name}</strong>
										</Link>
										<p>{item.address || item.categoryNames.join(', ') || 'Địa điểm đã công bố'}</p>
									</div>
								</article>
							)
						})}
					</div>
				)}
			</div>
		</section>
	)
}
