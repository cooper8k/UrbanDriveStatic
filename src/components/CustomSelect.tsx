import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import './CustomSelect.css'

export type CustomSelectOption = {
    value: string
    label: string
    hint?: string
    icon?: string
}

type CustomSelectProps = {
    label: string
    value: string
    options: CustomSelectOption[]
    placeholder: string
    onChange: (value: string) => void
    required?: boolean
    requiredMessage?: string
    className?: string
}

function CustomSelect({
    label,
    value,
    options,
    placeholder,
    onChange,
    required = false,
    requiredMessage = 'Selecciona una opción.',
    className = 'booking-field',
}: CustomSelectProps) {
    const id = useId()
    const labelId = `${id}-label`
    const listId = `${id}-list`
    const [isOpen, setIsOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    const [error, setError] = useState('')
    const rootRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const listRef = useRef<HTMLUListElement>(null)

    const selected = options.find((option) => option.value === value)

    useEffect(() => {
        if (!isOpen) return

        const handlePointerDown = (event: MouseEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handlePointerDown)
        listRef.current?.focus()
        return () => document.removeEventListener('mousedown', handlePointerDown)
    }, [isOpen])

    useEffect(() => {
        if (!isOpen || activeIndex < 0) return
        listRef.current
            ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
            ?.scrollIntoView({ block: 'nearest' })
    }, [isOpen, activeIndex])

    const open = () => {
        const selectedIndex = options.findIndex((option) => option.value === value)
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
        setIsOpen(true)
    }

    const close = (returnFocus = true) => {
        setIsOpen(false)
        if (returnFocus) triggerRef.current?.focus()
    }

    const choose = (index: number) => {
        const option = options[index]
        if (!option) return
        onChange(option.value)
        setError('')
        close()
    }

    const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault()
            open()
        }
    }

    const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault()
                setActiveIndex((index) => Math.min(index + 1, options.length - 1))
                break
            case 'ArrowUp':
                event.preventDefault()
                setActiveIndex((index) => Math.max(index - 1, 0))
                break
            case 'Home':
                event.preventDefault()
                setActiveIndex(0)
                break
            case 'End':
                event.preventDefault()
                setActiveIndex(options.length - 1)
                break
            case 'Enter':
            case ' ':
                event.preventDefault()
                choose(activeIndex)
                break
            case 'Escape':
                // Cierra solo la lista, no el modal
                event.preventDefault()
                event.stopPropagation()
                close()
                break
            case 'Tab':
                close(false)
                break
        }
    }

    return (
        <div
            ref={rootRef}
            className={`${className} custom-select${isOpen ? ' is-open' : ''}${error ? ' has-error' : ''}`}
        >
            <span id={labelId}>{label}</span>

            <div className="custom-select__control">
                <button
                    ref={triggerRef}
                    type="button"
                    className={`custom-select__trigger${selected ? '' : ' is-placeholder'}`}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    aria-labelledby={`${labelId} ${id}-value`}
                    onClick={() => (isOpen ? close() : open())}
                    onKeyDown={handleTriggerKeyDown}
                >
                    <span id={`${id}-value`} className="custom-select__value">
                        {selected?.icon && (
                            <span className="custom-select__icon" aria-hidden="true">
                                {selected.icon}
                            </span>
                        )}
                        {/* Texto envuelto en su propio span para que un cambio no mueva nodos de texto sueltos */}
                        <span>{selected?.label ?? placeholder}</span>
                    </span>
                    <svg className="custom-select__chevron" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>

                {/* Campo oculto para conservar la validación "required" del formulario */}
                {required && (
                    <input
                        className="custom-select__native"
                        tabIndex={-1}
                        aria-hidden="true"
                        required
                        value={value}
                        onChange={() => undefined}
                        onInvalid={(event) => {
                            event.preventDefault()
                            setError(requiredMessage)
                            triggerRef.current?.focus()
                        }}
                    />
                )}

                {isOpen && (
                    <ul
                        ref={listRef}
                        id={listId}
                        className="custom-select__list"
                        role="listbox"
                        tabIndex={-1}
                        aria-labelledby={labelId}
                        aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
                        onKeyDown={handleListKeyDown}
                    >
                        {options.map((option, index) => {
                            const isSelected = option.value === value
                            return (
                                <li
                                    key={option.value}
                                    id={`${id}-option-${index}`}
                                    data-index={index}
                                    role="option"
                                    aria-selected={isSelected}
                                    className={`custom-select__option${isSelected ? ' is-selected' : ''}${index === activeIndex ? ' is-active' : ''}`}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => choose(index)}
                                >
                                    {option.icon && (
                                        <span className="custom-select__icon" aria-hidden="true">
                                            {option.icon}
                                        </span>
                                    )}
                                    <span className="custom-select__label">{option.label}</span>
                                    {option.hint && (
                                        <span className="custom-select__hint">{option.hint}</span>
                                    )}
                                    <svg className="custom-select__check" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="m5 12 5 5 9-10" />
                                    </svg>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>

            {error && (
                <span className="booking-field__error" role="alert">
                    {error}
                </span>
            )}
        </div>
    )
}

export default CustomSelect
