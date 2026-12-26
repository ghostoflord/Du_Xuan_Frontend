import { useEffect, useState } from 'react'
import { Select } from '../../components/common/Select'
import { getPublicCategories, getPublicProvinces } from '../../services/catalogService'
import type { Category, Province } from '../../types/catalog'
import './explore.css'

type LoadState = 'loading' | 'success' | 'error'

export function ExplorePage() {
	const [provinces, setProvinces] = useState<Province[]>([])
	const [categories, setCategories] = useState<Category[]>([])
	const [provinceId, setProvinceId] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [state, setState] = useState<LoadState>('loading')
	const [error, setError] = useState('')

	useEffect(() => {
		let cancelled = false

		Promise.all([getPublicProvinces(), getPublicCategories()])
			.then(([provinceResponse, categoryResponse]) => {
				if (cancelled) return
				setProvinces(provinceResponse.data ?? [])
				setCategories(categoryResponse.data ?? [])
				setState('success')
			})
			.catch((err: unknown) => {
				if (cancelled) return
				setError(err instanceof Error ? err.message : 'Không tải được bộ lọc khám phá')
				setState('error')
			})

		return () => {
			cancelled = true
		}
	}, [])

	const selectedProvince = provinces.find((item) => String(item.id) === provinceId)
	const selectedCategory = categories.find((item) => String(item.id) === categoryId)

	return (
		<section className="dx-explore">
			<p className="dx-explore__eyebrow">Giai đoạn 2 · Dữ liệu nền</p>
			<h1>Khám phá địa điểm</h1>
			<p>Lọc theo tỉnh/thành và danh mục. Danh sách địa điểm sẽ mở ở giai đoạn tiếp theo.</p>

			{state === 'loading' && <p className="dx-explore__state">Đang tải bộ lọc...</p>}
			{state === 'error' && <p className="dx-explore__error">{error}</p>}
			{state === 'success' && (
				<>
					<div className="dx-explore__filters">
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
					</div>

					{provinces.length === 0 && (
						<p className="dx-explore__state">Chưa có tỉnh/thành đang mở. Quản trị viên sẽ bổ sung dữ liệu nền.</p>
					)}

					<div className="dx-explore__empty">
						<h2>Chưa có địa điểm</h2>
						<p>
							{selectedProvince || selectedCategory
								? `Chưa có địa điểm công bố${selectedProvince ? ` tại ${selectedProvince.name}` : ''}${
										selectedCategory ? ` thuộc danh mục ${selectedCategory.name}` : ''
									}.`
								: 'Chưa có địa điểm công bố. Bộ lọc đã sẵn sàng để tìm kiếm khi dữ liệu địa điểm được nhập.'}
						</p>
					</div>
				</>
			)}
		</section>
	)
}
