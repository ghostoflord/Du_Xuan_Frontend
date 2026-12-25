import { Button } from './Button'
import { Modal } from './Modal'

type ConfirmDialogProps = {
	open: boolean
	title: string
	message: string
	confirmLabel?: string
	onConfirm: () => void
	onCancel: () => void
}

export function ConfirmDialog({
	open,
	title,
	message,
	confirmLabel = 'Xác nhận',
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	return (
		<Modal title={title} open={open} onClose={onCancel}>
			<p>{message}</p>
			<div className="dx-dialog-actions">
				<Button type="button" variant="secondary" onClick={onCancel}>
					Hủy
				</Button>
				<Button type="button" onClick={onConfirm}>
					{confirmLabel}
				</Button>
			</div>
		</Modal>
	)
}
