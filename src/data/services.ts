import lavadoMotor from '../assets/lavadoMotor.jpg'
import lavadoTapiz from '../assets/tapiz.webp'
import lavadoAsientos from '../assets/lavado-asientos.jpg'
import lavadoAuto from '../assets/fondo-960.webp'
import pulidoFocos from '../assets/pulido.webp'
import LavadoCasa from '../assets/LavadoCasa.jpg'
import LavadoTecho from '../assets/techo.webp'

export type VehiclePrice = {
    vehicle: string
    price: string
    /** Emoji que se muestra en el selector de tamaño */
    icon?: string
}

export type Service = {
    title: string
    description: string
    image?: string
    prices?: VehiclePrice[]
    price?: string
    featured?: boolean
}

export const services: Service[] = [
    {
        title: 'Lavado Gold',
        description:
            'Incluye aspirado completo, limpieza de tablero y puertas, renovador de plásticos y gomas, lavado exterior con shampoo neutro y aplicación de cera abrillantadora.',
        featured: true,
        image: lavadoAuto,

        // Agrega la imagen cuando la tengas:
        // image: '/images/lavado-gold.jpg',

        prices: [
            { vehicle: 'City Car', price: '$20.000', icon: '🚗' },
            { vehicle: 'Sedán / Hatchback', price: '$25.000', icon: '🚘' },
            { vehicle: 'SUV / Camioneta', price: '$30.000', icon: '🚙' },
            { vehicle: '3 corridas / XL', price: '$35.000', icon: '🚐' },

        ],

    },

    {
        title: 'Lavado de tapiz de asientos',
        description:
            'Limpieza profunda de los asientos para remover suciedad, manchas y malos olores acumulados por el uso diario. Ayuda a renovar la apariencia del interior y a dejar una sensación más fresca y agradable en tu vehículo.',
        price: '$25.000',
        image: lavadoAsientos

        // image: '/images/tapiz-asientos.jpg',
    },
    {
        title: 'Lavado de tapiz de piso',
        description:
            'Limpieza especializada de alfombras y superficies textiles del piso para retirar polvo, tierra y suciedad acumulada. Ideal para refrescar el interior y mantenerlo más limpio y cuidado.',
        price: '$25.000',
        image: lavadoTapiz

        // image: '/images/tapiz-piso.jpg',
    },
    {
        title: 'Lavado de tapiz de techo',
        description:
            'Limpieza cuidadosa del tapiz del techo para ayudar a retirar manchas y suciedad, mejorando la apariencia del interior de tu vehículo. Se realiza con atención para cuidar esta superficie delicada.',
        price: '$25.000',
        image: LavadoTecho

        // image: '/images/tapiz-piso.jpg',
    },
    {
        title: 'Lavado de motor',
        description:
            'Limpieza cuidadosa del compartimento del motor para retirar suciedad y grasa acumulada. Un servicio pensado para mantener esta área más ordenada y limpia, realizado con precaución para cuidar sus componentes.',
        price: '$25.000',
        image: lavadoMotor,
    },

    {
        title: 'Pulido de focos',
        description:
            'Próximamente: restauración y pulido de focos para mejorar su transparencia y apariencia. Un buen mantenimiento puede ayudar a recuperar su brillo y contribuir a una mejor visibilidad.',
        price: 'Próximamente',
        image: pulidoFocos,
    },

    /*
    {
        title: 'Servicio a domicilio',
        description:
            'Llevamos el servicio de lavado hasta donde estés para que puedas cuidar tu vehículo sin desplazarte. Consulta disponibilidad, cobertura y valores según tu ubicación.',
        price: 'Consultar',
        image: LavadoCasa

        // image: '/images/servicio-domicilio.jpg',
    },
    
    */

]