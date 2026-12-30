/* Gestión del club: fichas, cuotas, cajas, recibos, lesiones, agenda, canchas y horas.
   Sin React: son las reglas que después pasan al backend. */

import { PLAYERS, byCat, hash, type Player } from "./data"
import { CONFIG } from "./config"

/* ---------- Ficha administrativa del jugador ---------- */
export const PASES_OPC = ["Pase propio", "Préstamo", "Libre", "Pase en trámite", "Pertenece a otro club"]
export const TIPOS_CUOTA: Record<string, number> = { "": 0, "Hermanos x2": 10, Distancia: 20, Becado: 100 }
export type FichaJ = {
  pase?: string; club?: string; seguro?: boolean; medica?: boolean; liga?: boolean; tipo?: string
  /** Monto de cuota fijado a mano para este jugador (pisa la tarifa). */
  monto?: number
  baja?: { fecha: string; razon: string }
  /** Columnas del padrón. Matrícula vacía = bonificada. */
  altas?: number; matricula?: string; alta?: string; mes?: string
}
export function fichaDe(fj: Record<string, FichaJ>, p: Player) {
  const h = hash(p.id + "ficha")
  return {
    seguro: h % 11 !== 0, medica: h % 4 !== 0, liga: h % 5 !== 0,
    tipo: h % 23 === 0 ? "Becado" : h % 9 === 0 ? "Hermanos x2" : h % 13 === 0 ? "Distancia" : "",
    club: "", altas: 1, matricula: h % 7 === 0 ? `${(h % 27) + 1}/02/2026` : "",
    alta: "05/01/2026", mes: h % 6 === 0 ? "Febrero" : "Enero", ...fj[p.id],
  }
}

/* ---------- Padrón: solo Administración agrega o da de baja ---------- */
const BASE = PLAYERS.slice()
/** Sincroniza la lista de jugadores activos con las altas y bajas guardadas. */
export function syncPlayers(nuevos: Player[], fj: Record<string, FichaJ>) {
  const next = [...BASE, ...nuevos].filter((p) => !fj[p.id]?.baja)
  PLAYERS.length = 0
  PLAYERS.push(...next)
}
export const findPlayer = (nuevos: Player[], id: string) => [...BASE, ...nuevos].find((p) => p.id === id)
export const esNuevo = (p: Player) => p.id.startsWith("n")
export function nuevoJugador(id: string, name: string, cat: number, tutor: string, phone: string, num: number): Player {
  return { id, name, cat, num, tutor, phone, owe: 0, att: 100, conv: 0, jug: 0, ev: { Técnica: 0, Táctica: 0, Física: 0, Actitud: 0 }, apto: "Vigente", since: 2026 }
}

/* ---------- Tarifas ---------- */
export type Tarifas = { c0910: number; c1115: number; c1621: number; fem: number }
export const TARIFAS_2026: Tarifas = {
  c0910: CONFIG.CUOTAS[0].monto, c1115: CONFIG.CUOTAS[1].monto, c1621: CONFIG.CUOTAS[2].monto, fem: CONFIG.CUOTA_FEM,
}
export const tarifaCat = (t: Tarifas, cat: number) => (cat <= 2010 ? t.c0910 : cat <= 2015 ? t.c1115 : t.c1621)

/* ---------- Cajas y recibos ---------- */
export type CajaId = "general" | "torneos" | "indum" | "banco"
export const CAJAS: [CajaId, string][] = [["general", "Caja general"], ["torneos", "Caja torneos"], ["indum", "Caja indumentaria"], ["banco", "Caja banco"]]
export const cajaName = (c: CajaId) => CAJAS.find((x) => x[0] === c)![1]
export type Mov = {
  id: string; caja: CajaId; fecha: string; tipo: "in" | "out"; concepto: string; monto: number; alumno?: string; detalle?: string
  /** Si es el cobro de una cuota: a qué jugador se le acredita. */
  pid?: string
  /** Registro de cambios: quién editó y qué había antes. */
  hist?: string[]
}
export type Recibo = { n: string; fecha: string; alumno: string; concepto: string; medio: string; monto: number; tutor?: string; razon?: string; doc?: string; desc?: string }
/** Siguiente número: el mayor emitido más uno (no se repiten). */
export const nextRecibo = (rs: Recibo[]) => String(rs.reduce((m, r) => Math.max(m, +r.n), 1198) + 1).padStart(6, "0")
/** Conceptos que siempre corresponden a un alumno. */
export const CONCEPTOS_ALUMNO = ["Cuota", "Matrícula", "Indumentaria"]
export const CONCEPTOS = [...CONCEPTOS_ALUMNO, "Torneo", "Buffet", "Árbitros", "Alquiler del predio", "Pelotas y materiales"]
export const saldo = (movs: Mov[], c: CajaId) => movs.filter((m) => m.caja === c).reduce((s, m) => s + (m.tipo === "in" ? m.monto : -m.monto), 0)
/** Los cobros en efectivo van a la caja del rubro; las transferencias, a la caja banco. */
export const cajaDeCobro = (medio: string, rubro: CajaId): CajaId => (medio === "Transferencia" ? "banco" : rubro)

export function SEED_MOVS(): Mov[] {
  const n = (c: number, i: number) => byCat(c)[i].name
  const rows: [CajaId, string, "in" | "out", string, number, string?, string?][] = [
    ["general", "1/12", "in", "Saldo inicial", 420000],
    ["general", "3/12", "in", "Cuota diciembre", 48000, n(2013, 3)],
    ["general", "5/12", "out", "Pelotas y conos", 96000, undefined, "Proveedor de deportes"],
    ["general", "9/12", "in", "Matrícula", 42000, n(2017, 2)],
    ["torneos", "2/12", "in", "Inscripción de equipos · Torneo Grandeza", 360000],
    ["torneos", "6/12", "in", "Buffet", 138500],
    ["torneos", "6/12", "out", "Árbitros", 190000],
    ["indum", "1/12", "in", "Saldo inicial", 150000],
    ["indum", "4/12", "in", "Conjunto de entrenamiento", 25000, n(2014, 1), "Seña"],
    ["indum", "7/12", "in", "Medias", 12000, n(2012, 4)],
    ["indum", "10/12", "out", "Traspaso a Caja general", 100000],
    ["general", "10/12", "in", "Traspaso desde Caja indumentaria", 100000],
    ["banco", "1/12", "in", "Saldo inicial", 1250000],
    ["banco", "8/12", "in", "Cuota diciembre", 48000, n(2012, 2), "Transferencia"],
    ["banco", "11/12", "out", "Alquiler del predio", 600000],
  ]
  return rows.map(([caja, fecha, tipo, concepto, monto, alumno, detalle], i) => ({ id: "m" + i, caja, fecha, tipo, concepto, monto, alumno, detalle }))
}
export function SEED_RECIBOS(): Recibo[] {
  const a = byCat(2013)[3], b = byCat(2012)[2]
  return [
    { n: "001199", fecha: "3/12", alumno: a.name, concepto: "Cuota diciembre", medio: "Efectivo", monto: 48000, tutor: a.tutor },
    { n: "001200", fecha: "8/12", alumno: b.name, concepto: "Cuota diciembre", medio: "Transferencia", monto: 48000, tutor: b.tutor },
  ]
}
export const textoRecibo = (r: Recibo) =>
  `${CONFIG.CLUB_FULL} · Recibo N° ${r.n}\nFecha: ${r.fecha}\nJugador/a: ${r.alumno}\nConcepto: ${r.concepto}\nImporte: $ ${r.monto.toLocaleString("es-AR")} (${r.medio})\n¡Gracias!`

/* ---------- Lesiones y altas médicas ---------- */
export type Lesion = { id: string; pid: string; desde: string; detalle: string; alta?: string; visto?: boolean }
export const lesionActiva = (l: Lesion[], pid: string) => l.find((x) => x.pid === pid && !x.alta)
export function SEED_LESIONES(): Lesion[] {
  return [
    { id: "l1", pid: byCat(2013)[4].id, desde: "4/12", detalle: "Esguince de tobillo" },
    { id: "l2", pid: byCat(2014)[2].id, desde: "20/11", detalle: "Distensión muscular", alta: "11/12" },
  ]
}

/* ---------- Agenda de torneos ---------- */
export type Evento = { id: string; fecha: string; nombre: string; lugar: string; cats: string; estado: "Invitación" | "Confirmado" | "Descartado"; nota?: string }
export function SEED_AGENDA(): Evento[] {
  return [
    { id: "e1", fecha: "2027-02-20", nombre: "Torneo de verano", lugar: "Santa Fe", cats: "2013 a 2016", estado: "Confirmado" },
    { id: "e2", fecha: "2027-07-12", nombre: "Gira de invierno", lugar: "Buenos Aires", cats: "2012 a 2015", estado: "Invitación", nota: "Falta presupuesto de viaje" },
    { id: "e3", fecha: "2027-10-09", nombre: "Encuentro de primavera", lugar: "Rosario", cats: "Todas", estado: "Invitación", nota: "Responder antes de agosto" },
  ]
}

/* ---------- Canchas, gimnasio y horas de los profes ---------- */
export const ESPACIOS = [
  "Fútbol 11 · A", "Fútbol 11 · B", "Fútbol 11 · C", "Fútbol 9 · A", "Fútbol 9 · B", "Fútbol 7 · A", "Fútbol 7 · B",
  "Fútbol 5 sintético", "Gimnasio techado", "Gimnasio de musculación",
]
export const DIAS_SEM = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
export const HORARIOS = ["16:00", "17:00", "18:00", "19:30", "21:00"]
export const HORAS_TURNO = 1.5
export type Turno = { id: string; espacio: string; dia: string; hora: string; cat: number; coach: string }
export function SEED_TURNOS(): Turno[] {
  const out: Turno[] = []
  const plan: [string, number, string, string][] = [
    ["c1", 2011, "Fútbol 11 · A", "19:30"], ["c1", 2012, "Fútbol 11 · B", "18:00"],
    ["c2", 2013, "Fútbol 9 · A", "18:00"], ["c2", 2014, "Fútbol 9 · A", "17:00"],
    ["c3", 2015, "Fútbol 7 · A", "18:00"], ["c3", 2016, "Fútbol 7 · A", "17:00"],
    ["c4", 2017, "Fútbol 7 · B", "17:00"], ["c5", 2018, "Fútbol 5 sintético", "17:00"], ["c5", 2019, "Fútbol 5 sintético", "18:00"],
  ]
  for (const dia of ["Lunes", "Miércoles", "Viernes"])
    for (const [coach, cat, espacio, hora] of plan) out.push({ id: `t${dia}${cat}`, coach, cat, espacio, dia, hora })
  out.push({ id: "tg1", coach: "c2", cat: 2013, espacio: "Gimnasio techado", dia: "Martes", hora: "18:00" })
  out.push({ id: "tg2", coach: "c1", cat: 2011, espacio: "Gimnasio de musculación", dia: "Jueves", hora: "19:30" })
  return out
}
export type HoraExtra = { id: string; coach: string; fecha: string; horas: number; motivo: string }
export function SEED_HORAS(): HoraExtra[] {
  return [
    { id: "h1", coach: "c2", fecha: "6/12", horas: 4, motivo: "Partidos del Torneo Grandeza" },
    { id: "h2", coach: "c5", fecha: "12/12", horas: 2, motivo: "Amistoso" },
  ]
}
