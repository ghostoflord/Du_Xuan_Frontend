import {
	Children,
	isValidElement,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
	type ChangeEvent,
	type KeyboardEvent,
	type ReactNode,
	type SelectHTMLAttributes,
} from 'react'
import './common.css'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
	label: string
}

type OptionItem = {
	value: string
	label: string
	disabled: boolean
}

function optionLabel(node: ReactNode): string {
	return Children.toArray(node)
		.map((child) => {
			if (child == null || typeof child === 'boolean') {
				return ''
			}
			if (typeof child === 'string' || typeof child === 'number') {
				return String(child)
			}
			if (isValidElement<{ children?: ReactNode }>(child)) {
				return optionLabel(child.props.children)
			}
			return ''
		})
		.join('')
}

function readOptions(children: ReactNode): OptionItem[] {
	return Children.toArray(children).flatMap((child) => {
		if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(child)) {
			return []
		}
		if (child.type !== 'option') {
			return []
		}
		return [
			{
				value: String(child.props.value ?? ''),
				label: optionLabel(child.props.children),
				disabled: Boolean(child.props.disabled),
			},
		]
	})
}

export function Select({ label, id, children, value, name, disabled, onChange }: SelectProps) {
	const generatedId = useId()
	const selectId = id ?? name ?? generatedId
	const rootRef = useRef<HTMLDivElement>(null)
	const menuRef = useRef<HTMLUListElement>(null)
	const [open, setOpen] = useState(false)
	const [activeIndex, setActiveIndex] = useState(0)
	const options = useMemo(() => readOptions(children), [children])
	const currentValue = String(value ?? '')
	const selected = options.find((option) => option.value === currentValue) ?? options[0]

	useEffect(() => {
		function handlePointerDown(event: MouseEvent) {
			if (!rootRef.current?.contains(event.target as Node)) {
				setOpen(false)
			}
		}

		document.addEventListener('mousedown', handlePointerDown)
		return () => document.removeEventListener('mousedown', handlePointerDown)
	}, [])

	useEffect(() => {
		if (open) {
			menuRef.current?.focus()
		}
	}, [open])

	function emitChange(nextValue: string) {
		onChange?.({
			target: { value: nextValue, name },
			currentTarget: { value: nextValue, name },
		} as ChangeEvent<HTMLSelectElement>)
	}

	function choose(option: OptionItem) {
		if (option.disabled || disabled) {
			return
		}
		emitChange(option.value)
		setOpen(false)
	}

	function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
		if (disabled) {
			return
		}
		if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
			event.preventDefault()
			setOpen(true)
			const selectedIndex = Math.max(
				0,
				options.findIndex((option) => option.value === currentValue),
			)
			setActiveIndex(selectedIndex)
		}
	}

	function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
		if (event.key === 'Escape') {
			event.preventDefault()
			setOpen(false)
			return
		}
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			setActiveIndex((index) => Math.min(options.length - 1, index + 1))
			return
		}
		if (event.key === 'ArrowUp') {
			event.preventDefault()
			setActiveIndex((index) => Math.max(0, index - 1))
			return
		}
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault()
			const option = options[activeIndex]
			if (option) {
				choose(option)
			}
		}
	}

	return (
		<div className={`dx-field dx-select${open ? ' dx-select--open' : ''}`} ref={rootRef}>
			<label className="dx-field__label" id={`${selectId}-label`} htmlFor={selectId}>
				{label}
			</label>
			<button
				type="button"
				id={selectId}
				className="dx-select__trigger"
				disabled={disabled}
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-labelledby={`${selectId}-label ${selectId}`}
				onClick={() => {
					if (disabled) {
						return
					}
					setOpen((current) => !current)
					const selectedIndex = Math.max(
						0,
						options.findIndex((option) => option.value === currentValue),
					)
					setActiveIndex(selectedIndex)
				}}
				onKeyDown={handleTriggerKeyDown}
			>
				<span>{selected?.label ?? ''}</span>
				<svg viewBox="0 0 20 20" aria-hidden="true">
					<path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
				</svg>
			</button>
			{open && (
				<ul
					ref={menuRef}
					className="dx-select__menu"
					role="listbox"
					tabIndex={-1}
					aria-labelledby={`${selectId}-label`}
					onKeyDown={handleListKeyDown}
				>
					{options.map((option, index) => (
						<li
							key={`${option.value}-${option.label}`}
							role="option"
							aria-selected={option.value === currentValue}
							aria-disabled={option.disabled}
							className={`dx-select__option${index === activeIndex ? ' is-active' : ''}${
								option.value === currentValue ? ' is-selected' : ''
							}`}
							onMouseEnter={() => setActiveIndex(index)}
							onClick={() => choose(option)}
						>
							{option.label}
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
