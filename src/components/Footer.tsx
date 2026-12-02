import './Footer.css'
import logo from '../assets/IconoUrbanDrive.png'
import { bookingWhatsAppNumber, serviceSectors } from '../data/booking'

function formatPhone(number: string) {
    // 56954954712 -> +56 9 5495 4712
    const match = number.match(/^(\d{2})(\d)(\d{4})(\d{4})$/)
    return match ? `+${match[1]} ${match[2]} ${match[3]} ${match[4]}` : `+${number}`
}

function Footer() {
    const year = new Date().getFullYear()

    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-brand">
                    <img
                        src={logo}
                        alt="Urban Drive"
                        className="footer-logo"
                    />

                    <p className="footer-tagline">
                        Cuidamos tu auto como si fuera nuestro.
                    </p>
                </div>

                <div className="footer-column">
                    <h3>Contacto</h3>
                    <a
                        className="footer-whatsapp"
                        href={`https://wa.me/${bookingWhatsAppNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                        </svg>
                        {formatPhone(bookingWhatsAppNumber)}
                    </a>
                </div>

                <div className="footer-column">
                    <h3>Cobertura</h3>
                    <ul className="footer-sectors">
                        {serviceSectors.map((sector) => (
                            <li key={sector}>{sector}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© {year} Urban Drive. Todos los derechos reservados.</p>
            </div>
        </footer>
    )
}

export default Footer
