import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './common.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary'
	children: ReactNode
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
	return (
		<button className={`dx-button dx-button--${variant} ${className}`.trim()} {...props}>
			{children}
		</button>
	)
}
