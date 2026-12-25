import { useEffect, useState } from 'react'
import { Button } from '../../components/common/Button'
import { getHealth } from '../../services/healthService'
import type { HealthStatus } from '../../types/api'
import './home.css'

type LoadState = 'loading' | 'success' | 'error'

export function HomePage() {
	const [state, setState] = useState<LoadState>('loading')
	const [health, setHealth] = useState<HealthStatus | null>(null)
	const [errorMessage, setErrorMessage] = useState('')

	async function loadHealth() {
		setState('loading')
		setErrorMessage('')
		try {
			const response = await getHealth()
			setHealth(response.data ?? null)
			setState('success')
		} catch (error) {
			setHealth(null)
			setErrorMessage(error instanceof Error ? error.message : 'Không kết nối được backend')
			setState('error')
		}
	}

	useEffect(() => {
		let cancelled = false

		getHealth()
			.then((response) => {
				if (cancelled) {
					return
				}
				setHealth(response.data ?? null)
				setState('success')
			})
			.catch((error: unknown) => {
				if (cancelled) {
					return
				}
				setHealth(null)
				setErrorMessage(error instanceof Error ? error.message : 'Không kết nối được backend')
				setState('error')
			})

		return () => {
			cancelled = true
		}
	}, [])

	return (
		<section className="dx-home">
			<p className="dx-home__eyebrow">Giai đoạn 0 · Nền tảng</p>
			<h1>Du Xuân</h1>
			<p>Khung giao diện User đã sẵn sàng. Các trang khám phá địa điểm sẽ làm ở giai đoạn sau.</p>

			<div className="dx-home__card">
				<h2>Kết nối backend</h2>
				{state === 'loading' && <p>Đang kiểm tra API...</p>}
				{state === 'error' && <p className="dx-home__error">{errorMessage}</p>}
				{state === 'success' && health && (
					<p>
						API: {health.status} · Database: {health.database}
					</p>
				)}
				<Button type="button" onClick={() => void loadHealth()}>
					Kiểm tra lại
				</Button>
			</div>
		</section>
	)
}
