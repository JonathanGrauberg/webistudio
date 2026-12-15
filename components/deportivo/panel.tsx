"use client"

import { useMemo, useState, type ReactNode } from "react"
import {
  AREAS, CLUBS, CURSOS, DOCS, DOC_LABEL, MI_CLUB, NAV, NEXT_DOC, PROYECTOS, ROLE_NAME, STAGES, SOCIOS,
  clubById, cobranza, docsOf, inscriptosOf, money, moneyM, scoreOf, sociosOf, stageOf,
  type Club, type DemoState, type Stage,
} from "@/lib/deportivo/data"
import { useDep } from "./store"
import { BarChart, Bar, CountUp, Crest, Donut, DocChip, Imagotipo, Isotipo, OweChip, ScoreChip, Title, Reveal, cx, delay } from "./ui"
import { Ico } from "./icons"

const NAV_ICO: Record<string, string> = {
  inicio: "chart", clubes: "club", relevamiento: "check", cuotas: "cash", capacitacion: "book", proyectos: "target", socios: "users",
}

/** Métricas de un club con los pagos cargados en la demo aplicados. */
function stats(S: DemoState, c: Club) {
  const owing = sociosOf(c.id).filter((m) => m.owe > 0)
  const paid = owing.filter((m) => S.pay[m.id]).length
  const frac = owing.length ? paid / owing.length : 0
  const gain = frac * (100 - c.alDia)
  const cob = cobranza(c.id, (gain / 100) * c.socios * c.cuota)
  const last = cob[cob.length - 1]
  return { alDia: c.alDia + gain, cob, last, deuda: last.e - last.c, paid }
}

function useClubId() {
  const { S } = useDep()
  return S.role === "dirigente" ? MI_CLUB.id : S.clubSel
}

function ClubPills() {
  const { S, set } = useDep()
  if (S.role !== "admin") return null
  return (
    <div className="pills flex flex-wrap gap-2">
      {CLUBS.map((c) => (
        <button key={c.id} className={S.clubSel === c.id ? "on" : ""} onClick={() => set((s) => ({ ...s, clubSel: c.id }))}>
          {c.short}
        </button>
      ))}
    </div>
  )
}

export function Shell({ page, children }: { page: string; children: ReactNode }) {
  const { S, set, go, reset } = useDep()
  const role = S.role!
  const nav = NAV[role]
  const [n1, n2] = ROLE_NAME[role]
  const logout = () => {
    set((s) => ({ ...s, role: null }))
    go("#/")
  }
  return (
    <div className="min-h-[calc(100vh-30px)] md:grid md:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="side hidden md:sticky md:top-0 md:flex md:h-screen md:flex-col md:gap-8 md:p-5">
        <a href="#/" className="flex items-center gap-3 px-2 pt-2">
          <Imagotipo white h={22} />
        </a>
        <div className="rounded-2xl bg-white/[0.07] p-4">
          <span className="eyebrow !text-white/45">Sesión</span>
          <b className="mt-2 block text-[15px] font-semibold">{n1}</b>
          <span className="text-[13px] text-white/55">{n2}</span>
        </div>
        <nav className="snav grid gap-1">
          {nav.map(([k, l]) => (
            <a key={k} href={"#/panel/" + k} className={page === k ? "on" : ""}>
              <Ico n={NAV_ICO[k]} size={18} />
              {l}
            </a>
          ))}
        </nav>
        <div className="snav mt-auto grid gap-1">
          <a role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={reset} onKeyDown={(e) => e.key === "Enter" && reset()}>
            <Ico n="gear" size={18} />Reiniciar demo
          </a>
          <a role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={logout} onKeyDown={(e) => e.key === "Enter" && logout()}>
            <Ico n="out" size={18} />Cerrar sesión
          </a>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="side md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Imagotipo white h={20} />
            <button className="rounded-full bg-white/10 px-3.5 py-2 text-[13px] font-semibold" onClick={logout}>Salir</button>
          </div>
          <nav className="snav flex gap-1 overflow-x-auto px-3 pb-3">
            {nav.map(([k, l]) => (
              <a key={k} href={"#/panel/" + k} className={cx("whitespace-nowrap", page === k && "on")}>
                {l}
              </a>
            ))}
          </nav>
        </div>
        <div className="mx-auto grid max-w-[1180px] gap-7 px-4 py-8 sm:px-8 md:py-10">{children}</div>
      </div>
    </div>
  )
}

/* ---------- Métricas ---------- */
function Kpi({ label, children, sub, hl }: { label: string; children: ReactNode; sub?: ReactNode; hl?: boolean }) {
  return (
    <Reveal className={cx("kpi", hl && "hl")}>
      <small>{label}</small>
      <b>{children}</b>
      {sub && <span>{sub}</span>}
    </Reveal>
  )
}

export function PanelDash() {
  const { S, setModal } = useDep()
  const rows = useMemo(
    () =>
      CLUBS.map((c) => {
        const st = stats(S, c)
        return { c, st, sc: scoreOf(docsOf(S, c.id)) }
      }),
    [S],
  )
  const socios = CLUBS.reduce((s, c) => s + c.socios, 0)
  const alDia = rows.reduce((s, r) => s + r.st.alDia * r.c.socios, 0) / socios
  const avg = Math.round(rows.reduce((s, r) => s + r.sc, 0) / rows.length)
  const cob = rows[0].st.cob.map((_, i) => ({
    m: rows[0].st.cob[i].m,
    e: rows.reduce((s, r) => s + r.st.cob[i].e, 0),
    c: rows.reduce((s, r) => s + r.st.cob[i].c, 0),
  }))
  const last = cob[cob.length - 1]
  const att = [...rows].sort((a, b) => a.sc - b.sc).slice(0, 4)
  const gest = PROYECTOS.filter((p) => stageOf(S, p) !== "Aprobado").reduce((s, p) => s + p.monto, 0)
  const aprob = PROYECTOS.filter((p) => stageOf(S, p) === "Aprobado").reduce((s, p) => s + p.monto, 0)
  return (
    <>
      <Title t="Métricas generales" p="Resumen de los clubes que acompaña Oxymoron." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Clubes" sub="en el programa"><CountUp to={CLUBS.length} /></Kpi>
        <Kpi label="Socios" sub="entre todos los clubes"><CountUp to={socios} format={(n) => Math.round(n).toLocaleString("es-AR")} /></Kpi>
        <Kpi label="Cobranza del mes" sub={`${money(last.c)} de ${money(last.e)}`} hl><CountUp to={(last.c / last.e) * 100} format={(n) => Math.round(n) + "%"} /></Kpi>
        <Kpi label="Orden promedio" sub="puntaje de relevamiento"><CountUp to={avg} /></Kpi>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="card">
          <div className="card-h"><h3>Cobranza mensual</h3><small>Esperado vs. cobrado · todos los clubes</small></div>
          <BarChart data={cob} />
        </Reveal>
        <Reveal className="card" d={0.08}>
          <div className="card-h"><h3>Estado de cuotas</h3><small>Socios al día</small></div>
          <div className="mx-auto w-full max-w-[210px]">
            <Donut label="AL DÍA" parts={[{ v: alDia, c: "var(--ink)" }, { v: (100 - alDia) * 0.6, c: "var(--graph)" }, { v: (100 - alDia) * 0.4, c: "var(--bad)" }]} />
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12.5px] mut">
            <span>● Al día</span><span style={{ color: "var(--graph)" }}>● Debe 1 mes</span><span style={{ color: "var(--bad)" }}>● Debe 2+</span>
          </div>
        </Reveal>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Reveal className="card">
          <div className="card-h"><h3>Clubes que necesitan atención</h3><small>Menor puntaje de relevamiento</small></div>
          <div className="grid gap-2">
            {att.map(({ c, st, sc }) => (
              <button key={c.id} className="lrow click" onClick={() => setModal({ kind: "club", id: c.id })}>
                <Crest club={c} />
                <span className="min-w-0 text-left"><b>{c.name}</b><small>{c.city} · {Math.round(st.alDia)}% de socios al día</small></span>
                <ScoreChip n={sc} />
                <Ico n="arrow" size={16} />
              </button>
            ))}
          </div>
        </Reveal>
        <Reveal className="card" d={0.08}>
          <div className="card-h"><h3>Financiamiento</h3><small>Sponsors, subsidios y convenios</small></div>
          <div className="grid gap-3">
            <div><small className="eyebrow">En gestión</small><b className="mt-2 block text-[34px] font-semibold leading-none tracking-tight"><CountUp to={gest} format={moneyM} /></b></div>
            <div className="hair" />
            <div><small className="eyebrow">Aprobado</small><b className="mt-2 block text-[34px] font-semibold leading-none tracking-tight" style={{ color: "var(--ok)" }}><CountUp to={aprob} format={moneyM} /></b></div>
          </div>
          <a href="#/panel/proyectos" className="btn ghost sm justify-self-start">Ver proyectos <span className="arr"><Ico n="arrow" size={15} /></span></a>
        </Reveal>
      </div>
    </>
  )
}

/** Inicio del dirigente: lo mismo, pero de su club. */
export function PanelClubHome() {
  const { S, go } = useDep()
  const c = MI_CLUB
  const st = stats(S, c)
  const docs = docsOf(S, c.id)
  const sc = scoreOf(docs)
  const pend = DOCS.filter((d) => docs[d.id] !== "ok").slice(0, 4)
  const mine = PROYECTOS.filter((p) => p.club === c.id)
  return (
    <>
      <Title t={c.name} p={`${c.city} · ${c.sports}`} right={<Crest club={c} lg />} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Socios" sub={`${c.since ? "desde " + c.since : ""}`}><CountUp to={c.socios} /></Kpi>
        <Kpi label="Cobrado en el mes" sub={`de ${money(st.last.e)}`} hl><CountUp to={(st.last.c / st.last.e) * 100} format={(n) => Math.round(n) + "%"} /></Kpi>
        <Kpi label="Deuda estimada" sub="cuotas pendientes del mes"><CountUp to={st.deuda} format={moneyM} /></Kpi>
        <Kpi label="Orden del club" sub="puntaje de relevamiento"><CountUp to={sc} /></Kpi>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="card">
          <div className="card-h"><h3>Cobranza mensual</h3><small>Esperado vs. cobrado</small></div>
          <BarChart data={st.cob} />
        </Reveal>
        <Reveal className="card" d={0.08}>
          <div className="card-h"><h3>Documentación pendiente</h3><small>{pend.length ? "Lo próximo a resolver" : "Todo al día"}</small></div>
          <div className="grid gap-2">
            {pend.map((d) => (
              <div className="doc" key={d.id}>
                <span><b>{d.name}</b><small>{d.area}</small></span>
                <DocChip s={docs[d.id]} />
              </div>
            ))}
          </div>
          <button className="btn ghost sm justify-self-start" onClick={() => go("#/panel/relevamiento")}>Ir a documentación <span className="arr"><Ico n="arrow" size={15} /></span></button>
        </Reveal>
      </div>
      <Reveal className="card">
        <div className="card-h"><h3>Proyectos del club</h3><small>Gestionados junto a Oxymoron</small></div>
        <div className="grid gap-2">
          {mine.map((p) => (
            <div className="lrow c3" key={p.id}>
              <span className="chip">{p.tipo}</span>
              <span className="min-w-0"><b>{p.title}</b><small>{money(p.monto)}</small></span>
              <span className={cx("chip", stageOf(S, p) === "Aprobado" ? "ok" : "ink")}>{stageOf(S, p)}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </>
  )
}

/* ---------- Clubes (admin) ---------- */
export function PanelClubes() {
  const { S, setModal } = useDep()
  return (
    <>
      <Title t="Clubes" p="Todas las entidades del programa. Tocá una para ver su ficha." />
      <div className="ptable page">
        <table>
          <thead>
            <tr><th>Club</th><th>Localidad</th><th>Etapa</th><th>Socios</th><th>Cuota</th><th>Cobranza</th><th>Orden</th></tr>
          </thead>
          <tbody>
            {CLUBS.map((c) => {
              const st = stats(S, c)
              return (
                <tr key={c.id} onClick={() => setModal({ kind: "club", id: c.id })}>
                  <td><span className="flex items-center gap-3"><Crest club={c} /><span><b className="block font-semibold">{c.name}</b><small className="mut">{c.sports}</small></span></span></td>
                  <td>{c.city}</td>
                  <td><span className="chip">{c.etapa}</span></td>
                  <td className="num">{c.socios}</td>
                  <td className="num">{money(c.cuota)}</td>
                  <td><span className="flex items-center gap-2"><Bar pct={st.alDia} className="w-[70px]" h={6} tone={st.alDia >= 80 ? "ok" : st.alDia >= 65 ? "warn" : "bad"} /><b className="num">{Math.round(st.alDia)}%</b></span></td>
                  <td><ScoreChip n={scoreOf(docsOf(S, c.id))} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Relevamiento / Documentación ---------- */
export function PanelRelevamiento() {
  const { S, set, toast } = useDep()
  const id = useClubId()
  const c = clubById(id)
  const docs = docsOf(S, id)
  const sc = scoreOf(docs)
  const cycle = (docId: string) => {
    const nx = NEXT_DOC[docs[docId]]
    set((s) => ({ ...s, docs: { ...s.docs, [id]: { ...(s.docs[id] || {}), [docId]: nx } } }))
    toast(`${DOCS.find((d) => d.id === docId)!.name}: ${DOC_LABEL[nx]}`)
  }
  const R = 52, C = 2 * Math.PI * R
  const tone = sc >= 75 ? "var(--ok)" : sc >= 50 ? "var(--warn)" : "var(--bad)"
  return (
    <>
      <Title
        t={S.role === "admin" ? "Relevamiento" : "Documentación"}
        p="Checklist de 12 puntos. Tocá un ítem para cambiar su estado: pendiente, en proceso o cumplido."
      />
      <ClubPills />
      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Reveal className="card h-fit justify-items-center text-center">
          <Crest club={c} lg />
          <div>
            <h3 className="text-[20px]">{c.name}</h3>
            <p className="mut text-[13px]">{c.city} · etapa {c.etapa.toLowerCase()}</p>
          </div>
          <div className="score-ring">
            <svg viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={R} fill="none" stroke="var(--s3)" strokeWidth="14" />
              <circle cx="70" cy="70" r={R} fill="none" stroke={tone} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(sc / 100) * C} ${C}`} transform="rotate(-90 70 70)" style={{ transition: "stroke-dasharray 0.8s var(--ease), stroke 0.4s" }} />
            </svg>
            <b className="num">{sc}</b>
          </div>
          <span className="mut text-[13px]">puntaje de orden</span>
        </Reveal>
        <div className="grid gap-5">
          {AREAS.map((a, ai) => {
            const list = DOCS.filter((d) => d.area === a)
            const ok = list.filter((d) => docs[d.id] === "ok").length
            return (
              <Reveal key={a} className="card" d={ai * 0.06}>
                <div className="card-h"><h3>{a}</h3><small>{ok} de {list.length} cumplidos</small></div>
                <div className="grid gap-2">
                  {list.map((d) => (
                    <button key={d.id} className="doc click" onClick={() => cycle(d.id)}>
                      <span><b>{d.name}</b><small>{d.hint}</small></span>
                      <DocChip s={docs[d.id]} />
                    </button>
                  ))}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </>
  )
}

/* ---------- Socios (dirigente) ---------- */
export function PanelSocios() {
  const { S } = useDep()
  const [q, setQ] = useState("")
  const list = sociosOf(MI_CLUB.id).filter((m) => m.name.toLowerCase().includes(q.toLowerCase()) || String(m.num).includes(q))
  return (
    <>
      <Title t="Socios" p={`Muestra de ${sociosOf(MI_CLUB.id).length} de los ${MI_CLUB.socios} socios del club.`} right={<input className="inp w-full sm:w-64" placeholder="Buscar por nombre o N°" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar socio" />} />
      <div className="ptable page">
        <table>
          <thead><tr><th>N°</th><th>Socio</th><th>Categoría</th><th>Antigüedad</th><th>Teléfono</th><th>Estado</th></tr></thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id} style={{ cursor: "default" }}>
                <td className="num mut">{m.num}</td>
                <td><b className="font-semibold">{m.name}</b></td>
                <td>{m.cat}</td>
                <td className="num">{new Date().getFullYear() - m.since} años</td>
                <td className="num mut">{m.phone}</td>
                <td><OweChip o={S.pay[m.id] ? 0 : m.owe} /></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="mut" style={{ cursor: "default" }}>No hay socios que coincidan con la búsqueda.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Cuotas / Cobranza ---------- */
export function PanelCuotas() {
  const { S, setModal } = useDep()
  const id = useClubId()
  const c = clubById(id)
  const st = stats(S, c)
  const list = sociosOf(id)
  const [only, setOnly] = useState(false)
  const shown = list.filter((m) => !only || (m.owe > 0 && !S.pay[m.id]))
  return (
    <>
      <Title
        t={S.role === "admin" ? "Cobranza" : "Cuotas"}
        p={`${c.name} · cuota mensual ${money(c.cuota)}`}
        right={<button className={cx("btn sm", !only && "ghost")} onClick={() => setOnly(!only)}>{only ? "Mostrando morosos" : "Ver solo morosos"}</button>}
      />
      <ClubPills />
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Socios al día" sub="del total del club" hl><CountUp to={st.alDia} format={(n) => Math.round(n) + "%"} /></Kpi>
        <Kpi label="Cobrado en el mes" sub={`de ${money(st.last.e)}`}><CountUp to={st.last.c} format={moneyM} /></Kpi>
        <Kpi label="Pendiente de cobro" sub="estimado del mes"><CountUp to={st.deuda} format={moneyM} /></Kpi>
      </div>
      <div className="ptable page">
        <table>
          <thead><tr><th>Socio</th><th>Categoría</th><th>Estado</th><th>Último pago</th><th style={{ width: 140 }} /></tr></thead>
          <tbody>
            {shown.map((m) => {
              const p = S.pay[m.id]
              return (
                <tr key={m.id} style={{ cursor: "default" }}>
                  <td><b className="font-semibold">{m.name}</b><small className="mut block">N° {m.num}</small></td>
                  <td>{m.cat}</td>
                  <td><OweChip o={p ? 0 : m.owe} /></td>
                  <td className="mut">{p ? `${p.medio} · ${p.n}` : m.owe === 0 ? "Al día" : "—"}</td>
                  <td className="text-right">{m.owe > 0 && !p && <button className="btn sm" onClick={() => setModal({ kind: "pay", id: m.id })}>Registrar pago</button>}</td>
                </tr>
              )
            })}
            {!shown.length && <tr><td colSpan={5} className="mut" style={{ cursor: "default" }}>No quedan socios con deuda en esta muestra.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Capacitación ---------- */
export function PanelCapacitacion() {
  const { S, set, toast } = useDep()
  const [pick, setPick] = useState<Record<string, string>>({})
  return (
    <>
      <Title t="Capacitación" p="Cursos para dirigentes. Inscribí un club y mirá cómo se mueven los cupos." />
      <div className="grid gap-5 md:grid-cols-2">
        {CURSOS.map((cu, i) => {
          const ins = inscriptosOf(S, cu)
          const free = CLUBS.filter((c) => !ins.includes(c.id))
          const sel = pick[cu.id] || free[0]?.id
          const full = ins.length >= cu.cupos
          return (
            <Reveal key={cu.id} className="card" d={(i % 2) * 0.06}>
              <div className="card-h"><h3>{cu.name}</h3><span className="chip ink">{cu.inicio}</span></div>
              <p className="mut text-[14px]">{cu.desc}</p>
              <p className="mut text-[13px]">{cu.clases} clases · {cu.modalidad} · {cu.docente}</p>
              <div className="grid gap-2">
                <div className="flex justify-between text-[13px]"><span className="mut">Cupos ocupados</span><b className="num">{ins.length * 2} / {cu.cupos}</b></div>
                <Bar pct={((ins.length * 2) / cu.cupos) * 100} tone={full ? "bad" : ""} />
              </div>
              <div className="flex flex-wrap gap-1.5">{ins.map((id) => <span key={id} className="chip">{clubById(id).short}</span>)}</div>
              {free.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  <select className="inp min-w-0 flex-1" value={sel} onChange={(e) => setPick((p) => ({ ...p, [cu.id]: e.target.value }))} aria-label="Club a inscribir">
                    {free.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <button
                    className="btn sm"
                    onClick={() => {
                      set((s) => ({ ...s, enroll: { ...s.enroll, [cu.id]: [...(s.enroll[cu.id] || []), sel] } }))
                      toast(`${clubById(sel).short} inscripto a ${cu.name}`)
                    }}
                  >
                    Inscribir
                  </button>
                </div>
              ) : (
                <span className="chip ok justify-self-start">Todos los clubes inscriptos</span>
              )}
            </Reveal>
          )
        })}
      </div>
    </>
  )
}

/* ---------- Proyectos ---------- */
export function PanelProyectos() {
  const { S, set, toast } = useDep()
  const mine = S.role === "dirigente"
  const list = PROYECTOS.filter((p) => !mine || p.club === MI_CLUB.id)
  const total = list.reduce((s, p) => s + p.monto, 0)
  const advance = (id: string, cur: Stage) => {
    const nx = STAGES[STAGES.indexOf(cur) + 1]
    set((s) => ({ ...s, stage: { ...s.stage, [id]: nx } }))
    toast(`Proyecto avanzó a "${nx}"`)
  }
  return (
    <>
      <Title t="Proyectos" p={`Sponsors, subsidios y convenios · ${money(total)} entre ${list.length} proyectos.`} />
      <div className="board page">
        {STAGES.map((st) => {
          const col = list.filter((p) => stageOf(S, p) === st)
          return (
            <div className="col" key={st}>
              <h4><span>{st}</span><span>{col.length}</span></h4>
              {col.map((p, i) => (
                <div className="pcard" key={p.id} style={delay(i * 0.05)}>
                  <span className="chip justify-self-start">{p.tipo}</span>
                  <b>{p.title}</b>
                  {!mine && <span className="flex items-center gap-2 text-[12.5px] mut"><Crest club={clubById(p.club)} />{clubById(p.club).short}</span>}
                  <span className="amt num">{money(p.monto)}</span>
                  {st !== "Aprobado" ? (
                    <button className="btn ghost sm justify-self-start" onClick={() => advance(p.id, st)}>Avanzar <span className="arr"><Ico n="arrow" size={14} /></span></button>
                  ) : (
                    <span className="chip ok justify-self-start">Aprobado</span>
                  )}
                </div>
              ))}
              {!col.length && <p className="mut p-2 text-[13px]">Sin proyectos en esta etapa.</p>}
            </div>
          )
        })}
      </div>
    </>
  )
}

/* ---------- Modales ---------- */
export function Modals() {
  const { S, set, modal, setModal, toast, go } = useDep()
  const [medio, setMedio] = useState("Efectivo")
  if (!modal) return null

  if (modal.kind === "club") {
    const c = clubById(modal.id)
    const st = stats(S, c)
    const docs = docsOf(S, c.id)
    const sc = scoreOf(docs)
    const mine = PROYECTOS.filter((p) => p.club === c.id)
    return (
      <div className="ov" onClick={() => setModal(null)}>
        <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={c.name}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4"><Crest club={c} lg /><div><span className="eyebrow">{c.etapa}</span><h3 className="mt-2">{c.name}</h3></div></div>
            <button className="x" onClick={() => setModal(null)} aria-label="Cerrar"><Ico n="close" size={16} /></button>
          </div>
          <p className="mut text-[14px]">{c.city} · {c.sports} · fundado en {c.since}</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="kpi"><small>Socios</small><b style={{ fontSize: 26 }}>{c.socios}</b></div>
            <div className="kpi"><small>Al día</small><b style={{ fontSize: 26 }}>{Math.round(st.alDia)}%</b></div>
            <div className="kpi"><small>Orden</small><b style={{ fontSize: 26 }}>{sc}</b></div>
          </div>
          <div className="card">
            <div className="card-h"><h3>Documentación</h3><small>{DOCS.filter((d) => docs[d.id] === "ok").length} de {DOCS.length} cumplidos</small></div>
            <div className="grid gap-1.5">
              {DOCS.filter((d) => docs[d.id] !== "ok").slice(0, 5).map((d) => (
                <div className="doc" key={d.id}><span><b>{d.name}</b></span><DocChip s={docs[d.id]} /></div>
              ))}
            </div>
          </div>
          {mine.length > 0 && (
            <div className="card">
              <div className="card-h"><h3>Proyectos</h3></div>
              {mine.map((p) => (
                <div className="lrow c3" key={p.id}><span className="chip">{p.tipo}</span><span className="min-w-0"><b>{p.title}</b><small>{money(p.monto)}</small></span><span className="chip ink">{stageOf(S, p)}</span></div>
              ))}
            </div>
          )}
          <button className="btn" onClick={() => { set((s) => ({ ...s, clubSel: c.id })); go("#/panel/relevamiento") }}>Abrir relevamiento completo <span className="arr"><Ico n="arrow" size={16} /></span></button>
        </aside>
      </div>
    )
  }

  const m = SOCIOS.find((x) => x.id === modal.id)!
  const c = clubById(m.club)
  const n = "R-" + String(100 + Object.keys(S.pay).length + 1).padStart(4, "0")
  return (
    <div className="ov center" onClick={() => setModal(null)}>
      <div className="dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Registrar pago">
        <span className="eyebrow">Registrar pago</span>
        <h3>{m.name}</h3>
        <p className="mut text-[14px]">{c.name} · debe {m.owe} {m.owe === 1 ? "mes" : "meses"} · {money(c.cuota * m.owe)}</p>
        <label className="grid gap-2 text-[13px] font-semibold">
          Medio de pago
          <select className="inp" value={medio} onChange={(e) => setMedio(e.target.value)}>
            {["Efectivo", "Transferencia", "Mercado Pago", "Débito automático"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <button className="btn ghost flex-1" onClick={() => setModal(null)}>Cancelar</button>
          <button
            className="btn flex-1"
            onClick={() => {
              set((s) => ({ ...s, pay: { ...s.pay, [m.id]: { medio, n } } }))
              setModal(null)
              toast(`Pago registrado: ${m.name} · recibo ${n}`)
            }}
          >
            Confirmar {money(c.cuota * m.owe)}
          </button>
        </div>
      </div>
    </div>
  )
}

export { Isotipo }
