import logo from '../assets/IconoUrbanDrive.png'
import '../components/Header.css'
export function Header() {
    return (
        <header>
            <div className="header-container">
                <div className="marca">
                    <img className="logo" src={logo} alt="Urban Drive" />

                    <div className="marca-texto">
                        <small>LAVADO · ASPIRADO · DETAILING</small>
                        <h1>Tu auto en las mejores manos</h1>
                    </div>
                </div>

                <button className="ver-pedido" type="button" disabled>
                    Ver mi horario
                </button>
            </div>
        </header>
    );
}