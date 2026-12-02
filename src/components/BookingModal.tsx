import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { bookingWhatsAppNumber, serviceSectors, type BookingLine } from '../data/booking'
import { services } from '../data/services'
import { hasTransferDetails, transferDetails } from '../data/transferDetails'
import CustomSelect from './CustomSelect'
import { clearPersistentState, usePersistentState } from '../hooks/usePersistentState'
import './BookingModal.css'

type BookingModalProps = {
    bookingLines: BookingLine[]
    onAddService: (serviceTitle: string) => void
    onRemoveService: (serviceTitle: string) => void
    onSetVehicle: (serviceTitle: string, vehicle: string) => void
    onClose: () => void
}

type PaymentMethod = 'transfer' | 'cash'

const REQUIRED_SERVICE_TITLE = 'Lavado Gold'

function priceAmount(price: string): number | null {
    const digits = price.match(/\d[\d.]*/)
    return digits ? Number(digits[0].replace(/\./g, '')) : null
}

function formatPrice(amount: number): string {
    return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0,
    }).format(amount)
}

function localDate(): string {
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().slice(0, 10)
}

function dateKey(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

const COMMENT_MAX_LENGTH = 300

/** Tarjeta de un paso del formulario, con número o ✓ si está completo. */
function BookingStep({
    number,
    title,
    done,
    children,
}: {
    number: number
    title: string
    done: boolean
    children: ReactNode
}) {
    const titleId = `booking-step-${number}`
    return (
        <section
            className={`booking-step${done ? ' is-done' : ''}`}
            aria-labelledby={titleId}
        >
            <div className="booking-step__header">
                <span className="booking-step__badge" aria-hidden="true">
                    <span>{done ? '✓' : number}</span>
                </span>
                <h3 id={titleId}>{title}</h3>
                {done && <span className="sr-only">(completo)</span>}
            </div>
            <div className="booking-step__body">{children}</div>
        </section>
    )
}

const FIELD_ICONS = {
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
    pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    chat: 'M4 5h16v11H9l-5 4V5Z',
    calendar: 'M4 6h16v14H4V6Zm0 4h16M8 3v5m8-5v5',
} as const

function FieldIcon({ name }: { name: keyof typeof FIELD_ICONS }) {
    return (
        <svg className="booking-field-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d={FIELD_ICONS[name]} />
        </svg>
    )
}

const FORM_KEYS = {
    sector: 'form-sector',
    date: 'form-date',
    schedule: 'form-schedule',
    address: 'form-address',
    payment: 'form-payment',
    name: 'form-name',
    comment: 'form-comment',
} as const

function isString(value: unknown): value is string {
    return typeof value === 'string'
}

function isValidSector(value: unknown): value is string {
    return isString(value) &&
        ((serviceSectors as readonly string[]).includes(value) || value === 'A domicilio')
}

// Descarta fechas guardadas que ya pasaron
function isValidDate(value: unknown): value is string {
    return isString(value) && (value === '' || value >= localDate())
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
    return value === 'transfer' || value === 'cash'
}

function BookingModal({
    bookingLines,
    onAddService,
    onRemoveService,
    onSetVehicle,
    onClose,
}: BookingModalProps) {
    // Estos campos se guardan en el navegador para no perderlos si se recarga la página
    const [sector, setSector] = usePersistentState<string>(
        FORM_KEYS.sector,
        serviceSectors[0],
        { validate: isValidSector }
    )
    const [date, setDate] = usePersistentState(FORM_KEYS.date, '', { validate: isValidDate })
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const currentMonth = date ? new Date(`${date}T00:00:00`) : new Date()
        return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
    })
    const [isCalendarOpen, setIsCalendarOpen] = useState(false)
    const [dateError, setDateError] = useState('')
    const [schedulePeriod, setSchedulePeriod] = usePersistentState(FORM_KEYS.schedule, '', { validate: isString })
    const [address, setAddress] = usePersistentState(FORM_KEYS.address, '', { validate: isString })
    const [paymentMethod, setPaymentMethod] = usePersistentState<PaymentMethod>(
        FORM_KEYS.payment,
        'transfer',
        { validate: isPaymentMethod }
    )
    const [customerName, setCustomerName] = usePersistentState(FORM_KEYS.name, '', { validate: isString })
    const [comment, setComment] = usePersistentState(FORM_KEYS.comment, '', { validate: isString })
    const [copyMessage, setCopyMessage] = useState('')
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    const dateButtonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const previousOverflow = document.body.style.overflow
        const previouslyFocused = document.activeElement as HTMLElement | null
        document.body.style.overflow = 'hidden'
        closeButtonRef.current?.focus()

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleKeyDown)
            previouslyFocused?.focus()
        }
    }, [onClose])

    const selectedServices = bookingLines.map((line) => ({
        line,
        service: services.find((item) => item.title === line.serviceTitle),
    })).filter((item): item is { line: BookingLine; service: (typeof services)[number] } => Boolean(item.service))
    const isHomeService = sector === 'A domicilio'
    const hasGoldWash = bookingLines.some(
        (line) => line.serviceTitle === REQUIRED_SERVICE_TITLE
    )

    const lineTotals = selectedServices.map(({ line, service }) => {
        const price = service.prices
            ? service.prices.find((item) => item.vehicle === line.vehicle)?.price
            : service.price
        return price ? priceAmount(price) : null
    })
    const hasUnknownPrice = lineTotals.some((amount) => amount === null)
    const productsTotal = lineTotals.reduce<number>(
        (total, amount) => total + (amount ?? 0),
        0
    )
    const totalLabel = hasUnknownPrice
        ? `${formatPrice(productsTotal)} + por confirmar`
        : formatPrice(productsTotal)
    const availableServices = services.filter((service) =>
        service.price !== 'Próximamente' &&
        !bookingLines.some((line) => line.serviceTitle === service.title)
    )
    const transferInfo = transferDetails
        .filter(([, value]) => value)
        .map(([label, value]) => `${label}: ${value}`)
        .join('\n')
    const firstWeekday = new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth(),
        1
    ).getDay()
    const daysInMonth = new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + 1,
        0
    ).getDate()
    const calendarDays = Array.from({ length: 42 }, (_, index) => {
        const day = index - firstWeekday + 1
        return day > 0 && day <= daysInMonth
            ? new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day)
            : null
    })
    const monthLabel = new Intl.DateTimeFormat('es-CL', {
        month: 'long',
        year: 'numeric',
    }).format(calendarMonth)
    const dateLabel = date
        ? new Intl.DateTimeFormat('es-CL', { dateStyle: 'long' }).format(
            new Date(`${date}T00:00:00`)
        )
        : 'Selecciona una fecha'

    // Estado de cada paso, para los ✓ y la barra de progreso
    const steps = {
        order: hasGoldWash && selectedServices.every(
            ({ line, service }) => !service.prices || Boolean(line.vehicle)
        ),
        place: Boolean(sector) && (!isHomeService || address.trim() !== ''),
        schedule: Boolean(date) && Boolean(schedulePeriod),
        payment: Boolean(paymentMethod),
        details: customerName.trim() !== '',
    }
    const completedSteps = Object.values(steps).filter(Boolean).length
    const totalSteps = Object.keys(steps).length

    const copyTransferDetails = async () => {
        try {
            await navigator.clipboard.writeText(transferInfo)
            setCopyMessage('Datos copiados.')
        } catch {
            setCopyMessage('No se pudieron copiar. Puedes seleccionar los datos y copiarlos manualmente.')
        }
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!hasGoldWash) return

        if (!date) {
            setDateError('Selecciona una fecha para continuar.')
            setIsCalendarOpen(true)
            dateButtonRef.current?.focus()
            return
        }

        const destination = isHomeService ? `${sector} - ${address}` : sector
        const details = selectedServices.map(({ line, service }) => {
            const price = service.prices
                ? service.prices.find((item) => item.vehicle === line.vehicle)
                : undefined
            return `- ${service.title}${price ? ` (${price.vehicle})` : ''}: ${price?.price ?? service.price ?? 'Consultar'}`
        }).join('\n')
        const message = [
            'Hola, quiero solicitar este horario en UrbanDrive:',

            `Fecha: ${date}`,
            `Horario: ${schedulePeriod}`,
            `Lugar: ${destination}`,
            ' ',
            details,
            ' ',

            `Pago: ${paymentMethod === 'transfer' ? 'Transferencia' : 'Efectivo'}`,
            `Nombre: ${customerName}`,
            comment ? `Comentario: ${comment}` : '',
            `Total Servicio: ${hasUnknownPrice ? `${formatPrice(productsTotal)} + por confirmar` : formatPrice(productsTotal)}`,
        ].filter(Boolean).join('\n')

        window.open(
            `https://wa.me/${bookingWhatsAppNumber}?text=${encodeURIComponent(message)}`,
            '_blank',
            'noopener,noreferrer'
        )
        // Reserva enviada: se limpia lo guardado, menos el nombre (para la próxima vez)
        clearPersistentState(
            FORM_KEYS.sector,
            FORM_KEYS.date,
            FORM_KEYS.schedule,
            FORM_KEYS.address,
            FORM_KEYS.payment,
            FORM_KEYS.comment,
        )
        onClose()
    }

    return (
        <div
            className="booking-modal__backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                className="booking-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="booking-modal-title"
                tabIndex={-1}
            >
                <header className="booking-modal__header">
                    <h2 id="booking-modal-title">Tu Reserva</h2>
                    <button
                        ref={closeButtonRef}
                        className="booking-modal__close"
                        type="button"
                        aria-label="Cerrar pedido"
                        onClick={onClose}
                    >
                        ×
                    </button>
                    <div className="booking-progress">
                        <div
                            className="booking-progress__bar"
                            role="progressbar"
                            aria-label="Avance de la reserva"
                            aria-valuemin={0}
                            aria-valuemax={totalSteps}
                            aria-valuenow={completedSteps}
                        >
                            <span style={{ width: `${(completedSteps / totalSteps) * 100}%` }} />
                        </div>
                        <span className="booking-progress__label">
                            {completedSteps === totalSteps
                                ? '¡Todo listo!'
                                : `${completedSteps} de ${totalSteps} pasos`}
                        </span>
                    </div>
                </header>

                <form className="booking-form" onSubmit={handleSubmit}>
                    <BookingStep number={1} title="Tus servicios" done={steps.order}>
                        <div className="booking-modal__items">
                            {selectedServices.map(({ line, service }) => {
                                const selectedPrice = service.prices?.find(
                                    (item) => item.vehicle === line.vehicle
                                )
                                const priceText = service.prices
                                    ? selectedPrice?.price ?? 'Selecciona el tamaño'
                                    : service.price ?? 'Consultar'

                                return (
                                    <article className="booking-item" key={line.serviceTitle}>
                                        <div className="booking-item__info">
                                            <strong>{service.title}</strong>
                                            <span>
                                                {selectedPrice
                                                    ? `${selectedPrice.price} / servicio`
                                                    : service.prices
                                                        ? 'Selecciona tamaño y precio'
                                                        : `${priceText} / servicio`}
                                            </span>
                                        </div>
                                        <div className="booking-item__controls">
                                            <button
                                                type="button"
                                                className="booking-item__remove"
                                                aria-label={`Quitar ${service.title} del pedido`}
                                                onClick={() => onRemoveService(service.title)}
                                            >
                                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                                    <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
                                                </svg>
                                            </button>
                                        </div>
                                        {service.prices && (
                                            <CustomSelect
                                                className="booking-item__vehicle"
                                                label="Tamaño del vehículo"
                                                placeholder="Selecciona tamaño"
                                                required
                                                requiredMessage="Selecciona el tamaño de tu vehículo."
                                                value={line.vehicle ?? ''}
                                                onChange={(vehicle) => onSetVehicle(service.title, vehicle)}
                                                options={service.prices.map((option) => ({
                                                    value: option.vehicle,
                                                    label: option.vehicle,
                                                    hint: option.price,
                                                    icon: option.icon ?? '🚗',
                                                }))}
                                            />
                                        )}
                                        <strong className="booking-item__total">
                                            {selectedPrice
                                                ? selectedPrice.price
                                                : service.prices
                                                    ? 'Por definir'
                                                    : priceText}
                                        </strong>
                                    </article>
                                )
                            })}
                        </div>

                        {availableServices.length > 0 && (
                            <CustomSelect
                                label="Agregar otro servicio"
                                placeholder="Selecciona un servicio"
                                value=""
                                onChange={onAddService}
                                options={availableServices.map((service) => ({
                                    value: service.title,
                                    label: service.title,
                                    icon: service.title === REQUIRED_SERVICE_TITLE ? '⭐' : '✨',
                                    hint: service.prices
                                        ? `Desde ${service.prices[0].price}`
                                        : service.price,
                                }))}
                            />
                        )}
                        {!hasGoldWash && (
                            <p
                                id="booking-required-service"
                                className="booking-required-service"
                                role="status"
                            >
                                Agrega {REQUIRED_SERVICE_TITLE} para poder enviar la reserva.
                            </p>
                        )}
                    </BookingStep>

                    <BookingStep number={2} title="Lugar del servicio" done={steps.place}>
                        <fieldset className="booking-fieldset">
                            <legend className="sr-only">Sector</legend>
                            <div className="booking-sector-list">
                                {serviceSectors.map((option) => (
                                    <button
                                        className={sector === option ? 'is-selected' : ''}
                                        type="button"
                                        key={option}
                                        aria-pressed={sector === option}
                                        onClick={() => setSector(option)}
                                    >
                                        📍 {option}
                                    </button>
                                ))}
                                <button
                                    className={sector === 'A domicilio' ? 'is-selected' : ''}
                                    type="button"
                                    aria-pressed={sector === 'A domicilio'}
                                    onClick={() => setSector('A domicilio')}
                                >
                                    🏠 A domicilio - Por confirmar
                                </button>
                            </div>
                        </fieldset>
                        {isHomeService && (
                            <label className="booking-field">
                                Dirección
                                <span className="booking-input">
                                    <FieldIcon name="pin" />
                                    <input
                                        required
                                        autoComplete="street-address"
                                        value={address}
                                        onChange={(event) => setAddress(event.target.value)}
                                        placeholder="Calle, número, depto"
                                    />
                                </span>
                            </label>
                        )}
                    </BookingStep>

                    <BookingStep number={3} title="Fecha y horario" done={steps.schedule}>
                        <div className="booking-field-grid">
                            <div className="booking-field">
                                Fecha
                                <span className="booking-date-control">
                                    <button
                                        ref={dateButtonRef}
                                        className="booking-date-trigger"
                                        type="button"
                                        aria-expanded={isCalendarOpen}
                                        aria-haspopup="dialog"
                                        aria-label={`Fecha de reserva: ${dateLabel}`}
                                        onClick={() => setIsCalendarOpen((open) => !open)}
                                    >
                                        <span className={date ? '' : 'booking-date-trigger__placeholder'}>
                                            {dateLabel}
                                        </span>
                                        <FieldIcon name="calendar" />
                                    </button>
                                    {isCalendarOpen && (
                                        <span className="booking-calendar" role="dialog" aria-label="Selecciona una fecha">
                                            <span className="booking-calendar__header">
                                                <button
                                                    type="button"
                                                    aria-label="Mes anterior"
                                                    onClick={() => setCalendarMonth((month) =>
                                                        new Date(month.getFullYear(), month.getMonth() - 1, 1)
                                                    )}
                                                >
                                                    ‹
                                                </button>
                                                <strong>{monthLabel}</strong>
                                                <button
                                                    type="button"
                                                    aria-label="Mes siguiente"
                                                    onClick={() => setCalendarMonth((month) =>
                                                        new Date(month.getFullYear(), month.getMonth() + 1, 1)
                                                    )}
                                                >
                                                    ›
                                                </button>
                                            </span>
                                            <span className="booking-calendar__grid">
                                                {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((weekday, index) => (
                                                    <strong className="booking-calendar__weekday" key={`${weekday}-${index}`}>
                                                        {weekday}
                                                    </strong>
                                                ))}
                                                {calendarDays.map((day, index) => {
                                                    if (!day) {
                                                        return <span key={`empty-${index}`} />
                                                    }

                                                    const key = dateKey(day)
                                                    const isSunday = day.getDay() === 0
                                                    const isPast = key < localDate()

                                                    return (
                                                        <button
                                                            className={date === key ? 'is-selected' : ''}
                                                            type="button"
                                                            key={key}
                                                            disabled={isSunday || isPast}
                                                            aria-label={new Intl.DateTimeFormat('es-CL', {
                                                                dateStyle: 'full',
                                                            }).format(day)}
                                                            aria-pressed={date === key}
                                                            onClick={() => {
                                                                setDate(key)
                                                                setDateError('')
                                                                setIsCalendarOpen(false)
                                                            }}
                                                        >
                                                            {day.getDate()}
                                                        </button>
                                                    )
                                                })}
                                            </span>
                                            <span className="booking-calendar__hint">
                                                Los domingos no están disponibles.
                                            </span>
                                        </span>
                                    )}
                                </span>
                                {dateError && <span className="booking-field__error" role="alert">{dateError}</span>}
                            </div>
                            <CustomSelect
                                label="Horario"
                                placeholder="Selecciona un horario"
                                required
                                requiredMessage="Selecciona un horario para continuar."
                                value={schedulePeriod}
                                onChange={setSchedulePeriod}
                                options={[
                                    { value: 'Mañana', label: 'Mañana', icon: '🌅' },
                                    { value: 'Tarde', label: 'Tarde', icon: '🌇' },
                                ]}
                            />
                        </div>
                    </BookingStep>

                    <BookingStep number={4} title="Forma de pago" done={steps.payment}>
                        <fieldset className="booking-fieldset">
                            <legend className="sr-only">Pago</legend>
                            <div className="booking-option-grid">
                                <button
                                    className={paymentMethod === 'transfer' ? 'is-selected' : ''}
                                    type="button"
                                    aria-pressed={paymentMethod === 'transfer'}
                                    onClick={() => setPaymentMethod('transfer')}
                                >
                                    💳 Transferencia
                                </button>
                                <button
                                    className={paymentMethod === 'cash' ? 'is-selected' : ''}
                                    type="button"
                                    aria-pressed={paymentMethod === 'cash'}
                                    onClick={() => setPaymentMethod('cash')}
                                >
                                    💵 Efectivo
                                </button>
                            </div>
                        </fieldset>

                        {paymentMethod === 'transfer' && (
                            <section className="booking-transfer" aria-label="Datos para transferir">
                                <h3>Datos para transferir</h3>
                                {hasTransferDetails ? (
                                    <>
                                        <pre>{transferInfo}</pre>
                                        <button type="button" onClick={copyTransferDetails}>
                                            📋 Copiar datos
                                        </button>
                                        {copyMessage && <p role="status">{copyMessage}</p>}
                                    </>
                                ) : (
                                    <p>
                                        Los datos de transferencia se confirmarán por WhatsApp.
                                    </p>
                                )}
                            </section>
                        )}
                    </BookingStep>

                    <BookingStep number={5} title="Tus datos" done={steps.details}>
                        <label className="booking-field">
                            Tu nombre
                            <span className="booking-input">
                                <FieldIcon name="user" />
                                <input
                                    required
                                    autoComplete="name"
                                    value={customerName}
                                    onChange={(event) => setCustomerName(event.target.value)}
                                    placeholder="Ej: Daniel"
                                />
                            </span>
                        </label>
                        <label className="booking-field">
                            <span className="booking-field__label-row">
                                <span>Comentario <small>(opcional)</small></span>
                                <small className="booking-field__counter">
                                    {comment.length}/{COMMENT_MAX_LENGTH}
                                </small>
                            </span>
                            <span className="booking-input booking-input--textarea">
                                <FieldIcon name="chat" />
                                <textarea
                                    value={comment}
                                    maxLength={COMMENT_MAX_LENGTH}
                                    onChange={(event) => setComment(event.target.value)}
                                    placeholder="Ej: el auto está en el estacionamiento"
                                    rows={3}
                                />
                            </span>
                        </label>
                    </BookingStep>

                    <div className="booking-total">
                        <div><span>Productos</span><span>{formatPrice(productsTotal)}</span></div>
                        <div><span>Traslado</span><span>{sector === 'A domicilio' ? 'Por confirmar' : 'Incluido'}</span></div>
                        <div className="booking-total__final"><strong>Total</strong><strong>{totalLabel}</strong></div>
                    </div>
                    <p className="booking-confirmation">
                        ✓ Te confirmaremos la hora disponible por WhatsApp.
                    </p>
                    {/* Barra fija abajo: total siempre visible + botón de envío */}
                    <div className="booking-footer">
                        <div className="booking-footer__total">
                            <small>Total</small>
                            <strong>{totalLabel}</strong>
                        </div>
                        <button
                            className="booking-submit"
                            type="submit"
                            disabled={!hasGoldWash}
                            aria-describedby={!hasGoldWash ? 'booking-required-service' : undefined}
                        >
                            <svg className="booking-submit__icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                            </svg>
                            <span>Enviar por WhatsApp</span>
                        </button>
                    </div>
                </form>
            </section>
        </div>
    )
}

export default BookingModal;
