import './image-placeholder.css'

type ImagePlaceholderProps = {
	label?: string
	size?: 'card' | 'detail'
}

export function ImagePlaceholder({ label = 'Chưa có ảnh', size = 'card' }: ImagePlaceholderProps) {
	return (
		<div className={`dx-image-placeholder dx-image-placeholder--${size}`} role="img" aria-label={label}>
			<span className="dx-image-placeholder__mark" aria-hidden="true" />
			<span>{label}</span>
		</div>
	)
}
