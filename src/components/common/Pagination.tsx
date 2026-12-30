import { Button } from './Button'
import { buildPageItems } from '../../utils/pagination'
import './pagination.css'

type PaginationProps = {
	page: number
	totalPages: number
	disabled?: boolean
	onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, disabled = false, onPageChange }: PaginationProps) {
	if (totalPages <= 1) {
		return null
	}

	const items = buildPageItems(page, totalPages)

	return (
		<nav className="dx-pagination" aria-label="Phân trang">
			<Button
				type="button"
				variant="secondary"
				size="sm"
				disabled={disabled || page <= 1}
				onClick={() => onPageChange(page - 1)}
			>
				Trước
			</Button>
			<ol className="dx-pagination__pages">
				{items.map((item, index) =>
					item === 'gap' ? (
						<li key={`gap-${index}`} className="dx-pagination__gap" aria-hidden="true">
							..
						</li>
					) : (
						<li key={item}>
							<button
								type="button"
								className={`dx-pagination__page${item === page ? ' dx-pagination__page--current' : ''}`}
								aria-current={item === page ? 'page' : undefined}
								aria-label={`Trang ${item}`}
								disabled={disabled || item === page}
								onClick={() => onPageChange(item)}
							>
								{item}
							</button>
						</li>
					),
				)}
			</ol>
			<Button
				type="button"
				variant="secondary"
				size="sm"
				disabled={disabled || page >= totalPages}
				onClick={() => onPageChange(page + 1)}
			>
				Sau
			</Button>
		</nav>
	)
}
