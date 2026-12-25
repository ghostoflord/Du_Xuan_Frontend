import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'
import './common.css'

type ModalProps = {
	title: string
	open: boolean
	onClose: () => void
	children: ReactNode
}

export function Modal({ title, open, onClose, children }: ModalProps) {
	const onCloseRef = useRef(onClose)

	useEffect(() => {
		onCloseRef.current = onClose
	}, [onClose])

	useEffect(() => {
		if (!open) {
			return
		}

		const previousOverflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') {
				onCloseRef.current()
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.body.style.overflow = previousOverflow
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [open])

	if (!open) {
		return null
	}

	return createPortal(
		<div className="dx-modal" role="dialog" aria-modal="true" aria-labelledby="dx-modal-title">
			<button className="dx-modal__backdrop" type="button" aria-label="Đóng" onClick={onClose} />
			<div className="dx-modal__panel">
				<div className="dx-modal__header">
					<h2 id="dx-modal-title">{title}</h2>
					<Button type="button" variant="secondary" onClick={onClose}>
						Đóng
					</Button>
				</div>
				<div className="dx-modal__body">{children}</div>
			</div>
		</div>,
		document.body,
	)
}
