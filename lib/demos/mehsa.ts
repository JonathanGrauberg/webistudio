import type { DemoIndustrial } from "./types"

// MEHSA (Comodoro Rivadavia, Golfo San Jorge). Todos los datos salen de su web mehsa.com.ar (dic 2026):
// desde 1979, casi 500 personas, servicio 24 h todo el año, bases en Comodoro, Cañadón Seco y
// Las Heras, servicios de cargas sólidas, líquidas, vacío, ultra vacío y pileta decantadora,
// limpieza de piletas y volquetes, teléfonos y mail. Sus fotos son banners finitos con textos
// encima: no sirven, van espacios para fotos. Gris grafito del logo con naranja de señalización.
// No inventamos capacidades de equipos, clientes ni certificaciones.
export const mehsa: DemoIndustrial = {
  slug: "mehsa",
  variant: "industrial",
  business: "MEHSA",
  brand: "MEHSA",
  brandSub: "Logística petrolera",
  metaTitle: "MEHSA · Logística petrolera en el Golfo San Jorge",
  metaDescription:
    "Cargas líquidas y sólidas, equipos de vacío y ultra vacío, piletas decantadoras y volquetes para la industria petrolera. Bases en Comodoro Rivadavia, Cañadón Seco y Las Heras. Servicio 24 h.",
  theme: {
    bg: "#eef0f1",
    surface: "#dfe3e5",
    ink: "#16191c",
    muted: "#5a6268",
    accent: "#f26b1d",
    onAccent: "#16191c",
    dark: "#1b1f23",
    onDark: "#e8ebed",
  },
  hero: {
    eyebrow: "Logística petrolera · Golfo San Jorge",
    title: ["Fluidos y cargas,", "a tiempo en el pozo."],
    intro:
      "Abastecemos de agua a los equipos, movemos cargas sólidas y líquidas y operamos vacío, ultra vacío y piletas decantadoras. En la Patagonia desde 1979, las 24 horas, todo el año.",
    stats: [
      { value: "1979", label: "en la Patagonia desde" },
      { value: 500, prefix: "≈", label: "personas en el equipo" },
      { value: 24, suffix: " h", label: "los 365 días del año" },
    ],
    art: "tanker",
    artCaption: ["Base Comodoro Rivadavia", "45°52′S · 67°30′O"],
  },
  nav: { fleet: "Equipos", bases: "Bases" },
  ticker: [
    "Cargas líquidas",
    "Agua de purga",
    "Agua dulce",
    "Cargas sólidas",
    "Vacío",
    "Ultra vacío",
    "Pileta decantadora",
    "Limpieza de piletas",
    "Volquetes",
    "Unidades modulares",
  ],
  servicesTitle: {
    eyebrow: "01 — Servicios",
    title: "Lo que el equipo necesita,",
    em: "donde lo necesita.",
    note: "Garantizamos el flujo de equipos, materiales y fluidos con el cuidado que pide cada operación, en el lugar y el momento justos.",
  },
  services: [
    {
      id: "liquidas",
      name: "Cargas líquidas",
      icon: "droplets",
      text: "Abastecimiento a los equipos desde los pozos de agua de purga y agua dulce.",
      items: ["Agua de purga", "Agua dulce", "Abastecimiento a equipos", "Transporte de fluidos"],
    },
    {
      id: "solidas",
      name: "Cargas sólidas",
      icon: "truck",
      text: "Coordinación, gestión de documentos e interacción con almacenes en cada traslado.",
      items: ["Coordinación de cargas", "Gestión de documentación", "Interacción con almacenes", "Materiales y equipos"],
    },
    {
      id: "vacio",
      name: "Vacío y ultra vacío",
      icon: "gauge",
      text: "Equipos de succión para fluidos y residuos en locación.",
      items: ["Servicio de vacío", "Servicio de ultra vacío", "Operación en locación", "Guardia 24 h"],
    },
    {
      id: "piletas",
      name: "Piletas",
      icon: "waves",
      text: "Pileta decantadora, limpieza de piletas y volquetes.",
      items: ["Pileta decantadora", "Limpieza de piletas", "Servicio de volquetes", "Unidades modulares"],
    },
  ],
  fleetTitle: {
    eyebrow: "02 — Equipos",
    title: "Unidades propias,",
    em: "listas para salir.",
    note: "Cada unidad con sus fotos, capacidades y documentación: lo primero que mira un jefe de compras.",
  },
  fleet: [
    { name: "Camiones cisterna", text: "Agua de purga y agua dulce para los equipos.", photo: { label: "Camión cisterna en locación" } },
    { name: "Equipos de vacío", text: "Succión de fluidos en locación.", photo: { label: "Camión de vacío trabajando" } },
    { name: "Ultra vacío", text: "Para fluidos y sólidos de mayor densidad.", photo: { label: "Equipo de ultra vacío" } },
    { name: "Piletas decantadoras", text: "Separación de sólidos en locación.", photo: { label: "Pileta decantadora" } },
    { name: "Volquetes", text: "Retiro y traslado de residuos sólidos.", photo: { label: "Volquete en base o locación" } },
    { name: "Unidades modulares", text: "Se desplazan a cada locación según la operación.", photo: { label: "Unidad modular en campo" } },
  ],
  basesTitle: {
    eyebrow: "03 — Bases",
    title: "Tres bases en el golfo,",
    em: "cerca de cada locación.",
    note: "Comodoro Rivadavia, Cañadón Seco y Las Heras, más unidades modulares que se mueven a donde está la operación.",
  },
  bases: [
    {
      id: "comodoro",
      name: "Base Comodoro Rivadavia",
      address: "Tirso López 750, Barrio Industrial",
      city: "Comodoro Rivadavia, Chubut",
      mapQuery: "Tirso López 750, Comodoro Rivadavia, Chubut, Argentina",
      tag: "Central",
    },
    {
      id: "canadon",
      name: "Base Cañadón Seco",
      address: "Vizcaheras s/n",
      city: "Cañadón Seco, Santa Cruz",
      mapQuery: "Cañadón Seco, Santa Cruz, Argentina",
      tag: "Operativa",
    },
    {
      id: "lasheras",
      name: "Base Las Heras",
      address: "Barrio Industrial",
      city: "Las Heras, Santa Cruz",
      mapQuery: "Barrio Industrial, Las Heras, Santa Cruz, Argentina",
      tag: "Operativa",
    },
  ],
  map: {
    kind: "radar",
    center: { name: "Comodoro Rivadavia", lat: -45.864, lon: -67.497 },
    points: [
      { name: "Cañadón Seco", lat: -46.556, lon: -67.618 },
      { name: "Las Heras", lat: -46.543, lon: -68.933 },
    ],
    regions: [
      { name: "CHUBUT", lat: -45.35, lon: -68.45 },
      { name: "SANTA CRUZ", lat: -47.05, lon: -68.3 },
      { name: "GOLFO SAN JORGE", lat: -46.1, lon: -66.95 },
    ],
    // Costa del golfo, simplificada (de Bahía Bustamante a Caleta Olivia y hacia el sur)
    coast: [
      [-44.6, -66.3],
      [-45.13, -66.53],
      [-45.45, -67.0],
      [-45.75, -67.35],
      [-45.86, -67.47],
      [-45.93, -67.56],
      [-46.2, -67.62],
      [-46.44, -67.52],
      [-46.75, -67.25],
      [-47.05, -66.7],
      [-47.4, -66.2],
    ],
  },
  process: {
    eyebrow: "04 — Cómo trabajamos",
    title: "Pedís el servicio.",
    em: "Nosotros lo coordinamos.",
    steps: [
      { title: "Nos llamás", text: "A la base más cercana: qué necesitás, dónde y para cuándo." },
      { title: "Coordinamos", text: "Asignamos unidad y personal desde la base más cercana, con la documentación que pide la operadora." },
      { title: "Llegamos a locación", text: "Operamos con manejo defensivo, controles de alcohol y drogas y foco en la seguridad, de día o de noche." },
    ],
  },
  trust: {
    title: "Trabajamos con firmas nacionales e internacionales",
    text: "Aquí van los logos de las operadoras y empresas con las que trabajan, y sus habilitaciones o certificaciones.",
    slots: ["Logo cliente", "Logo cliente", "Logo cliente", "Logo cliente", "Certificación"],
  },
  quote: {
    eyebrow: "05 — Pedidos",
    title: "Pedí tu servicio",
    em: "con un llamado.",
    note: "Llamá a la base más cercana a tu locación: coordinamos la unidad y el personal en el momento.",
    services: [
      "Cargas líquidas (agua de purga / dulce)",
      "Cargas sólidas",
      "Servicio de vacío",
      "Servicio de ultra vacío",
      "Pileta decantadora",
      "Limpieza de piletas",
      "Volquetes",
      "Otro servicio",
    ],
  },
  contact: {
    phones: ["(0297) 406-7272", "(0297) 448-2824", "(0297) 485-0296", "(0297) 497-4544"],
    // contacto@mehsa.com.ar rebota (la casilla no existe, dic 2026): la cotización se pide por teléfono
    callList: [
      { label: "Base Comodoro Rivadavia", phone: "(0297) 406-7272" },
      { label: "Base Cañadón Seco", phone: "(0297) 485-0296" },
      { label: "Base Las Heras", phone: "(0297) 497-4544" },
    ],
    hours: "Servicio 24 h · todo el año",
    guard: true,
  },
  footer: { line: "Logística petrolera en la Patagonia desde 1979." },
}
