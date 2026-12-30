"use client"

/* Entrenador, Coordinación e informe mensual por categoría. */

import { useState } from "react"
import { CATS, COACH_CATS, PLAYERS, TRAIN_DATES, byCat, type Player } from "@/lib/arkos/data"
import { COACHES, COMPETENCIAS, attFor, coachStatus, missingAtt, type DemoState, type Ficha } from "@/lib/arkos/club"
import { fichaDe, findPlayer } from "@/lib/arkos/gestion"
import { Download } from "./icons"
import { useArkos } from "./store"
import { download, toCsv } from "./panel2"
import { Alerts, Avatar, Card, Grid2, Kpi } from "./parts"
import { AttBar, CountUp, Title, cx } from "./ui"

/** "Dom 20/12" → fecha ordenable. La temporada de la demo va de diciembre 2026 a 2027. */
const fecha = (day: string) => {
  const m = day.match(/(\d{1,2})\/(\d{1,2})/)
  return m ? `${m[2] === "12" ? 2026 : 2027}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : ""
}
const ahora = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }
export const cargado = (f: Ficha) => !!f.res || !!f.pos
const sinCargar = (fichas: Ficha[]) => fichas.filter((f) => !cargado(f) && fecha(f.day) < ahora())
const proximos = (fichas: Ficha[]) => fichas.filter((f) => !cargado(f) && fecha(f.day) >= ahora()).sort((a, b) => fecha(a.day).localeCompare(fecha(b.day)))
const prom = (ps: Player[]) => Math.round(ps.reduce((s, p) => s + p.att, 0) / Math.max(1, ps.length))
const porApellido = (a: Player, b: Player) => a.name.split(" ").slice(1).join(" ").localeCompare(b.name.split(" ").slice(1).join(" "), "es") || a.name.localeCompare(b.name, "es")
const ranking = (cat: number) => [...byCat(cat)].sort((a, b) => b.att - a.att || porApellido(a, b))

/* ---------- Ranking de asistencia (entrenador y jugador) ---------- */
export function RankingFamilia({ me }: { me: Player }) {
  const list = ranking(me.cat)
  const pos = list.findIndex((p) => p.id === me.id) + 1
  const fila = (p: Player, i: number) => (
    <div key={p.id} className={cx("lrow cut cut-s grid-cols-[28px_minmax(0,1fr)_auto]!", p.id === me.id && "sel")}>
      <b className="d text-xl">{i}</b>
      <span><b>{p.name}</b></span>
      <AttBar v={p.att} />
    </div>
  )
  return (
    <Card title="Ranking de asistencia" sub={`Cat. ${me.cat} · vas ${pos}° de ${list.length}`}>
      <div className="grid gap-1">
        {list.slice(0, 5).map((p, i) => fila(p, i + 1))}
        {pos > 5 && fila(me, pos)}
      </div>
      <p className="mut m-0 text-xs">Se muestran los 5 primeros y tu puesto.</p>
    </Card>
  )
}

/* ---------- Inicio del entrenador ---------- */
export function PanelCoach() {
  const { S, set, go, setModal } = useArkos()
  const [orden, setOrden] = useState<"az" | "rank">("az")
  const mios = PLAYERS.filter((p) => COACH_CATS.includes(p.cat))
  const next = proximos(S.fichas.filter((f) => COACH_CATS.includes(f.cat)))
  return (
    <>
      <Title t="Mis categorías" p={`Prof. Diego Medina · Categorías ${COACH_CATS.join(" y ")}`} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <Kpi label="Jugadores" hl><CountUp to={mios.length} /></Kpi>
        <Kpi label="Asistencia" sub="Último mes" meter={prom(mios)} d={0.06}><CountUp to={prom(mios)} />%</Kpi>
        <Kpi label="Próximos partidos" d={0.12}><CountUp to={next.length} /></Kpi>
      </div>
      <Alerts cats={COACH_CATS} />
      <Card title="Próximos partidos" sub={next.length ? undefined : "No hay partidos cargados"}>
        <div className="grid gap-1">
          {next.map((f) => (
            <div key={f.id} className="lrow click cut cut-s grid-cols-[minmax(0,1fr)_auto]!" onClick={() => go("#/panel/partidos")}>
              <span><b>Cat. {f.cat} · vs {f.rival}</b><small>{f.comp} · {f.day} · {f.time} hs · {f.local ? "Local" : "Visitante"}</small></span>
              <span className="chip cut cut-s">{f.conv.length ? `${f.conv.length} citados` : "Sin citar"}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="dates flex flex-wrap gap-1.5">
        {([["az", "Por abecedario"], ["rank", "Ranking de asistencia"]] as const).map(([k, t]) => <button key={k} className={cx("cut cut-s", orden === k && "on")} onClick={() => setOrden(k)}>{t}</button>)}
      </div>
      <Grid2>
        {COACH_CATS.map((c, i) => (
          <Card key={c} title={`Categoría ${c}`} sub={`${byCat(c).length} jugadores · ${prom(byCat(c))}% de asistencia`} d={i * 0.08}>
            <button className="btn red cut sm justify-self-start" onClick={() => { set((s) => ({ ...s, attCat: c, attDate: TRAIN_DATES[0] })); go("#/panel/asistencia") }}>Tomar asistencia</button>
            <div className="grid max-h-[420px] gap-1 overflow-auto">
              {(orden === "az" ? [...byCat(c)].sort(porApellido) : ranking(c)).map((p, n) => (
                <div key={p.id} className="lrow click cut cut-s" onClick={() => setModal({ kind: "ficha", id: p.id })}>
                  <Avatar p={p} />
                  <span><b>{orden === "rank" ? `${n + 1}° ` : ""}{p.name}</b></span>
                  <AttBar v={p.att} />
                  <span className="mut">→</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </Grid2>
    </>
  )
}

/* ---------- Inicio de Coordinación ---------- */
export function PanelCoord() {
  const { S, go, toast } = useArkos()
  const pendientes = sinCargar(S.fichas)
  const coach = (cat: number) => COACHES.find((c) => c.cats.includes(cat))?.name ?? ""
  return (
    <>
      <Title t="Supervisión de entrenadores" p="Resultados, asistencias y planificaciones de cada categoría, de un vistazo." />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Resultados sin cargar" hl><CountUp to={pendientes.length} /></Kpi>
        <Kpi label="Asistencias sin cargar" sub="Entrenamientos pasados" d={0.06}><CountUp to={missingAtt(S, CATS).length} /></Kpi>
        <Kpi label="Planificaciones subidas" d={0.12}><CountUp to={S.planFiles.length} /></Kpi>
        <Kpi label="Autorizaciones pendientes" d={0.18}><CountUp to={Object.values(S.auth).filter((a) => a === "pend").length} /></Kpi>
      </div>
      <Card title="Resultados sin cargar" sub={pendientes.length ? pendientes.length === 1 ? "1 partido ya jugado" : `${pendientes.length} partidos ya jugados` : "Todo cargado"}>
        <div className="grid gap-1">
          {pendientes.map((f) => (
            <div key={f.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
              <span><b>Cat. {f.cat} · vs {f.rival}</b><small>{f.comp} · {f.day} · {coach(f.cat)}</small></span>
              <button className="btn sm cut" onClick={() => toast("Recordatorio para " + coach(f.cat) + " listo (demo)")}>Recordar</button>
            </div>
          ))}
        </div>
      </Card>
      <Alerts cats={CATS} />
      <Card title="Cuerpo técnico" sub="Datos del último mes">
        <div className="grid gap-1.5">
          {COACHES.map((c) => {
            const st = coachStatus(S, c)
            return (
              <div key={c.id} className="lrow click cut cut-s grid-cols-[minmax(0,1fr)_auto]! md:grid-cols-[minmax(0,1.2fr)_repeat(3,auto)]!" onClick={() => go("#/panel/categorias")}>
                <span><b>{c.name}</b><small>Cat. {c.cats.join(" y ")}</small></span>
                <span className="chip cut cut-s">Asistencia {st.att}%</span>
                <span className={cx("chip cut cut-s", st.miss ? "warn" : "ok")}>{st.miss ? `${st.miss} sin cargar` : "Al día"}</span>
                <span className="chip cut cut-s">{st.planes} planif.</span>
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}

/* ---------- Categorías e informe mensual ---------- */
const WEEKS_MES = ["Semana del 7/12", "Semana del 14/12"]

function informe(S: DemoState, cat: number) {
  const ps = byCat(cat)
  const coach = COACHES.find((c) => c.cats.includes(cat))!
  const todos = [...PLAYERS, ...Object.entries(S.fj).flatMap(([id, f]) => (f.baja ? findPlayer(S.nuevos, id) ?? [] : []))].filter((p) => p.cat === cat)
  const delMes = (f?: string) => /\/12(\/2026)?$/.test(f ?? "")
  const bajas = todos.filter((p) => delMes(fichaDe(S.fj, p).baja?.fecha))
  const nuevos = todos.filter((p) => delMes(fichaDe(S.fj, p).alta))
  const dias = TRAIN_DATES.map((d) => Object.values(attFor(S, cat, d))).filter((m) => m.length)
  const presentes = dias.map((m) => m.filter((x) => x !== "A").length)
  const marcas = dias.reduce((s, m) => s + m.length, 0)
  const partidos = S.fichas.filter((f) => f.cat === cat && cargado(f) && fecha(f.day).startsWith("2026-12"))
  return {
    coach, activos: ps.length, nuevos, bajas,
    pct: marcas ? Math.round((presentes.reduce((a, b) => a + b, 0) / marcas) * 100) : 0,
    promedio: dias.length ? Math.round(presentes.reduce((a, b) => a + b, 0) / dias.length) : 0,
    resultados: COMPETENCIAS.map((c) => [c, partidos.filter((f) => f.comp === c).map((f) => (f.res ? `${f.res.gf}-${f.res.gc} vs ${f.rival}` : `${f.pos} vs ${f.rival}`))] as const),
    asistenciasOk: missingAtt(S, [cat]).length === 0,
    planesOk: WEEKS_MES.every((w) => S.planFiles.some((f) => f.by === coach.id && f.week === w)),
    menosPartidos: [...ps].sort((a, b) => a.conv - b.conv || porApellido(a, b)).slice(0, 3),
    menosAsist: [...ps].sort((a, b) => a.att - b.att || porApellido(a, b)).slice(0, 3),
  }
}

export function PanelCategorias() {
  const { S } = useArkos()
  const [cat, setCat] = useState(CATS[2])
  const r = informe(S, cat)
  const nombres = (l: Player[]) => l.map((p) => p.name).join(", ") || "Ninguno"
  const siNo = (v: boolean) => <span className={cx("chip cut cut-s", v ? "ok" : "bad")}>{v ? "SÍ" : "NO"}</span>
  const exportar = () => download(`informe-${cat}-diciembre.csv`, toCsv([
    ["Dato", "Valor"], ["Categoría", cat], ["Entrenador", r.coach.name], ["Jugadores activos", r.activos],
    ["Nuevos en el mes", r.nuevos.length], ["Bajas en el mes", r.bajas.length], ["Quiénes se dieron de baja", nombres(r.bajas)],
    ["% de asistencia", r.pct], ["Promedio por entrenamiento", r.promedio],
    ...r.resultados.map(([c, l]) => [c, l.join(" / ") || "Sin partidos"]),
    ["Asistencias completas", r.asistenciasOk ? "SÍ" : "NO"], ["Planificaciones completas", r.planesOk ? "SÍ" : "NO"],
    ["Menos convocatorias", r.menosPartidos.map((p) => `${p.name} (${p.conv})`).join(", ")],
    ["Menos asistencia", r.menosAsist.map((p) => `${p.name} (${p.att}%)`).join(", ")],
  ]))
  return (
    <>
      <Title t="Categorías" p="Resumen e informe mensual · Diciembre 2026" right={<button className="btn ghost cut" onClick={exportar}><Download size={15} /> Exportar informe</button>} />
      <div className="dates flex flex-wrap gap-1.5">
        {CATS.map((c) => <button key={c} className={cx("cut cut-s", c === cat && "on")} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" key={cat}>
        <Kpi label="Activos" hl sub={r.coach.name}><CountUp to={r.activos} /></Kpi>
        <Kpi label="Nuevos / bajas" sub="En el mes">{r.nuevos.length} / {r.bajas.length}</Kpi>
        <Kpi label="Asistencia" meter={r.pct}><CountUp to={r.pct} />%</Kpi>
        <Kpi label="Por entrenamiento" sub="Jugadores en promedio"><CountUp to={r.promedio} /></Kpi>
      </div>
      <Grid2>
        <Card title="Resultados del mes">
          <div className="grid gap-1">
            {r.resultados.map(([c, l]) => (
              <div key={c} className="lrow cut cut-s grid-cols-[minmax(0,1fr)]!">
                <span><b>{c}</b><small className="whitespace-normal!">{l.join(" · ") || "Sin partidos cargados"}</small></span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Cumplimiento del entrenador" d={0.08}>
          <div className="flex items-center justify-between gap-3 text-sm">Completó todas las asistencias {siNo(r.asistenciasOk)}</div>
          <div className="flex items-center justify-between gap-3 text-sm">Presentó todas las planificaciones semanales {siNo(r.planesOk)}</div>
          <p className="mut m-0 text-sm"><b className="text-(--fg)">Bajas del mes:</b> {nombres(r.bajas)}</p>
          <p className="mut m-0 text-sm"><b className="text-(--fg)">Nuevos del mes:</b> {nombres(r.nuevos)}</p>
        </Card>
        {([["Menos partidos", "Convocatorias de la temporada", r.menosPartidos, (p: Player) => String(p.conv)], ["Menos asistencia", "Último mes", r.menosAsist, (p: Player) => p.att + "%"]] as const).map(([t, s, l, v]) => (
          <Card key={t} title={t} sub={s}>
            <div className="grid gap-1">
              {l.map((p) => (
                <div key={p.id} className="lrow cut cut-s">
                  <Avatar p={p} />
                  <span><b>{p.name}</b></span>
                  <span className="chip cut cut-s">{v(p)}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </Grid2>
    </>
  )
}
