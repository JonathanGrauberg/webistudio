"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CATS, COACH_CATS, MONTHS, PLAYERS, byCat, hash, money, moneyM } from "@/lib/arkos/data"
import { bloqueado,
  ARCHIVO, CATALOGO, type Estado, COACHES, COMPETENCIAS, CONVENIOS, CONV_ESTADOS, NEWS_SEED,
  allInsc, cuotaDe, refBenefit, referentes, citacionIssues, coachStatus, cuotaJug, deudaOf, missingAtt, oweOf, paseOf, type Ficha, type Order,
} from "@/lib/arkos/club"
import { ME } from "@/lib/arkos/data"
import { CONFIG } from "@/lib/arkos/config"
import { Check, Download, FileText, Lock, Plus, Search, Shirt, Star, Trash2, X } from "./icons"
import { useArkos } from "./store"
import { Fotos } from "./fotos"
import { Avatar, Alerts, Card, Grid2, Kpi, useOwe } from "./parts"
import { drawCitacion } from "./citacion"
import { nextRecibo, cajaDeCobro, fichaDe, findPlayer, nuevoJugador } from "@/lib/arkos/gestion"
import { hoy } from "./gestion"
import { Bar, BarChart, CountUp, Title, cx, delay } from "./ui"

/* ---------- Utilidades ---------- */
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const fmtDay = (iso: string) => {
  const d = new Date(iso + "T12:00:00")
  return `${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`
}
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1.5 text-[13px] text-(--mut)">
    {label}
    {children}
  </label>
)
export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n")
export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}
export function shrink(file: File, max = 900): Promise<string> {
  return new Promise((ok, fail) => {
    const r = new FileReader()
    r.onerror = () => fail()
    r.onload = () => {
      const i = new Image()
      i.onerror = () => fail()
      i.onload = () => {
        const k = Math.min(1, max / Math.max(i.width, i.height))
        const c = document.createElement("canvas")
        c.width = Math.round(i.width * k)
        c.height = Math.round(i.height * k)
        c.getContext("2d")!.drawImage(i, 0, 0, c.width, c.height)
        ok(c.toDataURL("image/jpeg", 0.72))
      }
      i.src = String(r.result)
    }
    r.readAsDataURL(file)
  })
}
const Stars = ({ v, set, label }: { v: number; set?: (n: number) => void; label: string }) => (
  <span className="stars flex gap-0.5" role="radiogroup" aria-label={label}>
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={v === n} aria-label={`${n} de 5`} className={cx(n <= v && "on")} disabled={!set} onClick={() => set?.(n)}>
        <Star size={20} />
      </button>
    ))}
  </span>
)

/* ---------- Presidencia ---------- */
export function PanelPresi() {
  const { S } = useArkos()
  const owe = useOwe()
  const act = PLAYERS.length
  const al = PLAYERS.filter((p) => owe(p) === 0).length
  const esp = PLAYERS.reduce((t, p) => t + cuotaJug(S, p), 0)
  const cob = PLAYERS.filter((p) => oweOf(S, p) === 0).reduce((t, p) => t + cuotaJug(S, p), 0)
  const att = Math.round(PLAYERS.reduce((s, p) => s + p.att, 0) / act)
  const vig = CONVENIOS.filter((c) => (S.conv[c.id] ?? c.estado) === "Vigente").length
  const hist = MONTHS.map((m, i) => {
    const e = Math.round((esp * (act - 14 + i * 3)) / act)
    return { m, e, c: i === 5 ? cob : Math.round(e * (0.74 + i * 0.025 + (hash(m) % 4) / 100)) }
  })
  const maxC = Math.max(...CATS.map((c) => byCat(c).length))
  return (
    <>
      <Title t="Tablero de presidencia" p="El club en una pantalla: jugadores, cobranza, asistencia y convenios" right={<a className="btn ghost cut" href="#/panel/convenios">Ver convenios</a>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Jugadores activos" hl sub="9 categorías"><CountUp to={act} /></Kpi>
        <Kpi label="Cuotas al día" sub={`${al} de ${act}`} meter={(al / act) * 100} d={0.06}><CountUp to={Math.round((al / act) * 100)} />%</Kpi>
        <Kpi label="Cobrado diciembre" sub={`de ${moneyM(esp)}`} d={0.12}><CountUp to={cob} format={moneyM} /></Kpi>
        <Kpi label="Convenios vigentes" sub={`de ${CONVENIOS.length} en total`} d={0.18}><CountUp to={vig} /></Kpi>
      </div>
      <Grid2 wide>
        <Card title="Cobranza mensual" sub="Esperado vs. cobrado"><BarChart data={hist} /></Card>
        <Card title="Asistencia promedio" sub={`${att}% en todo el club`} d={0.08}>
          <div className="grid gap-2">
            {CATS.map((c, i) => {
              const ps = byCat(c)
              const a = Math.round(ps.reduce((s, p) => s + p.att, 0) / ps.length)
              return (
                <div key={c} className="grid grid-cols-[48px_1fr_40px] items-center gap-2.5 text-[13px]">
                  <b className="d text-base">{c}</b>
                  <Bar pct={a} tone={a < 70 ? "low" : a < 80 ? "mid" : ""} h={12} />
                  <span className="d text-right text-[15px] font-bold">{a}%</span>
                  <span className="sr-only">{i}</span>
                </div>
              )
            })}
          </div>
        </Card>
      </Grid2>
      <Grid2>
        <Card title="Jugadores por categoría">
          <div className="grid gap-2">
            {CATS.map((c, i) => {
              const n = byCat(c).length
              return (
                <div key={c} className="grid grid-cols-[52px_1fr_34px] items-center gap-2.5 text-[13px]">
                  <b className="d text-base">{c}</b>
                  <span className="bar block h-3.5"><i style={{ width: `${(n / maxC) * 100}%`, animationDelay: `${i * 0.05}s` }} /></span>
                  <span className="d text-right text-[15px] font-bold">{n}</span>
                </div>
              )
            })}
          </div>
        </Card>
        <Card title="Convenios" sub={<a className="mut text-[13px] hover:text-(--fg)" href="#/panel/convenios">Ver todos →</a>} d={0.08}>
          <div className="grid gap-1">
            {CONVENIOS.slice(0, 5).map((c) => {
              const e = S.conv[c.id] ?? c.estado
              return (
                <div key={c.id} className="lrow c3 cut cut-s">
                  <span className="avatar cut cut-s text-[11px]!">{c.tipo}</span>
                  <span><b>{c.ent}</b><small>Vence {c.vence}</small></span>
                  <span className={cx("chip cut cut-s", e === "Vigente" ? "ok" : e === "Vencido" ? "bad" : "warn")}>{e}</span>
                </div>
              )
            })}
          </div>
        </Card>
      </Grid2>
    </>
  )
}

export function PanelConvenios() {
  const { S, set, toast } = useArkos()
  const edit = S.role === "presidencia"
  const groups: [string, string][] = [["AFA", "Convenios con AFA"], ["Liga", "Liga"], ["Club", "Convenios con otros clubes"]]
  return (
    <>
      <Title t="Convenios" p="Convenios con AFA, ligas y otros clubes. Cambiá el estado a medida que avanzan." />
      {groups.map(([tipo, titulo], gi) => (
        <Card key={tipo} title={titulo} sub={`${CONVENIOS.filter((c) => c.tipo === tipo).length} convenios`} d={gi * 0.05}>
          <div className="grid gap-1.5">
            {CONVENIOS.filter((c) => c.tipo === tipo).map((c) => {
              const e = S.conv[c.id] ?? c.estado
              return (
                <div key={c.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]! sm:grid-cols-[minmax(0,1fr)_auto_auto]!">
                  <span>
                    <b>{c.ent}</b>
                    <small className="whitespace-normal">{c.detalle} · Vence {c.vence}</small>
                  </span>
                  <span className={cx("chip cut cut-s", e === "Vigente" ? "ok" : e === "Vencido" ? "bad" : "warn")}>{e}</span>
                  {edit && (
                    <select className="inp cut cut-s" value={e} aria-label={"Estado de " + c.ent} onChange={(ev) => { set((s) => ({ ...s, conv: { ...s.conv, [c.id]: ev.target.value } })); toast(`${c.ent}: ${ev.target.value}`) }}>
                      {CONV_ESTADOS.map((x) => <option key={x}>{x}</option>)}
                    </select>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      ))}
    </>
  )
}

/* ---------- Noticias ---------- */
export function PanelNoticias() {
  const { S, set, toast } = useArkos()
  const [f, setF] = useState({ title: "", body: "", tag: "Club" })
  const [img, setImg] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)
  const publish = () => {
    if (!f.title.trim() || !f.body.trim()) return toast("Completá el título y el texto")
    const d = new Date()
    const mes = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][d.getMonth()]
    set((s) => ({ ...s, news: [{ id: "u" + Date.now(), title: f.title.trim(), body: f.body.trim(), tag: f.tag, date: `${d.getDate()} ${mes} ${d.getFullYear()}`, img }, ...s.news] }))
    setF({ title: "", body: "", tag: "Club" })
    setImg(undefined)
    toast("Noticia publicada en la web del club")
  }
  const pick = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try { setImg(await shrink(file)) } catch { toast("No pude leer esa imagen") }
    setBusy(false)
  }
  const all = [...S.news, ...NEWS_SEED]
  return (
    <>
      <Title t="Noticias" p="Cargá una novedad en un minuto: título, texto y, si querés, una foto. Aparece al instante en la web." right={<a className="btn ghost cut" href="#/novedades">Ver en la web</a>} />
      <Grid2 wide>
        <Card title="Nueva noticia">
          <Field label="Título"><input className="inp cut cut-s" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ej.: Arrancan las inscripciones 2027" maxLength={90} /></Field>
          <Field label="Texto"><textarea className="inp cut cut-s min-h-[110px] resize-y" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} placeholder="Contá la novedad en pocas líneas" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Etiqueta">
              <select className="inp cut cut-s" value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })}>
                {["Club", "Torneo", "Inscripciones", "Categorías", "Aviso"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Foto (opcional)">
              <input type="file" accept="image/*" className="inp cut cut-s text-[13px]" onChange={(e) => pick(e.target.files?.[0])} />
            </Field>
          </div>
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="Vista previa" className="max-h-44 w-full object-cover" />
          )}
          <div className="flex justify-end">
            <button className="btn red cut" onClick={publish} disabled={busy}>Publicar noticia</button>
          </div>
        </Card>
        <Card title="Publicadas" sub={`${all.length} noticias`} d={0.08}>
          <div className="grid gap-1.5">
            {all.map((n) => {
              const mine = S.news.some((x) => x.id === n.id)
              return (
                <div key={n.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                  <span><b>{n.title}</b><small>{n.tag} · {n.date}</small></span>
                  {mine ? (
                    <button className="btn ghost sm cut" aria-label={"Borrar " + n.title} onClick={() => { set((s) => ({ ...s, news: s.news.filter((x) => x.id !== n.id) })); toast("Noticia borrada") }}><Trash2 size={14} /></button>
                  ) : <span className="chip cut cut-s">Ejemplo</span>}
                </div>
              )
            })}
          </div>
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Administración: inscriptos y base de datos ---------- */
export function PanelInscriptos() {
  const { S, set, toast } = useArkos()
  const all = allInsc(S)
  const done = all.filter((i) => S.alta[i.id]).length
  const pend = all.length - done
  const recaudado = all.filter((i) => S.alta[i.id]).reduce((t, i) => t + cuotaDe(i.cat, i.fem), 0)
  const confirm = (i: (typeof all)[number]) => {
    const n = nextRecibo(S.recibos)
    const monto = cuotaDe(i.cat, i.fem)
    set((s) => ({
      ...s,
      alta: { ...s.alta, [i.id]: n },
      fotos: i.foto ? { ...s.fotos, ["n" + i.id]: i.foto } : s.fotos,
      nuevos: [...s.nuevos, nuevoJugador("n" + i.id, i.name, i.cat, i.tutor, i.phone, 30 + s.nuevos.length)],
      recibos: [...s.recibos, { n, fecha: hoy(), alumno: i.name, concepto: "Matrícula", medio: i.medio, monto, tutor: i.tutor }],
      movs: [...s.movs, { id: "m" + Date.now(), caja: cajaDeCobro(i.medio, "general"), fecha: hoy(), tipo: "in" as const, concepto: "Matrícula", monto, alumno: i.name, detalle: "Recibo " + n }],
    }))
    toast(`${i.name} dado de alta · recibo N° ${n}`)
  }
  return (
    <>
      <Title t="Inscriptos 2026" p="La matrícula anual equivale a una cuota de la categoría. El jugador pasa a la base cuando se confirma el pago." right={<a className="btn ghost cut" href="#/inscripcion">Ver formulario de la web</a>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Esperando pago" hl><CountUp to={pend} /></Kpi>
        <Kpi label="Dados de alta hoy" d={0.06}><CountUp to={done} /></Kpi>
        <Kpi label="Recaudado matrículas" d={0.12}><CountUp to={recaudado} format={moneyM} /></Kpi>
        <Kpi label="Total inscriptos" d={0.18}><CountUp to={all.length} /></Kpi>
      </div>
      <div className="grid gap-1.5">
        {all.map((i) => {
          const a = S.alta[i.id]
          const ref = i.referente ? PLAYERS.find((p) => p.id === i.referente) : undefined
          return (
            <div key={i.id} className="lrow cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]! lg:grid-cols-[auto_minmax(0,1fr)_auto_auto]!">
              {i.foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={i.foto} alt="" className="avatar cut cut-s object-cover" />
              ) : (
                <span className="avatar cut cut-s">{String(i.cat).slice(2)}</span>
              )}
              <span>
                <b>{i.name}{i.fem ? " · Femenino" : ""}</b>
                <small>Cat. {i.cat} · Matrícula {money(cuotaDe(i.cat, i.fem))} · Tutor/a {i.tutor} · {i.phone} · Inscripto el {i.fecha} · {i.medio}{i.dni ? ` · DNI ${i.dni}` : ""}{ref ? ` · Lo recomendó ${ref.name}` : ""}</small>
              </span>
              <span className={cx("chip cut cut-s", a ? "ok" : i.comprobante ? "warn" : "")}>{a ? `Alta · N° ${a}` : i.comprobante ? "Comprobante recibido" : "Sin comprobante"}</span>
              {a ? (
                <span className="btn ghost sm pointer-events-none cut opacity-60"><Check size={14} /> Alta</span>
              ) : (
                <button className="btn red sm cut" onClick={() => confirm(i)}>Confirmar pago y dar de alta</button>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

const TABS = ["Activos", "Inactivos", "Ex jugadores", "Ex con deuda"] as const
export function PanelBase() {
  const { S, setModal, toast } = useArkos()
  const owe = useOwe()
  const [tab, setTab] = useState<(typeof TABS)[number]>("Activos")
  const [q, setQ] = useState("")
  // Ex jugadores = historial + bajas cargadas desde la ficha.
  const archivo = [
    ...ARCHIVO,
    ...Object.entries(S.fj).flatMap(([id, f]) => {
      const p = f.baja && findPlayer(S.nuevos, id)
      return p ? [{ id, name: p.name, cat: p.cat, tutor: p.tutor, phone: p.phone, estado: "Ex jugador", baja: `${f.baja!.fecha} (${f.baja!.razon})`, deuda: oweOf(S, p) }] : []
    }),
  ]
  const counts = {
    Activos: PLAYERS.length,
    Inactivos: archivo.filter((a) => a.estado === "Inactivo").length,
    "Ex jugadores": archivo.filter((a) => a.estado === "Ex jugador").length,
    "Ex con deuda": archivo.filter((a) => a.estado === "Ex jugador" && a.deuda > 0).length,
  }
  const match = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase())
  const rows = useMemo(() => {
    if (tab === "Activos") return PLAYERS.filter((p) => match(p.name + p.tutor)).map((p) => ({ id: p.id, name: p.name, cat: p.cat, tutor: p.tutor, phone: p.phone, extra: fichaDe(S.fj, p).pase ?? paseOf(p), deuda: oweOf(S, p), pesos: deudaOf(S, p), act: true }))
    const list = archivo.filter((a) => (tab === "Inactivos" ? a.estado === "Inactivo" : a.estado === "Ex jugador" && (tab !== "Ex con deuda" || a.deuda > 0)) && match(a.name + a.tutor))
    return list.map((a) => ({ id: a.id, name: a.name, cat: a.cat, tutor: a.tutor, phone: a.phone, extra: a.estado === "Inactivo" ? "Inactivo desde " + a.baja : "Ex jugador · baja " + a.baja, deuda: a.deuda, act: false }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, q, S.pay, S.fj, S.nuevos, S.tarifas])
  const exportCsv = () => {
    download(`arkos-${tab.toLowerCase().replace(/ /g, "-")}.csv`, toCsv([["Nombre", "Categoría", "Tutor", "Teléfono", "Condición", "Meses de deuda"], ...rows.map((r) => [r.name, r.cat, r.tutor, r.phone, r.extra, r.deuda])]))
    toast("Listado exportado (" + rows.length + ")")
  }
  return (
    <>
      <Title t="Base de datos" p="Activos, inactivos, ex jugadores y ex jugadores con deuda, en un solo lugar." right={<button className="btn ghost cut" onClick={exportCsv}><Download size={15} /> Exportar a Excel</button>} />
      <div className="dates fade-up flex flex-wrap gap-1.5" style={delay(0.08)}>
        {TABS.map((t) => (
          <button key={t} className={cx("cut cut-s", t === tab && "on")} onClick={() => setTab(t)}>
            {t} · {counts[t]}
          </button>
        ))}
      </div>
      <label className="inp cut cut-s fade-up flex items-center gap-2" style={delay(0.14)}>
        <Search size={15} className="text-(--mut)" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por jugador o tutor" className="w-full bg-transparent outline-none" />
      </label>
      <div className="ptable cut fade-up" style={delay(0.2)}>
        <table>
          <thead><tr><th>Jugador</th><th>Cat.</th><th>Tutor/a</th><th>Teléfono</th><th>{tab === "Activos" ? "Condición del pase" : "Estado"}</th><th>Deuda</th></tr></thead>
          <tbody>
            {rows.length ? rows.map((r) => (
              <tr key={r.id} onClick={() => r.act && setModal({ kind: "ficha", id: r.id })} style={{ cursor: r.act ? "pointer" : "default" }}>
                <td className="font-semibold">{r.name}</td>
                <td>{r.cat}</td>
                <td>{r.tutor}</td>
                <td className="num">{r.phone}</td>
                <td className="text-[13px] text-(--mut)">{r.extra}</td>
                <td>{r.deuda ? <span className="chip bad cut cut-s">{r.deuda} {r.deuda > 1 ? "meses" : "mes"}{"pesos" in r ? ` · ${money(r.pesos as number)}` : ""}</span> : <span className="chip ok cut cut-s">Sin deuda</span>}</td>
              </tr>
            )) : <tr><td colSpan={6} className="mut">No hay registros con ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Indumentaria ---------- */
export function PanelIndumentaria() {
  const { S, set, setModal, toast } = useArkos()
  const admin = S.role === "admin"
  const [size, setSize] = useState<Record<string, string>>({})
  const [tab, setTab] = useState<"pedidos" | "stock" | "taller">("pedidos")
  const [cobro, setCobro] = useState<Record<string, { monto: string; medio: string }>>({})
  const [venta, setVenta] = useState({ who: "", item: CATALOGO[0].id, size: CATALOGO[0].sizes[0] })
  const mine = S.orders.filter((o) => o.who === ME.name)
  const precio = (id: string) => S.precios[id] ?? CATALOGO.find((c) => c.id === id)!.price
  const stockDe = (id: string) => S.stock[id] ?? 4 + (hash(id + "stock") % 18)
  const partesDe = (id: string) => (CATALOGO.find((c) => c.id === id) as { partes?: string[] } | undefined)?.partes?.map((n) => ({ n, e: "Pendiente" as Estado }))
  const prendas = (o: Order) => o.partes ?? partesDe(CATALOGO.find((c) => c.name === o.item)?.id ?? "")
  /** Cada prenda avanza por separado; el pedido queda entregado cuando están todas. */
  const avanzarParte = (o: Order, n: string) => {
    const partes = prendas(o)!.map((x) => (x.n === n ? { ...x, e: next[x.e] } : x))
    const estado: Estado = partes.every((x) => x.e === "Entregado") ? "Entregado" : partes.some((x) => x.e !== "Pendiente") ? "Listo" : "Pendiente"
    const it = CATALOGO.find((c) => c.name === o.item)
    set((s) => ({
      ...s,
      orders: s.orders.map((x) => (x.id === o.id ? { ...x, partes, estado } : x)),
      stock: estado === "Entregado" && o.estado !== "Entregado" && it ? { ...s.stock, [it.id]: Math.max(0, stockDe(it.id) - 1) } : s.stock,
    }))
    toast(`${n}: ${partes.find((x) => x.n === n)!.e.toLowerCase()}`)
  }
  const sugerido = (o: Order) => (o.paid ? o.price - o.paid : Math.round(o.price / 2))
  const nuevoPedido = (id: string, sz: string, who: string, cat: number) => {
    const it = CATALOGO.find((c) => c.id === id)!
    set((s) => ({ ...s, orders: [{ id: "o" + Date.now(), item: it.name, size: sz, who, cat, fecha: hoy(), estado: "Pendiente", price: precio(id), paid: 0, partes: partesDe(id) }, ...s.orders] }))
    toast(`Pedido cargado: ${it.name} talle ${sz}`)
  }
  const next = { Pendiente: "Listo", Listo: "Entregado", Entregado: "Entregado" } as const
  const avanzar = (o: Order) => {
    const it = CATALOGO.find((c) => c.name === o.item)
    const to = next[o.estado]
    set((s) => ({
      ...s,
      orders: s.orders.map((x) => (x.id === o.id ? { ...x, estado: to } : x)),
      stock: to === "Entregado" && it ? { ...s.stock, [it.id]: Math.max(0, stockDe(it.id) - 1) } : s.stock,
    }))
    toast(`${o.item}: ${to}`)
  }
  const cobrar = (o: Order) => {
    const c = cobro[o.id] ?? { monto: String(sugerido(o)), medio: "Efectivo" }
    const v = Math.round(+c.monto)
    if (!v || v <= 0 || v > o.price - o.paid) return toast("El importe tiene que ser entre 1 y " + money(o.price - o.paid))
    const n = nextRecibo(S.recibos)
    const concepto = v < o.price - o.paid ? `Seña · ${o.item}` : o.paid ? `Saldo · ${o.item}` : o.item
    set((s) => ({
      ...s,
      orders: s.orders.map((x) => (x.id === o.id ? { ...x, paid: x.paid + v } : x)),
      recibos: [...s.recibos, { n, fecha: hoy(), alumno: o.who, concepto, medio: c.medio, monto: v }],
      movs: [...s.movs, { id: "m" + Date.now(), caja: cajaDeCobro(c.medio, "indum"), fecha: hoy(), tipo: "in" as const, concepto, monto: v, alumno: o.who, detalle: "Recibo " + n }],
    }))
    setCobro(({ [o.id]: _, ...rest }) => rest)
    setModal({ kind: "recibo", id: n })
  }
  const vender = () => {
    const p = PLAYERS.find((x) => `${x.name} · Cat. ${x.cat}` === venta.who)
    if (!p) return toast("Elegí un jugador de la lista")
    nuevoPedido(venta.item, venta.size, p.name, p.cat)
    setVenta({ ...venta, who: "" })
  }
  const talles = CATALOGO.find((c) => c.id === venta.item)!.sizes
  return (
    <>
      <Title t="Indumentaria" p={admin ? "Pedidos, cobros, entregas y stock de la indumentaria del club." : "Elegí lo que necesitás y hacé el pedido desde acá."} />
      {admin ? (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Kpi label="Sin entregar" hl><CountUp to={S.orders.filter((o) => o.estado !== "Entregado").length} /></Kpi>
            <Kpi label="Por cobrar" d={0.06}><CountUp to={S.orders.reduce((t, o) => t + o.price - o.paid, 0)} format={money} /></Kpi>
            <Kpi label="Caja indumentaria" sub="Efectivo" d={0.12}><CountUp to={S.movs.filter((m) => m.caja === "indum").reduce((t, m) => t + (m.tipo === "in" ? m.monto : -m.monto), 0)} format={money} /></Kpi>
            <Kpi label="Unidades en stock" d={0.18}><CountUp to={CATALOGO.reduce((t, c) => t + stockDe(c.id), 0)} /></Kpi>
          </div>
          <div className="dates flex gap-1.5">
            <button className={cx("cut cut-s", tab === "pedidos" && "on")} onClick={() => setTab("pedidos")}>Pedidos y cobros</button>
            <button className={cx("cut cut-s", tab === "stock" && "on")} onClick={() => setTab("stock")}>Stock y precios</button>
            <button className={cx("cut cut-s", tab === "taller" && "on")} onClick={() => setTab("taller")}>Solicitud taller</button>
          </div>
        </>
      ) : (
        <div className="cut cut-s bg-(--s1) px-4 py-3 text-sm text-(--mut)"><b className="text-(--fg)">Cómo se pide:</b> {CONFIG.PEDIDO_INFO}</div>
      )}

      {(!admin || tab === "stock") && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
          {CATALOGO.map((it, i) => {
            const off = S.catOff[it.id]
            return (
              <div key={it.id} className={cx("shop cut fade-up", off && "off", it.fotos && !admin && "full")} style={delay(0.06 + i * 0.04)}>
                {it.fotos ? <Fotos srcs={it.fotos} alt={it.name} /> : <span className="shirt"><Shirt size={46} strokeWidth={1.4} /></span>}
                <b className="d text-xl leading-none">{it.name}</b>
                <span className="d text-2xl font-black">{money(precio(it.id))}</span>
                {admin ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Stock"><input className="inp cut cut-s w-full" type="number" min={0} value={stockDe(it.id)} onChange={(e) => set((s) => ({ ...s, stock: { ...s.stock, [it.id]: Math.max(0, +e.target.value) } }))} /></Field>
                      <Field label="Precio"><input className="inp cut cut-s w-full" type="number" min={0} step={1000} value={precio(it.id)} onChange={(e) => set((s) => ({ ...s, precios: { ...s.precios, [it.id]: Math.max(0, +e.target.value) } }))} /></Field>
                    </div>
                    <button className={cx("btn sm cut", off ? "ghost" : "")} onClick={() => set((s) => ({ ...s, catOff: { ...s.catOff, [it.id]: !off } }))}>
                      {off ? "Oculto · habilitar" : "Visible · ocultar"}
                    </button>
                  </>
                ) : off ? (
                  <span className="chip cut cut-s">Agotado</span>
                ) : (
                  <div className="flex gap-2">
                    <select className="inp cut cut-s w-24" aria-label={"Talle de " + it.name} value={size[it.id] ?? it.sizes[0]} onChange={(e) => setSize({ ...size, [it.id]: e.target.value })}>
                      {it.sizes.map((x) => <option key={x}>{x}</option>)}
                    </select>
                    <button className="btn red sm cut flex-1 justify-center" onClick={() => nuevoPedido(it.id, size[it.id] ?? it.sizes[0], ME.name, ME.cat)}>Pedir</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {admin && tab === "taller" && (
        <Card title="Solicitud taller" sub={<span className="chip cut cut-s">Próximamente</span>}>
          <p className="mut m-0 text-sm">Desde acá se van a armar los pedidos al taller. El detalle se define con el club.</p>
        </Card>
      )}

      {admin && tab === "pedidos" && (
        <Card title="Cargar venta o pedido">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]">
            <input className="inp cut cut-s" list="ark-ventas" placeholder="Jugador" aria-label="Jugador" value={venta.who} onChange={(e) => setVenta({ ...venta, who: e.target.value })} />
            <datalist id="ark-ventas">{PLAYERS.map((p) => <option key={p.id} value={`${p.name} · Cat. ${p.cat}`} />)}</datalist>
            <select className="inp cut cut-s" aria-label="Artículo" value={venta.item} onChange={(e) => setVenta({ ...venta, item: e.target.value, size: CATALOGO.find((c) => c.id === e.target.value)!.sizes[0] })}>
              {CATALOGO.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="inp cut cut-s" aria-label="Talle" value={venta.size} onChange={(e) => setVenta({ ...venta, size: e.target.value })}>{talles.map((x) => <option key={x}>{x}</option>)}</select>
            <button className="btn red cut" onClick={vender}>Cargar</button>
          </div>
        </Card>
      )}

      {(!admin || tab === "pedidos") && (
        <Card title={admin ? "Pedidos" : "Mis pedidos"}>
          <div className="grid gap-1.5">
            {(admin ? S.orders : mine).length ? (admin ? S.orders : mine).map((o) => {
              const saldo = o.price - o.paid
              const c = cobro[o.id] ?? { monto: String(sugerido(o)), medio: "Efectivo" }
              return (
                <div key={o.id} className="cut cut-s grid gap-2 bg-(--s2) px-3 py-2.5 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-center">
                  <span className="grid">
                    <b className="text-sm">{o.item} · talle {o.size}</b>
                    <small className="mut text-[12.5px]">{o.who} · Cat. {o.cat} · {o.fecha} · {money(o.price)} · {saldo ? `falta ${money(saldo)}` : "pagado"}</small>
                  </span>
                  <span className={cx("chip cut cut-s w-fit", o.estado === "Entregado" ? "ok" : o.estado === "Listo" ? "warn" : "")}>{o.estado}</span>
                  {prendas(o) && (
                    <span className="order-last flex flex-wrap gap-1.5 xl:col-span-3">
                      {prendas(o)!.map((x) => admin && x.e !== "Entregado"
                        ? <button key={x.n} className="btn sm cut" onClick={() => avanzarParte(o, x.n)}>{x.n}: {x.e.toLowerCase()} → {next[x.e].toLowerCase()}</button>
                        : <span key={x.n} className={cx("chip cut cut-s", x.e === "Entregado" ? "ok" : x.e === "Listo" ? "warn" : "")}>{x.n}: {x.e.toLowerCase()}</span>)}
                    </span>
                  )}
                  {admin && (
                    <span className="flex flex-wrap gap-2">
                      {saldo > 0 && (
                        <>
                          <input className="inp cut cut-s w-28" type="number" aria-label="Importe a cobrar" value={c.monto} onChange={(e) => setCobro({ ...cobro, [o.id]: { ...c, monto: e.target.value } })} />
                          <select className="inp cut cut-s" aria-label="Medio de pago" value={c.medio} onChange={(e) => setCobro({ ...cobro, [o.id]: { ...c, medio: e.target.value } })}><option>Efectivo</option><option>Transferencia</option></select>
                          <button className="btn red sm cut" onClick={() => cobrar(o)}>Cobrar</button>
                        </>
                      )}
                      {o.estado !== "Entregado" && !prendas(o) && <button className="btn sm cut" onClick={() => avanzar(o)}>Marcar {next[o.estado].toLowerCase()}</button>}
                    </span>
                  )}
                </div>
              )
            }) : <p className="mut m-0 text-sm">Todavía no hiciste pedidos.</p>}
          </div>
        </Card>
      )}
    </>
  )
}

/* ---------- Coordinación ---------- */
export function PanelAutorizaciones() {
  const { S, set, toast } = useArkos()
  const owe = useOwe()
  const list = Object.entries(S.auth).map(([id, a]) => ({ p: PLAYERS.find((x) => x.id === id)!, a })).filter((x) => x.p && !bloqueado(S, x.p))
  const decide = (id: string, a: "ok" | "no", nm: string) => {
    set((s) => ({ ...s, auth: { ...s.auth, [id]: a } }))
    toast(a === "ok" ? `Autorizaste citar a ${nm}` : `Rechazaste citar a ${nm}`)
  }
  return (
    <>
      <Title t="Autorizaciones" p="Cuando un entrenador quiere citar a un jugador que debe un mes, el pedido llega acá. Con 2 meses o más queda bloqueado." />
      <Card title="Pedidos" sub={`${list.filter((x) => x.a === "pend").length} pendientes`}>
        <div className="grid gap-1.5">
          {list.length ? list.map(({ p, a }) => (
            <div key={p.id} className="lrow cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]! md:grid-cols-[auto_minmax(0,1fr)_auto_auto]!">
              <Avatar p={p} />
              <span><b>{p.name}</b><small>Cat. {p.cat} · debe {owe(p) || p.owe} {(owe(p) || p.owe) > 1 ? "meses" : "mes"} · {money(deudaOf(S, p))}</small></span>
              <span className={cx("chip cut cut-s", a === "ok" ? "ok" : a === "no" ? "bad" : "warn")}>{a === "ok" ? "Autorizado" : a === "no" ? "Rechazado" : "Pendiente"}</span>
              {a === "pend" ? (
                <span className="flex gap-1.5">
                  <button className="btn red sm cut" onClick={() => decide(p.id, "ok", p.name)}>Autorizar</button>
                  <button className="btn ghost sm cut" onClick={() => decide(p.id, "no", p.name)}>Rechazar</button>
                </span>
              ) : <span />}
            </div>
          )) : <p className="mut m-0 text-sm">No hay pedidos de autorización.</p>}
        </div>
      </Card>
    </>
  )
}

export function PanelEvalEntrenadores() {
  const { S, set, toast } = useArkos()
  return (
    <>
      <Title t="Evaluar entrenadores" p="Una nota de 1 a 5 por entrenador, con los datos reales de su trabajo al lado." />
      <div className="grid gap-3 lg:grid-cols-2">
        {COACHES.map((c, i) => {
          const st = coachStatus(S, c)
          const v = S.coachEval[c.id] ?? 0
          return (
            <Card key={c.id} title={c.name} sub={`Cat. ${c.cats.join(" y ")}`} d={i * 0.05}>
              <div className="dl">
                <div className="cut cut-s"><small>Asistencia</small><b>{st.att}%</b></div>
                <div className="cut cut-s"><small>Planif.</small><b>{st.planes}</b></div>
                <div className="cut cut-s"><small>Sin cargar</small><b>{st.miss}</b></div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Stars v={v} label={"Nota de " + c.name} set={(n) => { set((s) => ({ ...s, coachEval: { ...s.coachEval, [c.id]: n } })); toast(`${c.name}: ${n} de 5`) }} />
                <span className="mut text-sm">{v ? "Evaluado" : "Sin evaluar"}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

/* ---------- Planificaciones (entrenador y coordinación) ---------- */
const WEEKS = ["Semana del 14/12", "Semana del 7/12"]
export function PanelPlanes() {
  const { S, set, toast } = useArkos()
  const coach = S.role === "coach"
  const cats = coach ? COACH_CATS : CATS
  const [cat, setCat] = useState(cats[0])
  const [week, setWeek] = useState(WEEKS[0])
  const [file, setFile] = useState<File | null>(null)
  const me = COACHES.find((c) => c.cats.includes(cat))!
  const list = S.planFiles.filter((f) => cats.includes(f.cat))
  const upload = () => {
    if (!file) return toast("Elegí un archivo para subir")
    set((s) => ({ ...s, planFiles: [{ id: "pl" + Date.now(), cat, week, name: file.name, by: me.id }, ...s.planFiles] }))
    setFile(null)
    toast("Planificación subida · Cat. " + cat)
  }
  const faltan = COACHES.filter((c) => (coach ? c.id === "c2" : true)).filter((c) => !S.planFiles.some((f) => f.by === c.id && f.week === WEEKS[0]))
  return (
    <>
      <Title t="Planificaciones" p={coach ? "Subí la planificación de la semana para que la vea coordinación." : "Planificaciones que subieron los entrenadores."} />
      {faltan.length > 0 && (
        <div className="alert warn cut cut-s">
          <FileText size={16} />
          <span><b>{WEEKS[0]}:</b> falta la planificación de {faltan.map((c) => c.name.replace("Prof. ", "")).join(", ")}.</span>
        </div>
      )}
      <Grid2 wide>
        <Card title="Archivos subidos" sub={`${list.length} planificaciones`}>
          <div className="grid gap-1.5">
            {list.map((f) => (
              <div key={f.id} className="lrow cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]!">
                <span className="avatar cut cut-s"><FileText size={15} /></span>
                <span><b>{f.name}</b><small>Cat. {f.cat} · {f.week} · {COACHES.find((c) => c.id === f.by)?.name}</small></span>
                <span className={cx("chip cut cut-s", f.devolucion ? "warn" : "ok")}>{f.devolucion ? "Con devolución" : "Recibida"}</span>
                {S.role === "coord" ? (
                  <textarea className="inp cut cut-s col-span-full min-h-[64px] w-full resize-y text-[13px]" aria-label={"Devolución para " + f.name} placeholder="Escribí tu devolución; el entrenador la ve acá." value={f.devolucion ?? ""} onChange={(e) => set((s) => ({ ...s, planFiles: s.planFiles.map((x) => (x.id === f.id ? { ...x, devolucion: e.target.value } : x)) }))} />
                ) : f.devolucion ? <p className="col-span-full m-0 bg-(--s1) p-2.5 text-[13px]"><b>Devolución de coordinación:</b> {f.devolucion}</p> : null}
              </div>
            ))}
          </div>
        </Card>
        {coach && (
          <Card title="Subir planificación" d={0.08}>
            <Field label="Categoría"><select className="inp cut cut-s" value={cat} onChange={(e) => setCat(+e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Semana"><select className="inp cut cut-s" value={week} onChange={(e) => setWeek(e.target.value)}>{WEEKS.map((w) => <option key={w}>{w}</option>)}</select></Field>
            <Field label="Archivo (PDF, Word o Excel)"><input type="file" className="inp cut cut-s text-[13px]" accept=".pdf,.doc,.docx,.xls,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Field>
            <button className="btn red cut justify-center" onClick={upload}>Subir</button>
            <p className="mut m-0 text-[12.5px]">En la demo solo se guarda el nombre del archivo. En el sistema real queda guardado en el servidor.</p>
          </Card>
        )}
      </Grid2>
    </>
  )
}

/* ---------- Partidos y citación (entrenador) ---------- */
const fuePasado = (day: string) => {
  const m = day.match(/(\d{1,2})\/(\d{1,2})/)
  return !!m && new Date(m[2] === "12" ? 2026 : 2027, +m[2] - 1, +m[1] + 1) < new Date()
}

function FichaCard({ f }: { f: Ficha }) {
  const { set, setModal, toast, celebrate } = useArkos()
  const [gf, setGf] = useState(f.res ? String(f.res.gf) : "")
  const [gc, setGc] = useState(f.res ? String(f.res.gc) : "")
  const [ver, setVer] = useState(false)
  const comp = f.comp === "Torneo competitivo"
  const patch = (x: Partial<Ficha>) => set((s) => ({ ...s, fichas: s.fichas.map((y) => (y.id === f.id ? { ...y, ...x } : y)) }))
  const convocados = byCat(f.cat).filter((p) => f.conv.includes(p.id))
  const faltaron = Object.keys(f.faltas ?? {}).length
  const save = () => {
    const a = parseInt(gf, 10), b = parseInt(gc, 10)
    if (isNaN(a) || isNaN(b) || a < 0 || b < 0 || a > 30 || b > 30) return toast("Completá los goles de los dos equipos")
    set((s) => ({ ...s, fichas: s.fichas.map((x) => (x.id === f.id ? { ...x, res: { gf: a, gc: b } } : x)) }))
    if (a > b) celebrate()
    toast(`Resultado cargado: Arkos ${a} - ${b} ${f.rival}`)
  }
  return (
    <div className="card cut">
      <div className="card-h">
        <h3>Cat. {f.cat} · vs {f.rival}</h3>
        <span className={cx("chip cut cut-s", f.res ? (f.res.gf > f.res.gc ? "ok" : f.res.gf < f.res.gc ? "bad" : "warn") : f.pos ? "ok" : "red")}>{f.res ? `${f.res.gf} - ${f.res.gc}` : f.pos ?? (fuePasado(f.day) ? "Sin cargar" : "Por jugar")}</span>
      </div>
      <p className="mut m-0 text-sm">{f.comp} · {f.day} · {f.time} hs · {f.local ? "Local" : "Visitante"}</p>
      <div className="flex flex-wrap items-center gap-2">
        {comp ? (
          <select className="inp cut cut-s w-auto!" aria-label="Posición final" value={f.pos ?? ""} onChange={(e) => { patch({ pos: e.target.value || undefined }); toast("Posición guardada") }}>
            <option value="">Posición final…</option>
            {["Campeón", "Subcampeón", "3° puesto", "4° puesto", "Cuartos de final", "Fase de grupos"].map((x) => <option key={x}>{x}</option>)}
          </select>
        ) : (
          <>
            <span className="res-in flex items-center gap-1.5">
              <input value={gf} inputMode="numeric" aria-label="Goles de Arkos" onChange={(e) => setGf(e.target.value)} />
              <em className="d text-lg font-bold text-(--dim) not-italic">-</em>
              <input value={gc} inputMode="numeric" aria-label={"Goles de " + f.rival} onChange={(e) => setGc(e.target.value)} />
            </span>
            <button className="btn sm cut" onClick={save}>{f.res ? "Actualizar resultado" : "Cargar resultado"}</button>
          </>
        )}
        <button className="btn red sm cut" onClick={() => setModal({ kind: "citacion", id: f.id })}>Citación{f.conv.length ? ` · ${f.conv.length}` : ""}</button>
      </div>
      {convocados.length > 0 && (
        <>
          <button className="btn ghost sm cut justify-self-start" aria-expanded={ver} onClick={() => setVer(!ver)}>¿Faltó algún convocado?{faltaron ? ` · ${faltaron}` : ""}</button>
          {ver && (
            <div className="grid max-h-[260px] gap-1 overflow-auto">
              {convocados.map((p) => (
                <label key={p.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                  <span><b>{p.name}</b></span>
                  <select className="inp cut cut-s w-auto! text-[13px]" value={f.faltas?.[p.id] ?? ""} onChange={(e) => {
                    const faltas = { ...f.faltas }
                    if (e.target.value) faltas[p.id] = e.target.value as "aviso" | "sin"
                    else delete faltas[p.id]
                    patch({ faltas })
                  }}>
                    <option value="">Asistió</option>
                    <option value="aviso">Faltó · avisó</option>
                    <option value="sin">Faltó sin avisar</option>
                  </select>
                </label>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function PanelPartidos() {
  const { S, set, toast } = useArkos()
  const [f, setF] = useState({ cat: COACH_CATS[0], comp: COMPETENCIAS[0], rival: "", date: "", time: "10:00", local: true })
  const create = () => {
    if (!f.rival.trim() || !f.date) return toast("Completá el rival y el día")
    set((s) => ({ ...s, fichas: [{ id: "f" + Date.now(), cat: f.cat, comp: f.comp, rival: f.rival.trim(), day: fmtDay(f.date), time: f.time, local: f.local, res: null, conv: [] }, ...s.fichas] }))
    setF({ ...f, rival: "", date: "" })
    toast("Ficha de partido creada")
  }
  const mine = S.fichas.filter((x) => COACH_CATS.includes(x.cat))
  return (
    <>
      <Title t="Partidos y citación" p="Creá la ficha, citá a los convocados (el sistema arma la imagen) y cargá el resultado." />
      <Grid2 wide>
        <div className="grid content-start gap-3">
          {mine.map((x) => <FichaCard key={x.id} f={x} />)}
        </div>
        <Card title="Nueva ficha de partido" d={0.08}>
          <Field label="Categoría"><select className="inp cut cut-s" value={f.cat} onChange={(e) => setF({ ...f, cat: +e.target.value })}>{COACH_CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Competencia"><select className="inp cut cut-s" value={f.comp} onChange={(e) => setF({ ...f, comp: e.target.value })}>{COMPETENCIAS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Rival"><input className="inp cut cut-s" value={f.rival} onChange={(e) => setF({ ...f, rival: e.target.value })} placeholder="Ej.: Sportivo Las Delicias" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Día"><input type="date" className="inp cut cut-s" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Hora"><input type="time" className="inp cut cut-s" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
          </div>
          <div className="opt flex gap-2">
            {[true, false].map((l) => <button key={String(l)} className={cx("cut cut-s flex-1 py-3!", f.local === l && "on")} onClick={() => setF({ ...f, local: l })}>{l ? "Local" : "Visitante"}</button>)}
          </div>
          <button className="btn red cut justify-center" onClick={create}><Plus size={15} /> Crear ficha</button>
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Modal de citación ---------- */
export function CitacionModal() {
  const { S, set, modal, setModal, toast } = useArkos()
  const ficha = modal?.kind === "citacion" ? S.fichas.find((x) => x.id === modal.id) : undefined
  const [sel, setSel] = useState<string[] | null>(null)
  const [showDebt, setShowDebt] = useState(false)
  const [img, setImg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [tip, setTip] = useState<string | null>(null)
  if (!ficha) return null
  const ps = byCat(ficha.cat)
  const ids = (sel ?? ficha.conv).filter((id) => { const p = ps.find((x) => x.id === id); return !p || !bloqueado(S, p) })
  const { debtors, sinAutorizar } = citacionIssues(S, ids)
  const close = () => { setModal(null); setSel(null); setImg(null) }
  const toggle = (id: string) => { setImg(null); setSel(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]) }
  const ask = (id: string, nm: string) => { set((s) => ({ ...s, auth: { ...s.auth, [id]: "pend" } })); toast(`Pedido de autorización enviado a coordinación por ${nm}`) }
  const generate = async () => {
    if (!ids.length) return toast("Elegí al menos un convocado")
    setBusy(true)
    set((s) => ({ ...s, fichas: s.fichas.map((x) => (x.id === ficha.id ? { ...x, conv: ids } : x)) }))
    const url = await drawCitacion({
      cat: ficha.cat, comp: ficha.comp, rival: ficha.rival, day: ficha.day, time: ficha.time, local: ficha.local, showDebt,
      players: ps.filter((p) => ids.includes(p.id)).map((p) => ({ num: p.num, name: p.name, debe: oweOf(S, p) > 0 })),
    })
    setImg(url)
    setBusy(false)
    toast("Citación lista para compartir")
  }
  return (
    <div className="ov center" onClick={close}>
      <div className="dialog cut cut-l max-h-[92vh] w-[min(980px,100%)]! overflow-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal aria-label="Citación">
        <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={close}>Cerrar <X size={15} /></button>
        <span className="eyebrow">Citación · Cat. {ficha.cat}</span>
        <h3>{ficha.comp} · vs {ficha.rival}</h3>
        <p className="mut m-0 text-sm">{ficha.day} · {ficha.time} hs · {ficha.local ? "Local" : "Visitante"} · {ids.length} convocados</p>
        {sinAutorizar.length > 0 && (
          <div className="alert warn cut cut-s">
            <Lock size={16} />
            <span><b>{sinAutorizar.length === 1 ? "Un convocado no está al día" : `${sinAutorizar.length} convocados no están al día`}.</b> Tenés que pedirle autorización al coordinador. Igual podés citarlos.</span>
          </div>
        )}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="grid max-h-[52vh] content-start gap-1 overflow-auto pr-1">
            {ps.map((p) => {
              const o = oweOf(S, p)
              const on = ids.includes(p.id)
              const au = S.auth[p.id]
              if (bloqueado(S, p)) return (
                <button type="button" key={p.id} className="lrow bloq cut cut-s grid-cols-[auto_auto_minmax(0,1fr)_auto]! text-left" title="Debe 2 meses o más" onClick={() => setTip(tip === p.id ? null : p.id)}>
                  <Lock size={16} />
                  <Avatar p={p} />
                  <span><b>{p.name}</b><small>Debe {o} meses</small></span>
                  <span className="chip bad cut cut-s">Bloqueado</span>
                  {tip === p.id && <span className="tip" role="tooltip">No se puede convocar: debe 2 meses o más. Lo resuelve Administración.</span>}
                </button>
              )
              return (
                <div key={p.id} className={cx("lrow cut cut-s grid-cols-[auto_auto_minmax(0,1fr)_auto]!", on && "sel")}>
                  <input type="checkbox" checked={on} onChange={() => toggle(p.id)} aria-label={"Citar a " + p.name} className="size-4 accent-(--red)" />
                  <Avatar p={p} />
                  <span><b>{p.name}</b><small>{o ? `Debe ${o} ${o > 1 ? "meses" : "mes"}` : "Al día"}{o && au === "ok" ? " · autorizado" : o && au === "pend" ? " · autorización pendiente" : ""}</small></span>
                  {o > 0 && on && au !== "ok" && au !== "pend" ? (
                    <button className="btn sm cut" onClick={() => ask(p.id, p.name)}>Pedir autorización</button>
                  ) : <span className={cx("chip cut cut-s", o ? (au === "ok" ? "warn" : "bad") : "ok")}>{o ? (au === "ok" ? "Autorizado" : "Debe") : "Al día"}</span>}
                </div>
              )
            })}
          </div>
          <div className="grid content-start gap-3">
            <label className="flex items-center gap-2 text-[13px] text-(--mut)">
              <input type="checkbox" checked={showDebt} onChange={(e) => { setShowDebt(e.target.checked); setImg(null) }} className="accent-(--red)" />
              Mostrar “cuota pendiente” en la imagen
            </label>
            <button className="btn red cut justify-center" onClick={generate} disabled={busy}>{busy ? "Armando..." : "Armar imagen de la citación"}</button>
            {debtors.length > 0 && <p className="mut m-0 text-[12.5px]">En la imagen no se muestra quién debe, salvo que lo marques: el estado de la cuota es un tema entre el club y la familia.</p>}
            {img && (
              <div className="grid gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="Citación lista" className="w-full border border-(--line)" />
                <a className="btn cut justify-center" href={img} download={`citacion-${ficha.cat}-${ficha.rival.replace(/\s+/g, "-").toLowerCase()}.png`}><Download size={15} /> Descargar PNG</a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Palabra del jugador (las familias todavía no pueden responder) ---------- */
export function PanelEncuesta() {
  const { S } = useArkos()
  return (
    <>
      <Title t="Palabra del jugador" p="Muy pronto vas a poder contarnos cómo viviste el año." />
      <Card title="Preguntas" sub={<span className="chip cut cut-s">Próximamente</span>}>
        <ol className="m-0 grid list-none gap-1 p-0">
          {S.preguntas.map((q, i) => (
            <li key={i} className="grid gap-2 bg-(--s2) px-3.5 py-3">
              <span className="text-sm">{q}</span>
              <input className="inp cut cut-s opacity-50" disabled placeholder="Todavía no se puede responder" aria-label={q} />
            </li>
          ))}
        </ol>
      </Card>
    </>
  )
}

export function PanelPalabra() {
  const { S, set, toast } = useArkos()
  const [n, setN] = useState("")
  const put = (preguntas: string[]) => set((s) => ({ ...s, preguntas }))
  return (
    <>
      <Title t="Palabra del jugador" p="Las preguntas que ven las familias. Por ahora solo pueden leerlas." />
      <Card title="Preguntas" sub={`${S.preguntas.length}`}>
        <div className="grid gap-1.5">
          {S.preguntas.map((q, i) => (
            <div key={i} className="flex gap-2">
              <input className="inp cut cut-s min-w-0 flex-1" value={q} aria-label={"Pregunta " + (i + 1)} onChange={(e) => put(S.preguntas.map((x, j) => (j === i ? e.target.value : x)))} />
              <button className="btn ghost sm cut" aria-label={"Borrar pregunta " + (i + 1)} onClick={() => put(S.preguntas.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!n.trim()) return; put([...S.preguntas, n.trim()]); setN(""); toast("Pregunta agregada") }}>
          <input className="inp cut cut-s min-w-0 flex-1" value={n} onChange={(e) => setN(e.target.value)} placeholder="Nueva pregunta" />
          <button className="btn red sm cut">Agregar</button>
        </form>
      </Card>
    </>
  )
}
