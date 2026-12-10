import type { DemoIndustrial } from "./types"

// Servicios Santoianni S.R.L. (Neuquén y Añelo). Datos de Guía Vaca Muerta y Guía Cores, dic 2026:
// rubros, direcciones, teléfono, mail, Facebook y "más de 30 años" salen de esos listados (son
// lo que la empresa declaró). Su web santoianni.com.ar hoy es una página vacía con fondo #071923:
// usamos ese azul como color propio. Los textos son propuesta: validarlos con ellos.
// No inventamos capacidades de grúas, clientes ni certificaciones: van como espacios a completar.
export const santoianni: DemoIndustrial = {
  slug: "santoianni",
  variant: "industrial",
  business: "Servicios Santoianni S.R.L.",
  brand: "Santoianni",
  brandSub: "Servicios",
  metaTitle: "Servicios Santoianni · Transporte, izaje y alquiler de equipos en Vaca Muerta",
  metaDescription:
    "Hidrogrúas, grúas, transporte de cargas pesadas, torres de iluminación y alquiler de equipos para oil & gas. Bases en Neuquén y Añelo, guardia 24 h.",
  theme: {
    bg: "#f3f2ee",
    surface: "#e6e4dd",
    ink: "#0b1d28",
    muted: "#55636b",
    accent: "#f5b700",
    onAccent: "#0b1d28",
    dark: "#071923",
    onDark: "#e9eef1",
  },
  hero: {
    eyebrow: "Transporte, izaje y alquiler de equipos · Neuquén y Añelo",
    title: ["Equipos en locación.", "A cualquier hora."],
    intro:
      "Hidrogrúas, transporte de cargas pesadas, torres de iluminación y equipos en alquiler para operaciones de oil & gas en Vaca Muerta. Guardia las 24 horas con respuesta inmediata.",
    stats: [
      { value: 30, prefix: "+", label: "años de trayectoria" },
      { value: 24, suffix: " h", label: "guardia, todos los días" },
      { value: 2, label: "bases: Neuquén y Añelo" },
    ],
    art: "pumpjack",
    artCaption: ["Base Añelo", "38°20′S · 68°49′O"],
  },
  ticker: [
    "Hidrogrúas",
    "Grúas telescópicas",
    "Grúas de alto tonelaje",
    "Cargas pesadas",
    "Transporte especial",
    "Movimiento de equipos",
    "Torres de iluminación",
    "Piletas para petróleo y efluentes",
    "Minicargadoras",
    "Montajes industriales",
    "Servicios a pozos",
  ],
  servicesTitle: {
    eyebrow: "01 — Servicios",
    title: "Todo lo que la operación",
    em: "necesita mover.",
    note: "Un solo proveedor para izar, trasladar e iluminar: coordinamos el equipo y llega a locación con su documentación.",
  },
  services: [
    {
      id: "izaje",
      name: "Izaje",
      icon: "crane",
      text: "Hidrogrúas y grúas para cargar, descargar y montar en base o en locación.",
      items: ["Hidrogrúas", "Grúas telescópicas", "Grúas de alto tonelaje", "Montajes industriales"],
    },
    {
      id: "transporte",
      name: "Transporte",
      icon: "truck",
      text: "Traslado de maquinaria, cargas pesadas y materiales entre bases, yacimientos y obras.",
      items: ["Cargas pesadas", "Transporte de maquinarias", "Transporte especial", "Personal y materiales"],
    },
    {
      id: "alquiler",
      name: "Alquiler de equipos",
      icon: "rent",
      text: "Equipos para que la locación siga trabajando de día y de noche.",
      items: ["Torres de iluminación", "Luminaria para campo", "Piletas para petróleo y efluentes", "Minicargadoras Bobcat"],
    },
    {
      id: "campo",
      name: "Operaciones en campo",
      icon: "field",
      text: "Logística petrolera y apoyo a las operaciones en el pozo.",
      items: ["Logística petrolera", "Movimiento de equipos", "Servicios a pozos", "Operaciones en campo"],
    },
  ],
  fleetTitle: {
    eyebrow: "02 — Flota y equipos",
    title: "Equipos propios,",
    em: "listos para salir.",
    note: "Cada equipo con sus fotos, capacidades y documentación: lo primero que mira un jefe de compras.",
  },
  fleet: [
    { name: "Hidrogrúas", text: "Carga, descarga y montaje en locación.", photo: { label: "Hidrogrúa trabajando en locación" } },
    { name: "Grúas telescópicas", text: "Izaje de equipos y estructuras.", photo: { label: "Grúa telescópica" } },
    { name: "Transporte de cargas pesadas", text: "Movimiento de equipos y maquinaria.", photo: { label: "Camión con carrocería y carga" } },
    { name: "Torres de iluminación", text: "Locación iluminada para turnos nocturnos.", photo: { label: "Torre de iluminación de noche" } },
    { name: "Piletas", text: "Para petróleo y efluentes.", photo: { label: "Piletas en locación" } },
    { name: "Minicargadoras", text: "Bobcat para movimiento en base y obra.", photo: { label: "Minicargadora Bobcat" } },
  ],
  basesTitle: {
    eyebrow: "03 — Bases",
    title: "De Neuquén a Añelo,",
    em: "cerca del pozo.",
    note: "Dos bases sobre el corredor de Vaca Muerta para llegar rápido a cada locación.",
  },
  bases: [
    {
      id: "nqn",
      name: "Base Neuquén",
      address: "Luis Beltrán 4200",
      city: "Neuquén capital",
      mapQuery: "Luis Beltrán 4200, Neuquén, Argentina",
      tag: "Administración",
    },
    {
      id: "anelo",
      name: "Base Añelo",
      address: "Juan G. de las Heras 1329",
      city: "Añelo, Vaca Muerta",
      mapQuery: "Juan G. de las Heras 1329, Añelo, Neuquén, Argentina",
      tag: "Operaciones",
    },
  ],
  map: { kind: "route" },
  process: {
    eyebrow: "04 — Cómo trabajamos",
    title: "Pedís el equipo.",
    em: "Nosotros lo resolvemos.",
    steps: [
      { title: "Nos pasás el pedido", text: "Por WhatsApp, teléfono o el formulario: qué necesitás, dónde y para cuándo." },
      { title: "Coordinamos", text: "Asignamos equipo y personal, con la documentación que pide la operadora." },
      { title: "Llegamos a locación", text: "Operamos con foco en la seguridad y el cumplimiento operativo, de día o de noche." },
    ],
  },
  trust: {
    title: "Trabajamos para la industria",
    text: "Aquí van los logos de las operadoras y empresas de servicio con las que trabajan, y sus habilitaciones o certificaciones.",
    slots: ["Logo cliente", "Logo cliente", "Logo cliente", "Logo cliente", "Certificación"],
  },
  quote: {
    eyebrow: "05 — Cotización",
    title: "Pedí tu cotización",
    em: "en un minuto.",
    note: "Completás los datos y el pedido llega armado a nuestro WhatsApp de guardia.",
    services: [
      "Hidrogrúa",
      "Grúa telescópica / alto tonelaje",
      "Transporte de cargas pesadas",
      "Transporte de personal o materiales",
      "Torres de iluminación",
      "Piletas para petróleo o efluentes",
      "Minicargadora",
      "Otro servicio",
    ],
  },
  contact: {
    whatsapp: "5492994569122",
    whatsappLabel: "(299) 456-9122",
    phones: ["(299) 456-9122", "(299) 504-7058"],
    email: "logistica@santoianni.com.ar",
    facebook: "https://www.facebook.com/profile.php?id=61585674727658",
    hours: "Guardia 24 h · lunes a domingo",
    guard: true,
  },
  footer: { line: "Transporte, izaje y alquiler de equipos para oil & gas." },
}
