"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"

/** Pedido de presupuesto de muebles: arma el mensaje y lo abre en el WhatsApp del negocio */
export function BudgetForm({ rooms, cities, whatsapp, business }: { rooms: string[]; cities: string[]; whatsapp: string; business: string }) {
  const [room, setRoom] = useState<string[]>([rooms[0]])
  const [city, setCity] = useState(cities[0])
  const [sent, setSent] = useState(false)

  const toggle = (r: string) => setRoom((cur) => (cur.includes(r) ? cur.filter((x) => x !== r) : [...cur, r]))

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? "").trim()
    const lines = [
      `Hola ${business}! Quiero pedir un presupuesto.`,
      `• Ambiente: ${room.length ? room.join(", ") : "a definir"}`,
      `• Zona: ${city}`,
      v("medidas") && `• Medidas aproximadas: ${v("medidas")}`,
      v("idea") && `• Mi idea: ${v("idea")}`,
      `• Soy ${v("nombre")}`,
    ].filter(Boolean)
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener")
    setSent(true)
  }

  const chip = (on: boolean) =>
    `px-4 py-2.5 text-sm transition-colors ${on ? "at-gold text-[#171813] font-semibold" : "border border-[var(--a-line)] hover:border-[var(--a-gold)]"}`
  const label = "text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--a-muted)]"
  const field =
    "mt-2 w-full border-0 border-b border-[var(--a-line)] bg-transparent px-0 py-3 text-[var(--a-ink)] placeholder:text-[color-mix(in_srgb,var(--a-ink)_35%,transparent)] focus:border-[var(--a-gold)] focus:outline-none focus:ring-0"

  return (
    <form onSubmit={onSubmit} className="grid gap-9">
      <fieldset>
        <legend className={label}>¿Qué ambiente? (podés elegir varios)</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {rooms.map((r) => (
            <button key={r} type="button" aria-pressed={room.includes(r)} onClick={() => toggle(r)} className={chip(room.includes(r))}>
              {r}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={label}>¿Dónde?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {cities.map((c) => (
            <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={chip(city === c)}>
              {c}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Medidas aproximadas</span>
          <input name="medidas" className={field} placeholder="Ej.: pared de 3,20 m" />
        </label>
        <label className="block">
          <span className={label}>Tu nombre *</span>
          <input name="nombre" required className={field} placeholder="Cómo te llamás" autoComplete="name" />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>Tu idea</span>
          <input name="idea" className={field} placeholder="Ej.: cocina blanca con isla y alacenas hasta el techo" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="at-btn">
          Enviar por WhatsApp <ArrowRight className="size-4" />
        </button>
        {sent && (
          <p className="text-sm text-[var(--a-muted)]" role="status">
            Listo: se abrió WhatsApp con tu pedido armado.
          </p>
        )}
      </div>
    </form>
  )
}
