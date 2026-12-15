/* Datos de ejemplo de la demo "Oxymoron Deportivo".
   Clubes y personas son ficticios. Todo es determinístico: misma semilla, mismos datos en cada visita. */

export function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function hash(s: string | number) {
  let h = 2166136261
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)]
export const money = (n: number) => "$ " + Math.round(n).toLocaleString("es-AR")
export const moneyM = (n: number) => "$" + (n / 1e6).toFixed(1).replace(".", ",") + "M"
export const moneyK = (n: number) => "$" + Math.round(n / 1000).toLocaleString("es-AR") + "K"

/* ---------- Clubes ---------- */
export type Club = {
  id: string
  name: string
  short: string
  city: string
  sports: string
  since: number
  socios: number
  cuota: number
  /** % de socios al día antes de cargar pagos en la demo */
  alDia: number
  etapa: "Relevamiento" | "En gestión" | "Autónomo"
  hue: number
}

export const CLUBS: Club[] = [
  { id: "ribera", name: "Club Atlético Ribera", short: "Ribera", city: "Paraná", sports: "Fútbol · Básquet", since: 1931, socios: 412, cuota: 18000, alDia: 71, etapa: "En gestión", hue: 18 },
  { id: "nautico", name: "Náutico Río Uruguay", short: "Náutico", city: "Concepción del Uruguay", sports: "Remo · Natación", since: 1948, socios: 268, cuota: 22000, alDia: 84, etapa: "Autónomo", hue: 205 },
  { id: "alamos", name: "Sportivo Los Álamos", short: "Los Álamos", city: "Crespo", sports: "Fútbol · Vóley", since: 1962, socios: 336, cuota: 15000, alDia: 58, etapa: "Relevamiento", hue: 140 },
  { id: "union", name: "Unión Vecinal San Martín", short: "Unión Vecinal", city: "Gualeguaychú", sports: "Fútbol infantil · Bochas", since: 1955, socios: 521, cuota: 12000, alDia: 63, etapa: "En gestión", hue: 48 },
  { id: "juventud", name: "Club Juventud del Este", short: "Juventud", city: "Victoria", sports: "Hockey · Rugby", since: 1989, socios: 190, cuota: 24000, alDia: 77, etapa: "En gestión", hue: 285 },
  { id: "cedros", name: "Asociación Los Cedros", short: "Los Cedros", city: "Concordia", sports: "Tenis · Pádel", since: 1974, socios: 143, cuota: 28000, alDia: 90, etapa: "Autónomo", hue: 330 },
]
export const clubById = (id: string) => CLUBS.find((c) => c.id === id)!
/** El club "propio" de la vista de dirigente. */
export const MI_CLUB = CLUBS[0]

/* ---------- Relevamiento ---------- */
export type DocState = "ok" | "parcial" | "falta"
export const AREAS = ["Legal", "Administrativo", "Deportivo y operativo"] as const
export type Area = (typeof AREAS)[number]
export const DOCS: { id: string; area: Area; name: string; hint: string }[] = [
  { id: "personeria", area: "Legal", name: "Personería jurídica vigente", hint: "Resolución de la Inspección de Personas Jurídicas" },
  { id: "estatuto", area: "Legal", name: "Estatuto actualizado", hint: "Reforma inscripta y acorde a la actividad real" },
  { id: "libros", area: "Legal", name: "Libros societarios rubricados", hint: "Actas, registro de asociados y de asistencia" },
  { id: "comision", area: "Legal", name: "Comisión directiva vigente", hint: "Mandatos no vencidos y elecciones al día" },
  { id: "balance", area: "Administrativo", name: "Balance aprobado en asamblea", hint: "Último ejercicio presentado y firmado" },
  { id: "fiscal", area: "Administrativo", name: "Situación fiscal regularizada", hint: "CUIT, exenciones y presentaciones al día" },
  { id: "padron", area: "Administrativo", name: "Padrón de socios digital", hint: "Altas, bajas y categorías ordenadas" },
  { id: "cobranza", area: "Administrativo", name: "Cobranza de cuotas sistematizada", hint: "Registro único y seguimiento de morosidad" },
  { id: "medicas", area: "Deportivo y operativo", name: "Aptos médicos de deportistas", hint: "Ficha vigente por cada persona que entrena" },
  { id: "seguro", area: "Deportivo y operativo", name: "Seguro de responsabilidad civil", hint: "Póliza vigente que cubre actividades e instalaciones" },
  { id: "habilitacion", area: "Deportivo y operativo", name: "Habilitaciones municipales", hint: "Bomberos, bromatología y uso de instalaciones" },
  { id: "protocolo", area: "Deportivo y operativo", name: "Protocolo de seguridad y emergencias", hint: "Plan de evacuación y responsables definidos" },
]
export const DOC_VAL: Record<DocState, number> = { ok: 1, parcial: 0.5, falta: 0 }
export const DOC_LABEL: Record<DocState, string> = { ok: "Cumplido", parcial: "En proceso", falta: "Pendiente" }
export const NEXT_DOC: Record<DocState, DocState> = { falta: "parcial", parcial: "ok", ok: "falta" }

/** Estado inicial de cada documento: depende de la etapa del club. */
const BASE_P: Record<Club["etapa"], [number, number]> = {
  Relevamiento: [0.3, 0.3],
  "En gestión": [0.55, 0.25],
  Autónomo: [0.9, 0.08],
}
export function baseDocs(clubId: string): Record<string, DocState> {
  const c = clubById(clubId)
  const r = rng(hash("doc" + clubId))
  const [pok, ppar] = BASE_P[c.etapa]
  const out: Record<string, DocState> = {}
  for (const d of DOCS) {
    const x = r()
    out[d.id] = x < pok ? "ok" : x < pok + ppar ? "parcial" : "falta"
  }
  return out
}
export function docsOf(S: DemoState, clubId: string): Record<string, DocState> {
  return { ...baseDocs(clubId), ...(S.docs[clubId] || {}) }
}
export function scoreOf(docs: Record<string, DocState>) {
  return Math.round((DOCS.reduce((s, d) => s + DOC_VAL[docs[d.id]], 0) / DOCS.length) * 100)
}
export const scoreTone = (n: number) => (n >= 75 ? "ok" : n >= 50 ? "warn" : "bad")

/* ---------- Socios ---------- */
export const CATS = ["Activo", "Cadete", "Infantil", "Adherente", "Vitalicio"] as const
export type Socio = { id: string; club: string; name: string; num: number; cat: (typeof CATS)[number]; since: number; owe: number; phone: string }
const FN = ["Martín", "Lucía", "Diego", "Carolina", "Sergio", "Florencia", "Pablo", "Mariana", "Facundo", "Andrea", "Nicolás", "Paula", "Gonzalo", "Romina", "Hernán", "Julieta", "Matías", "Natalia", "Esteban", "Gabriela", "Rodrigo", "Verónica", "Ignacio", "Silvina", "Leandro", "Ayelén", "Damián", "Cecilia", "Bruno", "Mercedes"]
const LN = ["Rodríguez", "Gómez", "Fernández", "López", "Martínez", "Pérez", "García", "Sánchez", "Romero", "Sosa", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Suárez", "Aguirre", "Giménez", "Molina", "Castro", "Ortiz", "Silva", "Rojas", "Núñez", "Cabrera", "Ledesma"]

export const SOCIOS: Socio[] = (() => {
  const out: Socio[] = []
  for (const c of CLUBS) {
    const r = rng(hash("socios" + c.id))
    const used = new Set<string>()
    for (let i = 0; i < 26; i++) {
      let nm: string
      do nm = pick(r, FN) + " " + pick(r, LN)
      while (used.has(nm))
      used.add(nm)
      const x = r()
      const cut = c.alDia / 100
      out.push({
        id: `${c.id}-${i + 1}`,
        club: c.id,
        name: nm,
        num: 1000 + Math.floor(r() * 9000),
        cat: pick(r, [...CATS, "Activo", "Activo", "Infantil"]),
        since: 2005 + Math.floor(r() * 20),
        owe: x < cut ? 0 : x < cut + (1 - cut) * 0.5 ? 1 : x < cut + (1 - cut) * 0.8 ? 2 : 3,
        phone: "343 15 " + (400000 + Math.floor(r() * 599999)),
      })
    }
  }
  return out
})()
export const sociosOf = (clubId: string) => SOCIOS.filter((s) => s.club === clubId)

/* ---------- Cobranza ---------- */
export const MONTHS = ["Jun", "Jul", "Ago", "Sep", "Oct", "Nov"]
/** Esperado vs cobrado de los últimos 6 meses (el último es el mes en curso). */
export function cobranza(clubId: string, extraCobrado = 0) {
  const c = clubById(clubId)
  const r = rng(hash("cob" + clubId))
  const esp = c.socios * c.cuota
  return MONTHS.map((m, i) => {
    const last = i === MONTHS.length - 1
    const pct = Math.min(0.98, Math.max(0.35, c.alDia / 100 + (r() - 0.5) * 0.1 - (last ? 0.06 : 0)))
    return { m, e: esp, c: esp * pct + (last ? extraCobrado : 0) }
  })
}

/* ---------- Capacitación ---------- */
export type Curso = { id: string; name: string; desc: string; clases: number; inicio: string; modalidad: string; cupos: number; base: string[]; docente: string }
export const CURSOS: Curso[] = [
  { id: "gestion", name: "Gestión administrativa para dirigentes", desc: "Roles de la comisión directiva, libros, asambleas y circuito administrativo básico.", clases: 8, inicio: "Mar 3 de marzo", modalidad: "Virtual en vivo", cupos: 30, base: ["ribera", "union", "alamos"], docente: "Fed. González Lamas" },
  { id: "finanzas", name: "Balance y finanzas de clubes", desc: "Cómo leer y armar un balance, presupuesto anual y control de la caja diaria.", clases: 6, inicio: "Jue 12 de marzo", modalidad: "Virtual en vivo", cupos: 25, base: ["ribera", "juventud"], docente: "Gema Gambino" },
  { id: "estatutos", name: "Estatutos, asambleas y personería", desc: "Reforma de estatuto, convocatoria a asambleas y trámites ante Personas Jurídicas.", clases: 4, inicio: "Mié 18 de marzo", modalidad: "Presencial · Paraná", cupos: 20, base: ["alamos", "cedros"], docente: "Araceli Beisel" },
  { id: "sponsors", name: "Sponsors, subsidios y convenios", desc: "Armado de proyectos, búsqueda de financiamiento público y privado y rendiciones.", clases: 5, inicio: "Lun 23 de marzo", modalidad: "Virtual en vivo", cupos: 30, base: ["ribera", "nautico", "union", "juventud", "alamos"], docente: "Santiago Villa" },
  { id: "seguros", name: "Seguros y responsabilidad civil", desc: "Riesgos de la actividad deportiva, coberturas y qué hacer ante un siniestro.", clases: 3, inicio: "Vie 27 de marzo", modalidad: "Presencial · Paraná", cupos: 20, base: ["union"], docente: "Pablo Lamas" },
]

/* ---------- Proyectos (sponsors, subsidios, convenios) ---------- */
export const STAGES = ["Detectado", "Presentado", "En gestión", "Aprobado"] as const
export type Stage = (typeof STAGES)[number]
export type Proyecto = { id: string; club: string; title: string; tipo: "Sponsor" | "Subsidio" | "Convenio"; monto: number; stage: Stage }
export const PROYECTOS: Proyecto[] = [
  { id: "p1", club: "ribera", title: "Techado de la cancha de básquet", tipo: "Subsidio", monto: 8500000, stage: "En gestión" },
  { id: "p2", club: "ribera", title: "Sponsor camiseta principal 2026", tipo: "Sponsor", monto: 2400000, stage: "Presentado" },
  { id: "p3", club: "ribera", title: "Convenio con la Municipalidad: escuelita social", tipo: "Convenio", monto: 1800000, stage: "Aprobado" },
  { id: "p4", club: "nautico", title: "Recambio de botes de entrenamiento", tipo: "Subsidio", monto: 6200000, stage: "Presentado" },
  { id: "p5", club: "alamos", title: "Iluminación LED del campo principal", tipo: "Subsidio", monto: 5400000, stage: "Detectado" },
  { id: "p6", club: "alamos", title: "Sponsor tribuna oeste", tipo: "Sponsor", monto: 1500000, stage: "Detectado" },
  { id: "p7", club: "union", title: "Vestuarios accesibles", tipo: "Subsidio", monto: 4700000, stage: "En gestión" },
  { id: "p8", club: "union", title: "Convenio con escuelas primarias del barrio", tipo: "Convenio", monto: 900000, stage: "Aprobado" },
  { id: "p9", club: "juventud", title: "Sponsor de hockey femenino", tipo: "Sponsor", monto: 3100000, stage: "En gestión" },
  { id: "p10", club: "cedros", title: "Cerramiento de canchas de pádel", tipo: "Subsidio", monto: 3800000, stage: "Presentado" },
]
export const stageOf = (S: DemoState, p: Proyecto): Stage => S.stage[p.id] || p.stage

/* ---------- Estado de la demo (se guarda en el navegador) ---------- */
export type Role = "admin" | "dirigente"
export type DemoState = {
  role: Role | null
  docs: Record<string, Record<string, DocState>>
  pay: Record<string, { medio: string; n: string }>
  enroll: Record<string, string[]>
  stage: Record<string, Stage>
  clubSel: string
}
export const freshState = (): DemoState => ({ role: null, docs: {}, pay: {}, enroll: {}, stage: {}, clubSel: CLUBS[0].id })

/** Cursos con los clubes ya anotados (los de ejemplo + los que se sumen en la demo). */
export const inscriptosOf = (S: DemoState, c: Curso) => [...c.base, ...(S.enroll[c.id] || [])]

export const NAV: Record<Role, [string, string][]> = {
  admin: [["inicio", "Métricas"], ["clubes", "Clubes"], ["relevamiento", "Relevamiento"], ["cuotas", "Cobranza"], ["capacitacion", "Capacitación"], ["proyectos", "Proyectos"]],
  dirigente: [["inicio", "Mi club"], ["socios", "Socios"], ["cuotas", "Cuotas"], ["relevamiento", "Documentación"], ["proyectos", "Proyectos"]],
}
export const ROLE_NAME: Record<Role, [string, string]> = {
  admin: ["Equipo Oxymoron", "Vista de todos los clubes"],
  dirigente: ["Comisión directiva", MI_CLUB.name],
}
