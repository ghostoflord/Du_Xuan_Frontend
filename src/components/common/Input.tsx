import type { InputHTMLAttributes } from 'react'
import './common.css'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
	label: string
}

export function Input({ label, id, ...props }: InputProps) {
	const inputId = id ?? props.name ?? label
	return (
		<label className="dx-field" htmlFor={inputId}>
			<span>{label}</span>
			<input id={inputId} className="dx-input" {...props} />
		</label>
	)
}
