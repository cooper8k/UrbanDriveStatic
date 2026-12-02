import logo from '../assets/IconoUrbanDrive.png'
import '../components/Header.css'

type HeaderProps = {
    hasBooking: boolean
    onOpenBooking: () => void
}

export function Header({ hasBooking, onOpenBooking }: HeaderProps) {
    return (
        <header className="site-header">
            <div className="header-container">
                <div className="marca">
                    <img className="logo" src={logo} alt="Urban Drive" />

                    <div className="marca-texto">
                        <small>LAVADO · ASPIRADO · DETAILING</small>
                    </div>
                </div>

                <button
                    className={`ver-pedido${hasBooking ? ' ver-pedido--activo' : ''}`}
                    type="button"
                    disabled={!hasBooking}
                    onClick={onOpenBooking}
                >
                    Seguir reserva
                </button>
            </div>
        </header>
    );
}