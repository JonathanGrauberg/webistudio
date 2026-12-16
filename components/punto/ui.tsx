"use client"

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { ChevronLeft, X } from "lucide-react"
import { whatsappLink } from "@/lib/site"

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ")
export const delay = (s: number) => ({ "--d": s + "s" }) as CSSProperties

export const Brand = () => (
  <a href="#/" className="brand" aria-label="Punto Stylo, inicio">
    <i className="pole" aria-hidden />
    <span>Punto Stylo</span>
  </a>
)

/** Hexágonos LED que se van prendiendo: techo en la entrada, pared en la portada. */
const HEX = (() => {
  const R = 60
  const w = Math.sqrt(3) * R
  const out: { d: string; k: number }[] = []
  for (let row = 0; row < 9; row++)
    for (let col = 0; col < 10; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0)
      const y = row * R * 1.5
      // Cada celda dibuja tres lados: así no se repite ninguno entre vecinas
      const p = [0, 1, 2, 3].map((i) => {
        const a = (Math.PI / 180) * (60 * i - 90)
        return `${(x + R * Math.cos(a)).toFixed(1)},${(y + R * Math.sin(a)).toFixed(1)}`
      })
      out.push({ d: "M" + p.join("L"), k: (row * 7 + col * 5) % 11 })
    }
  return out
})()
export function Leds({ wall }: { wall?: boolean }) {
  return (
    <div className={wall ? "ceiling wall" : "ceiling"} aria-hidden>
      <svg viewBox={wall ? "40 0 860 700" : "40 0 900 460"} preserveAspectRatio="xMidYMid slice">
        {(wall ? HEX : HEX.slice(0, 60)).map((h, i) => (
          <path key={i} d={h.d} style={delay(0.15 + h.k * 0.09)} className={h.k % 4 === 0 ? "soft" : ""} />
        ))}
      </svg>
    </div>
  )
}

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
/** Hoja que sube desde abajo en el celular y se centra en la compu. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sheet-in">
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon" onClick={onClose} aria-label="Cerrar"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
/** Firma de Webi: abre WhatsApp contando desde qué negocio llegó. */
export const WebiTag = ({ from = "Punto Stylo" }: { from?: string }) => (
  <a className="webi" href={whatsappLink(`Hola! Vi la página de ${from} y quiero mi Webi Panel.`)} target="_blank" rel="noopener noreferrer">
    ¿Querés tu Webi Panel? <b>Webi<i>.</i></b>
  </a>
)
export const Back = ({ to, label = "Volver" }: { to: string; label?: string }) => (
  <a href={to} className="back"><ChevronLeft aria-hidden /> {label}</a>
)
export function Pills<T extends string | number>({ label, value, options, onChange }: { label: string; value: T | null; options: { v: T; t: ReactNode; off?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="pills" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} type="button" className={cx("pill", value === o.v && "on")} aria-pressed={value === o.v} disabled={o.off} onClick={() => onChange(o.v)}>
          {o.t}
        </button>
      ))}
    </div>
  )
}
