import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './common.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
	size?: 'md' | 'sm'
	children: ReactNode
}

export function Button({
	variant = 'primary',
	size = 'md',
	className = '',
	children,
	...props
}: ButtonProps) {
	return (
		<button
			className={`dx-button dx-button--${variant} dx-button--${size} ${className}`.trim()}
			{...props}
		>
			{children}
		</button>
	)
}
