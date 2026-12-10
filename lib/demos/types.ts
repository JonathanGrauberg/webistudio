// Plantilla de demos para prospectos: cada negocio es un archivo de datos.
// Se sirven en /demo/[slug], con noindex y un cartel de "propuesta".
// Sirve para negocios con un profesional protagonista (médico, estilista)
// y para negocios donde el protagonista es el lugar (salón, spa).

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

/** Título de sección: una parte normal y otra en itálica de color */
export interface DemoTitle {
  eyebrow: string
  title: string
  em: string
}

export interface DemoClinic {
  slug: string
  /**
   * Estética de la página: cada negocio tiene la suya.
   * - "arch": serif clásica, fotos en arco (profesional protagonista)
   * - "minimal": sans fina, líneas rectas, galería y video (el lugar protagonista)
   */
  variant: "arch" | "minimal"
  /** Nombre del negocio, tal como figura en Google */
  business: string
  /** Texto de la marca en el menú (el profesional o el negocio) */
  brand: string
  /** Logo (SVG o PNG en /public) */
  logo?: string
  /** Imagen para la vista previa al compartir el link (JPG 1200x630) */
  ogImage?: string
  /** Para el título de la pestaña y la vista previa */
  metaTitle: string
  metaDescription: string
  theme: DemoTheme

  hero: {
    eyebrow: string
    /** Primera línea del título grande y segunda (en itálica de color) */
    title: [string, string]
    headline: string
    intro: string
    image: DemoPhotoSlot
    /** Encuadre de la foto (object-position) */
    imagePosition?: string
    /** Tarjeta flotante sobre la foto */
    badge?: { title: string; lines: string[] }
    /** Texto del sello giratorio */
    seal: string
  }

  about: DemoTitle & {
    body: string[]
    pillars: { title: string; text: string }[]
    image: DemoPhotoSlot
    imagePosition?: string
    chips?: string[]
  }

  /** Equipo (opcional) */
  team?: DemoTitle & { members: { name: string; role: string; photo: DemoPhotoSlot }[] }

  servicesTitle: DemoTitle & { note: string }
  services: DemoService[]
  /** Opción para quien no sabe qué elegir (turnera y tarjeta final de servicios) */
  fallback: { id: string; label: string; cardTitle: [string, string]; cta: string }

  resultsTitle: DemoTitle & { note: string }
  /** Antes y después: pares de fotos */
  results: { title: string; before: DemoPhotoSlot; after: DemoPhotoSlot }[]
  /** Transformación en video: reemplaza los pares de fotos (estética "minimal") */
  resultsVideo?: { src: string; quote: string; steps: string[]; closing: string; tag?: string }

  rating: { value: number; count: number; source: string; url?: string }
  reviews: DemoReview[]

  locations: DemoLocation[]
  /** Minutos entre turnos en la turnera */
  slotMinutes: number
  /** Texto del anticipo, si el negocio lo pide */
  deposit?: string
  contact: {
    whatsapp: string
    whatsappLabel: string
    phoneLabel?: string
    instagram?: { handle: string; url: string }
    bookingMessage: string
  }

  /** Frase grande de presentación (estética "minimal") */
  statement?: string
  /** Fotos del lugar para la galería del inicio (estética "minimal") */
  gallery?: DemoPhotoSlot[]
  /** Video del lugar (MP4 vertical) */
  video?: { src: string; poster?: string; title: string; text: string }

  footer: { name: string; line?: string }
  disclaimer?: string
}

/**
 * Demo "industrial": empresas de servicios (petroleras, logística, construcción).
 * Sin turnera: el protagonista es la flota, la guardia y el pedido de cotización.
 */
export interface DemoIndustrial {
  slug: string
  variant: "industrial"
  business: string
  /** Marca grande del menú y una bajada chica al lado */
  brand: string
  brandSub?: string
  logo?: string
  ogImage?: string
  metaTitle: string
  metaDescription: string
  theme: DemoTheme

  hero: {
    eyebrow: string
    /** Dos líneas: la segunda va en el color de acento */
    title: [string, string]
    intro: string
    /** Número (cuenta desde 0) o texto fijo */
    stats: { value: number | string; prefix?: string; suffix?: string; label: string }[]
    /** Dibujo del hero: bombeador (oil & gas) o corte de suelo en remediación (ambiental) */
    art?: "pumpjack" | "soil" | "tanker"
    /** Leyenda técnica en la esquina del dibujo */
    artCaption?: [string, string]
  }

  /** Textos del menú (por defecto Servicios / Flota / Bases / Cómo trabajamos) */
  nav?: { fleet: string; bases: string }

  /** Palabras sueltas para la cinta que corre */
  ticker: string[]

  servicesTitle: DemoTitle & { note: string }
  services: { id: string; name: string; text: string; icon: "crane" | "truck" | "rent" | "field" | "recycle" | "sprout" | "hazard" | "clipboard" | "droplets" | "gauge" | "waves"; items: string[] }[]

  fleetTitle: DemoTitle & { note: string }
  fleet: { name: string; text: string; photo: DemoPhotoSlot }[]

  basesTitle: DemoTitle & { note: string }
  bases: { id: string; name: string; address: string; city: string; mapQuery: string; tag?: string }[]
  /**
   * Gráfico de la sección de bases: "route" (corredor Neuquén → Añelo) o "radar"
   * (cobertura alrededor de una base, con las ciudades a las que llegan).
   */
  map?:
    | { kind: "route" }
    | { kind: "radar"; center: { name: string; lat: number; lon: number }; points: { name: string; lat: number; lon: number }[]; regions?: { name: string; lat: number; lon: number }[]; coast?: [number, number][] }

  process: DemoTitle & { steps: { title: string; text: string }[] }
  /** Bloque de clientes y certificaciones: lugares para sus logos */
  trust: { title: string; text: string; slots: string[] }

  quote: DemoTitle & { note: string; services: string[] }

  contact: {
    /** Sin WhatsApp (p. ej. un fijo), la cotización sale por mail; sin mail tampoco, se pide por teléfono */
    whatsapp?: string
    whatsappLabel?: string
    phones: string[]
    email?: string
    /** Teléfonos con nombre (p. ej. uno por base) para el bloque "Llamanos" cuando no hay WhatsApp ni mail */
    callList?: { label: string; phone: string }[]
    facebook?: string
    hours?: string
    /** Tienen guardia 24 h: se muestra en el menú y en el botón flotante */
    guard?: boolean
  }

  footer: { line: string }
}

/**
 * Demo "atelier": muebles a medida, carpinterías, amoblamientos.
 * El logo se dibuja con bloques en la web; los ambientes son "puertas" que se abren.
 */
export interface DemoFurniture {
  slug: string
  variant: "atelier"
  business: string
  brand: string
  ogImage?: string
  metaTitle: string
  metaDescription: string
  /** bg oscuro, surface, texto claro, muted, piedra (gris del logo), dorado */
  theme: { bg: string; surface: string; ink: string; muted: string; stone: string; gold: string }

  hero: { eyebrow: string; title: [string, string]; intro: string }
  rooms: { id: string; name: string; text: string; photo: DemoPhotoSlot }[]
  process: DemoTitle & { steps: { title: string; text: string }[] }
  works: DemoTitle & { items: DemoPhotoSlot[] }
  places: DemoTitle & { items: { city: string; region: string; text: string }[] }
  budget: DemoTitle & { note: string; rooms: string[]; cities: string[] }
  instagram: { handle: string; url: string; followersLabel: string }
  contact: { whatsapp: string; whatsappLabel: string }
  footer: { line: string }
}

export type Demo = DemoClinic | DemoIndustrial | DemoFurniture
