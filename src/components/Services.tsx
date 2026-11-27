import { useState } from "react";
import { services } from "../data/services";
import type { BookingLine } from "../data/booking";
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
        <span
            className="service-card_placeholder"
            role="img"
            aria-label={`Imagen de ${title}`}>
        </span>
    )
}

type ServicesProps = {
    bookingLines: BookingLine[]
    onAddService: (serviceTitle: string) => void
    onRemoveService: (serviceTitle: string) => void
}

function ServicesPage({
    bookingLines,
    onAddService,
    onRemoveService,
}: ServicesProps) {
    const [expandedService, setExpandedService] = useState<string | null>(null);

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
                    {services.map((service, index) => {
                        const isExpanded = expandedService === service.title;
                        const detailsId = `service-card-details-${index}`;
                        const isBooked = bookingLines.some(
                            (line) => line.serviceTitle === service.title
                        );
                        const isComingSoon = service.price === 'Próximamente';

                        return (
                            <article className={`service-card ${service.featured
                                ? 'service-card--featured'
                                : ''
                                }${isExpanded ? ' service-card--expanded' : ''}`}
                                key={service.title}
                            >
                                <div className="service-card__desktop-image">
                                    <ServiceImage
                                        image={service.image}
                                        title={service.title}
                                    />
                                </div>
                                <button
                                    className="service-card__mobile-toggle"
                                    type="button"
                                    aria-label={`${isExpanded ? 'Ocultar' : 'Mostrar'} detalles de ${service.title}`}
                                    aria-expanded={isExpanded}
                                    aria-controls={detailsId}
                                    onClick={(event) => {
                                        if (isExpanded) {
                                            setExpandedService(null);
                                            return;
                                        }

                                        const card = event.currentTarget.closest('.service-card');
                                        setExpandedService(service.title);
                                        window.requestAnimationFrame(() => {
                                            card?.scrollIntoView({
                                                behavior: 'auto',
                                                block: 'start',
                                            });
                                        });
                                    }}
                                >
                                    <ServiceImage
                                        image={service.image}
                                        title={service.title}
                                    />
                                    <span className="service-card__mobile-title">
                                        {service.title}
                                    </span>
                                </button>
                                <div
                                    id={detailsId}
                                    className={`service-card__content${isExpanded ? ' is-expanded' : ''}`}
                                >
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
                                    <div className="service-card__actions">
                                        <button
                                            className={`service-card__book-button${isBooked ? ' is-booked' : ''}`}
                                            type="button"
                                            disabled={isComingSoon}
                                            aria-pressed={isBooked}
                                            onClick={() => isBooked
                                                ? onRemoveService(service.title)
                                                : onAddService(service.title)}
                                        >
                                            {isComingSoon
                                                ? 'Próximamente'
                                                : isBooked
                                                    ? 'Quitar reserva'
                                                    : 'Reservar'}
                                        </button>
                                    </div>
                                </div>

                            </article>
                        );
                    })}

                </div>



            </section>
        </main>
    )
}
export default ServicesPage