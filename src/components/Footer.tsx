import './Footer.css'
import logo from '../assets/IconoUrbanDrive.png'

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-brand">
                    <img
                        src={logo}
                        alt="Urban Drive"
                        className="footer-logo"
                    />

                    <p>
                        Cuidamos tu auto como si fuera nuestro.
                    </p>
                </div>


            </div>

            <div className="footer-bottom">
                <p>© 2026 Urban Drive. Todos los derechos reservados.</p>
            </div>
        </footer>
    )
}

export default Footer