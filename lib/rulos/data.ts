/* Datos y reglas de la demo "Rulos con Estilo".
   Reales (Google y Wonoma, dic. 2026): servicios, precios, descripciones, 10% en efectivo, dirección, horarios y puntaje.
   De ejemplo: duración de cada servicio, clientas, turnos, cobros y el premio del club. */
import { addDays, nowMin, toDate, today } from "@/lib/punto/data"

export const IG = "https://www.instagram.com/rulos.conestilo/"
export const WA = "5493434621704"
export const ADDR = "Soler 1075, planta alta"
export const MAPS = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Rulos con estilo Antonella Retamar, Soler 1075, Paraná, Entre Ríos")
export const PIN = "1234"
export const DEMO_TEL = "3430000000"

export const CATS = ["Corte", "Color", "Iluminación", "Cuidado", "Peinado"] as const
export type Cat = (typeof CATS)[number]
/** from = "desde"; min = duración en minutos; cash = 10% menos en efectivo. */
export type Service = { id: string; cat: Cat; name: string; price: number; from?: boolean; min: number; cash?: boolean; desc: string; ask?: string }
export const SERVICES: Service[] = [
  { id: "primera", cat: "Corte", name: "Corte primera vez + asesoría", price: 95000, min: 120, cash: true, desc: "Un corte pensado para tu rostro y tu estilo, y tu rutina armada: cómo lavarlo, cómo definirlo y qué productos usar. Incluye lavado, finalizado y secado con difusor." },
  { id: "mant", cat: "Corte", name: "Corte de mantenimiento", price: 79000, min: 90, cash: true, desc: "Para quienes se cortaron con Anto en los últimos 6 meses. Incluye lavado, finalizado y secado con difusor." },
  { id: "afro", cat: "Corte", name: "Corte afrorizado", price: 160000, from: true, min: 150, desc: "Volumen y forma para rulos bien cerrados." },
  { id: "flequillo", cat: "Corte", name: "Corte de flequillo", price: 35000, min: 30, desc: "Un retoque para que el flequillo caiga donde tiene que caer." },
  { id: "bano", cat: "Color", name: "Baño de luz", price: 71000, min: 90, cash: true, desc: "Le devuelve la tonalidad a un balayage o a mechas gastadas." },
  { id: "raiz1", cat: "Color", name: "Retoque de raíces, dentro del mes", price: 90000, min: 120, cash: true, desc: "Mantenimiento de raíces dentro del mes." },
  { id: "raiz2", cat: "Color", name: "Retoque de raíces, mes y medio", price: 105000, min: 135, cash: true, desc: "Mantenimiento de raíces dentro del mes y medio." },
  { id: "color", cat: "Color", name: "Coloración completa o cambio de color", price: 120000, from: true, min: 180, desc: "Un color nuevo de raíz a puntas.", ask: "Voy con el pelo limpio y seco. Si no, se cobra el secado." },
  { id: "balayage", cat: "Iluminación", name: "Diseño balayage en rulos", price: 490000, from: true, min: 300, desc: "Rulos iluminados en tres dimensiones, con un efecto natural y con movimiento. Se puede concentrar donde haya más canas o busques más luz." },
  { id: "soft", cat: "Iluminación", name: "Iluminación soft", price: 320000, min: 240, desc: "Reflejos finos desde la raíz, de bajo contraste. Disimula canas sin dejar una línea marcada.", ask: "Mi pelo no tiene tinturas oscuras, alisados ni tratamientos con formol." },
  { id: "focal", cat: "Iluminación", name: "Luz focalizada en rulos", price: 300000, from: true, min: 180, desc: "Luz solo en los rulos y contornos que más te favorecen." },
  { id: "transp", cat: "Iluminación", name: "Transparencias a mano alzada", price: 300000, from: true, min: 180, desc: "Luces suaves pintadas a mano." },
  { id: "hidra", cat: "Cuidado", name: "Hidratación o nutrición", price: 55000, min: 90, cash: true, desc: "Lavado, tratamiento, secado y modelado. Y mientras esperás, un café con algo rico." },
  { id: "lavado", cat: "Cuidado", name: "Lavado y finalización", price: 60000, min: 75, desc: "Lavado relajante y una definición que dura más, ideal para una ocasión especial." },
  { id: "ultimate", cat: "Cuidado", name: "Framesi Morphosis Ultimate Care", price: 120000, from: true, min: 90, cash: true, desc: "Tres pasos para el pelo que pasó por muchos procesos químicos y quedó apagado." },
  { id: "restructure", cat: "Cuidado", name: "Framesi Morphosis Restructure", price: 135000, from: true, min: 105, cash: true, desc: "Reconstrucción en tres pasos para pelo muy dañado, sensibilizado y seco." },
  { id: "peinado", cat: "Peinado", name: "Peinado de rulos", price: 150000, min: 90, cash: true, desc: "Tus rulos, listos para la fiesta." },
]

/** r = ancho del rulo, p = cuánto baja en cada vuelta. */
export const CURLS = [
  { id: "2A", name: "Onda suave", desc: "Una ese floja, que arranca a media altura.", r: 12, p: 150 },
  { id: "2B", name: "Onda marcada", desc: "La ese ya se nota y aparece algo de frizz.", r: 18, p: 124 },
  { id: "2C", name: "Onda con cuerpo", desc: "Ondas desde la raíz, con algún rulo suelto.", r: 24, p: 102 },
  { id: "3A", name: "Rulo abierto", desc: "Espirales grandes, del ancho de una tiza gruesa.", r: 44, p: 74 },
  { id: "3B", name: "Rulo definido", desc: "Espirales con resorte, del ancho de un marcador.", r: 37, p: 52 },
  { id: "3C", name: "Rulo cerrado", desc: "Tirabuzones apretados, del ancho de un lápiz.", r: 28, p: 37 },
  { id: "4A", name: "Espiral chico", desc: "Resortes bien chiquitos, con mucho volumen.", r: 20, p: 26 },
  { id: "4B", name: "Zigzag", desc: "Dobla en ángulos en lugar de enrularse.", r: 14, p: 20 },
  { id: "4C", name: "Afro", desc: "El más compacto: se encoge mucho al secarse.", r: 10, p: 15 },
] as const

export type Client = { id: string; name: string; phone: string; curl: string; formula: string; note: string; visits: number }
export type Booking = { id: string; date: string; time: number; min: number; service: string; name: string; phone: string; clientId?: string; curl?: string; note?: string; web?: boolean; isNew?: boolean }
export const PAYS = ["Efectivo", "Transferencia", "Tarjeta"] as const
export type Pay = (typeof PAYS)[number]
export type Job = { id: string; date: string; service: string; clientId?: string; name: string; total: number; pay: Pay }
export type Hours = ([number, number] | null)[]
export type State = {
  logged: boolean
  services: Service[]
  /** hours[0] = domingo, en minutos desde las 00:00. */
  hours: Hours
  deposit: number
  club: { goal: number; prize: string }
  clients: Client[]
  bookings: Booking[]
  jobs: Job[]
  seeded: string[]
}

export const servOf = (S: State, id: string) => S.services.find((s) => s.id === id) ?? S.services[0]
export const dur = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`)
export const stamps = (visits: number, goal: number) => (visits === 0 ? 0 : ((visits - 1) % goal) + 1)

export const isFree = (S: State, date: string, t: number, min: number, except?: string) =>
  !S.bookings.some((b) => b.id !== except && b.date === date && t < b.time + b.min && b.time < t + min)
/** Feriados en los que no se trabaja: no se puede reservar. */
const CLOSED = ["01-01", "05-01", "12-25"]
export const hoursOf = (S: State, date: string) => (CLOSED.includes(date.slice(5)) ? null : S.hours[toDate(date).getDay()])
/** Horarios de inicio donde el servicio entra completo, cada media hora. */
export function slots(S: State, date: string, min: number, except?: string): number[] {
  const h = hoursOf(S, date)
  if (!h) return []
  const out: number[] = []
  for (let t = h[0]; t + min <= h[1]; t += 30) if ((date !== today() || t > nowMin()) && isFree(S, date, t, min, except)) out.push(t)
  return out
}

/* ---------- Datos de ejemplo ---------- */
function rng(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const FN = ["Camila", "Lucía", "Milagros", "Florencia", "Agustina", "Valentina", "Rocío", "Julieta", "Belén", "Carolina", "Daniela", "Micaela"]
const LN = ["Sosa", "Ferreyra", "Romero", "Acosta", "Benítez", "Medina", "Godoy", "Ríos", "Vera", "Luna", "Cabrera", "Molina"]
const NOTES = ["Prefiere secado con poco calor.", "Toma el café sin azúcar.", "Cuero cabelludo sensible.", "Se lo está dejando largo.", ""]
const CLIENTS: Client[] = Array.from({ length: 24 }, (_, i) => ({
  id: "c" + i,
  name: `${FN[i % 12]} ${LN[(i * 5 + (i > 11 ? 2 : 0)) % 12]}`,
  phone: i === 0 ? DEMO_TEL : "",
  curl: CURLS[(i * 4 + 4) % 9].id,
  formula: i % 3 === 0 ? "7.1 + 7.3, 20 vol, 35 min" : "",
  note: NOTES[i % 5],
  visits: i === 0 ? 5 : 1 + ((i * 5) % 9),
}))
const MIX = ["primera", "mant", "mant", "hidra", "bano", "raiz1", "primera", "lavado", "flequillo", "focal", "mant", "soft"]
const BACK = 27
const AHEAD = 20

function seedDay(S: State, date: string, off: number) {
  const r = rng([...date].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261))
  S.seeded.push(date)
  const h = hoursOf(S, date)
  if (!h) return
  for (let t = h[0]; t < h[1] - 30; ) {
    const at = Math.floor(r() * 24)
    const c = S.clients.slice(at).concat(S.clients.slice(0, at)).find((x) => !S.bookings.some((b) => b.date === date && b.clientId === x.id))
    let s = servOf(S, MIX[Math.floor(r() * MIX.length)])
    if (s.id === "primera" && c && c.visits > 1) s = servOf(S, "mant")
    if (t + s.min > h[1] || r() > (off <= 1 ? 0.85 : 0.6 - off * 0.026)) {
      t += 30
      continue
    }
    if (off < 0 || (off === 0 && t + s.min <= nowMin())) {
      const pay = PAYS[Math.floor(r() * 3)]
      S.jobs.push({ id: `j${date}${t}`, date, service: s.id, clientId: c?.id, name: c?.name ?? "Sin ficha", total: s.price * (s.cash && pay === "Efectivo" ? 0.9 : 1), pay })
    } else if (isFree(S, date, t, s.min)) S.bookings.push({ id: `s${date}${t}`, date, time: t, min: s.min, service: s.id, name: c?.name ?? "Camila", phone: "", clientId: c?.id, curl: c?.curl, web: r() < 0.6 })
    t += Math.ceil(s.min / 30) * 30
  }
}
/** Completa los días que falten: la agenda sigue viva sin perder lo que se cargó. */
export function topUp(S: State): State {
  const N = { ...S, bookings: [...S.bookings], jobs: [...S.jobs], seeded: [...S.seeded] }
  for (let i = -BACK; i <= AHEAD; i++) {
    const d = addDays(today(), i)
    if (!N.seeded.includes(d)) seedDay(N, d, i)
  }
  return N
}
export const fresh = (): State =>
  topUp({
    logged: false,
    services: SERVICES.map((s) => ({ ...s })),
    hours: [null, null, [510, 870], [510, 870], [510, 870], [840, 1200], [540, 900]],
    deposit: 0,
    club: { goal: 6, prize: "Una nutrición de regalo" },
    clients: CLIENTS.map((c) => ({ ...c })),
    bookings: [],
    jobs: [],
    seeded: [],
  })
