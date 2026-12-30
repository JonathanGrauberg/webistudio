/* Sistema de gestión del club: entidades, estado de la demo y REGLAS DE NEGOCIO.
   Este archivo no usa React ni el navegador: las funciones de abajo (alertas, citación,
   altas, etc.) se llevan tal cual al backend cuando el sistema pase a producción. */

import {
  CATS, COACH_CATS, CUOTA, FN, LN, ME, PLAYERS, TRAIN_DATES, TUT,
  byCat, hash, rng, type Override, type Player,
} from "./data"
import {
  SEED_AGENDA, SEED_HORAS, SEED_LESIONES, SEED_MOVS, SEED_RECIBOS, SEED_TURNOS, TARIFAS_2026, TIPOS_CUOTA,
  esNuevo, fichaDe, lesionActiva, tarifaCat,
  type Evento, type FichaJ, type HoraExtra, type Lesion, type Mov, type Recibo, type Tarifas, type Turno,
} from "./gestion"
import { CONFIG } from "./config"

/* ---------- Roles y navegación ---------- */
export type Role = "presidencia" | "admin" | "coord" | "coach" | "jugador"
export type Mark = "P" | "A" | "T"

export const NAV: Record<Role, [string, string][]> = {
  presidencia: [["inicio", "Tablero"], ["categorias", "Categorías"], ["cajas", "Cajas"], ["recibos", "Recibos"], ["padron", "Padrón"], ["cuotas", "Cuotas"], ["agenda", "Agenda"], ["canchas", "Canchas"], ["horas", "Horas profes"], ["convenios", "Convenios"], ["noticias", "Noticias"]],
  admin: [["inicio", "Métricas"], ["avisos", "Notificaciones"], ["inscriptos", "Inscriptos"], ["jugadores", "Jugadores"], ["padron", "Padrón"], ["cuotas", "Cuotas y deudores"], ["recibos", "Recibos"], ["cajas", "Cajas"], ["indumentaria", "Indumentaria"], ["referidos", "Bonificaciones"], ["base", "Base de datos"], ["asistencia", "Asistencia"], ["agenda", "Agenda"], ["palabra", "Palabra del jugador"], ["noticias", "Noticias"]],
  coord: [["inicio", "Supervisión"], ["categorias", "Categorías"], ["jugadores", "Jugadores"], ["planificaciones", "Planificaciones"], ["agenda", "Agenda"], ["canchas", "Canchas"], ["horas", "Horas profes"], ["autorizaciones", "Autorizaciones"], ["evaluacion", "Evaluar entrenadores"]],
  coach: [["inicio", "Mis categorías"], ["jugadores", "Jugadores"], ["asistencia", "Asistencia"], ["planificaciones", "Planificaciones"], ["partidos", "Partidos y citación"], ["agenda", "Agenda"], ["canchas", "Canchas"], ["horas", "Mis horas"]],
  jugador: [["inicio", "Mi perfil"], ["avisos", "Notificaciones"], ["indumentaria", "Indumentaria"], ["encuesta", "Palabra del jugador"]],
}
export const ROLE_NAME: Record<Role, [string, string]> = {
  presidencia: ["Presidencia", "Comisión directiva"],
  admin: ["Administración", "Secretaría del club"],
  coord: ["Coordinación", "Lic. Andrés Paz"],
  coach: ["Entrenador", "Prof. Diego Medina · Cat. 2013 y 2014"],
  jugador: ["Familia / Jugador", ME.name + " · Cat. " + ME.cat],
}

/* ---------- Entidades ---------- */
export type News = { id: string; title: string; body: string; tag: string; date: string; img?: string }
export type Ficha = { id: string; cat: number; comp: string; rival: string; day: string; time: string; local: boolean; res: { gf: number; gc: number } | null; conv: string[]
  /** Torneo competitivo: se guarda la posición final. Faltas: convocados que no fueron. */
  pos?: string; faltas?: Record<string, "aviso" | "sin"> }
export type Estado = "Pendiente" | "Listo" | "Entregado"
export type Parte = { n: string; e: Estado }
export type Order = { id: string; item: string; size: string; who: string; cat: number; fecha: string; estado: Estado; price: number; paid: number; partes?: Parte[] }
export type PlanFile = { id: string; cat: number; week: string; name: string; by: string; devolucion?: string }
export type Auth = "pend" | "ok" | "no"
export type Bono = { id: string; tipo: "familiar" | "beca" | "especial"; pct: number; motivo: string; hasta?: string }
export type Cfg = { recargo: number; refPct: number; becaPct: number; becaMeses: number; mail: string }
export const CFG: Cfg = { recargo: 10, refPct: 10, becaPct: 100, becaMeses: 12, mail: "administracion@arkosfutbolclub.com.ar" }
export type Survey = { club: number; entren: number; instal: number; coment: string }

export const COMPETENCIAS = ["Liga Paranaense", "Copa Promesas", "Torneo EFA", "Torneo competitivo"]
export const COACHES = [
  { id: "c1", name: "Prof. Lucas Ferreyra", cats: [2011, 2012] },
  { id: "c2", name: "Prof. Diego Medina", cats: [2013, 2014] },
  { id: "c3", name: "Prof. Marcos Aguirre", cats: [2015, 2016] },
  { id: "c4", name: "Prof. Pablo Ibarra", cats: [2017] },
  { id: "c5", name: "Prof. Nicolás Roldán", cats: [2018, 2019] },
]
export const INSCRIPCION = 45000

/* ---------- Estado de la demo (se guarda en el navegador) ---------- */
export type DemoState = {
  ov: Record<string, Override>
  /** Pagos de la sesión por jugador (monto acumulado: admite pagos parciales). */
  pay: Record<string, { medio: string; n: string; monto: number; ref?: number }>
  att: Record<string, Record<string, Mark>>
  role: Role | null
  attCat: number
  attDate: string
  torCat: number
  plan: Record<string, { tpl: string; obs: string }>
  news: News[]
  alta: Record<string, string>
  orders: Order[]
  fichas: Ficha[]
  auth: Record<string, Auth>
  coachEval: Record<string, number>
  planFiles: PlanFile[]
  conv: Record<string, string>
  catOff: Record<string, boolean>
  survey: Survey | null
  /** Bonificaciones fijas cargadas a mano (si no hay entrada, se usa la de la ficha). */
  bonos: Record<string, Bono[]>
  /** Referidos cuyo descuento (por única vez) ya se aplicó. */
  refUsado: Record<string, number>
  cfg: Cfg
  conceptos: string[]
  /** Jugador con el que se abre el formulario de cobro. */
  pre: string | null
  /** Notificaciones leídas. */
  leidas: string[]
  /** Demo: día del mes simulado para ver los estados de la cuota. */
  dia: number | null
  /** Demo: ver la cuenta de la familia bloqueada por mora. */
  simMora: boolean
  /** Fotos de perfil por id de jugador. */
  fotos: Record<string, string>
  /** Pasos de "completá tu perfil" que hizo la familia. */
  perfil: Record<string, { email?: string; dni?: string; direccion?: string }>
  /** Preguntas de "Palabra del jugador", editables por Administración. */
  preguntas: string[]
  vote: string | null
  /** Inscripciones nuevas desde el formulario de la web. */
  insc: Inscripto[]
  /** Referidos: false = el referente NO pagó la cuota entre el día 1 y el 10 (pierde el descuento del mes). */
  refOk: Record<string, boolean>
  nuevos: Player[]
  fj: Record<string, FichaJ>
  tarifas: Tarifas
  movs: Mov[]
  recibos: Recibo[]
  lesiones: Lesion[]
  agenda: Evento[]
  turnos: Turno[]
  horas: HoraExtra[]
  stock: Record<string, number>
  precios: Record<string, number>
}
export const PREGUNTAS = [
  "¿Cómo te sentiste en el club este año?",
  "¿Cómo evaluás a los entrenadores?",
  "¿Cómo ves las instalaciones y la organización?",
  "¿Quién fue el mejor compañero de tu categoría?",
  "Algo que quieras contarnos",
]
/** Partidos de la temporada de cada categoría (para "convocado 8 de 14"). */
export const PARTIDOS_TEMPORADA = 14
export const freshState = (): DemoState => ({
  ov: {}, pay: {}, att: {}, role: null, attCat: 2013, attDate: TRAIN_DATES[0], torCat: 2013, plan: {},
  news: [], alta: {}, orders: SEED_ORDERS(), fichas: SEED_FICHAS(), auth: SEED_AUTH(), coachEval: {}, planFiles: SEED_PLANS(),
  conv: {}, catOff: {}, survey: null, vote: null, fotos: {}, perfil: {}, preguntas: PREGUNTAS, bonos: {}, refUsado: {}, cfg: CFG, conceptos: [], pre: null, leidas: [], dia: null, simMora: false, insc: [], refOk: {},
  nuevos: [], fj: {}, tarifas: TARIFAS_2026, movs: SEED_MOVS(), recibos: SEED_RECIBOS(), lesiones: SEED_LESIONES(),
  agenda: SEED_AGENDA(), turnos: SEED_TURNOS(), horas: SEED_HORAS(), stock: {}, precios: {},
})

/* ---------- Datos de ejemplo ---------- */
export const NEWS_SEED: News[] = [
  { id: "n1", title: "Abren las inscripciones 2027", body: "Del 1 de febrero al 15 de marzo recibimos a los nuevos jugadores de las categorías 2011 a 2019. Hay prueba de ubicación el primer sábado de febrero en el predio.", tag: "Inscripciones", date: "12 dic 2026" },
  { id: "n2", title: "Se viene el Torneo Grandeza 2027", body: "Del 22 al 25 de mayo de 2027 recibimos a los clubes invitados en nuestro complejo. Pronto publicamos categorías y fixture.", tag: "Torneo", date: "9 dic 2026" },
  { id: "n3", title: "Nueva indumentaria oficial", body: "Ya está el catálogo de camisetas, buzos y camperas. Podés hacer el pedido desde el sistema y retirarlo en la secretaría.", tag: "Club", date: "2 dic 2026" },
]

export const CONVENIOS = [
  { id: "v1", ent: "AFA · Fútbol Infantil", tipo: "AFA", estado: "Vigente", vence: "12/2027", detalle: "Fichaje de jugadores y seguro deportivo para todas las categorías." },
  { id: "v2", ent: "AFA · Capacitación de entrenadores", tipo: "AFA", estado: "En negociación", vence: "—", detalle: "Cursos de formación para el cuerpo técnico, en trámite." },
  { id: "v3", ent: "Liga Paranaense de Fútbol", tipo: "Liga", estado: "Vigente", vence: "06/2027", detalle: "Participación de las categorías en los torneos de la Liga." },
  { id: "v4", ent: "Colón de Santa Fe", tipo: "Club", estado: "Vigente", vence: "03/2027", detalle: "Escuela afiliada: observación de jugadores y encuentros anuales." },
  { id: "v5", ent: "Unión de Santa Fe", tipo: "Club", estado: "En negociación", vence: "—", detalle: "Propuesta de intercambio de categorías para amistosos." },
  { id: "v6", ent: "Academia Cabrera", tipo: "Club", estado: "Vencido", vence: "10/2026", detalle: "Convenio de uso compartido de canchas. Pendiente de renovar." },
]
export const CONV_ESTADOS = ["Vigente", "En negociación", "Vencido"]

export const CATALOGO = [
  { id: "i0", name: "Conjunto de entrenamiento", partes: ["Camiseta", "Short", "Medias"], price: 50000, sizes: ["6", "8", "10", "12", "14", "16", "S"] },
  { id: "i8", name: "Remera de entrenamiento", price: 30000, sizes: ["6", "8", "10", "12", "14", "16", "S"] },
  { id: "i1", name: "Camiseta titular", fotos: ["/demo/arkos/camiseta-frente.webp", "/demo/arkos/camiseta-espalda.webp"], price: 38000, sizes: ["6", "8", "10", "12", "14", "16", "S"] },
  { id: "i2", name: "Camiseta alternativa", price: 38000, sizes: ["6", "8", "10", "12", "14", "16", "S"] },
  { id: "i3", name: "Short oficial", price: 18000, sizes: ["6", "8", "10", "12", "14", "16", "S"] },
  { id: "i4", name: "Medias", fotos: ["/demo/arkos/medias.jpg"], price: 12000, sizes: ["Único"] },
  { id: "i5", name: "Buzo de entrenamiento", price: 52000, sizes: ["8", "10", "12", "14", "16", "S"] },
  { id: "i6", name: "Campera del club", price: 78000, sizes: ["8", "10", "12", "14", "16", "S"] },
  { id: "i7", name: "Mochila", price: 32000, sizes: ["Único"] },
]

/** Un pedido de autorización pendiente para que coordinación tenga algo para resolver. */
export function SEED_AUTH(): Record<string, Auth> {
  const p = byCat(2013).find((x) => x.owe >= 1)
  return p ? { [p.id]: "pend" } : {}
}
export function SEED_ORDERS(): Order[] {
  return [
    { id: "o0", item: "Conjunto de entrenamiento", size: "10", who: byCat(2013)[1].name, cat: 2013, fecha: "11/12", estado: "Listo", price: 50000, paid: 25000, partes: [{ n: "Camiseta", e: "Pendiente" }, { n: "Short", e: "Listo" }, { n: "Medias", e: "Entregado" }] },
    { id: "o1", item: "Camiseta titular", size: "12", who: byCat(2014)[3].name, cat: 2014, fecha: "10/12", estado: "Pendiente", price: 38000, paid: 0 },
    { id: "o2", item: "Buzo de entrenamiento", size: "10", who: byCat(2016)[1].name, cat: 2016, fecha: "8/12", estado: "Listo", price: 52000, paid: 25000 },
    { id: "o3", item: "Short oficial", size: "14", who: byCat(2012)[5].name, cat: 2012, fecha: "3/12", estado: "Entregado", price: 18000, paid: 18000 },
  ]
}
export function SEED_FICHAS(): Ficha[] {
  return [
    { id: "f4", cat: 2014, comp: "Copa Promesas", rival: "Sportivo Urquiza", day: "Sáb 9/1", time: "10:00", local: true, res: null, conv: [] },
    { id: "f1", cat: 2013, comp: "Copa Promesas", rival: "Colón de Santa Fe", day: "Dom 20/12", time: "10:30", local: false, res: null, conv: [] },
    { id: "f2", cat: 2013, comp: "Liga Paranaense", rival: "Club El Pozo", day: "Sáb 5/12", time: "16:00", local: true, res: { gf: 3, gc: 1 }, conv: byCat(2013).slice(0, 14).map((p) => p.id) },
    { id: "f3", cat: 2014, comp: "Torneo EFA", rival: "Agua FC", day: "Sáb 12/12", time: "11:00", local: true, res: { gf: 2, gc: 2 }, conv: byCat(2014).slice(0, 13).map((p) => p.id) },
  ]
}
export function SEED_PLANS(): PlanFile[] {
  return [
    { id: "pl1", cat: 2013, week: "Semana del 7/12", name: "Planificación 2013 - Semana 49.pdf", by: "c2" },
    { id: "pl2", cat: 2011, week: "Semana del 7/12", name: "Plan 2011-2012 semana 49.pdf", by: "c1" },
    { id: "pl3", cat: 2016, week: "Semana del 7/12", name: "Entrenamientos 2015-16.docx", by: "c3" },
    { id: "pl4", cat: 2018, week: "Semana del 7/12", name: "Plan 2018-19 (sem 49).pdf", by: "c5" },
  ]
}

/** Inscriptos que esperan el alta (llegan desde el formulario de la web). */
export type Inscripto = {
  id: string; name: string; cat: number; tutor: string; phone: string; fecha: string; medio: string; comprobante: boolean
  fem?: boolean; dni?: string; nac?: string; email?: string; residencia?: string; direccion?: string; conocio?: string
  foto?: string
  /** id del jugador que lo recomendó (sistema de referidos). */
  referente?: string
}
export const INSCRIPTOS: Inscripto[] = (() => {
  const r = rng(88)
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  // Dos de los inscriptos de ejemplo llegaron recomendados por jugadores del club.
  const refs: Record<number, string> = { 0: ME.id, 1: byCat(2014)[1].id, 3: byCat(2016)[0].id }
  return Array.from({ length: 8 }, (_, i) => {
    const nm = pick(FN) + " " + pick(LN)
    return {
      id: "i" + (i + 1), name: nm, cat: CATS[Math.floor(r() * CATS.length)], tutor: pick(TUT) + " " + nm.split(" ").pop(),
      phone: "343 15 " + (400000 + Math.floor(r() * 599999)), fecha: `${13 - i}/12`,
      medio: r() < 0.6 ? "Transferencia" : "Efectivo", comprobante: i % 3 !== 2, referente: refs[i],
    }
  })
})()

/** Cuota mensual 2026 según año de nacimiento / categoría y rama (la matrícula anual vale lo mismo). */
export function cuotaDe(cat: number, fem = false) {
  if (fem) return CONFIG.CUOTA_FEM
  return CONFIG.CUOTAS.find((c) => cat >= c.desde && cat <= c.hasta)?.monto ?? CONFIG.CUOTAS[1].monto
}

/** Referidos que ya estaban dados de alta antes de esta demo (jugadores con beneficio en curso). */
const REF_PREV: Record<string, number> = { [ME.id]: 1, [byCat(2012)[0].id]: 4, [byCat(2016)[0].id]: 1 }

/** Todas las inscripciones: las nuevas (formulario de la web) y las de ejemplo. */
export const allInsc = (S: DemoState): Inscripto[] => [...S.insc, ...INSCRIPTOS]

/** Referidos de un jugador: cuántos están validados y cuáles esperan el pago. */
export function refBenefit(S: DemoState, playerId: string) {
  const mine = allInsc(S).filter((i) => i.referente === playerId)
  const validados = (REF_PREV[playerId] ?? 0) + mine.filter((i) => S.alta[i.id]).length
  const pendientes = mine.filter((i) => !S.alta[i.id])
  const sinUsar = Math.max(0, validados - (S.refUsado[playerId] ?? 0))
  return { validados, pendientes, sinUsar, pct: Math.min(100, sinUsar * S.cfg.refPct) }
}
/** Jugadores que tienen o esperan algún referido. */
export function referentes(S: DemoState) {
  const ids = new Set<string>([...Object.keys(REF_PREV), ...allInsc(S).map((i) => i.referente).filter(Boolean) as string[]])
  return PLAYERS.filter((p) => ids.has(p.id))
}

/** Jugadores que ya no están activos: inactivos, ex jugadores y ex jugadores con deuda. */
export type Archivo = { id: string; name: string; cat: number; estado: "Inactivo" | "Ex jugador"; baja: number; deuda: number; tutor: string; phone: string }
export const ARCHIVO: Archivo[] = (() => {
  const r = rng(77)
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  return Array.from({ length: 30 }, (_, i) => {
    const nm = pick(FN) + " " + pick(LN)
    const ex = i >= 10
    return {
      id: "a" + (i + 1), name: nm, cat: CATS[Math.floor(r() * CATS.length)], estado: ex ? "Ex jugador" : "Inactivo",
      baja: ex ? 2020 + Math.floor(r() * 6) : 2026, deuda: r() < (ex ? 0.35 : 0.2) ? 1 + Math.floor(r() * 4) : 0,
      tutor: pick(TUT) + " " + nm.split(" ").pop(), phone: "343 15 " + (400000 + Math.floor(r() * 599999)),
    } as Archivo
  })
})()

/* ---------- Reglas de negocio ---------- */
const PASES = ["Pase propio", "Pase propio", "Pase propio", "Préstamo", "Libre", "Pase en trámite"]
/** Condición del pase del jugador (en producción es un dato cargado en su ficha). */
export const paseOf = (p: Player) => PASES[hash(p.id + "pase") % PASES.length]

/** Bonificaciones fijas del jugador. */
export function bonosDe(S: DemoState, p: Player): Bono[] {
  if (S.bonos[p.id]) return S.bonos[p.id]
  const t = fichaDe(S.fj, p).tipo
  if (!t) return []
  const tipo = t === "Becado" ? "beca" : t === "Hermanos x2" ? "familiar" : "especial"
  return [{ id: "f" + p.id, tipo, pct: TIPOS_CUOTA[t] ?? 0, motivo: t, hasta: tipo === "beca" ? "2027-12-31" : undefined }]
}
export const vigente = (b: Bono) => !b.hasta || b.hasta >= new Date().toISOString().slice(0, 10)
export const pctFijo = (S: DemoState, p: Player) => Math.min(100, bonosDe(S, p).filter(vigente).reduce((s, b) => s + b.pct, 0))
/** Cuota mensual del jugador: monto fijado a mano, o tarifa de su categoría menos sus bonificaciones fijas. */
export function cuotaJug(S: DemoState, p: Player) {
  return fichaDe(S.fj, p).monto ?? Math.round(tarifaCat(S.tarifas, p.cat) * (1 - pctFijo(S, p) / 100))
}
/** Descuento por referidos: se usa una sola vez. */
export const refDesc = (S: DemoState, p: Player) => Math.min(cuotaJug(S, p), Math.round((tarifaCat(S.tarifas, p.cat) * refBenefit(S, p.id).pct) / 100))
/** Lo que corresponde pagar este mes. */
export const aPagarMes = (S: DemoState, p: Player) => cuotaJug(S, p) - refDesc(S, p)
/** Pesos que debe, descontando lo acreditado en esta sesión (sin importar la forma de pago). */
export const deudaOf = (S: DemoState, p: Player) => (p.owe ? Math.max(0, p.owe * cuotaJug(S, p) - refDesc(S, p) - (S.pay[p.id]?.monto ?? 0)) : 0)
/** Meses de cuota que debe (un pago parcial sigue contando como mes adeudado). */
export const oweOf = (S: DemoState, p: Player) => {
  const c = cuotaJug(S, p)
  return c ? Math.ceil(deudaOf(S, p) / c) : 0
}

/** Entrenamientos cuya asistencia no se cargó (el entrenador no la completó). */
const MISSING = new Set(["2014|Lun 7/12", "2016|Mié 9/12"])
/** Jugadores que faltaron a los últimos entrenamientos (para mostrar la alerta de 3 faltas seguidas). */
const FORCED_ABS = new Set([byCat(2013)[2].id, byCat(2017)[1].id])

/** Asistencia de un día: los entrenamientos pasados vienen precargados. */
export function attFor(S: DemoState, cat: number, date: string) {
  const k = cat + "|" + date
  if (S.att[k]) return S.att[k]
  const d: Record<string, Mark> = {}
  if (date !== TRAIN_DATES[0] && !MISSING.has(k)) {
    const r = rng(hash(k))
    for (const p of byCat(cat)) {
      if (esNuevo(p)) continue
      const x = r()
      d[p.id] = FORCED_ABS.has(p.id) ? "A" : x < p.att / 100 ? "P" : x < p.att / 100 + 0.08 ? "T" : "A"
    }
  }
  return d
}

/** Entrenamientos pasados (no "hoy") con asistencia incompleta, para las categorías indicadas. */
export function missingAtt(S: DemoState, cats: number[]) {
  const out: { cat: number; date: string }[] = []
  for (const cat of cats)
    for (const date of TRAIN_DATES.slice(1)) {
      const d = attFor(S, cat, date)
      if (!byCat(cat).every((p) => esNuevo(p) || lesionActiva(S.lesiones, p.id) || d[p.id])) out.push({ cat, date })
    }
  return out
}

/** Jugadores con 3 o más faltas seguidas en sus últimos entrenamientos cargados. */
export function absStreaks(S: DemoState, cats: number[]) {
  const out: { p: Player; n: number }[] = []
  for (const cat of cats)
    for (const p of byCat(cat)) {
      if (lesionActiva(S.lesiones, p.id)) continue // inasistencia justificada
      let n = 0
      for (const date of TRAIN_DATES) { // del más reciente al más viejo
        const m = attFor(S, cat, date)[p.id]
        if (!m) continue
        if (m === "A") n++
        else break
      }
      if (n >= 3) out.push({ p, n })
    }
  return out
}

/** Citación: quiénes de los convocados no están al día y todavía no tienen autorización de coordinación. */
export function citacionIssues(S: DemoState, ids: string[]) {
  const debtors = ids.map((id) => PLAYERS.find((p) => p.id === id)!).filter((p) => p && oweOf(S, p) > 0)
  return { debtors, sinAutorizar: debtors.filter((p) => S.auth[p.id] !== "ok") }
}

/** Convocados por mes (para el perfil de la familia). */
export const convByMonth = (p: Player, months: string[]) => {
  const w = months.map((m) => 1 + (hash(p.id + m) % 3))
  const sum = w.reduce((a, b) => a + b, 0)
  return w.map((x) => Math.round((x / sum) * p.conv))
}

/** Estado de la supervisión de un entrenador (coordinación). */
export function coachStatus(S: DemoState, c: (typeof COACHES)[number]) {
  const miss = missingAtt(S, c.cats).length
  const planes = S.planFiles.filter((f) => f.by === c.id).length
  const resultados = S.fichas.filter((f) => c.cats.includes(f.cat) && f.res).length
  const fichas = S.fichas.filter((f) => c.cats.includes(f.cat)).length
  const att = Math.round(PLAYERS.filter((p) => c.cats.includes(p.cat)).reduce((s, p) => s + p.att, 0) / Math.max(1, PLAYERS.filter((p) => c.cats.includes(p.cat)).length))
  return { miss, planes, resultados, fichas, att }
}

export { CUOTA, COACH_CATS }

/* ---------- Morosidad y notificaciones ---------- */
export const diaHoy = (S: DemoState) => S.dia ?? new Date().getDate()
/** Del 1 al 10 en fecha, del 11 al 15 con recargo, desde el 16 pendiente; con 2 meses, bloqueado. */
export function estadoCuota(S: DemoState, p: Player): { t: string; c: "ok" | "warn" | "bad" | "" } {
  const o = oweOf(S, p), d = diaHoy(S)
  if (!o) return { t: "Al día", c: "ok" }
  if (o >= 2) return { t: "Bloqueado", c: "bad" }
  if (d <= 10) return { t: "En fecha", c: "" }
  return d <= 15 ? { t: "Con recargo", c: "warn" } : { t: "Pendiente de pago", c: "bad" }
}
/** Con 2 meses de deuda no se lo puede convocar y la familia no entra a su panel. */
export const bloqueado = (S: DemoState, p: Player) => (S.simMora && p.id === ME.id) || oweOf(S, p) >= 2

export type Aviso = { id: string; titulo: string; detalle: string; href: string; accion: string }
/** El id incluye la cantidad: si aparece algo nuevo, vuelve a figurar sin leer. */
export function notificaciones(S: DemoState, role: Role): Aviso[] {
  const out: Aviso[] = []
  const add = (n: number, id: string, titulo: string, detalle: string, href: string, accion: string) => { if (n) out.push({ id: `${id}-${n}`, titulo, detalle, href, accion }) }
  if (role === "admin") {
    const d = diaHoy(S)
    const deben = PLAYERS.filter((p) => oweOf(S, p) > 0)
    const insc = allInsc(S).filter((i) => !S.alta[i.id]).length
    add(insc, "insc", `${insc} inscripciones esperan el pago`, "Confirmá el pago para darlos de alta.", "#/panel/inscriptos", "Ver")
    const conv = deben.filter((p) => S.fichas.some((f) => f.conv.includes(p.id))).length
    add(conv, "conv", `${conv} jugadores convocados con deuda`, "Revisá quiénes son, su entrenador y la antigüedad de la deuda.", "#/panel/inicio", "Ver lista")
    const bloq = deben.filter((p) => oweOf(S, p) >= 2).length
    add(bloq, "bloq", `${bloq} jugadores bloqueados por mora`, "Deben 2 meses o más.", "#/panel/cuotas", "Cobrar")
    if (d >= 8) add(deben.length, "dia8", "Recordatorio del día 8", `${deben.length} familias con la cuota pendiente.`, "#/panel/cuotas", "Enviar")
    if (d >= 10) add(deben.length, "dia10", "Recordatorio del día 10", "Último día sin recargo.", "#/panel/cuotas", "Enviar")
    const ped = S.orders.filter((o) => o.estado !== "Entregado").length
    add(ped, "ped", `${ped} pedidos de indumentaria sin entregar`, "Cobros y entregas pendientes.", "#/panel/indumentaria", "Ver")
  }
  if (role === "jugador") {
    const o = oweOf(S, ME)
    add(o, "cuota", "Tenés la cuota pendiente", `Mandanos el comprobante a ${S.cfg.mail}.`, "#/panel/inicio", "Ver")
    const listos = S.orders.filter((x) => x.who === ME.name && x.estado === "Listo").length
    add(listos, "listo", "Tu pedido está listo", "Podés retirarlo en la secretaría.", "#/panel/indumentaria", "Ver")
    add(S.preguntas.length, "palabra", "Palabra del jugador", "Ya podés ver las preguntas de fin de año.", "#/panel/encuesta", "Ver")
  }
  return out
}
