import { services } from "../data/services";
import './Services.css'

function ServiceImage({
    image,
    title,
}: {
    image?: string
    title?: string
}) {
    if (image) {
        return (

            <img className="service-card_image" src={image} alt={title} />
        )
    }

    return (
        <div
            className="service-card_placeholder"
            aria-label={`Imagen de ${title}`}>
        </div>
    )
}

function ServicesPage() {
    return (
        <main className="service-page-shell">
            <section
                className="service-page"
                aria-labelledby="service-title"
            >
                <div className="service-heading">
                    <p className="service-eyebrow">UrbanDrive</p>

                    <h1 id="service-title"> Nuestros servicios</h1>

                    <p className="services-intro">
                        Elige la alternativa que necesitas para cuidar,
                        limpiar y mantener tu vehículo en las mejores
                        condiciones.
                    </p>
                </div>
                <div className="service-grid">
                    {services.map((service) => (
                        <article className={`service-card ${service.featured
                            ? 'service-card--featured'
                            : ''
                            }`}
                            key={service.title}
                        >
                            <ServiceImage
                                image={service.image}
                                title={service.title}
                            />
                            <div className="service-card__content">
                                <h2>{service.title}</h2>

                                <p className="service-card__description">
                                    {service.description}
                                </p>
                                {service.prices && (
                                    <div className="service-card__prices">
                                        <p className="service-card__label">
                                            Valores Segun tamaño:
                                        </p>

                                        <ul>
                                            {service.prices?.map((item) => (
                                                <li key={item.vehicle}>
                                                    <span>
                                                        {item.vehicle}
                                                    </span>

                                                    <strong>
                                                        {item.price}
                                                    </strong>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {service.price && (
                                    <p className="service-card__price">
                                        <strong>{service.price}</strong>
                                    </p>
                                )}

                                {service.title ===
                                    'Servicio a domicilio' && (
                                        <p className="service-card__note">
                                            El recargo depende de la ubicación.
                                        </p>
                                    )}
                            </div>

                        </article>
                    ))}

                </div>

            </section>
        </main>
    )
}
export default ServicesPage