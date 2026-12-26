import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ToastContext, type ToastKind } from './toastContext'
import './toast.css'

type ToastItem = {
	id: number
	kind: ToastKind
	message: string
}

const TOAST_DURATION_MS = 3600

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<ToastItem[]>([])
	const nextId = useRef(1)

	const dismiss = useCallback((id: number) => {
		setToasts((current) => current.filter((toast) => toast.id !== id))
	}, [])

	const show = useCallback(
		(kind: ToastKind, message: string) => {
			const text = message.trim() || (kind === 'success' ? 'Thao tác thành công' : 'Có lỗi xảy ra')
			const id = nextId.current
			nextId.current += 1
			setToasts((current) => [...current, { id, kind, message: text }])
			window.setTimeout(() => dismiss(id), TOAST_DURATION_MS)
		},
		[dismiss],
	)

	const value = useMemo(
		() => ({
			success: (message: string) => show('success', message),
			error: (message: string) => show('error', message),
		}),
		[show],
	)

	return (
		<ToastContext.Provider value={value}>
			{children}
			{createPortal(
				<div className="dx-toast-stack" aria-live="polite" aria-relevant="additions">
					{toasts.map((toast) => (
						<div
							key={toast.id}
							className={`dx-toast dx-toast--${toast.kind}`}
							role={toast.kind === 'error' ? 'alert' : 'status'}
						>
							<p>{toast.message}</p>
							<button type="button" className="dx-toast__close" aria-label="Đóng thông báo" onClick={() => dismiss(toast.id)}>
								×
							</button>
						</div>
					))}
				</div>,
				document.body,
			)}
		</ToastContext.Provider>
	)
}
