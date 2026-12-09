// Plantilla de demos para prospectos: cada negocio es un archivo de datos.
// Se sirven en /demo/[slug], con noindex y un cartel de "propuesta".

export interface DemoTheme {
  /** Fondo claro principal */
  bg: string
  /** Fondo de las tarjetas / secciones alternas */
  surface: string
  /** Texto principal */
  ink: string
  /** Texto secundario */
  muted: string
  /** Acento (botones, detalles) */
  accent: string
  /** Texto sobre el acento */
  onAccent: string
  /** Fondo de las secciones oscuras */
  dark: string
  /** Texto sobre las secciones oscuras */
  onDark: string
}

export interface DemoService {
  id: string
  name: string
  /** Para qué sirve, en una o dos frases (tono informativo, sin prometer resultados) */
  description: string
  tag?: string
}

/** Reglas de disponibilidad para la turnera simulada */
export interface DemoLocation {
  id: string
  city: string
  address?: string
  /** Texto corto de cuándo atiende ahí */
  scheduleLabel: string
  /**
   * Días que atiende (0 = domingo … 6 = sábado) con horario de inicio y fin "HH:MM".
   * Si `weeksParity` está, solo atiende en semanas pares (0) o impares (1): sirve para
   * simular las ciudades que visita cada tanto.
   */
  days: Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, { from: string; to: string }>>
  weeksParity?: 0 | 1
  /** Las fechas de esta sede son de ejemplo (se aclara en la turnera) */
  sampleDates?: boolean
  mapQuery?: string
}

export interface DemoReview {
  author: string
  text: string
  when?: string
}

export interface DemoPhotoSlot {
  /** Qué foto va ahí (se muestra mientras no esté la imagen) */
  label: string
  src?: string
}

export interface DemoClinic {
  slug: string
  /** Nombre del negocio, tal como figura en Google */
  business: string
  /** Logo (SVG o PNG en /public) */
  logo?: string
  /** Imagen para la vista previa al compartir el link (JPG 1200x630) */
  ogImage?: string
  /** Para el cartel de propuesta y el título de la pestaña */
  metaTitle: string
  metaDescription: string
  theme: DemoTheme
  professional: {
    name: string
    /** Nombre completo, para el pie y las credenciales */
    fullName?: string
    /** Se muestra arriba del nombre en el hero */
    eyebrow: string
    headline: string
    intro: string
    bio: string[]
    credentials: { label: string; value: string }[]
    pillars: { title: string; text: string }[]
    portrait: DemoPhotoSlot
    secondary: DemoPhotoSlot
  }
  rating: { value: number; count: number; source: string; url?: string }
  services: DemoService[]
  /** Antes y después: pares de fotos */
  results: { title: string; before: DemoPhotoSlot; after: DemoPhotoSlot }[]
  reviews: DemoReview[]
  locations: DemoLocation[]
  /** Minutos entre turnos en la turnera */
  slotMinutes: number
  /** Texto del anticipo, si el negocio lo pide */
  deposit?: string
  contact: {
    whatsapp: string
    whatsappLabel: string
    instagram?: { handle: string; url: string }
    bookingMessage: string
  }
  disclaimer?: string
}
