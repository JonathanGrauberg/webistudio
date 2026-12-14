/* Datos de ejemplo de la demo de Arkos FC (Torneo Grandeza).
   Todo es determinístico: misma semilla, mismos jugadores y resultados en cada visita. */

export const CUOTA = 35000
export const CATS = [2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019]
export const ARKOS = "Arkos FC - Paraná"
export const INST = ["100% LEF","29 de Abril","Academia Cabrera","Academia Kings","Agua FC","Altos del Valle","Alumni Laguna Paiva","Argentino de Franck","Argentino de San Carlos","Arkos FC - Paraná","Arkos FC - Santa Fe","Central Oeste Recreo","Club El Pozo","Club Favaloro","Club Las Flores","Club Loyola","Mitre de Esperanza","Vecinal Gálvez","Colón de Santa Fe","Cosmos FC","Cracks de Guadalupe","Crecer FC","Defensores del Oeste","Deportivo Juniors","Esperanza FC","Formadores","Independiente Santo Tomé","Juventud Laguna Paiva","La Banda Torino FC","Naranjitos","Santa Fe FC","Selectivo de la Costa","Selectivo Frankinos","Selectivo Toritos","Sportivo Guadalupe","Sportivo Las Delicias","Unión de Santa Fe"]
const FN = ["Thiago","Bautista","Santino","Valentino","Benjamín","Joaquín","Mateo","Lautaro","Felipe","Bruno","Tomás","Lisandro","Ignacio","Agustín","Facundo","Gael","Dante","Ciro","Benicio","Francisco","Máximo","Lorenzo","Simón","Valentín","Nahuel","Enzo","Emiliano","Julián","Lucas","Martín","Tiziano","Vicente"]
const LN = ["Rodríguez","Gómez","Fernández","López","Martínez","Pérez","García","Sánchez","Romero","Sosa","Álvarez","Torres","Ruiz","Ramírez","Flores","Acosta","Benítez","Medina","Herrera","Suárez","Aguirre","Giménez","Molina","Castro","Ortiz","Silva","Rojas","Núñez","Cabrera","Ledesma","Godoy","Vera"]
const TUT = ["Carolina","Mariana","Florencia","Romina","Gabriela","Paula","Sergio","Diego","Pablo","Martín","Lucía","Andrea"]
export const MONTHS = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
export const COACH_CATS = [2013, 2014]
export const TRAIN_DATES = ["Lun 14/12", "Vie 11/12", "Mié 9/12", "Lun 7/12"]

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
function shuffle<T>(r: () => number, arr: T[]) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function poisson(r: () => number, l: number) {
  const L = Math.exp(-l)
  let k = 0
  let p = 1
  do {
    k++
    p *= r()
  } while (p > L)
  return k - 1
}
export const money = (n: number) => "$ " + Math.round(n).toLocaleString("es-AR")
export const moneyM = (n: number) => "$" + (n / 1e6).toFixed(1).replace(".", ",") + "M"

/* ---------- Jugadores ---------- */
export type Player = {
  id: string
  name: string
  cat: number
  num: number
  tutor: string
  phone: string
  owe: number
  att: number
  conv: number
  jug: number
  ev: Record<string, number>
  apto: "Vigente" | "Vencido"
  since: number
}

export const PLAYERS: Player[] = (() => {
  const out: Player[] = []
  const r = rng(2026)
  let k = 1
  for (const cat of CATS) {
    const n = 13 + Math.floor(r() * 6)
    const used = new Set<string>()
    const nums = shuffle(r, [...Array(24)].map((_, i) => i + 1))
    for (let i = 0; i < n; i++) {
      let nm: string
      do nm = pick(r, FN) + " " + pick(r, LN)
      while (used.has(nm))
      used.add(nm)
      const x = r()
      const conv = 7 + Math.floor(r() * 8)
      out.push({
        id: "p" + k++,
        name: nm,
        cat,
        num: nums[i],
        tutor: pick(r, TUT) + " " + nm.split(" ").pop(),
        phone: "343 15 " + (400000 + Math.floor(r() * 599999)),
        owe: x < 0.66 ? 0 : x < 0.86 ? 1 : x < 0.95 ? 2 : 3,
        att: Math.round(58 + r() * 42),
        conv,
        jug: conv - Math.floor(r() * 4),
        ev: {
          Técnica: 5 + Math.round(r() * 5),
          Táctica: 5 + Math.round(r() * 5),
          Física: 5 + Math.round(r() * 5),
          Actitud: 6 + Math.round(r() * 4),
        },
        apto: r() < 0.07 ? "Vencido" : "Vigente",
        since: 2019 + Math.floor(r() * 7),
      })
    }
  }
  return out
})()
export const byCat = (c: number) => PLAYERS.filter((p) => p.cat === c)
export const ME = PLAYERS.find((p) => p.cat === 2013)!

/* ---------- Torneo ---------- */
export type Team = { id: string; name: string; str: number }
export type Phase = "G" | "QF" | "SF" | "F"
export type Match = {
  id: string
  cat: number
  phase: Phase
  group?: string
  round?: number
  home?: Team
  away?: Team
  day: string
  time: string
  cancha: number
  status: "fin" | "prog" | "tbd"
  h: number | null
  a: number | null
  ph: number | null
  pa: number | null
  edited?: boolean
  winner?: Team
  loser?: Team
}
export type Override = { h: number; a: number; ph: number | null; pa: number | null }
export type Row = { t: Team; pj: number; pg: number; pe: number; pp: number; gf: number; gc: number; pts: number }
export const GROUPS = ["A", "B", "C"] as const

const T: Record<number, { teams: Team[]; groups: Record<string, Team[]> }> = {}
for (const cat of CATS) {
  const r = rng(cat * 131)
  const others = shuffle(r, INST.filter((n) => !n.startsWith("Arkos"))).slice(0, 10)
  const names = shuffle(r, [ARKOS, "Arkos FC - Santa Fe", ...others])
  const teams = names.map((n, i) => ({ id: cat + "-" + i, name: n, str: 1 + r() * 0.9 + (n === ARKOS ? 0.35 : 0) }))
  T[cat] = { teams, groups: { A: teams.slice(0, 4), B: teams.slice(4, 8), C: teams.slice(8, 12) } }
}
export const TEAMS = T

const ROSTER: Record<string, string[]> = {}
function roster(cat: number, name: string) {
  const k = cat + "|" + name
  if (ROSTER[k]) return ROSTER[k]
  if (name === ARKOS) return (ROSTER[k] = byCat(cat).map((p) => p.name))
  const r = rng(hash(k))
  const s = new Set<string>()
  while (s.size < 12) s.add(pick(r, FN) + " " + pick(r, LN))
  return (ROSTER[k] = [...s])
}

const RR = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]]
const cmp = (a: Row, b: Row) =>
  b.pts - a.pts || b.gf - b.gc - (a.gf - a.gc) || b.gf - a.gf || a.t.name.localeCompare(b.t.name)

/** Arma el torneo aplicando los resultados cargados desde el panel. */
export function makeTournament(ov: Record<string, Override>) {
  const cache = new Map<string, unknown>()
  const memo = <T,>(k: string, f: () => T): T => {
    if (!cache.has(k)) cache.set(k, f())
    return cache.get(k) as T
  }

  function applyScore(m: Match, played: boolean): Match {
    const o = ov[m.id]
    if (o) {
      Object.assign(m, { h: o.h, a: o.a, ph: o.ph, pa: o.pa, status: "fin", edited: true })
    } else if (played) {
      const r = rng(hash(m.id))
      m.h = poisson(r, 1.15 * m.home!.str)
      m.a = poisson(r, 1.15 * m.away!.str)
      if (m.phase !== "G" && m.h === m.a) {
        m.ph = 3 + Math.floor(r() * 3)
        m.pa = m.ph + (r() < 0.5 ? -1 : 1)
        if (m.pa < 2) m.pa = 4
      }
      m.status = "fin"
    } else {
      m.h = m.a = null
      m.status = "prog"
    }
    if (m.status === "fin" && m.phase !== "G") {
      const hw = m.h! > m.a! || (m.h === m.a && (m.ph ?? 0) > (m.pa ?? 0))
      m.winner = hw ? m.home : m.away
      m.loser = hw ? m.away : m.home
    }
    return m
  }
  const base = (o: Partial<Match> & Pick<Match, "id" | "cat" | "phase" | "day" | "time" | "cancha">): Match => ({
    status: "tbd",
    h: null,
    a: null,
    ph: null,
    pa: null,
    ...o,
  })

  const groupMatches = (cat: number) =>
    memo("gm" + cat, () => {
      const g = T[cat].groups
      const ci = CATS.indexOf(cat)
      const out: Match[] = []
      GROUPS.forEach((gk, gi) =>
        RR.forEach((p, ri) => {
          for (let j = 0; j < 2; j++) {
            out.push(
              applyScore(
                base({
                  id: `${cat}-G${gk}${ri}${j}`,
                  cat,
                  phase: "G",
                  group: gk,
                  round: ri + 1,
                  home: g[gk][p[j * 2]],
                  away: g[gk][p[j * 2 + 1]],
                  day: ri < 2 ? "Sábado 5/12" : "Domingo 6/12",
                  time: String(8 + ((gi * 2 + j + ri * 3 + ci) % 10)).padStart(2, "0") + ":00",
                  cancha: 1 + ((ci + gi) % 6),
                }),
                true,
              ),
            )
          }
        }),
      )
      return out
    })

  const tables = (cat: number) =>
    memo("tb" + cat, () => {
      const ms = groupMatches(cat)
      const res: Record<string, Row[]> = {}
      for (const gk of GROUPS) {
        const rows = new Map(T[cat].groups[gk].map((t) => [t.id, { t, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, pts: 0 }]))
        for (const m of ms.filter((m) => m.group === gk && m.status === "fin")) {
          const h = rows.get(m.home!.id)!
          const a = rows.get(m.away!.id)!
          h.pj++
          a.pj++
          h.gf += m.h!
          h.gc += m.a!
          a.gf += m.a!
          a.gc += m.h!
          if (m.h! > m.a!) {
            h.pg++
            a.pp++
          } else if (m.h! < m.a!) {
            a.pg++
            h.pp++
          } else {
            h.pe++
            a.pe++
          }
        }
        for (const r of rows.values()) r.pts = r.pg * 3 + r.pe
        res[gk] = [...rows.values()].sort(cmp)
      }
      return { tb: res, ms }
    })

  const ko = (id: string, cat: number, phase: Phase, home: Team | undefined, away: Team | undefined, day: string, time: string, cancha: number, played: boolean) => {
    const m = base({ id, cat, phase, home, away, day, time, cancha })
    return home && away ? applyScore(m, played) : m
  }

  const playoffs = (cat: number) =>
    memo("po" + cat, () => {
      const { tb } = tables(cat)
      const ci = CATS.indexOf(cat)
      const c = 1 + (ci % 6)
      const pos = (i: number) => GROUPS.map((g) => tb[g][i]).sort(cmp)
      const f = pos(0), s = pos(1), th = pos(2), fo = pos(3)
      const oro = [...f, ...s, th[0], th[1]].map((x) => x.t)
      const plata = [th[2], ...fo].sort(cmp).map((x) => x.t)
      const qf = [[0, 7], [3, 4], [1, 6], [2, 5]].map((p, i) => ko(`${cat}-O-QF${i + 1}`, cat, "QF", oro[p[0]], oro[p[1]], "Domingo 6/12", `${14 + i}:00`, c, true))
      const sf = [[0, 1], [2, 3]].map((p, i) => ko(`${cat}-O-SF${i + 1}`, cat, "SF", qf[p[0]].winner, qf[p[1]].winner, "Lunes 7/12", `${10 + i}:00`, c, true))
      const fi = ko(`${cat}-O-F`, cat, "F", sf[0].winner, sf[1].winner, "Domingo 20/12", `${String(9 + ci).padStart(2, "0")}:00`, 1, false)
      const psf = [[0, 3], [1, 2]].map((p, i) => ko(`${cat}-P-SF${i + 1}`, cat, "SF", plata[p[0]], plata[p[1]], "Lunes 7/12", `${12 + i}:00`, c, true))
      const pf = ko(`${cat}-P-F`, cat, "F", psf[0].winner, psf[1].winner, "Domingo 20/12", `${String(9 + ci).padStart(2, "0")}:30`, 2, false)
      return { oro: { qf, sf, f: fi }, plata: { sf: psf, f: pf } }
    })

  const allMatches = (cat: number) => {
    const p = playoffs(cat)
    return [...tables(cat).ms, ...p.oro.qf, ...p.oro.sf, p.oro.f, ...p.plata.sf, p.plata.f]
  }

  const scorers = (cat: number) =>
    memo("sc" + cat, () => {
      const cnt = new Map<string, number>()
      for (const m of allMatches(cat)) {
        if (m.status !== "fin") continue
        for (const [side, g] of [["home", m.h], ["away", m.a]] as const) {
          const team = m[side]!
          const ros = roster(cat, team.name)
          const r = rng(hash(m.id + side))
          for (let i = 0; i < (g ?? 0); i++) {
            const nm = ros[Math.floor(r() * r() * ros.length)]
            const k = nm + "|" + team.name
            cnt.set(k, (cnt.get(k) || 0) + 1)
          }
        }
      }
      return [...cnt.entries()]
        .map(([k, g]) => {
          const [name, team] = k.split("|")
          return { name, team, g }
        })
        .sort((a, b) => b.g - a.g || a.name.localeCompare(b.name))
    })

  const arkosGoals = (p: Player) => scorers(p.cat).find((x) => x.team === ARKOS && x.name === p.name)?.g ?? 0

  const arkosRun = (cat: number) => {
    const { tb } = tables(cat)
    let pos = 0
    let grp = ""
    for (const g of GROUPS) {
      const i = tb[g].findIndex((r) => r.t.name === ARKOS)
      if (i >= 0) {
        pos = i + 1
        grp = g
      }
    }
    const p = playoffs(cat)
    const isA = (t?: Team) => t?.name === ARKOS
    const inM = (m: Match) => isA(m.home) || isA(m.away)
    let stage = "Fase de grupos"
    let cup: "Oro" | "Plata" | null = null
    let final: Match | null = null
    if (p.oro.qf.some(inM)) {
      cup = "Oro"
      stage = "Cuartos · Copa de Oro"
      if (p.oro.sf.some(inM)) stage = "Semifinal · Copa de Oro"
      if (inM(p.oro.f)) {
        stage = "Final · Copa de Oro"
        final = p.oro.f
      }
    } else if (p.plata.sf.some(inM)) {
      cup = "Plata"
      stage = "Semifinal · Copa de Plata"
      if (inM(p.plata.f)) {
        stage = "Final · Copa de Plata"
        final = p.plata.f
      }
    }
    return { pos, grp, stage, cup, final }
  }

  return { tables, playoffs, allMatches, scorers, arkosGoals, arkosRun }
}
export type Tournament = ReturnType<typeof makeTournament>

/* ---------- Planillas de entrenamiento ---------- */
export const TEMPLATES: Record<string, [string, number, string][]> = {
  "Técnica + definición": [["Entrada en calor con pelota", 15, "Movilidad y conducción"], ["Rondo 4 vs 2", 15, "Pase y control orientado"], ["Definición en el área", 25, "Remates de ambas piernas"], ["Partido reducido", 25, "7 vs 7 con dos toques"]],
  "Posesión y juego posicional": [["Activación", 10, "Coordinación"], ["Rondo posicional 5 vs 3", 20, "Salida limpia"], ["Juego de posición", 30, "Superioridad por dentro"], ["Partido condicionado", 30, "Gol vale doble tras 6 pases"]],
  "Físico con pelota": [["Movilidad", 10, "Prevención"], ["Circuito con pelota", 25, "Velocidad y cambios de dirección"], ["Duelos 1 vs 1", 20, "Defensa y ataque"], ["Partido", 25, "Campo reducido"]],
  "Pelota parada": [["Entrada en calor", 15, "Con pelota"], ["Córners ofensivos", 20, "Tres variantes"], ["Tiros libres", 20, "Barrera y ejecución"], ["Partido", 25, "Con pelota parada cada 5 min"]],
  "Pre-partido": [["Activación", 15, "Suave"], ["Repaso táctico", 20, "Rival y bloques"], ["Pelota parada", 15, "Defensiva y ofensiva"], ["Fútbol libre", 20, "Baja intensidad"]],
}

/* ---------- Estado de la demo (se guarda en el navegador) ---------- */
export type Role = "admin" | "coach" | "jugador"
export type DemoState = {
  ov: Record<string, Override>
  pay: Record<string, { medio: string; n: string }>
  att: Record<string, Record<string, "P" | "A" | "T">>
  role: Role | null
  attCat: number
  attDate: string
  torCat: number
  plan: Record<string, { tpl: string; obs: string }>
}
export const freshState = (): DemoState => ({ ov: {}, pay: {}, att: {}, role: null, attCat: 2013, attDate: TRAIN_DATES[0], torCat: 2013, plan: {} })

/** Asistencia de un día: los entrenamientos pasados vienen precargados. */
export function attFor(state: DemoState, cat: number, date: string) {
  const k = cat + "|" + date
  if (state.att[k]) return state.att[k]
  const d: Record<string, "P" | "A" | "T"> = {}
  if (date !== TRAIN_DATES[0]) {
    const r = rng(hash(k))
    for (const p of byCat(cat)) {
      const x = r()
      d[p.id] = x < p.att / 100 ? "P" : x < p.att / 100 + 0.08 ? "T" : "A"
    }
  }
  return d
}

export const NAV: Record<Role, [string, string][]> = {
  admin: [["inicio", "Métricas"], ["jugadores", "Jugadores"], ["cuotas", "Cuotas"], ["asistencia", "Asistencia"], ["torneo", "Torneo"]],
  coach: [["inicio", "Mis categorías"], ["asistencia", "Asistencia"], ["jugadores", "Jugadores"], ["torneo", "Resultados"]],
  jugador: [["inicio", "Mi perfil"]],
}
export const ROLE_NAME: Record<Role, [string, string]> = {
  admin: ["Administración", "Comisión directiva"],
  coach: ["Entrenador", "Prof. Diego Medina · Cat. 2013 y 2014"],
  jugador: ["Jugador", ME.name + " · Cat. " + ME.cat],
}
