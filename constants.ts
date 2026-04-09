import { PlanTier, PricingPlan, Service, ServiceId } from './types';

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'pro',
    name: PlanTier.PRO,
    price: '$299',
    pricePeriod: '/mes',
    description: 'Perfecto para freelancers y startups que recién comienzan.',
    features: [
      'Análisis SEO básico',
      '2 Cuentas de redes sociales',
      'Reportes mensuales',
      'Soporte por email',
    ],
    isMostPopular: false,
    monthlyTokens: 50,
    limits: {
      [ServiceId.NEW_CAMPAIGN]: 1,
      [ServiceId.ORIGINAL_POSTS]: 3,
    }
  },
  {
    id: 'small_business',
    name: PlanTier.SMALL_BUSINESS,
    price: '$799',
    pricePeriod: '/mes',
    description: 'Ideal para negocios en crecimiento que buscan expandir su alcance.',
    features: [
      'Análisis SEO avanzado',
      '5 Cuentas de redes sociales',
      'Campañas de email marketing',
      'Reportes quincenales',
      'Soporte prioritario por email',
    ],
    isMostPopular: true,
    monthlyTokens: 200,
    limits: {
      [ServiceId.NEW_CAMPAIGN]: 3,
      [ServiceId.ORIGINAL_POSTS]: 10,
    }
  },
  {
    id: 'large_company',
    name: PlanTier.LARGE_COMPANY,
    price: '$1,999',
    pricePeriod: '/mes',
    description: 'Soluciones a medida para empresas establecidas que dominan su mercado.',
    features: [
      'Estrategia SEO completa',
      'Cuentas de redes sociales ilimitadas',
      'Automatización de marketing',
      'Reportes semanales personalizados',
      'Soporte dedicado 24/7',
    ],
    isMostPopular: false,
    monthlyTokens: 1000,
     limits: {
      [ServiceId.NEW_CAMPAIGN]: 10,
      [ServiceId.ORIGINAL_POSTS]: 50, // Using a high number for "unlimited" feel
    }
  },
];

export const SERVICES_LIST: Service[] = [
  {
    id: ServiceId.NEW_CAMPAIGN,
    title: 'Crear una nueva campaña',
    description: 'Crea una campaña basado en los requerimientos del cliente, tales como objetivos, hashtags, canales o redes sociales incluidos, entre otros detalles que sirven para afinar. El resultado será una propuesta de campaña que el usuario puede aprobar y una malla de contenidos mensual, que se le enviará cada fin de semana para que al inicio de la semana pueda hacer sus publicaciones. El servicio incluye la redacción de los contenidos y la creación de las imágenes necesarias y videos.',
    tokenCost: 15,
  },
  {
    id: ServiceId.ORIGINAL_POSTS,
    title: 'Solicitar la redacción de posts originales',
    description: 'Basados en sus temáticas, en las tendencias en las redes y otros, los agentes expertos en redacción y marketing generan posts que se pueden colocar en un blog, en linkedIn o en otras redes sociales parecidas.',
    tokenCost: 5,
  },
  {
    id: ServiceId.MULTIMEDIA,
    title: 'Generación de multimedia a medida',
    description: 'Solicitud de una imagen o video, indicando detalles para su generación. Los agentes diseñadores y creadores de contenido audiovisual de Automa enviarán propuestas que puede refinar hasta que esté al nivel esperado por el cliente.',
    isComingSoon: true,
    tokenCost: 0,
  },
  {
    id: ServiceId.IMAGE_KITS,
    title: 'Creación de kits y portfolios de imágenes',
    description: 'Basado en temáticas y detalles provistos por el cliente, generar grupos de imágenes, libre de derechos, personalizadas con su marca. Las imágenes vienen en grupos predeterminados de 10, 15, 30, 50 y 100.',
    isComingSoon: true,
    tokenCost: 0,
  },
];
