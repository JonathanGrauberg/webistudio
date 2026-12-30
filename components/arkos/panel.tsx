"use client"

import { useState, type ReactNode } from "react"
import {
  CATS, COACH_CATS, GROUPS, ME, MONTHS, PLAYERS, TEMPLATES, TRAIN_DATES,
  byCat, hash, money, moneyM, type Match,
} from "@/lib/arkos/data"
import { NAV, PARTIDOS_TEMPORADA, ROLE_NAME, attFor, cuotaJug, convByMonth, deudaOf, freshState, paseOf, refBenefit } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { Bell, Globe, Lock, LogOut, Plus, RotateCcw, Search, X } from "./icons"
import { useArkos } from "./store"
import {
  PASES_OPC, TIPOS_CUOTA, cajaDeCobro, fichaDe, findPlayer, lesionActiva, nuevoJugador, tarifaCat,
  type FichaJ, type Tarifas,
} from "@/lib/arkos/gestion"
import { hoy } from "./gestion"
import { shrink } from "./panel2"
import { Alerts, Avatar, Card, Grid2, Kpi, useOwe } from "./parts"
import { AptoChip, AttBar, Badge, Bar, BarChart, CountUp, Donut, Logo, OweChip, Reveal, Title, cx, delay } from "./ui"

/* ---------- Estructura ---------- */
export function Shell({ page, children }: { page: string; children: ReactNode }) {
  const { S, set, go, toast } = useArkos()
  const role = S.role!
  const reset = () => {
    set((s) => ({ ...freshState(), role: s.role }))
    toast("Demo reiniciada")
  }
  const logout = () => {
    set((s) => ({ ...s, role: null }))
    go("#/ingresar")
  }
  return (
    <div className="grid min-h-[calc(100vh-var(--strip))] grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="side sticky top-0 z-20 flex min-w-0 flex-row flex-wrap items-center gap-2.5 border-b px-4 py-3 md:h-[calc(100vh-var(--strip))] md:flex-col md:flex-nowrap md:items-stretch md:gap-[22px] md:border-b-0 md:px-4 md:py-[22px]">
        <a href="#/panel" className="group flex items-center gap-3">
          <span className="transition-transform duration-500 group-hover:-rotate-6">
            <Logo />
          </span>
          <span>
            <b className="d block text-[19px] leading-none tracking-[.04em]">{CONFIG.CLUB}</b>
          </span>
        </a>
        <div className="cut cut-s hidden gap-0.5 bg-(--s2) px-3 py-2.5 md:grid">
          <small className="d text-[11px] font-bold tracking-[.16em] text-(--red)">{ROLE_NAME[role][0]}</small>
          <b className="text-sm font-semibold">{ROLE_NAME[role][1]}</b>
        </div>
        <nav className="snav order-3 grid w-full auto-cols-max grid-flow-col gap-0.5 overflow-x-auto [scrollbar-width:none] md:order-none md:grid-flow-row">
          {NAV[role].map(([k, t]) => (
            <a key={k} href={`#/panel/${k}`} className={k === page ? "on" : ""}>
              {t}
            </a>
          ))}
        </nav>
        <div className="d ml-auto flex gap-0 text-[13px] font-semibold tracking-[.1em] text-(--mut) md:mt-auto md:ml-0 md:grid md:gap-1.5">
          <a href="#/" className="hidden items-center gap-2 px-3 py-2 hover:text-(--fg) md:flex">
            <Globe size={14} /> Ver web del club
          </a>
          {CONFIG.DEMO && (
            <button onClick={reset} className="hidden items-center gap-2 px-3 py-2 text-left uppercase hover:text-(--fg) md:flex">
              <RotateCcw size={14} /> Reiniciar demo
            </button>
          )}
          <button onClick={logout} className="flex items-center gap-2 px-3 py-2 text-left uppercase hover:text-(--fg)">
            <LogOut size={14} /> Salir
          </button>
        </div>
      </aside>
      <main className="grid min-w-0 content-start gap-[22px] px-[clamp(16px,3vw,36px)] pt-5 pb-16 md:pt-7" key={page}>
        {children}
      </main>
    </div>
  )
}

/* ---------- Administración ---------- */
export function PanelDash() {
  const { T, setModal, toast } = useArkos()
  const owe = useOwe()
  const act = PLAYERS.length
  const al = PLAYERS.filter((p) => owe(p) === 0).length
  const d1 = PLAYERS.filter((p) => owe(p) === 1).length
  const d2 = act - al - d1
  const { S } = useArkos()
  const esp = PLAYERS.reduce((s, p) => s + cuotaJug(S, p), 0)
  const cob = PLAYERS.filter((p) => owe(p) === 0).reduce((s, p) => s + cuotaJug(S, p), 0)
  const deuda = PLAYERS.reduce((s, p) => s + deudaOf(S, p), 0)
  const att = Math.round(PLAYERS.reduce((s, p) => s + p.att, 0) / act)
  const hist = MONTHS.map((m, i) => {
    const e = Math.round((esp * (act - 14 + i * 3)) / act)
    return { m, e, c: i === 5 ? cob : Math.round(e * (0.74 + i * 0.025 + (hash(m) % 4) / 100)) }
  })
  const deud = PLAYERS.filter((p) => owe(p) >= 2).sort((a, b) => owe(b) - owe(a)).slice(0, 6)
  const aptos = PLAYERS.filter((p) => p.apto === "Vencido").slice(0, 5)
  const maxC = Math.max(...CATS.map((c) => byCat(c).length))
  return (
    <>
      <Title t="Métricas del club" p="Diciembre 2026 · se actualiza con cada pago, asistencia y resultado cargado" right={<a className="btn ghost cut" href="#/panel/cuotas">Ir a cuotas</a>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Jugadores activos" hl sub="▲ 11 desde julio" subUp>
          <CountUp to={act} />
        </Kpi>
        <Kpi label="Cuotas al día" sub={`${al} de ${act} jugadores`} meter={(al / act) * 100} d={0.06}>
          <CountUp to={Math.round((al / act) * 100)} />%
        </Kpi>
        <Kpi label="Cobrado diciembre" sub={`de ${moneyM(esp)} esperado`} meter={(cob / esp) * 100} d={0.12}>
          <CountUp to={cob} format={moneyM} />
        </Kpi>
        <Kpi label="Asistencia promedio" sub="▲ 4 pts vs. noviembre" subUp d={0.18}>
          <CountUp to={att} />%
        </Kpi>
      </div>
      <Grid2 wide>
        <Card title="Cobranza mensual" sub={<div className="flex gap-4 text-[13px] text-(--mut)"><span className="flex items-center gap-1.5"><i className="size-2.5 bg-(--s3)" />Esperado</span><span className="flex items-center gap-1.5"><i className="size-2.5 bg-(--red)" />Cobrado</span></div>}>
          <BarChart data={hist} />
        </Card>
        <Card title="Estado de cuotas" sub={`Deuda total ${money(deuda)}`} d={0.08}>
          <div className="grid grid-cols-[minmax(110px,150px)_minmax(0,1fr)] items-center gap-[18px]">
            <Donut parts={[{ v: al, c: "var(--ok)" }, { v: d1, c: "var(--warn)" }, { v: d2, c: "var(--bad)" }]} />
            <div className="grid gap-2.5 text-sm">
              {([["var(--ok)", "Al día", al], ["var(--warn)", "Debe 1 mes", d1], ["var(--bad)", "Debe 2 o más", d2]] as const).map(([c, t, n]) => (
                <div key={t} className="grid grid-cols-[12px_1fr_auto] items-center gap-2.5 whitespace-nowrap">
                  <i className="size-3" style={{ background: c }} />
                  {t}
                  <b className="d text-xl">{n}</b>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Grid2>
      <Grid2>
        <Card title="Jugadores por categoría" sub="Masculino y femenino">
          <div className="grid gap-2">
            {CATS.map((c, i) => {
              const n = byCat(c).length
              return (
                <div key={c} className="grid grid-cols-[52px_1fr_34px] items-center gap-2.5 text-[13px]">
                  <b className="d text-base">{c}</b>
                  <span className="bar block h-3.5">
                    <i style={{ width: `${(n / maxC) * 100}%`, animationDelay: `${i * 0.05}s` }} />
                  </span>
                  <span className="d text-right text-[15px] font-bold">{n}</span>
                </div>
              )
            })}
          </div>
        </Card>
        <Card title="Para contactar" sub="Deben 2 meses o más" d={0.08}>
          <div className="grid gap-1">
            {deud.length ? (
              deud.map((p) => (
                <div key={p.id} className="lrow c3 cut cut-s">
                  <Avatar p={p} />
                  <span>
                    <b>{p.name}</b>
                    <small>
                      <span className="text-(--bad)">Debe {owe(p)} meses</span> · Cat. {p.cat} · {p.tutor}
                    </small>
                  </span>
                  <button className="btn sm cut" onClick={() => toast("Recordatorio listo para " + p.tutor + " (demo)")}>
                    <Bell size={13} /> Avisar
                  </button>
                </div>
              ))
            ) : (
              <p className="mut">Nadie debe 2 meses o más.</p>
            )}
          </div>
        </Card>
      </Grid2>
      <Grid2>
        <Card title="Aptos médicos vencidos" sub={`${aptos.length} jugadores`} d={0.08}>
          <div className="grid gap-1">
            {aptos.map((p) => (
              <div key={p.id} className="lrow click cut cut-s" onClick={() => setModal({ kind: "ficha", id: p.id })}>
                <Avatar p={p} />
                <span>
                  <b>{p.name}</b>
                  <small>Cat. {p.cat}</small>
                </span>
                <span className="chip bad cut cut-s">Vencido</span>
                <span className="mut">→</span>
              </div>
            ))}
          </div>
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Entrenador ---------- */
export function PanelCoach() {
  const { set, go, setModal } = useArkos()
  const owe = useOwe()
  return (
    <>
      <Title t="Mis categorías" p="Prof. Diego Medina · Lunes, miércoles y viernes de 18 a 19:30 hs" />
      <Alerts cats={COACH_CATS} />
      <Grid2>
        {COACH_CATS.map((c, i) => {
          const ps = byCat(c)
          const att = Math.round(ps.reduce((s, p) => s + p.att, 0) / ps.length)
          const deb = ps.filter((p) => owe(p) > 0).length
          return (
            <Card key={c} title={`Categoría ${c}`} d={i * 0.08}>
              <div className="dl">
                <div className="cut cut-s"><small>Jugadores</small><b><CountUp to={ps.length} /></b></div>
                <div className="cut cut-s"><small>Asistencia</small><b><CountUp to={att} />%</b></div>
                <div className="cut cut-s"><small>Con deuda</small><b><CountUp to={deb} /></b></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn red cut sm" onClick={() => { set((s) => ({ ...s, attCat: c, attDate: TRAIN_DATES[0] })); go("#/panel/asistencia") }}>
                  Tomar asistencia
                </button>
              </div>
            </Card>
          )
        })}
      </Grid2>
      <Card title="Jugadores con baja asistencia" sub="Menos de 70% en el último mes">
        <div className="grid gap-1">
          {PLAYERS.filter((p) => COACH_CATS.includes(p.cat) && p.att < 70).map((p) => (
            <div key={p.id} className="lrow click cut cut-s" onClick={() => setModal({ kind: "ficha", id: p.id })}>
              <Avatar p={p} />
              <span>
                <b>{p.name}</b>
                <small>Cat. {p.cat}</small>
              </span>
              <AttBar v={p.att} />
              <span className="mut">→</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}

/* ---------- Jugadores ---------- */
export function PanelJugadores() {
  const { S, setModal } = useArkos()
  const owe = useOwe()
  const admin = S.role === "admin" || S.role === "presidencia"
  const puedeCargar = S.role === "admin"
  const cats = S.role === "coach" ? COACH_CATS : CATS
  const [nuevo, setNuevo] = useState(false)
  const [q, setQ] = useState("")
  const [cat, setCat] = useState(0)
  const [st, setSt] = useState("")
  const list = PLAYERS.filter(
    (p) =>
      (S.role !== "coach" || cats.includes(p.cat)) &&
      (!cat || p.cat === cat) &&
      (!q || (p.name + " " + p.tutor).toLowerCase().includes(q.toLowerCase())) &&
      (st === "" || (st === "2" ? owe(p) >= 2 : owe(p) === +st)),
  )
  return (
    <>
      <Title t="Jugadores" p={`${PLAYERS.filter((p) => S.role !== "coach" || cats.includes(p.cat)).length} jugadores · tocá uno para ver su ficha${puedeCargar ? "" : " · solo Administración agrega jugadores"}`} right={puedeCargar ? <button className="btn red cut" onClick={() => setNuevo(!nuevo)}><Plus size={15} /> Nuevo jugador</button> : undefined} />
      {nuevo && puedeCargar && <NuevoJugador done={() => setNuevo(false)} />}
      <div className="fade-up flex flex-wrap gap-2.5" style={delay(0.1)}>
        <label className="inp cut cut-s flex flex-[1_1_240px] items-center gap-2">
          <Search size={15} className="text-(--mut)" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o tutor" className="w-full bg-transparent outline-none" />
        </label>
        <select className="inp cut cut-s" value={cat} onChange={(e) => setCat(+e.target.value)}>
          <option value={0}>Todas las categorías</option>
          {cats.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {admin && (
          <select className="inp cut cut-s" value={st} onChange={(e) => setSt(e.target.value)}>
            <option value="">Todas las cuotas</option>
            <option value="0">Al día</option>
            <option value="1">Debe 1 mes</option>
            <option value="2">Debe 2 o más</option>
          </select>
        )}
      </div>
      <div className="ptable cut fade-up" style={delay(0.18)}>
        <table>
          <thead>
            <tr>
              <th>Jugador</th><th>Cat.</th><th>Asistencia</th><th>Convocado</th>{admin && <th>Cuota</th>}<th>Pase</th><th>Apto</th>
            </tr>
          </thead>
          <tbody>
            {list.length ? (
              list.map((p) => (
                <tr key={p.id} onClick={() => setModal({ kind: "ficha", id: p.id })}>
                  <td>
                    <span className="flex items-center gap-2.5 font-semibold">
                      <Avatar p={p} />
                      {p.name}
                    </span>
                  </td>
                  <td>{p.cat}</td>
                  <td><AttBar v={p.att} /></td>
                  <td className="num">{p.conv}/{PARTIDOS_TEMPORADA}</td>
                  {admin && <td><OweChip o={owe(p)} /></td>}
                  <td className="whitespace-nowrap text-[13px] text-(--mut)">{fichaDe(S.fj, p).pase ?? paseOf(p)}</td>
                  <td><AptoChip apto={p.apto} /></td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={7} className="mut">No hay jugadores con esos filtros.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Cuotas ---------- */
export function PanelCuotas() {
  const { S, setModal } = useArkos()
  const owe = useOwe()
  const [q, setQ] = useState("")
  const [solo, setSolo] = useState(false)
  const al = PLAYERS.filter((p) => owe(p) === 0).length
  const deuda = PLAYERS.reduce((s, p) => s + deudaOf(S, p), 0)
  const cobrado = PLAYERS.filter((p) => owe(p) === 0).reduce((s, p) => s + cuotaJug(S, p), 0)
  const pagosHoy = Object.keys(S.pay).length
  const ps = PLAYERS.slice()
    .sort((a, b) => b.owe - a.owe || a.cat - b.cat)
    .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()))
    .filter((p) => !solo || owe(p) > 0)
  return (
    <>
      <Title t="Cuotas" p="Diciembre 2026 · la cuota depende de la categoría y del descuento de cada jugador" />
      {S.role === "admin" && <TarifasCard />}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Al día" sub={`de ${PLAYERS.length} jugadores`}><CountUp to={al} /></Kpi>
        <Kpi label="Deuda total" sub={`${PLAYERS.length - al} con cuotas pendientes`} d={0.06}><CountUp to={deuda} format={moneyM} /></Kpi>
        <Kpi label="Cobrado diciembre" sub="Efectivo y transferencia" d={0.12}><CountUp to={cobrado} format={moneyM} /></Kpi>
        <Kpi label="Pagos registrados hoy" sub="Desde este panel" hl d={0.18}><CountUp to={pagosHoy} /></Kpi>
      </div>
      <div className="fade-up flex flex-wrap gap-2.5" style={delay(0.2)}>
        <label className="inp cut cut-s flex flex-[1_1_240px] items-center gap-2">
          <Search size={15} className="text-(--mut)" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar jugador" className="w-full bg-transparent outline-none" />
        </label>
        <div className="dates flex gap-1.5">
          <button className={cx("cut cut-s", !solo && "on")} onClick={() => setSolo(false)}>Todos</button>
          <button className={cx("cut cut-s", solo && "on")} onClick={() => setSolo(true)}>Solo deudores · {PLAYERS.length - al}</button>
        </div>
      </div>
      <div className="grid gap-1">
        {ps.map((p) => {
          const o = owe(p)
          const paid = S.pay[p.id]
          return (
            <div key={p.id} className="lrow cut cut-s">
              <Avatar p={p} />
              <span>
                <b>{p.name}</b>
                <small>
                  Cat. {p.cat} · Cuota {money(cuotaJug(S, p))}{fichaDe(S.fj, p).tipo ? ` (${fichaDe(S.fj, p).tipo})` : ""} · {o ? `Adeuda ${money(deudaOf(S, p))}` : paid ? `Pagó hoy por ${paid.medio.toLowerCase()} · Comprobante N° ${paid.n}` : "Pagó diciembre"}
                </small>
              </span>
              <OweChip o={o} />
              {o ? (
                S.role === "admin" ? <button className="btn red sm cut" onClick={() => setModal({ kind: "pay", id: p.id })}>Registrar pago</button> : <span />
              ) : (
                <span className="btn ghost sm cut pointer-events-none opacity-60">Al día</span>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------- Asistencia ---------- */
export function PanelAsistencia() {
  const { S, set, toast } = useArkos()
  const owe = useOwe()
  const cats = S.role === "coach" ? COACH_CATS : CATS
  const cat = cats.includes(S.attCat) ? S.attCat : cats[0]
  const date = S.attDate
  const key = cat + "|" + date
  const d = attFor(S, cat, date)
  const ps = byCat(cat)
  const c = { P: 0, A: 0, T: 0 }
  ;ps.forEach((p) => d[p.id] && c[d[p.id]]++)
  const plan = S.plan[key] || { tpl: "Técnica + definición", obs: "" }
  const setAtt = (next: typeof d) => set((s) => ({ ...s, att: { ...s.att, [key]: next } }))
  const setPlan = (p: Partial<typeof plan>) => set((s) => ({ ...s, plan: { ...s.plan, [key]: { ...plan, ...p } } }))
  return (
    <>
      <Title t="Asistencia" p="Un toque por jugador. Se guarda y la ven coordinación y administración al instante." />
      <Alerts cats={cats} />
      <div className="fade-up flex flex-wrap gap-2.5" style={delay(0.1)}>
        <select className="inp cut cut-s" value={cat} onChange={(e) => set((s) => ({ ...s, attCat: +e.target.value }))}>
          {cats.map((x) => <option key={x}>{x}</option>)}
        </select>
        <div className="dates flex flex-wrap gap-1.5">
          {TRAIN_DATES.map((x) => (
            <button key={x} className={cx("cut cut-s", x === date && "on")} onClick={() => set((s) => ({ ...s, attDate: x }))}>
              {x}
              {x === TRAIN_DATES[0] ? " · hoy" : ""}
            </button>
          ))}
        </div>
      </div>
      <Grid2 wide>
        <div className="grid content-start gap-1.5">
          {ps.map((p, i) => (
            <div key={p.id} className="att-row cut cut-s fade-up" style={delay(0.12 + Math.min(i, 10) * 0.03)}>
              <Avatar p={p} />
              <span>
                <b className="block font-semibold">{p.name}</b>
                {lesionActiva(S.lesiones, p.id) && <small className="block text-xs text-(--warn)">Lesionado · {lesionActiva(S.lesiones, p.id)!.detalle} (falta justificada)</small>}
                {owe(p) > 0 && <small className="block text-xs text-(--bad)">Cuota pendiente</small>}
              </span>
              <span className="pat flex gap-1">
                {(["P", "A", "T"] as const).map((v) => (
                  <button
                    key={v}
                    className={cx(v, d[p.id] === v && "on", "cut cut-s")}
                    aria-label={{ P: "Presente", A: "Ausente", T: "Tarde" }[v]}
                    aria-pressed={d[p.id] === v}
                    onClick={() => setAtt({ ...d, [p.id]: v })}
                  >
                    {v}
                  </button>
                ))}
              </span>
            </div>
          ))}
          <p className="mut m-0 text-[13px]">¿Vino un chico que no está en la lista? Avisale a Administración: solo ellos inscriben, así queda con su ficha y seguro.</p>
          <div className="cut cut-s sticky bottom-0 flex flex-wrap items-center justify-between gap-3 bg-(--s2) px-4 py-3.5">
            <span className="d font-bold tracking-[.06em]">
              <span className="text-(--ok)">{c.P} presentes</span> · <span className="text-(--warn)">{c.T} tarde</span> · <span className="text-(--bad)">{c.A} ausentes</span> · {ps.length - c.P - c.T - c.A} sin marcar
            </span>
            <span className="flex gap-2">
              <button className="btn sm cut" onClick={() => setAtt(Object.fromEntries(ps.map((p) => [p.id, "P" as const])))}>Todos presentes</button>
              <button className="btn red sm cut" onClick={() => { setAtt(d); toast("Asistencia y planilla guardadas · Cat. " + cat) }}>Guardar</button>
            </span>
          </div>
        </div>
        <Card title="Planilla del día" sub={`Cat. ${cat} · ${date}`}>
          <label className="mut text-[13px]" htmlFor="tpl">Plantilla</label>
          <select id="tpl" className="inp cut cut-s" value={plan.tpl} onChange={(e) => setPlan({ tpl: e.target.value })}>
            {Object.keys(TEMPLATES).map((t) => <option key={t}>{t}</option>)}
          </select>
          <div className="grid gap-1" key={plan.tpl}>
            {TEMPLATES[plan.tpl].map((t, i) => (
              <div key={t[0]} className="lrow cut cut-s fade-up grid-cols-[auto_1fr_auto]!" style={delay(i * 0.06)}>
                <span className="avatar cut cut-s">{t[1]}&apos;</span>
                <span>
                  <b>{t[0]}</b>
                  <small>{t[2]}</small>
                </span>
                <span className="mut">{i === 0 ? "Inicio" : ""}</span>
              </div>
            ))}
          </div>
          <label className="mut text-[13px]" htmlFor="obs">Observaciones</label>
          <textarea id="obs" className="inp cut cut-s min-h-[84px] w-full resize-y" value={plan.obs} onChange={(e) => setPlan({ obs: e.target.value })} placeholder="Ej.: buen trabajo en presión alta, repetir definición de zurda" />
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Resultados ---------- */
const parseN = (v: string) => {
  v = v.trim()
  if (v === "") return null
  const n = parseInt(v, 10)
  return isNaN(n) || n < 0 || n > 30 ? NaN : n
}

function ResRow({ m }: { m: Match }) {
  const { set, toast, celebrate } = useArkos()
  const isK = m.phase !== "G"
  const s = (x: number | null) => (x == null ? "" : String(x))
  const [v, setV] = useState({ h: s(m.h), a: s(m.a), ph: s(m.ph), pa: s(m.pa) })
  const [flash, setFlash] = useState(0)
  if (m.status === "tbd") return null
  const field = (k: keyof typeof v, label: string, pen?: boolean) => (
    <input className={pen ? "pen" : undefined} value={v[k]} inputMode="numeric" aria-label={label} placeholder={pen ? "pen" : undefined} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
  )
  const save = () => {
    const h = parseN(v.h), a = parseN(v.a)
    let ph = parseN(v.ph), pa = parseN(v.pa)
    if (h == null || a == null || Number.isNaN(h) || Number.isNaN(a)) return toast("Completá los goles de los dos equipos")
    if (isK && h === a) {
      if (ph == null || pa == null || Number.isNaN(ph) || Number.isNaN(pa) || ph === pa) return toast("Empate: completá los penales con un ganador")
    } else ph = pa = null
    set((st) => ({ ...st, ov: { ...st.ov, [m.id]: { h, a, ph, pa } } }))
    setFlash((f) => f + 1)
    celebrate()
    toast("Resultado publicado en la web del torneo")
  }
  return (
    <div className={cx("res-row cut cut-s", flash > 0 && "flash")} key={flash}>
      <div className="d col-span-full -mb-1 text-[11px] font-semibold tracking-[.12em] text-(--dim)">
        {m.day} · {m.time} hs · Cancha {m.cancha}
        {m.edited && <span className="text-(--red)"> · Editado</span>}
      </div>
      <span className="tm r">
        <Badge name={m.home?.name} />
        <span>{m.home?.name}</span>
      </span>
      <span className="res-in flex items-center gap-1.5">
        {isK && field("ph", "Penales local", true)}
        {field("h", "Goles " + m.home?.name)}
        <em className="d text-lg font-bold text-(--dim) not-italic">-</em>
        {field("a", "Goles " + m.away?.name)}
        {isK && field("pa", "Penales visitante", true)}
      </span>
      <span className="tm">
        <Badge name={m.away?.name} />
        <span>{m.away?.name}</span>
      </span>
      <button className={cx("btn sm cut", m.status !== "fin" && "red")} onClick={save}>
        {m.status === "fin" ? "Actualizar" : "Publicar"}
      </button>
    </div>
  )
}

export function PanelTorneo() {
  const { S, set, T } = useArkos()
  const cats = S.role === "coach" ? COACH_CATS : CATS
  const cat = cats.includes(S.torCat) ? S.torCat : cats[0]
  const { ms } = T.tables(cat)
  const p = T.playoffs(cat)
  const rows = (list: Match[]) => list.map((m) => <ResRow key={m.id + (m.home?.id ?? "") + (m.away?.id ?? "")} m={m} />)
  return (
    <>
      <Title t="Resultados del torneo" p="Cargá un resultado y la tabla, las llaves y los goleadores se recalculan solos en la web." right={<a className="btn ghost cut" href={`#/cat/${cat}`}>Ver categoría {cat} en la web</a>} />
      <div className="cat-switch fade-up flex flex-wrap gap-1.5" style={delay(0.1)}>
        {cats.map((c) => (
          <a key={c} className={cx("cut cut-s", c === cat && "on")} href="#/panel/torneo" onClick={(e) => { e.preventDefault(); set((s) => ({ ...s, torCat: c })) }}>
            {c}
          </a>
        ))}
      </div>
      <div className="grid gap-[22px]" key={cat}>
        <Card title="Finales · Domingo 20/12" sub={<span className="chip red live cut cut-s">Pendientes</span>}>
          {rows([p.oro.f, p.plata.f])}
        </Card>
        <Card title="Eliminación directa" sub="Si hay empate, completá los penales">
          {rows([...p.oro.qf, ...p.oro.sf, ...p.plata.sf])}
        </Card>
        {GROUPS.map((g) => (
          <Card key={g} title={`Grupo ${g}`} sub={<a className="mut text-[13px] hover:text-(--fg)" href={`#/cat/${cat}/grupos`}>Ver tabla →</a>}>
            {rows(ms.filter((m) => m.group === g))}
          </Card>
        ))}
      </div>
    </>
  )
}

/* ---------- Jugador / familia ---------- */
/** Barra para motivar a la familia a completar lo básico del perfil. */
function PerfilProgreso() {
  const { S, set, toast } = useArkos()
  const p = ME
  const d = S.perfil[p.id] ?? {}
  const ficha = fichaDe(S.fj, p)
  const [email, setEmail] = useState("")
  const [dni, setDni] = useState("")
  const [dir, setDir] = useState("")
  const [abierto, setAbierto] = useState("")
  const save = (x: Partial<typeof d>) => set((s) => ({ ...s, perfil: { ...s.perfil, [p.id]: { ...s.perfil[p.id], ...x } } }))
  const foto = async (file?: File) => {
    if (!file) return
    try {
      const src = await shrink(file, 420)
      set((s) => ({ ...s, fotos: { ...s.fotos, [p.id]: src } }))
      toast("Foto de perfil actualizada")
    } catch { toast("No pude leer esa imagen") }
  }
  const pasos = [
    { k: "foto", t: "Foto de perfil", ok: !!S.fotos[p.id] },
    { k: "email", t: "Email verificado (jugador o tutor)", ok: !!d.email },
    { k: "planilla", t: "Planilla de datos", ok: !!(d.dni && d.direccion) },
    { k: "seguro", t: "Seguro", ok: ficha.seguro, nota: "Lo completa la secretaría" },
    { k: "medica", t: "Ficha médica", ok: ficha.medica && p.apto === "Vigente", nota: "Entregala en la secretaría" },
  ]
  const pct = Math.round((pasos.filter((x) => x.ok).length / pasos.length) * 100)
  return (
    <Card title={pct === 100 ? "¡Perfil completo!" : "Completá tu perfil"} sub={<b className="d text-xl">{pct}%</b>}>
      <Bar pct={pct} h={10} />
      <div className="grid gap-1">
        {pasos.map((x) => (
          <div key={x.k} className="grid gap-2 bg-(--s2) px-3 py-2.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={x.ok ? "text-(--mut)" : "font-semibold"}>{x.t}</span>
              {x.ok ? <span className="chip ok cut cut-s">Listo</span>
                : x.k === "foto" ? <label className="btn red sm cut cursor-pointer">Subir foto<input type="file" accept="image/*" className="sr-only" onChange={(e) => foto(e.target.files?.[0])} /></label>
                : x.nota ? <span className="mut text-xs">{x.nota}</span>
                : <button className="btn sm cut" onClick={() => setAbierto(abierto === x.k ? "" : x.k)}>Completar</button>}
            </div>
            {!x.ok && abierto === x.k && x.k === "email" && (
              <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); save({ email }); toast("Email verificado (demo)") }}>
                <input className="inp cut cut-s min-w-0 flex-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@ejemplo.com" />
                <button className="btn red sm cut">Verificar</button>
              </form>
            )}
            {!x.ok && abierto === x.k && x.k === "planilla" && (
              <form className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]" onSubmit={(e) => { e.preventDefault(); save({ dni, direccion: dir }); toast("Planilla guardada") }}>
                <input className="inp cut cut-s min-w-0" required inputMode="numeric" value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))} placeholder="DNI" />
                <input className="inp cut cut-s min-w-0" required value={dir} onChange={(e) => setDir(e.target.value)} placeholder="Dirección" />
                <button className="btn red sm cut">Guardar</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </Card>
  )
}
export function PanelPerfil() {
  const { S } = useArkos()
  const owe = useOwe()
  const p = ME
  const o = owe(p)
  const rb = refBenefit(S, p.id)
  return (
    <>
      <div className="profile-hero cut cut-l page">
        <div className="greca" />
        <Avatar p={p} className="foto-perfil" />
        <div>
          <span className="eyebrow text-white!">Categoría {p.cat} · en Arkos desde {p.since}</span>
          <h2>{p.name}</h2>
          <p className="mt-1.5 mb-0 text-[#efdfc8]">Tutor/a: {p.tutor}</p>
        </div>
      </div>
      <PerfilProgreso />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <Kpi label="Cuota" hl={!o} sub={o ? `Adeuda ${money(deudaOf(S, p))}` : "Diciembre pagado"}>
          <span className="text-[32px]">{o ? "Pendiente" : "Al día"}</span>
        </Kpi>
        <Kpi label="Asistencia" meter={p.att} d={0.06}><CountUp to={p.att} />%</Kpi>
        <Kpi label="Partidos convocado" sub="De los partidos de la categoría" d={0.12}>
          <CountUp to={p.conv} />
          <span className="text-[22px] text-(--mut)"> / {PARTIDOS_TEMPORADA}</span>
        </Kpi>
      </div>
      <Grid2>
        <Card title="Evaluación">
          <Evals ev={p.ev} />
          <p className="mut m-0 text-sm">Próximamente tu entrenador te evaluará.</p>
        </Card>
        <Card title="Cuotas" sub="Segundo semestre" d={0.08}>
          <div className="grid grid-cols-6 gap-1.5">
            {MONTHS.map((m, i) => (
              <div key={m} className={cx("cut cut-s d py-2.5 text-center text-[13px] font-bold tracking-[.08em]", i >= 6 - o ? "bg-[rgba(255,79,96,.16)] text-(--bad)" : "bg-[rgba(46,194,126,.16)] text-(--ok)")}>
                {m}
              </div>
            ))}
          </div>
          {o > 0 && <p className="mut m-0 text-sm">Podés pagar en efectivo en la secretaría o por transferencia.</p>}
          <div className="card-h mt-1.5"><h3>Convocado por mes</h3><small>{p.conv} partidos en total</small></div>
          <div className="grid grid-cols-6 gap-1.5">
            {convByMonth(p, MONTHS).map((n, i) => (
              <div key={MONTHS[i]} className="grid justify-items-center gap-1">
                <b className="d text-lg">{n}</b>
                <span className="block h-1.5 w-full bg-(--s3)"><i className="block h-full bg-(--red)" style={{ width: `${Math.min(100, n * 25)}%` }} /></span>
                <small className="d text-[11px] tracking-[.1em] text-(--mut)">{MONTHS[i]}</small>
              </div>
            ))}
          </div>
          <div className="card-h mt-1.5"><h3>Próximo</h3></div>
          <div className="grid gap-1">
            <div className="lrow cut cut-s grid-cols-[auto_1fr]!">
              <span className="avatar cut cut-s">E</span>
              <span>
                <b>Entrenamiento</b>
                <small>Lunes 14/12 · 18:00 hs · Cancha 2</small>
              </span>
            </div>
          </div>
        </Card>
      </Grid2>
      <Card title="Mis referidos" sub="Descuento por recomendar a Arkos" d={0.04}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><b className="d text-[28px]">{rb.validados}</b><small className="mut block text-xs">Referidos validados</small></div>
          <div><b className="d text-[28px]">{rb.pendientes.length}</b><small className="mut block text-xs">Esperando pago</small></div>
          <div><b className="d text-[28px]">{money(rb.calculado)}</b><small className="mut block text-xs">Beneficio calculado</small></div>
          <div><b className="d text-[28px] text-(--ok)">{money(rb.descuento)}</b><small className="mut block text-xs">Descuento este mes</small></div>
        </div>
        <p className="mut m-0 text-sm">
          Cada amigo que se inscribe con tu nombre y paga su matrícula suma {money(CONFIG.REFERIDOS.VALOR)} de descuento en tu cuota, hasta {money(CONFIG.REFERIDOS.TOPE)} por mes. Pagá tu cuota del 1 al {CONFIG.REFERIDOS.DIA_LIMITE} para aplicarlo. Tu amigo se inscribe en <a className="underline" href="#/inscripcion">la web del club</a>.
        </p>
      </Card>
      <Card title="Ranking de la categoría" sub={<span className="chip cut cut-s"><Lock size={11} /> Próximamente</span>} d={0.08}>
        <p className="mut m-0 text-sm">Ranking de asistencia de la categoría {p.cat}.</p>
      </Card>
    </>
  )
}

export function Evals({ ev }: { ev: Record<string, number> }) {
  return (
    <div className="grid gap-3">
      {Object.entries(ev).map(([k, v]) => (
        <div key={k} className="grid grid-cols-[90px_1fr_30px] items-center gap-3 text-sm">
          <span>{k}</span>
          <Bar pct={v * 10} h={10} />
          <b className="d text-right text-lg">{v}</b>
        </div>
      ))}
    </div>
  )
}

/* ---------- Modales ---------- */
export function Modals() {
  const { S, set, T, modal, setModal, toast } = useArkos()
  const owe = useOwe()
  const [medio, setMedio] = useState("Efectivo")
  const [monto, setMonto] = useState<string | null>(null)
  if (!modal || modal.kind === "citacion" || modal.kind === "recibo") return null
  const close = () => { setMonto(null); setModal(null) }
  const stop = (e: React.MouseEvent) => e.stopPropagation()

  if (modal.kind === "ficha") {
    const p = findPlayer(S.nuevos, modal.id)!
    const o = owe(p)
    const admin = S.role === "admin" || S.role === "presidencia"
    return (
      <div className="ov" onClick={close}>
        <div className="drawer" onClick={stop} role="dialog" aria-modal aria-label={`Ficha de ${p.name}`}>
          <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={close}>
            Cerrar <X size={15} />
          </button>
          <div className="flex items-center gap-3.5">
            <Avatar p={p} className="size-14! text-xl!" />
            <div>
              <span className="eyebrow">Categoría {p.cat}</span>
              <h3>{p.name}</h3>
            </div>
          </div>
          <div className="dl">
            <div className="cut cut-s"><small>Asistencia</small><b>{p.att}%</b></div>
            <div className="cut cut-s"><small>Convocado</small><b>{p.conv}/{PARTIDOS_TEMPORADA}</b></div>
            <div className="cut cut-s"><small>Goles torneo</small><b>{T.arkosGoals(p)}</b></div>
          </div>
          <div className="card cut bg-(--s2)!">
            <div className="card-h"><h3>Evaluación</h3></div>
            <Evals ev={p.ev} />
          </div>
          <div className="grid gap-1">
            <div className="lrow cut cut-s grid-cols-[1fr_auto]!">
              <span><b>Tutor/a</b><small>{p.tutor} · {p.phone}</small></span>
            </div>
            <div className="lrow cut cut-s grid-cols-[1fr_auto]!">
              <span><b>Apto médico</b><small>{p.apto === "Vencido" ? "Venció el 30/11/2026" : "Vigente hasta 03/2027"}</small></span>
              <AptoChip apto={p.apto} />
            </div>
            {admin && (
              <div className="lrow cut cut-s grid-cols-[1fr_auto]!">
                <span><b>Cuota {money(cuotaJug(S, p))}</b><small>{o ? "Adeuda " + money(deudaOf(S, p)) : "Al día"}</small></span>
                <OweChip o={o} />
              </div>
            )}
          </div>
          <Lesiones pid={p.id} name={p.name} />
          <Administrativa p={p} />
          {S.role === "admin" && o > 0 && (
            <button className="btn red cut justify-center" onClick={() => { setMedio("Efectivo"); setModal({ kind: "pay", id: p.id }) }}>
              Registrar pago
            </button>
          )}
        </div>
      </div>
    )
  }

  if (modal.kind === "pay") {
    const p = PLAYERS.find((x) => x.id === modal.id)!
    const o = owe(p)
    const debe = deudaOf(S, p)
    const valor = monto ?? String(debe)
    const ok = () => {
      const v = Math.round(+valor)
      if (!v || v <= 0) return toast("Poné un importe mayor a cero")
      const n = String(1199 + S.recibos.length).padStart(6, "0")
      const concepto = v < debe ? "Cuota (pago parcial)" : "Cuota diciembre"
      set((s) => ({
        ...s,
        pay: { ...s.pay, [p.id]: { medio, n, monto: (s.pay[p.id]?.monto ?? 0) + v } },
        recibos: [...s.recibos, { n, fecha: hoy(), alumno: p.name, concepto, medio, monto: v, tutor: p.tutor }],
        movs: [...s.movs, { id: "m" + Date.now(), caja: cajaDeCobro(medio, "general"), fecha: hoy(), tipo: "in" as const, concepto, monto: v, alumno: p.name, detalle: "Recibo " + n }],
      }))
      setMonto(null)
      setModal({ kind: "recibo", id: n }) // se abre el recibo para enviarlo
      setMedio("Efectivo")
      toast("Pago registrado · recibo N° " + n)
    }
    return (
      <div className="ov center" onClick={close}>
        <div className="dialog cut cut-l" onClick={stop} role="dialog" aria-modal aria-label="Registrar pago">
          <span className="eyebrow">Registrar pago</span>
          <h3>{p.name}</h3>
          <p className="mut m-0">Cat. {p.cat} · {o} {o > 1 ? "meses adeudados" : "mes adeudado"}</p>
          <label className="mut grid gap-1.5 text-[13px]">
            Monto a abonar (debe {money(debe)})
            <input className="inp cut cut-s d text-2xl font-black" type="number" min={0} value={valor} onChange={(e) => setMonto(e.target.value)} />
          </label>
          <div className="opt flex gap-2">
            {["Efectivo", "Transferencia"].map((m) => (
              <button key={m} className={cx("cut cut-s flex-1 py-3!", m === medio && "on")} onClick={() => setMedio(m)}>{m}</button>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button className="btn ghost cut" onClick={close}>Cancelar</button>
            <button className="btn red cut" onClick={ok}>Confirmar pago</button>
          </div>
        </div>
      </div>
    )
  }

  const ps = byCat(2013)
  return (
    <div className="ov center" onClick={close}>
      <div className="dialog cut cut-l max-h-[86vh] w-[min(560px,100%)]! overflow-auto" onClick={stop} role="dialog" aria-modal aria-label="Lista de buena fe">
        <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={close}>
          Cerrar <X size={15} />
        </button>
        <span className="eyebrow">Lista de buena fe · Torneo Grandeza 2026</span>
        <h3>Arkos FC · 2013</h3>
        <div className="grid gap-1">
          {ps.map((p, i) => (
            <div key={p.id} className="lrow cut cut-s fade-up grid-cols-[auto_1fr_auto]!" style={delay(i * 0.03)}>
              <Avatar p={p} />
              <span>
                <b>{p.name}</b>
                <small>DNI {String(48000000 + (hash(p.id) % 2000000)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}</small>
              </span>
              {p.apto === "Vencido" ? <span className="chip bad cut cut-s">Apto vencido</span> : <span className="chip ok cut cut-s">Habilitado</span>}
            </div>
          ))}
        </div>
        <p className="mut m-0 text-[13px]">Responsable: Prof. Diego Medina · Generada automáticamente desde el sistema del club.</p>
      </div>
    </div>
  )
}


/* ---------- Alta manual, tarifas, lesiones y ficha administrativa ---------- */
function NuevoJugador({ done }: { done: () => void }) {
  const { set, toast } = useArkos()
  const [f, setF] = useState({ nombre: "", cat: String(CATS[2]), tutor: "", phone: "" })
  const add = () => {
    if (!f.nombre.trim() || !f.tutor.trim()) return toast("Completá el nombre del jugador y el tutor")
    set((s) => ({ ...s, nuevos: [...s.nuevos, nuevoJugador("n" + Date.now(), f.nombre.trim(), +f.cat, f.tutor.trim(), f.phone.trim(), 30 + s.nuevos.length)] }))
    toast(f.nombre.trim() + " cargado en la categoría " + f.cat)
    done()
  }
  return (
    <div className="card cut">
      <div className="card-h"><h3>Nuevo jugador</h3><small>También entra solo al confirmar una inscripción de la web</small></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <input className="inp cut cut-s" placeholder="Nombre y apellido" aria-label="Nombre y apellido" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        <select className="inp cut cut-s" aria-label="Categoría" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="inp cut cut-s" placeholder="Madre, padre o tutor" aria-label="Tutor" value={f.tutor} onChange={(e) => setF({ ...f, tutor: e.target.value })} />
        <input className="inp cut cut-s" placeholder="Teléfono" aria-label="Teléfono" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      </div>
      <button className="btn red cut justify-self-start" onClick={add}>Cargar jugador</button>
    </div>
  )
}

function TarifasCard() {
  const { S, set } = useArkos()
  const campos: [keyof Tarifas, string][] = [["c0910", "Cat. 2009 y 2010"], ["c1115", "Cat. 2011 a 2015"], ["c1621", "Cat. 2016 a 2021"], ["fem", "Femeninas"]]
  return (
    <div className="card cut">
      <div className="card-h"><h3>Valores de cuota</h3><small>Cambiá un valor y se recalculan las deudas</small></div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {campos.map(([k, t]) => (
          <label key={k} className="mut grid gap-1.5 text-[13px]">
            {t}
            <input className="inp cut cut-s" type="number" min={0} step={1000} value={S.tarifas[k] || ""} onChange={(e) => set((s) => ({ ...s, tarifas: { ...s.tarifas, [k]: Math.max(0, +e.target.value) } }))} />
          </label>
        ))}
      </div>
    </div>
  )
}

function Lesiones({ pid, name }: { pid: string; name: string }) {
  const { S, set, toast } = useArkos()
  const puede = S.role === "admin" || S.role === "coord"
  const activa = lesionActiva(S.lesiones, pid)
  const historial = S.lesiones.filter((l) => l.pid === pid)
  const [detalle, setDetalle] = useState("")
  const cargar = () => {
    if (!detalle.trim()) return toast("Describí la lesión")
    set((s) => ({ ...s, lesiones: [...s.lesiones, { id: "l" + Date.now(), pid, desde: hoy(), detalle: detalle.trim() }] }))
    setDetalle("")
    toast("Lesión cargada: sus faltas quedan justificadas")
  }
  const alta = () => {
    set((s) => ({ ...s, lesiones: s.lesiones.map((l) => (l.id === activa!.id ? { ...l, alta: hoy() } : l)) }))
    toast(`Alta médica de ${name}: se avisa al profe`)
  }
  return (
    <div className="card cut bg-(--s2)!">
      <div className="card-h">
        <h3>Lesiones y altas</h3>
        <span className={cx("chip cut cut-s", activa ? "warn" : "ok")}>{activa ? "No habilitado" : "Habilitado"}</span>
      </div>
      {historial.map((l) => (
        <p key={l.id} className="mut m-0 text-sm">{l.desde} · {l.detalle} · {l.alta ? "alta el " + l.alta : "sin alta"}</p>
      ))}
      {!historial.length && <p className="mut m-0 text-sm">Sin lesiones registradas.</p>}
      {puede && (activa ? (
        <button className="btn red cut sm justify-self-start" onClick={alta}>Cargar alta médica</button>
      ) : (
        <div className="flex gap-2">
          <input className="inp cut cut-s min-w-0 flex-1" placeholder="Ej.: esguince de tobillo" aria-label="Detalle de la lesión" value={detalle} onChange={(e) => setDetalle(e.target.value)} />
          <button className="btn cut sm" onClick={cargar}>Cargar lesión</button>
        </div>
      ))}
    </div>
  )
}

function Administrativa({ p }: { p: (typeof PLAYERS)[number] }) {
  const { S, set, setModal, toast } = useArkos()
  const puede = S.role === "admin"
  const ve = puede || S.role === "presidencia" || S.role === "coord"
  const f = fichaDe(S.fj, p)
  const [razon, setRazon] = useState("")
  const up = (patch: FichaJ) => set((s) => ({ ...s, fj: { ...s.fj, [p.id]: { ...s.fj[p.id], ...patch } } }))
  const pase = f.pase ?? paseOf(p)
  const baja = () => {
    if (!razon.trim()) return toast("Escribí el motivo de la baja")
    if (p.id === ME.id) return toast("Este jugador se usa para la demo de Familia")
    up({ baja: { fecha: hoy(), razon: razon.trim() } })
    setModal(null)
    toast(p.name + " dado de baja")
  }
  const checks: ["seguro" | "medica" | "liga", string][] = [["seguro", "Seguro en alta"], ["medica", "Ficha médica presentada"], ["liga", "Fichado en la liga"]]
  return (
    <div className="card cut bg-(--s2)!">
      <div className="card-h"><h3>Ficha del club</h3><small>{puede ? "Se guarda al cambiar" : "La edita Administración"}</small></div>
      <label className="mut grid gap-1.5 text-[13px]">
        Condición del pase
        <select className="inp cut cut-s" disabled={!puede} value={pase} onChange={(e) => up({ pase: e.target.value })}>{PASES_OPC.map((x) => <option key={x}>{x}</option>)}</select>
      </label>
      <label className="mut grid gap-1.5 text-[13px]">
        El pase pertenece a
        <input className="inp cut cut-s" disabled={!puede} placeholder="Arkos FC u otro club" value={f.club} onChange={(e) => up({ club: e.target.value })} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["altas", "N° de alta"], ["matricula", "Fecha pago matrícula (vacía = bonificada)"], ["alta", "Fecha de alta"], ["mes", "Mes de inicio"]] as const).map(([k, t]) => (
          <label key={k} className="mut grid gap-1.5 text-[13px]">
            {t}
            <input className="inp cut cut-s" disabled={!puede} type={k === "altas" ? "number" : "text"} min={1} value={f[k]} onChange={(e) => up({ [k]: k === "altas" ? +e.target.value : e.target.value })} />
          </label>
        ))}
      </div>
      {checks.map(([k, t]) => (
        <label key={k} className="flex items-center gap-2 text-sm">
          <input type="checkbox" disabled={!puede} checked={!!f[k]} onChange={(e) => up({ [k]: e.target.checked })} /> {t}
        </label>
      ))}
      {ve && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="mut grid gap-1.5 text-[13px]">
            Descuento
            <select className="inp cut cut-s" disabled={!puede} value={f.tipo} onChange={(e) => up({ tipo: e.target.value, monto: undefined })}>
              {Object.entries(TIPOS_CUOTA).map(([k, v]) => <option key={k} value={k}>{k ? `${k} · ${v}%` : "Sin descuento"}</option>)}
            </select>
          </label>
          <label className="mut grid gap-1.5 text-[13px]">
            Cuota a mano (opcional)
            <input className="inp cut cut-s" type="number" min={0} disabled={!puede} placeholder={String(Math.round(tarifaCat(S.tarifas, p.cat) * (1 - (TIPOS_CUOTA[f.tipo] ?? 0) / 100)))} value={f.monto ?? ""} onChange={(e) => up({ monto: e.target.value === "" ? undefined : Math.max(0, +e.target.value) })} />
          </label>
        </div>
      )}
      {puede && (
        <div className="flex gap-2">
          <input className="inp cut cut-s min-w-0 flex-1" placeholder="Motivo de la baja" aria-label="Motivo de la baja" value={razon} onChange={(e) => setRazon(e.target.value)} />
          <button className="btn ghost cut sm" onClick={baja}>Dar de baja</button>
        </div>
      )}
    </div>
  )
}
