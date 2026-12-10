import type { DemoFurniture } from "./types"

// ILD Muebles (Paraná y Junín de los Andes). Datos de su Instagram @ild_muebles, dic 2026:
// nombre, sedes, bio ("diseñamos y fabricamos muebles modernos y a medida… hogar o local"),
// destacadas (cocinas, vestidores, living), ~8.2 mil seguidores y WhatsApp.
// Colores sacados de su logo: fondo carbón, piedra gris cálida y dorado cepillado.
// Fotos: de su Instagram (las pasó Jonathan). Vestidores y locales todavía sin foto.
// El proceso (medir, diseñar, fabricar, instalar) es propuesta: validarlo con ellos.
export const ild: DemoFurniture = {
  slug: "ild",
  variant: "atelier",
  business: "ILD Muebles",
  brand: "ILD Muebles",
  metaTitle: "ILD Muebles · Muebles a medida en Paraná y la Patagonia",
  metaDescription:
    "Diseñamos y fabricamos muebles modernos a medida: cocinas, vestidores, living y locales. En Paraná y Junín de los Andes. Pedí tu presupuesto.",
  theme: {
    bg: "#171813",
    surface: "#202119",
    ink: "#efece4",
    muted: "#a59d8e",
    stone: "#958b7a",
    gold: "#d4a53f",
  },
  hero: {
    eyebrow: "Muebles a medida · Paraná y Patagonia",
    title: ["Diseñamos el mueble.", "Transformamos tu espacio."],
    intro:
      "Diseñamos y fabricamos muebles modernos a medida para tu hogar o tu local: cocinas, vestidores y living pensados para el lugar exacto donde van.",
  },
  rooms: [
    { id: "cocinas", name: "Cocinas", text: "Bajo mesadas, alacenas, islas y columnas de guardado.", photo: { label: "Cocina con barra desayunadora", src: "/demo/ild/cocina-barra.webp" } },
    { id: "vestidores", name: "Vestidores", text: "Placares y vestidores con cada espacio pensado.", photo: { label: "Vestidor" } },
    { id: "living", name: "Living", text: "Racks, bibliotecas y muebles de TV.", photo: { label: "Living con panel de TV y rack flotante", src: "/demo/ild/living-rack.webp" } },
    { id: "locales", name: "Locales", text: "Mostradores, exhibidores y equipamiento comercial.", photo: { label: "Local equipado" } },
  ],
  process: {
    eyebrow: "02 — Del plano al mueble",
    title: "Cada medida,",
    em: "a tu medida.",
    steps: [
      { title: "Nos contás tu idea", text: "Por WhatsApp o en persona: qué ambiente, qué estilo, qué necesitás guardar." },
      { title: "Medimos y diseñamos", text: "Tomamos las medidas en tu casa y te mostramos el diseño antes de fabricar." },
      { title: "Fabricamos", text: "Producción propia, con materiales y terminaciones que elegís vos." },
      { title: "Instalamos", text: "Llegamos, armamos y lo dejamos listo para usar." },
    ],
  },
  works: {
    eyebrow: "03 — Trabajos",
    title: "Proyectos",
    em: "terminados.",
    items: [
      { label: "Cocina negra con isla y pared de listones", src: "/demo/ild/cocina-negra.webp" },
      { label: "Cocina blanca con estantes de madera", src: "/demo/ild/cocina-blanca-detalle.webp" },
      { label: "Cocina en U con alacenas de madera", src: "/demo/ild/cocina-en-u.webp" },
      { label: "Cocina con barra desayunadora", src: "/demo/ild/cocina-barra.webp" },
      { label: "Cocina con isla y revestimiento de madera", src: "/demo/ild/cocina-isla.webp" },
      { label: "Living con panel de TV y rack flotante", src: "/demo/ild/living-rack.webp" },
    ],
  },
  places: {
    eyebrow: "04 — Dónde estamos",
    title: "Del Litoral",
    em: "a la Patagonia.",
    items: [
      { city: "Paraná", region: "Entre Ríos", text: "Atención, diseño y medición en Paraná y alrededores." },
      { city: "Junín de los Andes", region: "Neuquén · Patagonia", text: "Atención y proyectos en la zona cordillerana." },
    ],
  },
  budget: {
    eyebrow: "05 — Presupuesto",
    title: "Contanos",
    em: "tu proyecto.",
    note: "Completá estos datos y te llega el pedido armado a nuestro WhatsApp. Te respondemos con los próximos pasos.",
    rooms: ["Cocina", "Vestidor / placard", "Living", "Baño", "Dormitorio", "Local comercial", "Otro"],
    cities: ["Paraná", "Patagonia"],
  },
  instagram: { handle: "@ild_muebles", url: "https://www.instagram.com/ild_muebles/", followersLabel: "+8 mil personas" },
  contact: { whatsapp: "5493434064192", whatsappLabel: "(343) 406-4192" },
  footer: { line: "Muebles modernos y a medida para tu hogar o tu local." },
}
