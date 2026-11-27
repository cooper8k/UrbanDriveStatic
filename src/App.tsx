import { useCallback, useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import Footer from './components/Footer'
import BookingModal from './components/BookingModal'
import Services from './components/Services'
import { services } from './data/services'
import type { BookingLine } from './data/booking'

function App() {
  const [bookingLines, setBookingLines] = useState<BookingLine[]>([])
  const [isBookingOpen, setIsBookingOpen] = useState(false)

  const addService = useCallback((serviceTitle: string) => {
    const service = services.find((item) => item.title === serviceTitle)
    if (!service || service.price === 'Próximamente') return

    setBookingLines((current) => {
      if (current.some((line) => line.serviceTitle === serviceTitle)) return current

      return [...current, { serviceTitle }]
    })
  }, [])

  const removeService = useCallback((serviceTitle: string) => {
    setBookingLines((current) =>
      current.filter((line) => line.serviceTitle !== serviceTitle)
    )
  }, [])

  const setVehicle = useCallback((serviceTitle: string, vehicle: string) => {
    setBookingLines((current) => current.map((line) =>
      line.serviceTitle === serviceTitle ? { ...line, vehicle } : line
    ))
  }, [])

  const openBooking = useCallback(() => setIsBookingOpen(true), [])
  const closeBooking = useCallback(() => setIsBookingOpen(false), [])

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
