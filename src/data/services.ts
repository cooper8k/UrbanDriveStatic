import lavadoMotor from '../assets/lavadoMotor.jpg'
import lavadoTapiz from '../assets/tapiz.webp'
import lavadoAsientos from '../assets/lavado-asientos.jpg'
import lavadoAuto from '../assets/fondoBody.jpg'
import pulidoFocos from '../assets/pulido.webp'
import LavadoCasa from '../assets/LavadoCasa.jpg'

export type VehiclePrice = {
    vehicle: string
    price: string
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
            { vehicle: 'City Car', price: '$20.000' },
            { vehicle: 'Sedán / Hatchback', price: '$25.000' },
            { vehicle: 'SUV / Camioneta', price: '$30.000' },
            { vehicle: '3 corridas / XL', price: '$35.000' },
        ],

    },

    {
        title: 'Lavado de tapiz de asientos',
        description:
            'Limpieza profunda de los asientos para eliminar suciedad, manchas y malos olores.',
        price: '$25.000',
        image: lavadoAsientos

        // image: '/images/tapiz-asientos.jpg',
    },
    {
        title: 'Lavado de tapiz de piso',
        description:
            'Limpieza especializada del piso y alfombras interiores de tu vehículo.',
        price: '$25.000',
        image: lavadoTapiz

        // image: '/images/tapiz-piso.jpg',
    },
    {
        title: 'Lavado de motor',
        description:
            'Limpieza cuidadosa del compartimento del motor para mantenerlo libre de suciedad y grasa.',
        price: '$25.000',
        image: lavadoMotor,
    },

    {
        title: 'Pulido de focos',
        description:
            'Restauración y pulido de los focos para mejorar su apariencia, brillo y visibilidad.',
        price: 'Próximamente',
        image: pulidoFocos,
    },
    {
        title: 'Servicio a domicilio',
        description:
            'Vamos hasta donde estés para realizar el servicio de lavado de tu vehículo.',
        price: 'Consultar',
        image: LavadoCasa

        // image: '/images/servicio-domicilio.jpg',
    },
]