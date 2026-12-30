"use client"

/* Cobros: movimientos de caja, recibos (con PDF) y bonificaciones. */

import { useState, type ReactNode } from "react"
import { PLAYERS, money, type Player } from "@/lib/arkos/data"
import {
  aPagarMes, bonosDe, cuotaDe, cuotaJug, deudaOf, refBenefit, refDesc, referentes, vigente,
  type Bono, type Cfg, type DemoState,
} from "@/lib/arkos/club"
import {
  CAJAS, CONCEPTOS, CONCEPTOS_ALUMNO, cajaName, findPlayer, nextRecibo,
  type CajaId, type Mov, type Recibo,
} from "@/lib/arkos/gestion"
import { CONFIG } from "@/lib/arkos/config"
import { Download, Trash2, X } from "./icons"
import { useArkos } from "./store"
import { download, toCsv } from "./panel2"
import { Card, Kpi } from "./parts"
import { CountUp, Title, cx } from "./ui"

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1.5 text-[13px] text-(--mut)">{label}{children}</label>
)
const INP = "inp cut cut-s w-full"
const isoHoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }
const dm = (iso: string) => { const [, m, d] = (iso || isoHoy()).split("-"); return `${+d}/${+m}` }
export const etiqueta = (p: Player) => `${p.name} · Cat. ${p.cat}`
const buscar = (v: string) => PLAYERS.find((p) => etiqueta(p) === v)

export const Jugadores = ({ id }: { id: string }) => <datalist id={id}>{PLAYERS.map((p) => <option key={p.id} value={etiqueta(p)} />)}</datalist>

/* ---------- Registro de un cobro ---------- */
type Cobro = {
  p?: Player; alumno: string; concepto: string; fecha: string; total: number; efectivo: number; caja: CajaId
  recargo: number; descuento: number; detalle?: string; extra?: Partial<Recibo>
}
/** Cuánto corresponde cobrar: la deuda (o la cuota) más recargo menos descuento. */
export function corresponde(S: DemoState, concepto: string, p: Player | undefined, recargoPct: number, descuento: number) {
  const base = !p ? 0 : concepto === "Cuota" ? deudaOf(S, p) || aPagarMes(S, p) : concepto === "Matrícula" ? cuotaDe(p.cat) : 0
  const recargo = Math.round((base * recargoPct) / 100)
  return { base, recargo, total: Math.max(0, base + recargo - descuento) }
}
const medioDe = (total: number, ef: number) =>
  ef >= total ? "Efectivo" : ef <= 0 ? "Transferencia" : `Efectivo ${money(ef)} + Transferencia ${money(total - ef)}`

/** Anota el cobro en las cajas, emite el recibo y, si es una cuota, la acredita. */
export function registrarCobro(S: DemoState, c: Cobro): { S: DemoState; n: string } {
  const n = nextRecibo(S.recibos)
  const ef = Math.min(c.total, Math.max(0, c.efectivo))
  const efCaja: CajaId = c.caja === "torneos" || c.caja === "indum" ? c.caja : c.concepto === "Indumentaria" ? "indum" : "general"
  const mov = (caja: CajaId, monto: number, i: number): Mov => ({
    id: `m${Date.now()}-${i}`, caja, fecha: c.fecha, tipo: "in", concepto: c.concepto, monto, alumno: c.alumno || undefined,
    detalle: [c.detalle, "Recibo " + n].filter(Boolean).join(" · "), pid: c.concepto === "Cuota" ? c.p?.id : undefined,
  })
  const movs = [ef > 0 && mov(efCaja, ef, 0), c.total - ef > 0 && mov("banco", c.total - ef, 1)].filter(Boolean) as Mov[]
  const recibo: Recibo = { n, fecha: c.fecha, alumno: c.alumno || "—", concepto: c.concepto, medio: medioDe(c.total, ef), monto: c.total, tutor: c.p?.tutor, desc: c.detalle, ...c.extra }
  let next: DemoState = { ...S, movs: [...S.movs, ...movs], recibos: [...S.recibos, recibo] }
  if (c.p && c.concepto === "Cuota") {
    const q = corresponde(S, c.concepto, c.p, c.recargo, c.descuento)
    const completo = c.total >= q.total
    const ref = completo ? refDesc(S, c.p) : 0
    // Si cubrió lo que correspondía, queda al día, sin importar cómo se pagó.
    const acredita = completo ? q.base + (c.total - q.total) + ref : Math.max(0, c.total - q.recargo + c.descuento)
    const prev = S.pay[c.p.id]
    next = {
      ...next,
      pay: { ...S.pay, [c.p.id]: { medio: recibo.medio, n, monto: (prev?.monto ?? 0) + acredita, ref: (prev?.ref ?? 0) + ref } },
      refUsado: ref ? { ...S.refUsado, [c.p.id]: refBenefit(S, c.p.id).validados } : S.refUsado,
    }
  }
  return { S: next, n }
}

/* ---------- Nuevo movimiento ---------- */
export function MovForm({ caja }: { caja: CajaId }) {
  const { S, set, setModal, toast } = useArkos()
  const pre = S.pre ? PLAYERS.find((p) => p.id === S.pre) : undefined
  const recargoHoy = new Date().getDate() > 10 ? S.cfg.recargo : 0
  const vacio = {
    tipo: "in" as "in" | "out" | "tr", concepto: pre ? "Cuota" : "", otro: "", alumno: pre ? etiqueta(pre) : "", fecha: "", importe: "",
    medio: caja === "banco" ? "Transferencia" : "Efectivo", efectivo: "", recargo: String(recargoHoy), descuento: "", detalle: "",
    destino: (caja === "banco" ? "general" : "banco") as CajaId,
  }
  const [f, setF] = useState(vacio)
  const up = (x: Partial<typeof f>) => setF((v) => ({ ...v, ...x }))

  const concepto = f.concepto === "Otro" ? f.otro.trim() : f.concepto
  const p = buscar(f.alumno)
  const conAlumno = f.tipo === "in" && CONCEPTOS_ALUMNO.includes(f.concepto)
  const esCuota = f.tipo === "in" && f.concepto === "Cuota"
  const q = corresponde(S, f.concepto, p, esCuota ? +f.recargo : 0, esCuota ? +f.descuento : 0)
  const total = Math.round(+f.importe || q.total)
  const efectivo = f.medio === "Efectivo" ? total : f.medio === "Transferencia" ? 0 : Math.round(+f.efectivo || 0)
  const dif = q.base ? q.total - total : 0

  const save = () => {
    const fecha = dm(f.fecha)
    const nuevos = f.concepto === "Otro" && concepto && !S.conceptos.includes(concepto) ? [...S.conceptos, concepto] : S.conceptos
    if (f.tipo !== "tr" && !concepto) return toast("Elegí el concepto")
    if (conAlumno && !p) return toast("Elegí el alumno de la lista")
    if (!total || total <= 0) return toast("Poné un importe mayor a cero")
    if (f.medio === "Dividido" && (efectivo <= 0 || efectivo >= total)) return toast("La parte en efectivo tiene que ser menor al total")
    if (f.tipo === "in") {
      const r = registrarCobro(S, { p: conAlumno ? p : undefined, alumno: p?.name ?? f.alumno.trim(), concepto, fecha, total, efectivo, caja, recargo: esCuota ? +f.recargo : 0, descuento: esCuota ? +f.descuento : 0, detalle: f.detalle.trim() })
      set(() => ({ ...r.S, conceptos: nuevos, pre: null }))
      setModal({ kind: "recibo", id: r.n })
      toast("Ingreso registrado · recibo N° " + r.n)
    } else {
      const id = "m" + Date.now()
      const movs: Mov[] = f.tipo === "out"
        ? [{ id, caja, fecha, tipo: "out", concepto, monto: total, detalle: f.detalle.trim() || undefined }]
        : [
            { id, caja, fecha, tipo: "out", concepto: "Traspaso a " + cajaName(f.destino), monto: total, detalle: f.detalle },
            { id: id + "b", caja: f.destino, fecha, tipo: "in", concepto: "Traspaso desde " + cajaName(caja), monto: total, detalle: f.detalle },
          ]
      set((s) => ({ ...s, movs: [...s.movs, ...movs], conceptos: nuevos, pre: null }))
      toast(f.tipo === "tr" ? "Traspaso registrado" : "Egreso registrado")
    }
    setF({ ...vacio, concepto: "", alumno: "" })
  }

  return (
    <>
      <div className="opt flex gap-1.5">
        {([["in", "Ingreso"], ["out", "Egreso"], ["tr", "Traspaso"]] as const).map(([k, t]) => (
          <button key={k} className={cx("cut cut-s flex-1", f.tipo === k && "on")} onClick={() => up({ tipo: k })}>{t}</button>
        ))}
      </div>
      {f.tipo === "tr" ? (
        <Field label="Hacia">
          <select className={INP} value={f.destino} onChange={(e) => up({ destino: e.target.value as CajaId })}>
            {CAJAS.filter(([c]) => c !== caja).map(([c, t]) => <option key={c} value={c}>{t}</option>)}
          </select>
        </Field>
      ) : (
        <>
          <Field label="Concepto">
            <select className={INP} value={f.concepto} onChange={(e) => up({ concepto: e.target.value })}>
              <option value="">Elegir…</option>
              {[...CONCEPTOS, ...S.conceptos].map((c) => <option key={c}>{c}</option>)}
              <option value="Otro">Otro (nuevo)</option>
            </select>
          </Field>
          {f.concepto === "Otro" && <Field label="Nuevo concepto"><input className={INP} value={f.otro} onChange={(e) => up({ otro: e.target.value })} /></Field>}
          {f.tipo === "in" && (
            <Field label={conAlumno ? "Alumno (obligatorio)" : "Alumno (opcional)"}>
              <input className={INP} list="ark-mov" value={f.alumno} onChange={(e) => up({ alumno: e.target.value })} placeholder="Escribí y elegí de la lista" />
              <Jugadores id="ark-mov" />
            </Field>
          )}
        </>
      )}
      <Field label="Fecha (si no elegís, hoy)"><input className={INP} type="date" value={f.fecha} onChange={(e) => up({ fecha: e.target.value })} /></Field>
      {esCuota && p && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Recargo %"><input className={INP} type="number" min={0} value={f.recargo} onChange={(e) => up({ recargo: e.target.value })} /></Field>
          <Field label="Descuento $"><input className={INP} type="number" min={0} value={f.descuento} onChange={(e) => up({ descuento: e.target.value })} /></Field>
        </div>
      )}
      <Field label="Importe">
        <input className={cx(INP, "d text-2xl font-black")} type="number" min={0} value={f.importe} onChange={(e) => up({ importe: e.target.value })} placeholder={q.total ? String(q.total) : "0"} />
      </Field>
      {f.tipo === "in" && (
        <>
          <div className="opt flex gap-1.5">
            {["Efectivo", "Transferencia", "Dividido"].map((m) => <button key={m} className={cx("cut cut-s flex-1", f.medio === m && "on")} onClick={() => up({ medio: m })}>{m}</button>)}
          </div>
          {f.medio === "Dividido" && (
            <div className="grid grid-cols-2 gap-2">
              <Field label="En efectivo"><input className={INP} type="number" min={0} value={f.efectivo} onChange={(e) => up({ efectivo: e.target.value })} /></Field>
              <Field label="En transferencia"><input className={INP} readOnly value={Math.max(0, total - efectivo)} /></Field>
            </div>
          )}
        </>
      )}
      {q.base > 0 && (
        <p className={cx("m-0 text-sm font-semibold", dif > 0 ? "text-(--bad)" : "text-(--ok)")}>
          Corresponde {money(q.total)}
          {dif > 0 ? ` · faltan ${money(dif)}` : dif < 0 ? ` · ${money(-dif)} a favor` : " · queda al día"}
        </p>
      )}
      <Field label="Detalle (opcional)"><input className={INP} value={f.detalle} onChange={(e) => up({ detalle: e.target.value })} /></Field>
      <button className="btn red cut justify-center" onClick={save}>Registrar</button>
    </>
  )
}

/* ---------- Editar un movimiento (queda registrado el cambio) ---------- */
export function EditMovModal() {
  const { S, modal } = useArkos()
  const m = modal?.kind === "editmov" ? S.movs.find((x) => x.id === modal.id) : undefined
  return m ? <EditMov key={m.id} m={m} /> : null
}
function EditMov({ m }: { m: Mov }) {
  const { set, setModal, toast } = useArkos()
  const [f, setF] = useState({ fecha: m.fecha, concepto: m.concepto, monto: String(m.monto), alumno: m.alumno ?? "", detalle: m.detalle ?? "" })
  const close = () => setModal(null)
  const save = () => {
    const monto = Math.round(+f.monto)
    if (!monto || monto <= 0 || !f.concepto.trim()) return toast("Completá concepto e importe")
    const antes = `${dm("")} · Administración. Antes: ${m.fecha}, ${m.concepto}, ${money(m.monto)}${m.alumno ? ", " + m.alumno : ""}`
    set((s) => {
      const prev = m.pid ? s.pay[m.pid] : undefined
      return {
        ...s,
        movs: s.movs.map((x) => (x.id === m.id ? { ...x, fecha: f.fecha, concepto: f.concepto.trim(), monto, alumno: f.alumno || undefined, detalle: f.detalle || undefined, hist: [...(x.hist ?? []), antes] } : x)),
        // Si era el cobro de una cuota, se corrige lo acreditado al jugador.
        pay: m.pid && prev ? { ...s.pay, [m.pid]: { ...prev, monto: Math.max(0, prev.monto + monto - m.monto) } } : s.pay,
      }
    })
    close()
    toast("Movimiento actualizado")
  }
  return (
    <div className="ov center" onClick={close}>
      <div className="dialog cut" role="dialog" aria-modal aria-label="Editar movimiento" onClick={(e) => e.stopPropagation()}>
        <span className="eyebrow">{cajaName(m.caja)}</span>
        <h3>Editar movimiento</h3>
        <Field label="Fecha"><input className={INP} value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></Field>
        <Field label="Concepto"><input className={INP} value={f.concepto} onChange={(e) => setF({ ...f, concepto: e.target.value })} /></Field>
        <Field label="Importe"><input className={INP} type="number" min={0} value={f.monto} onChange={(e) => setF({ ...f, monto: e.target.value })} /></Field>
        <Field label="Alumno"><input className={INP} value={f.alumno} onChange={(e) => setF({ ...f, alumno: e.target.value })} /></Field>
        <Field label="Detalle"><input className={INP} value={f.detalle} onChange={(e) => setF({ ...f, detalle: e.target.value })} /></Field>
        {m.hist?.map((h) => <p key={h} className="mut m-0 text-xs">{h}</p>)}
        <div className="flex justify-end gap-2">
          <button className="btn ghost cut" onClick={close}>Cancelar</button>
          <button className="btn red cut" onClick={save}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

/* ---------- Recibo manual o autocompletado ---------- */
export function NuevoReciboModal() {
  const { modal } = useArkos()
  return modal?.kind === "nuevo-recibo" ? <NuevoRecibo pid={modal.pid} /> : null
}
function NuevoRecibo({ pid }: { pid?: string }) {
  const { S, set, setModal, toast } = useArkos()
  const ini = pid ? findPlayer(S.nuevos, pid) : undefined
  const datos = (p?: Player) => {
    const [nombre = "", ...resto] = p?.name.split(" ") ?? []
    return { nombre, apellido: resto.join(" "), importe: p ? String(deudaOf(S, p) || cuotaJug(S, p)) : "", concepto: p ? "Cuota" : "", cobrar: !!p && deudaOf(S, p) > 0 }
  }
  const [f, setF] = useState({ alumno: ini ? etiqueta(ini) : "", ...datos(ini), razon: "", docTipo: "DNI", doc: "", desc: "", medio: "Efectivo", efectivo: "" })
  const up = (x: Partial<typeof f>) => setF((v) => ({ ...v, ...x }))
  const p = buscar(f.alumno)
  const close = () => setModal(null)
  const total = Math.round(+f.importe || 0)
  const efectivo = f.medio === "Efectivo" ? total : f.medio === "Transferencia" ? 0 : Math.round(+f.efectivo || 0)
  const save = () => {
    const nombre = `${f.nombre} ${f.apellido}`.trim() || f.razon.trim()
    if (!nombre) return toast("Poné nombre y apellido, o la razón social")
    if (!f.concepto.trim() || total <= 0) return toast("Completá concepto e importe")
    const extra: Partial<Recibo> = { alumno: nombre, razon: f.razon.trim() || undefined, doc: f.doc.trim() ? `${f.docTipo} ${f.doc.trim()}` : undefined, desc: f.desc.trim() || undefined }
    let n: string
    if (f.cobrar) {
      const r = registrarCobro(S, { p, alumno: nombre, concepto: f.concepto.trim(), fecha: dm(""), total, efectivo, caja: "general", recargo: 0, descuento: 0, detalle: f.desc.trim(), extra })
      n = r.n
      set(() => r.S)
    } else {
      n = nextRecibo(S.recibos)
      set((s) => ({ ...s, recibos: [...s.recibos, { n, fecha: dm(""), alumno: nombre, concepto: f.concepto.trim(), medio: medioDe(total, efectivo), monto: total, tutor: p?.tutor, ...extra }] }))
    }
    setModal({ kind: "recibo", id: n })
  }
  return (
    <div className="ov center" onClick={close}>
      <div className="dialog cut max-h-[88vh] w-[min(560px,100%)]! overflow-auto" role="dialog" aria-modal aria-label="Nuevo recibo" onClick={(e) => e.stopPropagation()}>
        <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={close}>Cerrar <X size={15} /></button>
        <h3>Nuevo recibo</h3>
        <Field label="Jugador (autocompleta, opcional)">
          <input className={INP} list="ark-rec" value={f.alumno} onChange={(e) => { const x = buscar(e.target.value); up(x ? { alumno: e.target.value, ...datos(x) } : { alumno: e.target.value }) }} />
          <Jugadores id="ark-rec" />
        </Field>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="Nombre"><input className={INP} value={f.nombre} onChange={(e) => up({ nombre: e.target.value })} /></Field>
          <Field label="Apellido"><input className={INP} value={f.apellido} onChange={(e) => up({ apellido: e.target.value })} /></Field>
          <Field label="Razón social"><input className={INP} value={f.razon} onChange={(e) => up({ razon: e.target.value })} /></Field>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-2">
            <Field label="Documento"><select className={INP} value={f.docTipo} onChange={(e) => up({ docTipo: e.target.value })}>{["DNI", "CUIT", "CUIL", "Pasaporte"].map((x) => <option key={x}>{x}</option>)}</select></Field>
            <input className={INP} aria-label="Número de documento" value={f.doc} onChange={(e) => up({ doc: e.target.value })} />
          </div>
          <Field label="Concepto"><input className={INP} value={f.concepto} onChange={(e) => up({ concepto: e.target.value })} /></Field>
          <Field label="Importe"><input className={INP} type="number" min={0} value={f.importe} onChange={(e) => up({ importe: e.target.value })} /></Field>
        </div>
        <Field label="Descripción"><input className={INP} value={f.desc} onChange={(e) => up({ desc: e.target.value })} /></Field>
        <div className="opt flex gap-1.5">
          {["Efectivo", "Transferencia", "Dividido"].map((m) => <button key={m} className={cx("cut cut-s flex-1", f.medio === m && "on")} onClick={() => up({ medio: m })}>{m}</button>)}
        </div>
        {f.medio === "Dividido" && <Field label={`En efectivo (el resto, ${money(Math.max(0, total - efectivo))}, por transferencia)`}><input className={INP} type="number" min={0} value={f.efectivo} onChange={(e) => up({ efectivo: e.target.value })} /></Field>}
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.cobrar} onChange={(e) => up({ cobrar: e.target.checked })} /> Registrar también el cobro (caja y cuota del jugador). Destildalo si el pago ya estaba cargado.</label>
        <button className="btn red cut justify-center" onClick={save}>Generar recibo</button>
      </div>
    </div>
  )
}

/* ---------- PDF del recibo ---------- */
const img = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

export async function reciboPdf(r: Recibo) {
  const W = 1240, H = 1754
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H
  const g = cv.getContext("2d")!
  const font = getComputedStyle(document.querySelector(".ark")!).fontFamily
  await document.fonts.ready
  const txt = (t: string, x: number, y: number, size: number, color = "#111", weight = 500, align: CanvasTextAlign = "left") => {
    g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y)
  }
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H)
  g.fillStyle = "#0d0d0f"; g.fillRect(0, 0, W, 300)
  g.fillStyle = "#d3aa75"; g.fillRect(0, 300, W, 12)
  // Escudo en blanco, armado con sus dos mitades
  const [a, b] = await Promise.all([img(`${CONFIG.ASSETS}/escudo-izq.png`), img(`${CONFIG.ASSETS}/escudo-der.png`)])
  const eh = 190, ew = (eh * a.width) / a.height
  const tmp = document.createElement("canvas"); tmp.width = ew * 2; tmp.height = eh
  const t = tmp.getContext("2d")!
  t.drawImage(a, 0, 0, ew, eh); t.drawImage(b, ew, 0, ew, eh)
  t.globalCompositeOperation = "source-in"; t.fillStyle = "#fff"; t.fillRect(0, 0, tmp.width, tmp.height)
  g.drawImage(tmp, 90, 55)
  txt("ARKOS", 260, 160, 76, "#fff", 800)
  txt("F.C", 264, 215, 34, "#fff", 700)
  txt("RECIBO", W - 90, 140, 56, "#d3aa75", 800, "right")
  txt("N° " + r.n, W - 90, 200, 34, "#fff", 600, "right")
  txt("Fecha: " + r.fecha, W - 90, 248, 28, "#bbb", 500, "right")

  const filas: [string, string | undefined][] = [
    ["Recibimos de", r.alumno], ["Razón social", r.razon], ["Documento", r.doc], ["Tutor/a", r.tutor],
    ["Concepto", r.concepto], ["Descripción", r.desc], ["Forma de pago", r.medio],
  ]
  let y = 430
  for (const [k, v] of filas) {
    if (!v) continue
    txt(k.toUpperCase(), 90, y, 24, "#8a8a92", 700)
    g.font = `600 36px ${font}`
    let linea = ""
    let yy = y + 50
    for (const palabra of v.split(" ")) {
      if (g.measureText(linea + palabra).width > W - 180 && linea) { txt(linea, 90, yy, 36, "#111", 600); linea = ""; yy += 46 }
      linea += palabra + " "
    }
    txt(linea, 90, yy, 36, "#111", 600)
    g.fillStyle = "#e6e6ea"; g.fillRect(90, yy + 24, W - 180, 2)
    y = yy + 80
  }
  g.fillStyle = "#0d0d0f"; g.fillRect(90, y, W - 180, 160)
  txt("TOTAL", 130, y + 98, 34, "#d3aa75", 800)
  txt(money(r.monto), W - 130, y + 108, 74, "#fff", 800, "right")
  txt(`${CONFIG.CLUB_FULL} · WhatsApp ${CONFIG.WHATSAPP}`, W / 2, H - 90, 26, "#6b6b73", 500, "center")
  txt("Comprobante interno. No válido como factura.", W / 2, H - 50, 22, "#9a9aa2", 500, "center")

  // PDF de una página A4 con la imagen adentro
  const jpg = Uint8Array.from(atob(cv.toDataURL("image/jpeg", 0.92).split(",")[1]), (c) => c.charCodeAt(0))
  const enc = new TextEncoder()
  const partes: BlobPart[] = []
  const off: number[] = []
  let len = 0
  const add = (x: string | Uint8Array<ArrayBuffer>) => { const u = typeof x === "string" ? enc.encode(x) : x; partes.push(u); len += u.length }
  const obj = (...xs: (string | Uint8Array<ArrayBuffer>)[]) => { off.push(len); add(`${off.length} 0 obj\n`); xs.forEach(add); add("\nendobj\n") }
  add("%PDF-1.4\n")
  obj("<< /Type /Catalog /Pages 2 0 R >>")
  obj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>")
  obj("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>")
  obj(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, "\nendstream")
  const dibujo = "q 595 0 0 842 0 0 cm /I Do Q"
  obj(`<< /Length ${dibujo.length} >>\nstream\n${dibujo}\nendstream`)
  const xref = len
  add(`xref\n0 ${off.length + 1}\n0000000000 65535 f \n${off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${off.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  const url = URL.createObjectURL(new Blob(partes, { type: "application/pdf" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `recibo-arkos-${r.n}.pdf`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/* ---------- Bonificaciones (referidos, familiares, becas y especiales) ---------- */
const TIPOS = [["referidos", "Referidos"], ["familiar", "Familiares"], ["beca", "Becas"], ["especial", "Especiales"]] as const

export function PanelBonificaciones() {
  const { S, set, toast } = useArkos()
  const admin = S.role === "admin"
  const [tab, setTab] = useState<(typeof TIPOS)[number][0]>("referidos")
  const [f, setF] = useState({ who: "", pct: "", motivo: "", hasta: "" })
  const lista = (t: Bono["tipo"]) => PLAYERS.flatMap((p) => bonosDe(S, p).filter((b) => b.tipo === t).map((b) => ({ p, b })))
  const refs = referentes(S).map((p) => ({ p, r: refBenefit(S, p.id), usado: S.pay[p.id]?.ref ?? 0 }))
  const guardar = (p: Player, bonos: Bono[]) => set((s) => ({ ...s, bonos: { ...s.bonos, [p.id]: bonos } }))
  const cambiar = (p: Player, id: string, x: Partial<Bono>) => guardar(p, bonosDe(S, p).map((b) => (b.id === id ? { ...b, ...x } : b)))
  const meses = (n: number) => { const d = new Date(); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 10) }
  const agregar = () => {
    const p = buscar(f.who)
    const t = tab as Bono["tipo"]
    const pct = +f.pct || (t === "beca" ? S.cfg.becaPct : 0)
    if (!p) return toast("Elegí un jugador de la lista")
    if (pct <= 0 || pct > 100) return toast("Poné un porcentaje entre 1 y 100")
    if (t === "especial" && !f.motivo.trim()) return toast("Escribí el motivo del descuento especial")
    guardar(p, [...bonosDe(S, p), { id: "b" + Date.now(), tipo: t, pct, motivo: f.motivo.trim() || TIPOS.find((x) => x[0] === t)![1], hasta: t === "beca" ? f.hasta || meses(S.cfg.becaMeses) : undefined }])
    setF({ who: "", pct: "", motivo: "", hasta: "" })
    toast("Bonificación cargada")
  }
  const exportar = () => download("arkos-bonificaciones.csv", toCsv([
    ["Tipo", "Jugador", "Categoría", "Porcentaje", "Motivo", "Vence"],
    ...(["familiar", "beca", "especial"] as const).flatMap((t) => lista(t).map(({ p, b }) => [t, p.name, p.cat, b.pct + "%", b.motivo, b.hasta ?? ""])),
    ...refs.map(({ p, r }) => ["referido", p.name, p.cat, r.pct + "%", `${r.validados} validado(s), una sola vez`, ""]),
  ]))
  const cfg = (x: Partial<Cfg>) => set((s) => ({ ...s, cfg: { ...s.cfg, ...x } }))
  const num = (k: "recargo" | "refPct" | "becaPct" | "becaMeses", label: string) => (
    <Field label={label}><input className={INP} type="number" min={0} disabled={!admin} value={S.cfg[k]} onChange={(e) => cfg({ [k]: Math.max(0, +e.target.value) })} /></Field>
  )
  return (
    <>
      <Title t="Bonificaciones" p="Descuentos sobre la cuota. Los de referidos se usan una sola vez; el resto se mantiene mientras esté vigente." right={<button className="btn ghost cut" onClick={exportar}><Download size={15} /> Exportar a Excel</button>} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi label="Referidos por aplicar" hl><CountUp to={refs.filter((x) => x.r.sinUsar > 0).length} /></Kpi>
        <Kpi label="Familiares" d={0.06}><CountUp to={lista("familiar").length} /></Kpi>
        <Kpi label="Becas" d={0.12}><CountUp to={lista("beca").length} /></Kpi>
        <Kpi label="Especiales" d={0.18}><CountUp to={lista("especial").length} /></Kpi>
      </div>
      <div className="dates flex flex-wrap gap-1.5">
        {TIPOS.map(([k, t]) => <button key={k} className={cx("cut cut-s", tab === k && "on")} onClick={() => setTab(k)}>{t}</button>)}
      </div>
      {tab === "referidos" ? (
        <Card title="Referidos" sub="Se validan al confirmar el pago en Inscriptos">
          <div className="grid gap-1.5">
            {refs.map(({ p, r, usado }) => (
              <div key={p.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                <span><b>{p.name}</b><small>Cat. {p.cat} · {r.validados} validado{r.validados === 1 ? "" : "s"}{r.pendientes.length ? ` · ${r.pendientes.length} pendiente: ${r.pendientes.map((i) => i.name).join(", ")}` : ""}</small></span>
                <span className={cx("chip cut cut-s", r.sinUsar ? "ok" : "")}>{r.sinUsar ? `${r.pct}% · ${money(refDesc(S, p))}` : usado ? `Aplicado ${money(usado)}` : "Sin saldo"}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card title={TIPOS.find((x) => x[0] === tab)![1]} sub={`${lista(tab).length} jugadores`}>
          {admin && (
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_100px_minmax(0,1fr)_auto_auto]">
              <input className="inp cut cut-s" list="ark-bon" placeholder="Jugador" aria-label="Jugador" value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })} />
              <Jugadores id="ark-bon" />
              <input className="inp cut cut-s" type="number" aria-label="Porcentaje" placeholder={tab === "beca" ? String(S.cfg.becaPct) + " %" : "%"} value={f.pct} onChange={(e) => setF({ ...f, pct: e.target.value })} />
              <input className="inp cut cut-s" aria-label="Motivo" placeholder={tab === "familiar" ? "Ej.: hermano en el club" : "Motivo"} value={f.motivo} onChange={(e) => setF({ ...f, motivo: e.target.value })} />
              {tab === "beca" ? <input className="inp cut cut-s" type="date" aria-label="Vence" value={f.hasta} onChange={(e) => setF({ ...f, hasta: e.target.value })} /> : <span className="hidden xl:block" />}
              <button className="btn red cut justify-center" onClick={agregar}>Agregar</button>
            </div>
          )}
          <div className="grid gap-1.5">
            {lista(tab).map(({ p, b }) => (
              <div key={p.id + b.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
                <span><b>{p.name}</b><small>Cat. {p.cat} · {b.motivo}{b.hasta ? ` · vence ${b.hasta.split("-").reverse().join("/")}` : ""}{vigente(b) ? "" : " · VENCIDA"}</small></span>
                <span className="flex items-center gap-1.5">
                  <input className="inp cut cut-s w-20" type="number" min={0} max={100} disabled={!admin} aria-label={"Porcentaje de " + p.name} value={b.pct} onChange={(e) => cambiar(p, b.id, { pct: Math.min(100, Math.max(0, +e.target.value)) })} />%
                  {admin && <button className="btn ghost sm cut" aria-label={"Quitar bonificación de " + p.name} onClick={() => guardar(p, bonosDe(S, p).filter((x) => x.id !== b.id))}><Trash2 size={14} /></button>}
                </span>
              </div>
            ))}
            {!lista(tab).length && <p className="mut m-0 text-sm">Todavía no hay ninguna.</p>}
          </div>
        </Card>
      )}
      <Card title="Configuración" sub={admin ? undefined : "La edita Administración"}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {num("recargo", "Recargo sugerido del 11 en adelante (%)")}
          {num("refPct", "Descuento por cada referido (%)")}
          {num("becaPct", "Beca: porcentaje habitual")}
          {num("becaMeses", "Beca: duración en meses")}
        </div>
        <Field label="Mail de administración (recordatorios)"><input className={INP} type="email" disabled={!admin} value={S.cfg.mail} onChange={(e) => cfg({ mail: e.target.value })} /></Field>
      </Card>
    </>
  )
}

export const BotonPdf = ({ r }: { r: Recibo }) => {
  const { toast } = useArkos()
  return <button className="btn cut sm" onClick={() => reciboPdf(r).catch(() => toast("No pude generar el PDF"))}><Download size={14} /> PDF</button>
}
