import { useCallback } from 'react'
import './App.css'
import { usePersistentState } from './hooks/usePersistentState'
import { Header } from './components/Header'
import Footer from './components/Footer'
import BookingModal from './components/BookingModal'
import Services from './components/Services'
import { services } from './data/services'
import type { BookingLine } from './data/booking'

// Acepta solo líneas de servicios que todavía existan
function isBookingLines(value: unknown): value is BookingLine[] {
  return Array.isArray(value) && value.every((line) =>
    typeof line?.serviceTitle === 'string' &&
    services.some((service) => service.title === line.serviceTitle)
  )
}

function App() {
  const [bookingLines, setBookingLines] = usePersistentState<BookingLine[]>(
    'booking-lines',
    [],
    { validate: isBookingLines }
  )
  // sessionStorage: si recargas con la reserva abierta, vuelve a abrirse;
  // en una visita nueva empieza cerrada
  const [isBookingOpen, setIsBookingOpen] = usePersistentState(
    'booking-open',
    false,
    { storage: 'session' }
  )

  const addService = useCallback((serviceTitle: string) => {
    const service = services.find((item) => item.title === serviceTitle)
    if (!service || service.price === 'Próximamente') return

    setBookingLines((current) => {
      if (current.some((line) => line.serviceTitle === serviceTitle)) return current

      return [...current, { serviceTitle }]
    })
  }, [setBookingLines])

  const removeService = useCallback((serviceTitle: string) => {
    setBookingLines((current) =>
      current.filter((line) => line.serviceTitle !== serviceTitle)
    )
  }, [setBookingLines])

  const setVehicle = useCallback((serviceTitle: string, vehicle: string) => {
    setBookingLines((current) => current.map((line) =>
      line.serviceTitle === serviceTitle ? { ...line, vehicle } : line
    ))
  }, [setBookingLines])

  const openBooking = useCallback(() => setIsBookingOpen(true), [setIsBookingOpen])
  const closeBooking = useCallback(() => setIsBookingOpen(false), [setIsBookingOpen])

  return (
    <>
      <Header
        hasBooking={bookingLines.length > 0}
        onOpenBooking={openBooking}
      />
      <Services
        bookingLines={bookingLines}
        onAddService={addService}
        onRemoveService={removeService}
      />
      {isBookingOpen && (
        <BookingModal
          bookingLines={bookingLines}
          onAddService={addService}
          onRemoveService={removeService}
          onSetVehicle={setVehicle}
          onClose={closeBooking}
        />
      )}
      <Footer />
    </>
  )
}

export default App
