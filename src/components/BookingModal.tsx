import { useEffect, useRef, useState, type FormEvent } from 'react'
import { bookingWhatsAppNumber, serviceSectors, type BookingLine } from '../data/booking'
import { services } from '../data/services'
import { hasTransferDetails, transferDetails } from '../data/transferDetails'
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

function BookingModal({
    bookingLines,
    onAddService,
    onRemoveService,
    onSetVehicle,
    onClose,
}: BookingModalProps) {
    const [sector, setSector] = useState<string>(serviceSectors[0])
    const [date, setDate] = useState('')
    const [calendarMonth, setCalendarMonth] = useState(() => {
        const currentMonth = new Date()
        return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)
    })
    const [isCalendarOpen, setIsCalendarOpen] = useState(false)
    const [dateError, setDateError] = useState('')
    const [schedulePeriod, setSchedulePeriod] = useState('')
    const [address, setAddress] = useState('')
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('transfer')
    const [customerName, setCustomerName] = useState('')
    const [comment, setComment] = useState('')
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

        const destination = `${sector} - ${address}`
        const details = selectedServices.map(({ line, service }) => {
            const price = service.prices
                ? service.prices.find((item) => item.vehicle === line.vehicle)
                : undefined
            return `- ${service.title}${price ? ` (${price.vehicle})` : ''}: ${price?.price ?? service.price ?? 'Consultar'}`
        }).join('\n')
        const message = [
            'Hola, quiero solicitar este horario en UrbanDrive:',
            details,
            `Entrega: ${destination}`,
            `Fecha: ${date}`,
            `Horario: ${schedulePeriod}`,
            `Pago: ${paymentMethod === 'transfer' ? 'Transferencia' : 'Efectivo'}`,
            `Nombre: ${customerName}`,
            comment ? `Comentario: ${comment}` : '',
            `Total productos: ${hasUnknownPrice ? `${formatPrice(productsTotal)} + por confirmar` : formatPrice(productsTotal)}`,
        ].filter(Boolean).join('\n')

        window.open(
            `https://wa.me/${bookingWhatsAppNumber}?text=${encodeURIComponent(message)}`,
            '_blank',
            'noopener,noreferrer'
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
                    <h2 id="booking-modal-title">Tu pedido</h2>
                    <button
                        ref={closeButtonRef}
                        className="booking-modal__close"
                        type="button"
                        aria-label="Cerrar pedido"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </header>

                <form className="booking-form" onSubmit={handleSubmit}>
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
                                        <label className="booking-item__vehicle">
                                            Tamaño del vehículo
                                            <select
                                                required
                                                value={line.vehicle ?? ''}
                                                onChange={(event) => onSetVehicle(service.title, event.target.value)}
                                            >
                                                <option value="" disabled>Selecciona tamaño</option>
                                                {service.prices.map((option) => (
                                                    <option key={option.vehicle} value={option.vehicle}>
                                                        {option.vehicle} · {option.price}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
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
                        <label className="booking-field">
                            Agregar otro servicio
                            <select
                                value=""
                                onChange={(event) => {
                                    if (event.target.value) onAddService(event.target.value)
                                }}
                            >
                                <option value="">Selecciona un servicio</option>
                                {availableServices.map((service) => (
                                    <option key={service.title} value={service.title}>
                                        {service.title}
                                    </option>
                                ))}
                            </select>
                        </label>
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

                    <fieldset className="booking-fieldset">
                        <legend>Sector</legend>
                        <div className="booking-sector-list">
                            {serviceSectors.map((option) => (
                                <button
                                    className={sector === option ? 'is-selected' : ''}
                                    type="button"
                                    key={option}
                                    aria-pressed={sector === option}
                                    onClick={() => setSector(option)}
                                >
                                    📍 {option} · incluido
                                </button>
                            ))}
                            <button
                                className={sector === 'A domicilio' ? 'is-selected' : ''}
                                type="button"
                                aria-pressed={sector === 'A domicilio'}
                                onClick={() => setSector('A domicilio')}
                            >
                                🏠 A domicilio · por confirmar
                            </button>
                        </div>
                    </fieldset>
                    <label className="booking-field">
                        Dirección
                        <input
                            required
                            value={address}
                            onChange={(event) => setAddress(event.target.value)}
                            placeholder="Calle, número, depto"
                        />
                    </label>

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
                                    {dateLabel}
                                    <span aria-hidden="true">▦</span>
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
                        <label className="booking-field">
                            Horario
                            <select
                                required
                                value={schedulePeriod}
                                onChange={(event) => setSchedulePeriod(event.target.value)}
                            >
                                <option value="" disabled>Selecciona un horario</option>
                                <option value="Mañana">Mañana</option>
                                <option value="Tarde">Tarde</option>
                            </select>
                        </label>
                    </div>

                    <fieldset className="booking-fieldset">
                        <legend>Pago</legend>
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

                    <label className="booking-field">
                        Tu nombre
                        <input
                            required
                            value={customerName}
                            onChange={(event) => setCustomerName(event.target.value)}
                            placeholder="Ej: Daniela"
                        />
                    </label>
                    <label className="booking-field">
                        Comentario (opcional)
                        <textarea
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Indicaciones adicionales"
                            rows={3}
                        />
                    </label>

                    <div className="booking-total">
                        <div><span>Productos</span><span>{formatPrice(productsTotal)}</span></div>
                        <div><span>Traslado</span><span>{sector === 'A domicilio' ? 'Por confirmar' : 'Incluido'}</span></div>
                        <div className="booking-total__final"><strong>Total</strong><strong>{totalLabel}</strong></div>
                    </div>
                    <p className="booking-confirmation">
                        ✓ Te confirmaremos la hora disponible por WhatsApp.
                    </p>
                    <button
                        className="booking-submit"
                        type="submit"
                        disabled={!hasGoldWash}
                        aria-describedby={!hasGoldWash ? 'booking-required-service' : undefined}
                    >
                        Enviar por WhatsApp
                    </button>
                </form>
            </section>
        </div>
    )
}

export default BookingModal;
