import type { DemoClinic } from "./types"

// Mystique Salón & Spa, Monterrey. Datos de su ficha de Google Maps y su Instagram
// (@mystiquesalonspa), dic 2026. Ojo: mystiquesalonspa.com (Indiana) y mystiquesalonaz.com
// (Arizona) son otros salones con el mismo nombre.
// Horario: se usa el de su Instagram (L-V 10 a 19, sáb 9 a 19); Google dice hasta las 20 h.
// Los textos del salón y de los servicios son propuesta: validarlos con ellos.
export const mystique: DemoClinic = {
  slug: "mystique",
  variant: "minimal",
  business: "Mystique Salón & Spa",
  brand: "Mystique",
  metaTitle: "Mystique Salón & Spa · Monterrey",
  metaDescription:
    "Salón de belleza y spa en Colinas de San Jerónimo, Monterrey. Color, corte, tratamientos capilares, peinado, uñas y masajes. Agenda tu cita en línea.",
  // Colores de su logo (verde salvia y verde claro) + blanco y madera clara del local
  theme: {
    bg: "#faf8f4",
    surface: "#ede4d6",
    ink: "#1f2a26",
    muted: "#5f6a65",
    accent: "#5b6f66",
    onAccent: "#eef3e4",
    dark: "#4d5f57",
    onDark: "#e4ecd5",
  },
  hero: {
    eyebrow: "By Mireya Castillo · Colinas de San Jerónimo, Monterrey",
    title: ["Mystique", "Salón & Spa"],
    headline: "Nos encanta consentirte.",
    intro:
      "Color, corte, peinado, uñas y spa en un espacio pensado para que te relajes. Agenda tu cita en línea y llega directo a disfrutar.",
    image: { label: "Fachada del salón" },
    badge: {
      title: "Amplio estacionamiento",
      lines: ["Blvd. Puerta del Sol 915", "Colinas de San Jerónimo"],
    },
    seal: "MYSTIQUE · SALÓN & SPA · AGENDA TU CITA ·",
  },
  about: {
    eyebrow: "El salón",
    title: "Un lugar para",
    em: "consentirte.",
    body: [
      "En Mystique cuidamos cada detalle de tu visita, desde que llegas a recepción hasta que te vas con tu nuevo look.",
      "Trabajamos con productos profesionales para el cuidado del cabello y con un equipo que escucha lo que buscas antes de empezar.",
    ],
    pillars: [
      { title: "Recepción cálida", text: "Te recibimos con calma y te acompañamos durante toda tu visita." },
      { title: "Cita previa", text: "Agendamos tu horario para que no esperes y todo esté listo al llegar." },
      { title: "Estacionamiento", text: "Amplio estacionamiento a un lado del salón." },
    ],
    image: { label: "Recepción del salón" },
    chips: ["Productos Davines", "Tarjetas y pagos sin contacto"],
  },
  team: {
    eyebrow: "Equipo",
    title: "Las manos",
    em: "detrás de tu look.",
    members: [
      // El logo dice "by Mireya Castillo": confirmar su rol antes de mostrarlo
      { name: "Mireya Castillo", role: "Fundadora", photo: { label: "Retrato de Mireya" } },
      { name: "Estilista", role: "Corte y peinado", photo: { label: "Foto del equipo: estilista" } },
      { name: "Colorista", role: "Color y tratamientos", photo: { label: "Foto del equipo: colorista" } },
    ],
  },
  servicesTitle: {
    eyebrow: "Servicios",
    title: "Todo para ti,",
    em: "en un solo lugar.",
    note: "¿No sabes qué te queda mejor? Agenda una asesoría y lo vemos juntas.",
  },
  services: [
    {
      id: "color",
      name: "Color",
      tag: "Tendencia",
      description: "Balayage, babylights y tonos de temporada, pensados para tu tipo de cabello.",
    },
    {
      id: "corte",
      name: "Corte y estilo",
      description: "Cortes según tu tipo de cabello: lacio, ondulado o rizado.",
    },
    {
      id: "tratamientos",
      name: "Tratamientos capilares",
      description: "Hidratación y reparación con productos profesionales Davines.",
    },
    {
      id: "peinado",
      name: "Peinado y maquillaje",
      description: "Para eventos, bodas o simplemente un día especial.",
    },
    {
      id: "unas",
      name: "Uñas",
      description: "Manicure y pedicure, con diseños de temporada.",
    },
    {
      id: "masajes",
      name: "Masajes",
      description: "Un momento para desconectarte y relajarte.",
    },
  ],
  fallback: {
    id: "asesoria",
    label: "No sé qué elegir, quiero asesoría",
    cardTitle: ["¿No sabes qué", "te queda mejor?"],
    cta: "Agenda una asesoría",
  },
  resultsTitle: {
    eyebrow: "New look",
    title: "Así se ve",
    em: "un cambio total.",
    note: "Cada transformación empieza escuchando lo que buscas.",
  },
  results: [
    { title: "Balayage", before: { label: "Antes · color" }, after: { label: "Después · balayage" } },
    { title: "Corte", before: { label: "Antes · corte" }, after: { label: "Después · corte" } },
    { title: "Tono de temporada", before: { label: "Antes · tono" }, after: { label: "Después · tono" } },
  ],
  // Su reel de transformación ("Quiero un cambio total", Instagram)
  resultsVideo: {
    src: "/demos/mystique/cambio.mp4",
    tag: "Diseño de color + corte",
    quote: "Quiero un cambio total.",
    steps: ["Preparar", "Color", "Lavado", "Corte"],
    closing: "Tu esencia, revelada.",
  },
  rating: {
    value: 4.6,
    count: 57,
    source: "Google",
    url: "https://www.google.com/maps/place/?q=place_id:0x8662961457f2dac3:0xcc3d543f45ac52f",
  },
  reviews: [
    {
      author: "Elizabeth C.",
      text: "Es la mejor recepción que he visto en salones de belleza en Mty; la persona que atiende es súper amable, servicial y muy cálida.",
      when: "Reseña de Google",
    },
    {
      author: "Clienta",
      text: "¡Fui a un masaje y fue lo más delicioso del mundo!",
      when: "Reseña de Google",
    },
    {
      author: "Fabiola P.",
      text: "Muy bonito lugar, excelente servicio desde la recepción hasta la que te da el corte. Con amplio estacionamiento a un lado.",
      when: "Reseña de Google",
    },
    {
      author: "Olinka H.",
      text: "Este es un salón muy bonito, te agendan una cita previa a que vayas y te tratan con mucha amabilidad.",
      when: "Reseña de Google",
    },
    {
      author: "Clienta",
      text: "Excelente servicio, muy buena atención.",
      when: "Reseña de Google",
    },
    {
      author: "Clienta",
      text: "Buena atención y experiencia de sus empleados.",
      when: "Reseña de Google",
    },
  ],
  locations: [
    {
      id: "mty",
      city: "Monterrey",
      address: "Blvd. Puerta del Sol 915, Colinas de San Jerónimo, 64330 Monterrey, N.L.",
      scheduleLabel: "Lunes a viernes 10 a 19 h · Sábado 9 a 19 h",
      days: {
        1: { from: "10:00", to: "19:00" },
        2: { from: "10:00", to: "19:00" },
        3: { from: "10:00", to: "19:00" },
        4: { from: "10:00", to: "19:00" },
        5: { from: "10:00", to: "19:00" },
        6: { from: "09:00", to: "19:00" },
      },
      mapQuery: "Mystique Salón & Spa, Blvd. Puerta del Sol 915, Monterrey",
    },
  ],
  slotMinutes: 30,
  contact: {
    whatsapp: "5218126464618",
    whatsappLabel: "+52 81 2646 4618",
    phoneLabel: "81 8315 1269",
    instagram: { handle: "@mystiquesalonspa", url: "https://www.instagram.com/mystiquesalonspa/" },
    bookingMessage: "¡Hola! Quiero agendar una cita.",
  },
  // Frase de su propio video de Instagram
  statement: "El lugar donde tu esencia encuentra su forma.",
  gallery: [
    { label: "Fachada del salón" },
    { label: "Área de color y corte" },
    { label: "Cabina de spa" },
  ],
  // Video: su reel "Esto es Mystique" (Instagram). Las fotos van cuando las pasen ellos.
  video: {
    src: "/demos/mystique/recorrido.mp4",
    title: "Esto es Mystique",
    text: "Recorre el salón: la recepción, el área de color y corte, y la cabina de spa.",
  },
  footer: {
    name: "Mystique by Mireya Castillo",
    line: "Blvd. Puerta del Sol 915, Colinas de San Jerónimo, Monterrey",
  },
}
