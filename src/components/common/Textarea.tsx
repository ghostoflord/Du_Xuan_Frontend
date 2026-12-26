import type { TextareaHTMLAttributes } from 'react'
import './common.css'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
	label: string
}

export function Textarea({ label, id, ...props }: TextareaProps) {
	const textareaId = id ?? props.name ?? label
	return (
		<label className="dx-field" htmlFor={textareaId}>
			<span>{label}</span>
			<textarea id={textareaId} className="dx-input dx-textarea" {...props} />
		</label>
	)
}
