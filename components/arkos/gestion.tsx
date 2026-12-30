"use client"

import { useState, type ReactNode } from "react"
import { money } from "@/lib/arkos/data"
import { COACHES } from "@/lib/arkos/club"
import {
  CAJAS, DIAS_SEM, ESPACIOS, HORARIOS, HORAS_TURNO, cajaName, saldo, textoRecibo,
  type CajaId, type Evento, type Mov, type Turno,
} from "@/lib/arkos/gestion"
import { CATS } from "@/lib/arkos/data"
import { Download, FileText, MessageCircle, Plus, Trash2, X } from "./icons"
import { useArkos } from "./store"
import { Card, Grid2, Kpi } from "./parts"
import { download, toCsv } from "./panel2"
import { CountUp, Title, cx, delay } from "./ui"

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1.5 text-[13px] text-(--mut)">{label}{children}</label>
)
export const hoy = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}` }
const INP = "inp cut cut-s w-full"

/* ---------- Cajas ---------- */
export function PanelCajas() {
  const { S, set, toast } = useArkos()
  const carga = S.role === "admin"
  const [caja, setCaja] = useState<CajaId>("general")
  const [f, setF] = useState({ tipo: "in" as "in" | "out" | "tr", concepto: "", monto: "", alumno: "", detalle: "", destino: "banco" as CajaId })
  const movs = S.movs.filter((m) => m.caja === caja).slice().reverse()
  const total = CAJAS.reduce((s, [c]) => s + saldo(S.movs, c), 0)
  const save = () => {
    const monto = Math.round(+f.monto)
    if (!monto || monto <= 0) return toast("Poné un importe mayor a cero")
    if (f.tipo === "tr" && f.destino === caja) return toast("Elegí otra caja de destino")
    if (f.tipo !== "tr" && !f.concepto.trim()) return toast("Escribí el concepto")
    const id = "m" + Date.now(), fecha = hoy()
    const nuevos: Mov[] = f.tipo === "tr"
      ? [
          { id, caja, fecha, tipo: "out", concepto: "Traspaso a " + cajaName(f.destino), monto, detalle: f.detalle },
          { id: id + "b", caja: f.destino, fecha, tipo: "in", concepto: "Traspaso desde " + cajaName(caja), monto, detalle: f.detalle },
        ]
      : [{ id, caja, fecha, tipo: f.tipo, concepto: f.concepto.trim(), monto, alumno: f.alumno.trim() || undefined, detalle: f.detalle.trim() || undefined }]
    set((s) => ({ ...s, movs: [...s.movs, ...nuevos] }))
    setF({ ...f, concepto: "", monto: "", alumno: "", detalle: "" })
    toast(f.tipo === "tr" ? "Traspaso registrado" : "Movimiento registrado")
  }
  const suma = (t: "in" | "out") => movs.reduce((n, m) => n + (m.tipo === t ? m.monto : 0), 0)
  const csv = () => download(`${cajaName(caja).replace(/ /g, "-")}.csv`, toCsv([
    ["Fecha", "Movimiento", "Concepto", "Ingreso", "Egreso", "Alumno", "Detalle"],
    ...S.movs.filter((m) => m.caja === caja).map((m) => [m.fecha, m.tipo === "in" ? "Ingreso" : "Egreso", m.concepto, m.tipo === "in" ? m.monto : "", m.tipo === "out" ? m.monto : "", m.alumno ?? "", m.detalle ?? ""]),
  ]))
  return (
    <>
      <Title t="Cajas" p={`Saldo total del club: ${money(total)}`} right={<button className="btn ghost cut" onClick={csv}><Download size={15} /> Exportar {cajaName(caja).toLowerCase()}</button>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {CAJAS.map(([c, t], i) => (
          <button key={c} className="grid text-left" onClick={() => setCaja(c)} aria-pressed={caja === c}>
            <Kpi label={t} hl={caja === c} sub={c === "banco" ? "Transferencias" : "Efectivo"} d={i * 0.05}>
              <span className="text-[32px]"><CountUp to={saldo(S.movs, c)} format={money} /></span>
            </Kpi>
          </button>
        ))}
      </div>
      <Grid2 wide>
        <Card title={cajaName(caja)} sub={`${movs.length} movimientos · Ingresos ${money(suma("in"))} · Egresos ${money(suma("out"))}`}>
          <div className="ptable sheet">
            <table>
              <thead><tr>{["Fecha", "Movimiento", "Concepto", "Ingreso", "Egreso", "Alumno", "Detalle"].map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {movs.map((m) => (
                  <tr key={m.id}>
                    <td>{m.fecha}</td>
                    <td><span className={cx("chip cut cut-s", m.tipo === "in" ? "ok" : "bad")}>{m.tipo === "in" ? "Ingreso" : "Egreso"}</span></td>
                    <td>{m.concepto}</td>
                    <td>{m.tipo === "in" ? money(m.monto) : ""}</td>
                    <td>{m.tipo === "out" ? money(m.monto) : ""}</td>
                    <td>{m.alumno}</td>
                    <td>{m.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Nuevo movimiento" sub={carga ? cajaName(caja) : "Solo Administración carga"} d={0.08}>
          {carga ? (
            <>
              <div className="opt flex gap-1.5">
                {([["in", "Ingreso"], ["out", "Egreso"], ["tr", "Traspaso"]] as const).map(([k, t]) => (
                  <button key={k} className={cx("cut cut-s flex-1", f.tipo === k && "on")} onClick={() => setF({ ...f, tipo: k })}>{t}</button>
                ))}
              </div>
              {f.tipo === "tr" ? (
                <Field label="Hacia">
                  <select className={INP} value={f.destino} onChange={(e) => setF({ ...f, destino: e.target.value as CajaId })}>
                    {CAJAS.filter(([c]) => c !== caja).map(([c, t]) => <option key={c} value={c}>{t}</option>)}
                  </select>
                </Field>
              ) : (
                <>
                  <Field label="Concepto"><input className={INP} value={f.concepto} onChange={(e) => setF({ ...f, concepto: e.target.value })} placeholder="Ej.: Conjunto de entrenamiento" /></Field>
                  <Field label="Alumno (opcional)"><input className={INP} value={f.alumno} onChange={(e) => setF({ ...f, alumno: e.target.value })} /></Field>
                </>
              )}
              <Field label="Importe"><input className={INP} type="number" min={0} value={f.monto} onChange={(e) => setF({ ...f, monto: e.target.value })} /></Field>
              <Field label="Detalle (opcional)"><input className={INP} value={f.detalle} onChange={(e) => setF({ ...f, detalle: e.target.value })} /></Field>
              <button className="btn red cut justify-center" onClick={save}>Registrar</button>
            </>
          ) : <p className="mut m-0 text-sm">Desde este rol las cajas se consultan y se exportan.</p>}
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Recibos ---------- */
export function PanelRecibos() {
  const { S, setModal } = useArkos()
  const [q, setQ] = useState("")
  const list = S.recibos.filter((r) => (r.alumno + r.n + r.concepto).toLowerCase().includes(q.toLowerCase())).slice().reverse()
  return (
    <>
      <Title t="Recibos" p="Cada cobro genera su recibo. Abrilo para mandarlo por WhatsApp o mail." />
      <input className="inp cut cut-s fade-up max-w-[420px]" style={delay(0.1)} type="search" placeholder="Buscar por jugador, número o concepto" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid gap-1.5">
        {list.length ? list.map((r) => (
          <button key={r.n} className="lrow click cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]! text-left" onClick={() => setModal({ kind: "recibo", id: r.n })}>
            <span className="avatar cut cut-s"><FileText size={15} /></span>
            <span><b>{r.alumno}</b><small>N° {r.n} · {r.fecha} · {r.concepto} · {r.medio}</small></span>
            <span className="d text-lg font-bold">{money(r.monto)}</span>
          </button>
        )) : <p className="mut">No hay recibos con esa búsqueda.</p>}
      </div>
    </>
  )
}

export function ReciboModal() {
  const { S, modal, setModal, toast } = useArkos()
  if (!modal || modal.kind !== "recibo") return null
  const r = S.recibos.find((x) => x.n === modal.id)
  if (!r) return null
  const text = textoRecibo(r)
  const close = () => setModal(null)
  return (
    <div className="ov center" onClick={close}>
      <div className="dialog cut cut-l" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal aria-label={"Recibo " + r.n}>
        <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={close}>Cerrar <X size={15} /></button>
        <span className="eyebrow">Recibo N° {r.n}</span>
        <h3>{r.alumno}</h3>
        <pre className="cut cut-s m-0 bg-(--s2) p-3.5 text-[13px] whitespace-pre-wrap" style={{ fontFamily: "var(--b)" }}>{text}</pre>
        <div className="flex flex-wrap justify-end gap-2">
          <button className="btn ghost cut sm" onClick={() => { navigator.clipboard?.writeText(text); toast("Recibo copiado") }}>Copiar</button>
          <a className="btn ghost cut sm" href={`mailto:?subject=${encodeURIComponent("Recibo N° " + r.n)}&body=${encodeURIComponent(text)}`}>Enviar por mail</a>
          <a className="btn red cut sm" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}><MessageCircle size={14} /> WhatsApp</a>
        </div>
      </div>
    </div>
  )
}

/* ---------- Agenda de torneos ---------- */
const fechaLarga = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" })
export function PanelAgenda() {
  const { S, set, toast } = useArkos()
  const edita = S.role !== "coach"
  const [f, setF] = useState({ fecha: "", nombre: "", lugar: "", cats: "", nota: "" })
  const list = S.agenda.slice().sort((a, b) => a.fecha.localeCompare(b.fecha))
  const add = () => {
    if (!f.fecha || !f.nombre.trim()) return toast("Completá la fecha y el nombre del torneo")
    const ev: Evento = { id: "e" + Date.now(), ...f, nombre: f.nombre.trim(), cats: f.cats || "A definir", estado: "Invitación" }
    set((s) => ({ ...s, agenda: [...s.agenda, ev] }))
    setF({ fecha: "", nombre: "", lugar: "", cats: "", nota: "" })
    toast("Torneo anotado en la agenda")
  }
  return (
    <>
      <Title t="Agenda de torneos" p="Anotá las invitaciones apenas llegan, aunque falten meses." />
      <Grid2 wide>
        <Card title="Próximos" sub={`${list.length} anotados`}>
          <div className="grid gap-1.5">
            {list.map((e) => (
              <div key={e.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                <span><b>{e.nombre}</b><small>{fechaLarga(e.fecha)} · {e.lugar || "Lugar a confirmar"} · Cat. {e.cats}{e.nota ? ` · ${e.nota}` : ""}</small></span>
                {edita ? (
                  <select className="inp cut cut-s text-[13px]" aria-label={"Estado de " + e.nombre} value={e.estado} onChange={(ev) => set((s) => ({ ...s, agenda: s.agenda.map((x) => (x.id === e.id ? { ...x, estado: ev.target.value as Evento["estado"] } : x)) }))}>
                    <option>Invitación</option><option>Confirmado</option><option>Descartado</option>
                  </select>
                ) : <span className={cx("chip cut cut-s", e.estado === "Confirmado" ? "ok" : "warn")}>{e.estado}</span>}
              </div>
            ))}
          </div>
        </Card>
        <Card title="Anotar torneo" sub={edita ? undefined : "Lo cargan coordinación y administración"} d={0.08}>
          {edita ? (
            <>
              <Field label="Fecha"><input className={INP} type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
              <Field label="Torneo"><input className={INP} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field>
              <Field label="Lugar"><input className={INP} value={f.lugar} onChange={(e) => setF({ ...f, lugar: e.target.value })} /></Field>
              <Field label="Categorías"><input className={INP} value={f.cats} onChange={(e) => setF({ ...f, cats: e.target.value })} placeholder="Ej.: 2013 y 2014" /></Field>
              <Field label="Nota"><input className={INP} value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} /></Field>
              <button className="btn red cut justify-center" onClick={add}><Plus size={15} /> Anotar</button>
            </>
          ) : <p className="mut m-0 text-sm">Consultá las fechas para planificar tus categorías.</p>}
        </Card>
      </Grid2>
    </>
  )
}

/* ---------- Canchas y gimnasio ---------- */
export function PanelCanchas() {
  const { S, set, toast } = useArkos()
  const edita = S.role === "coord"
  const [dia, setDia] = useState(DIAS_SEM[0])
  const [f, setF] = useState({ espacio: ESPACIOS[0], hora: HORARIOS[0], cat: CATS[0], coach: COACHES[0].id })
  const delDia = S.turnos.filter((t) => t.dia === dia)
  const coachName = (id: string) => COACHES.find((c) => c.id === id)?.name ?? ""
  const add = () => {
    const ocupado = delDia.find((t) => t.espacio === f.espacio && t.hora === f.hora)
    if (ocupado) return toast(`${f.espacio} ya está ocupada a las ${f.hora} (cat. ${ocupado.cat})`)
    const profe = delDia.find((t) => t.coach === f.coach && t.hora === f.hora)
    if (profe) return toast(`${coachName(f.coach)} ya tiene turno a las ${f.hora}`)
    const t: Turno = { id: "t" + Date.now(), dia, ...f }
    set((s) => ({ ...s, turnos: [...s.turnos, t] }))
    toast("Turno asignado")
  }
  return (
    <>
      <Title t="Canchas y gimnasio" p="Organización semanal. El sistema no deja superponer una cancha ni un profe." />
      <div className="dates fade-up flex flex-wrap gap-1.5" style={delay(0.1)}>
        {DIAS_SEM.map((d) => <button key={d} className={cx("cut cut-s", d === dia && "on")} onClick={() => setDia(d)}>{d}</button>)}
      </div>
      <Card title={dia} sub={`${delDia.length} turnos`}>
        <div className="grid gap-1.5">
          {ESPACIOS.map((e) => {
            const ts = delDia.filter((t) => t.espacio === e).sort((a, b) => a.hora.localeCompare(b.hora))
            return (
              <div key={e} className="cut cut-s grid items-center gap-2 bg-(--s2) px-3 py-2.5 md:grid-cols-[210px_minmax(0,1fr)]">
                <b className="text-sm">{e}</b>
                <span className="flex flex-wrap gap-1.5">
                  {ts.length ? ts.map((t) => (
                    <span key={t.id} className="chip cut cut-s" title={coachName(t.coach)}>
                      {t.hora} · Cat. {t.cat} · {coachName(t.coach).replace("Prof. ", "")}
                      {edita && <button aria-label="Quitar turno" onClick={() => set((s) => ({ ...s, turnos: s.turnos.filter((x) => x.id !== t.id) }))}><Trash2 size={11} /></button>}
                    </span>
                  )) : <span className="mut text-[13px]">Libre</span>}
                </span>
              </div>
            )
          })}
        </div>
      </Card>
      {edita && (
        <Card title="Asignar turno" sub={dia}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Espacio"><select className={INP} value={f.espacio} onChange={(e) => setF({ ...f, espacio: e.target.value })}>{ESPACIOS.map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Hora"><select className={INP} value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })}>{HORARIOS.map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Categoría"><select className={INP} value={f.cat} onChange={(e) => setF({ ...f, cat: +e.target.value })}>{CATS.map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Profe"><select className={INP} value={f.coach} onChange={(e) => setF({ ...f, coach: e.target.value })}>{COACHES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          </div>
          <button className="btn red cut justify-self-start" onClick={add}>Asignar</button>
        </Card>
      )}
    </>
  )
}

/* ---------- Horas de los profes ---------- */
export function PanelHoras() {
  const { S, set, toast } = useArkos()
  const propio = S.role === "coach"
  const carga = S.role === "coord"
  const coaches = propio ? COACHES.filter((c) => c.id === "c2") : COACHES
  const [f, setF] = useState({ coach: COACHES[0].id, horas: "", motivo: "" })
  const semanales = (id: string) => S.turnos.filter((t) => t.coach === id).length * HORAS_TURNO
  const extra = (id: string) => S.horas.filter((h) => h.coach === id).reduce((s, h) => s + h.horas, 0)
  const add = () => {
    const horas = +f.horas
    if (!horas || horas <= 0 || !f.motivo.trim()) return toast("Completá las horas y el motivo")
    set((s) => ({ ...s, horas: [...s.horas, { id: "h" + Date.now(), coach: f.coach, fecha: hoy(), horas, motivo: f.motivo.trim() }] }))
    setF({ ...f, horas: "", motivo: "" })
    toast("Horas registradas")
  }
  const csv = () => download("horas-profes.csv", toCsv([
    ["Profe", "Horas semanales", "Estimado mensual (4 semanas)", "Horas extra", "Total del mes"],
    ...coaches.map((c) => [c.name, semanales(c.id), semanales(c.id) * 4, extra(c.id), semanales(c.id) * 4 + extra(c.id)]),
  ]))
  return (
    <>
      <Title t={propio ? "Mis horas" : "Horas de los profes"} p="Las horas fijas salen de los turnos de cancha; las extra se cargan aparte." right={<button className="btn ghost cut" onClick={csv}><Download size={15} /> Exportar</button>} />
      <Grid2 wide>
        <Card title="Diciembre">
          <div className="grid gap-1.5">
            {coaches.map((c) => (
              <div key={c.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                <span><b>{c.name}</b><small>{semanales(c.id)} h por semana · {semanales(c.id) * 4} h fijas + {extra(c.id)} h extra</small></span>
                <span className="d text-2xl font-black">{semanales(c.id) * 4 + extra(c.id)} h</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Horas extra" sub={carga ? "Partidos, giras, reemplazos" : undefined} d={0.08}>
          <div className="grid gap-1.5">
            {S.horas.filter((h) => coaches.some((c) => c.id === h.coach)).map((h) => (
              <div key={h.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                <span><b>{COACHES.find((c) => c.id === h.coach)?.name}</b><small>{h.fecha} · {h.motivo}</small></span>
                <span className="chip cut cut-s">{h.horas} h</span>
              </div>
            ))}
          </div>
          {carga && (
            <>
              <Field label="Profe"><select className={INP} value={f.coach} onChange={(e) => setF({ ...f, coach: e.target.value })}>{COACHES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="Horas"><input className={INP} type="number" min={0} step={0.5} value={f.horas} onChange={(e) => setF({ ...f, horas: e.target.value })} /></Field>
              <Field label="Motivo"><input className={INP} value={f.motivo} onChange={(e) => setF({ ...f, motivo: e.target.value })} /></Field>
              <button className="btn red cut justify-center" onClick={add}>Registrar</button>
            </>
          )}
        </Card>
      </Grid2>
    </>
  )
}
