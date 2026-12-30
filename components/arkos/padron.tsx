"use client"

import { useState } from "react"
import { CATS, PLAYERS } from "@/lib/arkos/data"
import { bonosDe, paseOf, pctFijo, refBenefit, vigente } from "@/lib/arkos/club"
import { fichaDe, findPlayer } from "@/lib/arkos/gestion"
import { Download, Search } from "./icons"
import { useArkos } from "./store"
import { download, toCsv } from "./panel2"
import { Title, cx, delay } from "./ui"

const COLS = ["N° alta", "Apellido", "Nombre", "Categoría", "Estado", "Seguro", "Ficha médica", "Fichado en liga", "Pase pertenece a", "Fecha pago matrícula", "Beneficio", "Dto.", "Contacto", "Fecha de alta", "Mes inicio", "Fecha de baja", "Razón de baja"]

/** Padrón general: la planilla del club, con las mismas columnas y en el mismo orden. */
export function PanelPadron() {
  const { S, setModal, toast } = useArkos()
  const [estado, setEstado] = useState("Todos")
  const [cat, setCat] = useState(0)
  const [q, setQ] = useState("")

  const [benef, setBenef] = useState("")
  const [pct, setPct] = useState(0)
  const beneficios = (p: (typeof PLAYERS)[number]) => [
    ...bonosDe(S, p).filter(vigente),
    ...(refBenefit(S, p.id).sinUsar ? [{ tipo: "referido", motivo: "Referido (una vez)" }] : []),
  ]
  const porcentajes = [...new Set(PLAYERS.map((p) => pctFijo(S, p)).filter(Boolean))].sort((a, b) => a - b)

  const bajas = Object.entries(S.fj).flatMap(([id, f]) => (f.baja ? findPlayer(S.nuevos, id) ?? [] : []))
  const rows = [...PLAYERS, ...bajas]
    .map((p) => {
      const f = fichaDe(S.fj, p)
      const [nombre, ...resto] = p.name.split(" ")
      const celdas = [
        f.altas, resto.join(" "), nombre, p.cat, f.baja ? "Baja" : "Activo",
        f.seguro && !f.baja ? "Alta" : f.seguro ? "Baja" : "",
        f.medica ? "Presentada" : "", f.liga ? "Fichado" : "",
        f.club || (paseOf(p) === "Pertenece a otro club" ? "Otro club" : ""),
        f.matricula || "Bonificada", beneficios(p).map((b) => b.motivo).join(" + "), pctFijo(S, p) ? pctFijo(S, p) + "%" : "",
        p.phone, f.alta, f.mes, f.baja?.fecha ?? "", f.baja?.razon ?? "",
      ]
      return { id: p.id, baja: !!f.baja, cat: p.cat, celdas, tipos: beneficios(p).map((b) => b.tipo as string), pct: pctFijo(S, p) }
    })
    .filter((r) => (!benef || r.tipos.includes(benef)) && (!pct || r.pct === pct))
    .filter((r) => (estado === "Todos" || (estado === "Bajas") === r.baja) && (!cat || r.cat === cat) && (!q || `${r.celdas[1]} ${r.celdas[2]} ${r.celdas[12]}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.cat - b.cat || String(a.celdas[1]).localeCompare(String(b.celdas[1])))

  const exportCsv = () => {
    download("arkos-padron-general.csv", toCsv([COLS, ...rows.map((r) => r.celdas)]))
    toast("Padrón exportado (" + rows.length + ")")
  }
  const chip = (v: string | number) => (["Activo", "Alta", "Presentada", "Fichado"].includes(String(v)) ? "ok" : v === "Baja" ? "bad" : "")

  return (
    <>
      <Title t="Padrón general" p={`${rows.length} jugadores · las mismas columnas de la planilla del club. Tocá una fila para editar la ficha.`} right={<button className="btn ghost cut" onClick={exportCsv}><Download size={15} /> Exportar a Excel</button>} />
      <div className="dates fade-up flex flex-wrap gap-1.5" style={delay(0.08)}>
        {["Todos", "Activos", "Bajas"].map((t) => (
          <button key={t} className={cx("cut cut-s", t === estado && "on")} onClick={() => setEstado(t)}>{t}</button>
        ))}
        <select className="inp cut cut-s" aria-label="Categoría" value={cat} onChange={(e) => setCat(+e.target.value)}>
          <option value={0}>Todas las categorías</option>
          {CATS.map((c) => <option key={c} value={c}>Categoría {c}</option>)}
        </select>
        <select className="inp cut cut-s" aria-label="Tipo de beneficio" value={benef} onChange={(e) => setBenef(e.target.value)}>
          <option value="">Todos los beneficios</option>
          <option value="familiar">Familiares</option><option value="beca">Becas</option><option value="especial">Especiales</option><option value="referido">Referidos</option>
        </select>
        <select className="inp cut cut-s" aria-label="Porcentaje" value={pct} onChange={(e) => setPct(+e.target.value)}>
          <option value={0}>Cualquier %</option>
          {porcentajes.map((x) => <option key={x} value={x}>{x}%</option>)}
        </select>
      </div>
      <label className="inp cut cut-s fade-up flex items-center gap-2" style={delay(0.14)}>
        <Search size={15} className="text-(--mut)" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por apellido, nombre o contacto" className="w-full bg-transparent outline-none" />
      </label>
      <div className="ptable sheet cut fade-up" style={delay(0.2)}>
        <table>
          <thead><tr>{COLS.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.baja ? "de-baja" : undefined} onClick={() => !r.baja && setModal({ kind: "ficha", id: r.id })}>
                {r.celdas.map((v, i) => <td key={i}>{chip(v) ? <span className={cx("chip cut cut-s", chip(v))}>{v}</span> : v}</td>)}
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={COLS.length} className="mut">No hay registros con ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
