/* Datos y reglas de la demo "Punto Stylo".
   Reales: nombre, direcciones, precio de corte y barba, y la promo de la tarjeta.
   De ejemplo: peluqueros, clientes, turnos, horarios y cobros. */

export const IG = "https://www.instagram.com/puntostylo/"

export type Branch = { id: string; name: string; addr: string }
export const BRANCHES: Branch[] = [
  { id: "lapaz", name: "La Paz", addr: "La Paz 382" },
  { id: "ramirez", name: "Ramírez", addr: "Av. Ramírez 5374" },
  { id: "larralde", name: "Larralde", addr: "Crisólogo Larralde 714" },
]
export const branchById = (id: string) => BRANCHES.find((b) => b.id === id) ?? BRANCHES[0]

export type Barber = { id: string; name: string; branch: string; pin: string }
/** price null = precio a definir: se escribe al cobrar. web = se puede elegir al reservar. */
export type Service = { id: string; name: string; price: number | null; web: boolean }
/** Horas en minutos desde las 00:00. days[0] = domingo. */
export type Sched = { days: boolean[]; from: number; to: number; pause: boolean; pf: number; pt: number; step: number }
export type Client = { id: string; name: string; dni: string; phone: string; cuts: number }
export type Booking = { id: string; date: string; time: number; branch: string; barber: string; services: string[]; name: string; phone: string; clientId?: string; web?: boolean; isNew?: boolean }
export const PAYS = ["Efectivo", "Transferencia", "Tarjeta"] as const
export type Pay = (typeof PAYS)[number]
export type Job = { id: string; date: string; time: number; branch: string; barber: string; services: string[]; clientId?: string; name: string; total: number; off: number; pay: Pay }

export type DemoState = {
  user: string | null
  barbers: Barber[]
  services: Service[]
  sched: Record<string, Sched>
  clients: Client[]
  bookings: Booking[]
  jobs: Job[]
  /** Días que ya tienen datos de ejemplo, para no repetirlos al volver otro día. */
  seeded: string[]
}
export const OWNER = "dueno"
export const OWNER_PASS = "punto"

/* ---------- Fechas y formato ---------- */
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
export const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (s: string, n: number) => {
  const d = toDate(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}
export const today = () => ymd(new Date())
export const nowMin = () => new Date().getHours() * 60 + new Date().getMinutes()
export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
export const DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const DOWL = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const MON = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
export const dayLabel = (s: string) => (s === today() ? "Hoy" : s === addDays(today(), 1) ? "Mañana" : DOW[toDate(s).getDay()])
export const longDay = (s: string) => {
  const d = toDate(s)
  return `${DOWL[d.getDay()]} ${d.getDate()} de ${MON[d.getMonth()]}`
}
export const money = (n: number) => "$ " + Math.round(n).toLocaleString("es-AR")
export const uid = () => Math.random().toString(36).slice(2, 10)
export const digits = (s: string) => s.replace(/\D/g, "")

/* ---------- Tarjeta: 5º corte al 50 %, 10º gratis ---------- */
export const CARD = 10
/** Sellos a la vista: al completar los 10 la tarjeta queda llena hasta el próximo corte. */
export const stampsOf = (cuts: number) => (cuts === 0 ? 0 : ((cuts - 1) % CARD) + 1)
/** Descuento (0 a 1) que corresponde al corte número n. */
export const offOf = (n: number) => (n % CARD === 0 ? 1 : n % CARD === 5 ? 0.5 : 0)
export function nextPrize(cuts: number) {
  const s = cuts % CARD
  if (s === 4) return "Tu próximo corte tiene 50% de descuento"
  if (s === 9) return "Tu próximo corte es gratis"
  return s < 4 ? `Te faltan ${4 - s} ${4 - s === 1 ? "corte" : "cortes"} para llegar al del 50%` : `Te faltan ${9 - s} ${9 - s === 1 ? "corte" : "cortes"} para llegar al gratis`
}
/** El link lleva el nombre de pila y los sellos (nunca el DNI): así abre en cualquier celular. */
export function cardCode(c: Pick<Client, "name" | "cuts">) {
  const raw = encodeURIComponent(`${c.name.split(" ")[0]}|${c.cuts}`)
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}
export function readCode(code: string): { name: string; cuts: number } | null {
  try {
    const [name, cuts] = decodeURIComponent(atob(code.replace(/-/g, "+").replace(/_/g, "/"))).split("|")
    const n = Number(cuts)
    return name && Number.isInteger(n) && n >= 0 && n < 10000 ? { name: name.slice(0, 24), cuts: n } : null
  } catch {
    return null
  }
}

/* ---------- Turnera ---------- */
export function slotsFor(sc: Sched, date: string): number[] {
  if (!sc.days[toDate(date).getDay()]) return []
  const out: number[] = []
  for (let t = sc.from; t + sc.step <= sc.to; t += sc.step) {
    if (sc.pause && t < sc.pt && t + sc.step > sc.pf) continue
    out.push(t)
  }
  return out
}
export const isPast = (date: string, t: number) => date < today() || (date === today() && t <= nowMin())
export const busy = (S: DemoState, barber: string, date: string, t: number, step: number, except?: string) =>
  S.bookings.some((b) => b.id !== except && b.barber === barber && b.date === date && Math.abs(b.time - t) < step)
export const freeBarbers = (S: DemoState, branch: string, date: string, t: number) =>
  S.barbers.filter((b) => b.branch === branch && !busy(S, b.id, date, t, S.sched[branch].step))

export const barberName = (S: DemoState, id: string) => (id === OWNER ? "Ross" : S.barbers.find((b) => b.id === id)?.name ?? "Ya no está")
export const servNames = (S: DemoState, ids: string[]) => ids.map((i) => S.services.find((s) => s.id === i)?.name ?? i).join(" + ")

/* ---------- Datos de ejemplo ---------- */
function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const hash = (s: string) => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
const FN = ["Martín", "Lautaro", "Diego", "Bruno", "Sergio", "Franco", "Pablo", "Agustín", "Facundo", "Nahuel", "Nicolás", "Ramiro", "Gonzalo", "Iván", "Hernán", "Joaquín", "Matías", "Ezequiel", "Esteban", "Valentín"]
const LN = ["Sosa", "Gómez", "Ferreyra", "López", "Martínez", "Pérez", "García", "Sánchez", "Romero", "Acosta", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Benítez", "Medina", "Herrera", "Suárez", "Aguirre"]
const personName = (r: () => number) => `${FN[Math.floor(r() * FN.length)]} ${LN[Math.floor(r() * LN.length)]}`

export const DEMO_DNI = "30111222"
const CLIENTS: Client[] = Array.from({ length: 40 }, (_, i) => ({
  id: "c" + i,
  name: `${FN[i % 20]} ${LN[(i * 7 + (i >= 20 ? 3 : 0)) % 20]}`,
  dni: i === 0 ? DEMO_DNI : String(28000000 + ((i * 418273) % 17000000)),
  phone: "",
  // Los dos primeros están a un corte de cada premio, para poder mostrarlo
  cuts: i === 0 ? 4 : i === 1 ? 9 : 1 + ((i * 7) % 13),
}))

const BACK = 27
const AHEAD = 13

function seedDay(S: DemoState, date: string, offset: number, withClients: boolean): void {
  const r = rng(hash(date))
  const now = nowMin()
  const pool = !withClients ? [] : offset >= 0 ? CLIENTS.slice(offset * 6, offset * 6 + 6) : CLIENTS.filter((_, i) => 1 + (i % BACK) === -offset)
  for (const b of S.barbers) {
    const sc = S.sched[b.branch]
    for (const t of slotsFor(sc, date)) {
      const p = offset <= 0 ? 0.5 : Math.max(0.08, 0.42 - offset * 0.05)
      if (r() > p) continue
      const c = r() < 0.5 ? pool.shift() : undefined
      const x = r()
      const services = c || x < 0.55 ? ["corte"] : x < 0.85 ? ["corte", "barba"] : ["barba"]
      const name = c?.name ?? personName(r)
      const done = offset < 0 || (offset === 0 && t + sc.step <= now)
      if (!done) {
        S.bookings.push({ id: `s${date}${b.id}${t}`, date, time: t, branch: b.branch, barber: b.id, services, name, phone: "", clientId: c?.id, web: r() < 0.6 })
        continue
      }
      // Hoy los clientes con tarjeta quedan para los turnos que faltan
      if (c && offset === 0) pool.push(c)
      const cl = offset < 0 ? c : undefined
      const gross = services.reduce((s, i) => s + (S.services.find((z) => z.id === i)?.price ?? 0), 0)
      const off = cl ? offOf(cl.cuts) * (S.services[0].price ?? 0) : 0
      S.jobs.push({ id: `j${date}${b.id}${t}`, date, time: t, branch: b.branch, barber: b.id, services, clientId: cl?.id, name: cl?.name ?? "Sin tarjeta", total: gross - off, off, pay: PAYS[r() < 0.45 ? 0 : r() < 0.75 ? 1 : 2] })
    }
  }
  S.seeded.push(date)
}

/** Completa los días que falten: si alguien vuelve mañana, la agenda sigue viva y no pierde lo que cargó. */
export function topUp(S: DemoState, first = false): DemoState {
  const N: DemoState = { ...S, bookings: [...S.bookings], jobs: [...S.jobs], seeded: [...S.seeded] }
  const t = today()
  for (let i = -BACK; i <= AHEAD; i++) {
    const d = addDays(t, i)
    if (!N.seeded.includes(d)) seedDay(N, d, i, first)
  }
  return N
}

export function freshState(): DemoState {
  const base: Sched = { days: [false, true, true, true, true, true, true], from: 540, to: 1200, pause: true, pf: 780, pt: 960, step: 40 }
  return topUp(
    {
      user: null,
      barbers: [
        { id: "nico", name: "Nico", branch: "lapaz", pin: "1111" },
        { id: "fran", name: "Fran", branch: "lapaz", pin: "2222" },
        { id: "tomi", name: "Tomi", branch: "ramirez", pin: "3333" },
        { id: "lucho", name: "Lucho", branch: "ramirez", pin: "4444" },
        { id: "santi", name: "Santi", branch: "larralde", pin: "5555" },
        { id: "mica", name: "Mica", branch: "larralde", pin: "6666" },
      ],
      services: [
        { id: "corte", name: "Corte", price: 20500, web: true },
        { id: "barba", name: "Barba", price: 16000, web: true },
        { id: "diseno", name: "Diseño", price: null, web: true },
        { id: "femenina", name: "Peluquería femenina", price: null, web: true },
        { id: "lavado", name: "Lavado", price: null, web: false },
        { id: "producto", name: "Producto", price: null, web: false },
      ],
      sched: Object.fromEntries(BRANCHES.map((b) => [b.id, { ...base, days: [...base.days] }])),
      clients: CLIENTS.map((c) => ({ ...c })),
      bookings: [],
      jobs: [],
      seeded: [],
    },
    true,
  )
}
