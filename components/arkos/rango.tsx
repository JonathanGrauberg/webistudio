"use client"

/* Filtro por rango de fechas de las tarjetas: resultado, detalle y exportación. */

import { useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { CATS, TRAIN_DATES, money } from "@/lib/arkos/data"
import { attFor, type DemoState } from "@/lib/arkos/club"
import { fichaDe, type CajaId, type Mov } from "@/lib/arkos/gestion"
import { Calendar, Download, X } from "./icons"
import { download, toCsv } from "./panel2"


export type Fila = { fecha: string; texto: string; valor: number }
type Datos = { filas: Fila[]; resumen: (f: Fila[]) => string; formato: (n: number) => string; desde?: string }

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-1.5 text-[13px] text-(--mut)">{label}{children}</label>
)

/** Las fechas de la demo se guardan como "d/m" o "dd/mm/aaaa". */
const iso = (s: string) => {
  const m = s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/)
  if (!m) return ""
  const year = m[3] ?? (m[2] === "12" ? "2026" : String(new Date().getFullYear()))
  return `${year}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
}
const corta = (f: string) => f.split("-").reverse().join("/")
const interno = (m: Mov) => /^(Traspaso|Saldo inicial)/.test(m.concepto)
const enteras = (n: number) => String(n)

export const datosCaja = (S: DemoState, caja: CajaId): Datos => ({
  filas: S.movs.filter((m) => m.caja === caja).map((m) => ({ fecha: iso(m.fecha), texto: [m.concepto, m.alumno].filter(Boolean).join(" · "), valor: m.tipo === "in" ? m.monto : -m.monto })),
  resumen: (f) => {
    const inn = f.reduce((s, x) => s + Math.max(x.valor, 0), 0), out = f.reduce((s, x) => s - Math.min(x.valor, 0), 0)
    return `Ingresos ${money(inn)} · Egresos ${money(out)} · Resultado ${money(inn - out)}`
  },
  formato: money,
})

export const datosCobrado = (S: DemoState, soloCuotas = false): Datos => ({
  filas: S.movs.filter((m) => m.tipo === "in" && !interno(m) && (!soloCuotas || m.concepto.startsWith("Cuota"))).map((m) => ({ fecha: iso(m.fecha), texto: [m.concepto, m.alumno].filter(Boolean).join(" · "), valor: m.monto })),
  resumen: (f) => `${f.length} ${soloCuotas ? "pagos de cuota" : "cobros"} · ${money(f.reduce((s, x) => s + x.valor, 0))}`,
  formato: money,
})

export const datosJugadores = (S: DemoState, jugadores: Parameters<typeof fichaDe>[1][]): Datos => ({
  filas: jugadores.flatMap((p) => {
    const f = fichaDe(S.fj, p)
    return [
      { fecha: iso(f.alta ?? ""), texto: `Alta · ${p.name} (Cat. ${p.cat})`, valor: 1 },
      ...(f.baja ? [{ fecha: iso(f.baja.fecha), texto: `Baja · ${p.name} (Cat. ${p.cat})`, valor: -1 }] : []),
    ]
  }),
  resumen: (f) => `${f.filter((x) => x.valor > 0).length} altas · ${f.filter((x) => x.valor < 0).length} bajas`,
  formato: (n) => (n > 0 ? "+1" : "-1"),
  desde: "2026-01-01",
})

export const datosAsistencia = (S: DemoState): Datos => ({
  filas: TRAIN_DATES.flatMap((d) => CATS.flatMap((c) => {
    const marks = Object.values(attFor(S, c, d))
    return marks.length ? [{ fecha: iso(d), texto: `${d} · Cat. ${c} · ${marks.filter((x) => x !== "A").length} de ${marks.length}`, valor: Math.round((marks.filter((x) => x !== "A").length / marks.length) * 100) }] : []
  })),
  resumen: (f) => (f.length ? `Asistencia promedio ${Math.round(f.reduce((s, x) => s + x.valor, 0) / f.length)}% en ${f.length} entrenamientos` : "Sin entrenamientos"),
  formato: (n) => enteras(n) + "%",
})

/** Envuelve una tarjeta y le agrega el calendario en la esquina inferior derecha. */
export function ConRango({ titulo, datos, children }: { titulo: string; datos: () => Datos; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative grid">
      {children}
      <button type="button" className="cal-btn cut cut-s" aria-label={"Filtrar por fecha: " + titulo} title="Filtrar por fecha" onClick={() => setOpen(true)}><Calendar size={15} /></button>
      {open && <Modal titulo={titulo} datos={datos()} cerrar={() => setOpen(false)} />}
    </div>
  )
}

function Modal({ titulo, datos, cerrar }: { titulo: string; datos: Datos; cerrar: () => void }) {
  const [desde, setDesde] = useState(datos.desde ?? "2026-12-01")
  const [hasta, setHasta] = useState("2026-12-31")
  const [ver, setVer] = useState(false)
  const filas = datos.filas.filter((f) => f.fecha && f.fecha >= desde && f.fecha <= hasta).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const exportar = () => download(`${titulo.replace(/\s+/g, "-").toLowerCase()}-${desde}-a-${hasta}.csv`, toCsv([["Fecha", "Detalle", "Valor"], ...filas.map((f) => [corta(f.fecha), f.texto, f.valor])]))
  // Va al contenedor de la app: dentro de la tarjeta quedaría recortado por su forma.
  return createPortal(
    <div className="ov center" onClick={cerrar}>
      <div className="dialog cut max-h-[88vh] overflow-auto w-[min(520px,100%)]!" role="dialog" aria-modal aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <button className="d flex items-center gap-1.5 justify-self-end text-sm font-extrabold tracking-[.1em] text-(--mut) hover:text-(--fg)" onClick={cerrar}>Cerrar <X size={15} /></button>
        <h3>{titulo}</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Desde"><input type="date" className="inp cut cut-s" value={desde} max={hasta} onChange={(e) => setDesde(e.target.value)} /></Field>
          <Field label="Hasta"><input type="date" className="inp cut cut-s" value={hasta} min={desde} onChange={(e) => setHasta(e.target.value)} /></Field>
        </div>
        <p className="m-0 bg-(--s2) p-3.5 text-sm font-semibold">{datos.resumen(filas)}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn ghost sm cut" aria-expanded={ver} onClick={() => setVer(!ver)}>{ver ? "Ocultar detalle" : `Ver detalle (${filas.length})`}</button>
          <button className="btn sm cut" onClick={exportar} disabled={!filas.length}><Download size={14} /> Exportar a Excel</button>
        </div>
        {ver && (
          <div className="ptable">
            <table>
              <thead><tr><th>Fecha</th><th>Detalle</th><th>Valor</th></tr></thead>
              <tbody>{filas.map((f, i) => <tr key={i}><td>{corta(f.fecha)}</td><td>{f.texto}</td><td>{datos.formato(f.valor)}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>,
    document.querySelector(".ark") ?? document.body,
  )
}
