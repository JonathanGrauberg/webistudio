"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"

/** Pedido de cotización: arma el mensaje y lo abre en el WhatsApp de la empresa */
export function QuoteForm({ services, whatsapp, email, business }: { services: string[]; whatsapp?: string; email?: string; business: string }) {
  const [service, setService] = useState(services[0])
  const [sent, setSent] = useState(false)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? "").trim()
    const lines = [
      `Hola ${business}, quiero pedir una cotización.`,
      `• Servicio: ${service}`,
      v("lugar") && `• Lugar / locación: ${v("lugar")}`,
      v("fecha") && `• Para cuándo: ${v("fecha")}`,
      v("detalle") && `• Detalle: ${v("detalle")}`,
      `• Empresa: ${v("empresa")}`,
      `• Contacto: ${v("nombre")}${v("telefono") ? ` · ${v("telefono")}` : ""}`,
    ].filter(Boolean)
    const text = lines.join("\n")
    if (whatsapp) window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener")
    else window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Pedido de cotización: ${service}`)}&body=${encodeURIComponent(text)}`
    setSent(true)
  }

  const field =
    "w-full border-0 border-b border-[var(--d-line-dark)] bg-transparent px-0 py-3 text-[var(--d-on-dark)] placeholder:text-[color-mix(in_srgb,var(--d-on-dark)_40%,transparent)] focus:border-[var(--d-accent)] focus:outline-none focus:ring-0"
  const label = "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--d-on-dark)_65%,transparent)]"

  return (
    <form onSubmit={onSubmit} className="grid gap-8">
      <fieldset>
        <legend className={label}>¿Qué necesitás?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {services.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setService(s)}
              aria-pressed={service === s}
              className={`border px-3.5 py-2 text-sm transition-colors ${
                service === s
                  ? "border-[var(--d-accent)] bg-[var(--d-accent)] font-semibold text-[var(--d-on-accent)]"
                  : "border-[var(--d-line-dark)] text-[var(--d-on-dark)] hover:border-[var(--d-accent)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Lugar o locación</span>
          <input name="lugar" className={field} placeholder="Ej.: Loma Campana, base Añelo" />
        </label>
        <label className="block">
          <span className={label}>¿Para cuándo?</span>
          <input name="fecha" className={field} placeholder="Ej.: mañana 7 h, urgente" />
        </label>
        <label className="block">
          <span className={label}>Empresa *</span>
          <input name="empresa" required className={field} placeholder="Operadora o contratista" />
        </label>
        <label className="block">
          <span className={label}>Nombre *</span>
          <input name="nombre" required className={field} placeholder="Quién pide" autoComplete="name" />
        </label>
        <label className="block">
          <span className={label}>Teléfono</span>
          <input name="telefono" type="tel" className={field} placeholder="Para devolverte el llamado" autoComplete="tel" />
        </label>
        <label className="block">
          <span className={label}>Detalle</span>
          <input name="detalle" className={field} placeholder="Peso, medidas, cantidad de días…" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="in-btn">
          {whatsapp ? "Enviar pedido por WhatsApp" : "Enviar pedido por mail"} <ArrowRight className="size-4" />
        </button>
        {sent && (
          <p className="text-sm text-[color-mix(in_srgb,var(--d-on-dark)_70%,transparent)]" role="status">
            {whatsapp ? "Listo: se abrió WhatsApp con tu pedido armado." : "Listo: se abrió tu correo con el pedido armado."}
          </p>
        )}
      </div>
    </form>
  )
}
