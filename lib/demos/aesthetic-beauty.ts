import type { DemoClinic } from "./types"

// Nombre: en su ambo dice "Dr. Javier Alvarado Hernández" (en Instagram usa @drxavieralvarado).
// Datos tomados de su ficha de Google Maps y su Instagram (@drxavieralvarado), dic 2026.
// La bio y las descripciones de tratamientos son propuesta: validarlas con él.
export const aestheticBeauty: DemoClinic = {
  slug: "aesthetic-beauty",
  variant: "arch",
  business: "Aesthetic Beauty Mx",
  logo: "/demos/aesthetic-beauty/logo.svg",
  ogImage: "/demos/aesthetic-beauty/og.jpg",
  metaTitle: "Dr. Javier Alvarado · Aesthetic Beauty Mx",
  metaDescription:
    "Medicina estética facial en Monterrey, Villahermosa y CDMX. Toxina botulínica, labios, rinomodelación y más. Agenda tu cita en línea.",
  theme: {
    bg: "#f6f1ea",
    surface: "#efe7dc",
    ink: "#221b17",
    muted: "#6f625a",
    accent: "#8b724b",
    onAccent: "#fffaf3",
    dark: "#1b1611",
    onDark: "#f3ebe0",
  },
  brand: "Dr. Javier Alvarado",
  hero: {
    eyebrow: "Botox Expert · Monterrey · Villahermosa · CDMX",
    title: ["Dr. Javier", "Alvarado"],
    headline: "Medicina estética facial, con un enfoque natural.",
    intro:
      "Cada tratamiento empieza con una valoración: qué quieres lograr, qué te conviene y qué no. Sin prisas y con seguimiento después de tu cita.",
    image: { label: "Retrato del Dr. Javier Alvarado", src: "/demos/aesthetic-beauty/retrato.webp" },
    imagePosition: "50% 30%",
    badge: {
      title: "Médico con cédula profesional",
      lines: ["Cédula profesional 11722964", "Permiso COFEPRIS 2319012002A00096"],
    },
    seal: "AESTHETIC BEAUTY · AGENDA TU CITA ·",
  },
  about: {
    eyebrow: "El doctor",
    title: "Hola, soy",
    em: "Javier Alvarado.",
    body: [
      "Soy médico y me dedico a la medicina estética facial, con especial enfoque en la aplicación de toxina botulínica y ácido hialurónico.",
      "Atiendo en mi consultorio de Monterrey y visito Villahermosa y la Ciudad de México varias veces al mes. Mi forma de trabajar es simple: escucharte, explicarte cada paso y acompañarte después del tratamiento.",
    ],
    pillars: [
      { title: "Valoración previa", text: "Antes de aplicar nada, revisamos juntos tu caso y lo que es adecuado para ti." },
      { title: "Seguimiento", text: "Te acompaño después de la cita para revisar cómo evoluciona tu tratamiento." },
      { title: "Tres ciudades", text: "Consultorio fijo en Monterrey y visitas programadas a Villahermosa y CDMX." },
    ],
    image: { label: "El Dr. Javier Alvarado en su consultorio", src: "/demos/aesthetic-beauty/consultorio.webp" },
    imagePosition: "50% 35%",
    chips: ["Cédula profesional: 11722964", "Permiso COFEPRIS: 2319012002A00096"],
  },
  servicesTitle: {
    eyebrow: "Tratamientos",
    title: "Lo que hacemos,",
    em: "explicado sin vueltas.",
    note: "Si no sabes qué es lo adecuado para ti, agenda una valoración y lo vemos juntos.",
  },
  fallback: {
    id: "valoracion",
    label: "No estoy segura/o, quiero una valoración",
    cardTitle: ["¿No sabes por dónde", "empezar?"],
    cta: "Agenda una valoración",
  },
  resultsTitle: {
    eyebrow: "Resultados",
    title: "Antes",
    em: "y después.",
    note: "Fotos publicadas con autorización de los pacientes. Los resultados varían en cada persona.",
  },
  footer: {
    name: "Dr. Javier Alvarado Hernández",
    line: "Cédula profesional 11722964 · Permiso COFEPRIS 2319012002A00096",
  },
  rating: {
    value: 4.9,
    count: 123,
    source: "Google",
    url: "https://www.google.com/maps/place/?q=place_id:0x8f9949b2121f24b1:0xf1bc5988fdc5a36b",
  },
  services: [
    {
      id: "botox",
      name: "Toxina botulínica",
      tag: "El más pedido",
      description: "Suaviza las líneas de expresión de frente, entrecejo y patas de gallo.",
    },
    {
      id: "maseteros",
      name: "Botox en maseteros",
      description: "Ayuda con el bruxismo y la tensión mandibular, y estiliza el contorno del rostro.",
    },
    {
      id: "labios",
      name: "Labios",
      description: "Hidratación, perfilado o volumen con ácido hialurónico, según lo que busques.",
    },
    {
      id: "rinomodelacion",
      name: "Rinomodelación",
      description: "Corrige pequeños detalles del perfil de la nariz sin cirugía.",
    },
    {
      id: "ojeras",
      name: "Ojeras",
      description: "Trata el hundimiento bajo los ojos para una mirada más descansada.",
    },
    {
      id: "anclaje",
      name: "Anclaje con ácido hialurónico",
      description: "Define y da soporte a pómulos, mentón y mandíbula.",
    },
    {
      id: "sculptra",
      name: "Bioestimulación con Sculptra",
      description: "Estimula la producción de colágeno de tu propia piel de forma gradual.",
    },
  ],
  results: [
    { title: "Toxina botulínica", before: { label: "Antes · frente" }, after: { label: "Después · frente" } },
    { title: "Labios", before: { label: "Antes · labios" }, after: { label: "Después · labios" } },
    { title: "Maseteros", before: { label: "Antes · perfil" }, after: { label: "Después · perfil" } },
  ],
  reviews: [
    {
      author: "Cynthia J.",
      text: "El trato que el Dr. nos da a cada paciente es como si nos conociera de toda la vida.",
      when: "Reseña de Google",
    },
    {
      author: "Ana Karen H.",
      text: "Desde que me contacté con la clínica en Instagram el trato fue inmediato y con seguimiento, y eso que todavía no era su paciente.",
      when: "Reseña de Google",
    },
    {
      author: "Paciente",
      text: "Excelente trabajo, muy buena atención y me encantó cómo quedé y el precio.",
      when: "Reseña de Google",
    },
    {
      author: "Lorena G.",
      text: "Vine y vi resultados y cambios. Se nota el cambio desde la primera visita. Excelente atención y muy amable.",
      when: "Reseña de Google",
    },
    {
      author: "Paciente",
      text: "Trato excelente, instalaciones bonitas. Sí lo recomiendo.",
      when: "Reseña de Google",
    },
  ],
  locations: [
    {
      id: "mty",
      city: "Monterrey",
      address: "Av. Alfonso Reyes 224, Col. Central, 64190 Monterrey, N.L.",
      scheduleLabel: "Lunes 10 a 16 h · Martes a jueves 9 a 16 h",
      days: {
        1: { from: "10:00", to: "16:00" },
        2: { from: "09:00", to: "16:00" },
        3: { from: "09:00", to: "16:00" },
        4: { from: "09:00", to: "16:00" },
      },
      mapQuery: "Aesthetic Beauty Mx, Av. Alfonso Reyes 224, Monterrey",
    },
    {
      id: "vhsa",
      city: "Villahermosa",
      scheduleLabel: "Visitas programadas, fin de semana",
      days: { 5: { from: "10:00", to: "18:00" }, 6: { from: "10:00", to: "15:00" } },
      weeksParity: 0,
      sampleDates: true,
    },
    {
      id: "cdmx",
      city: "Ciudad de México",
      scheduleLabel: "Visitas programadas, fin de semana",
      days: { 5: { from: "10:00", to: "18:00" }, 6: { from: "10:00", to: "15:00" } },
      weeksParity: 1,
      sampleDates: true,
    },
  ],
  slotMinutes: 30,
  deposit: "Para confirmar tu cita se solicita un anticipo, que se descuenta del tratamiento.",
  contact: {
    whatsapp: "5218188058633",
    whatsappLabel: "+52 81 8805 8633",
    instagram: { handle: "@drxavieralvarado", url: "https://www.instagram.com/drxavieralvarado/" },
    bookingMessage: "¡Hola, buen día! Deseo agendar una cita.",
  },
  disclaimer:
    "La información de este sitio es orientativa y no sustituye una consulta médica. Cada tratamiento requiere valoración previa y los resultados varían en cada persona.",
}
