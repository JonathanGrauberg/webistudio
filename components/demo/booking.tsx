"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Check, MapPin, MessageCircle } from "lucide-react"
import type { DemoClinic } from "@/lib/demos"

type Loc = DemoClinic["locations"][number]

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
const LONG_DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
const LONG_MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}
const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`

/** Semana del año (para alternar las ciudades que visita) */
const weekIndex = (d: Date) => Math.floor((d.getTime() / 86400000 + 4) / 7)

/** Ocupado o libre, siempre igual para la misma fecha y hora (simulación) */
const isTaken = (key: string) => {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h % 10 < 3
}

function availableDates(loc: Loc, from: Date, count: number) {
  const out: Date[] = []
  const d = new Date(from)
  d.setHours(0, 0, 0, 0)
  for (let i = 0; i < 60 && out.length < count; i++) {
    d.setDate(d.getDate() + 1)
    const rule = loc.days[d.getDay() as 0]
    if (!rule) continue
    if (loc.weeksParity !== undefined && weekIndex(d) % 2 !== loc.weeksParity) continue
    out.push(new Date(d))
  }
  return out
}

function slotsFor(loc: Loc, date: Date, step: number) {
  const rule = loc.days[date.getDay() as 0]
  if (!rule) return []
  const out: { time: string; taken: boolean }[] = []
  for (let m = toMin(rule.from); m < toMin(rule.to); m += step) {
    const time = fmt(m)
    out.push({ time, taken: isTaken(`${loc.id}-${date.toDateString()}-${time}`) })
  }
  return out
}

const STEPS = ["", "Sede", "Fecha y hora", "Tus datos"]

export function Booking({ demo }: { demo: DemoClinic }) {
  const [step, setStep] = useState(0)
  const [service, setService] = useState<string | null>(null)
  // Con una sola sede, se elige sola y se salta ese paso
  const single = demo.locations.length === 1
  const firstLoc = single ? demo.locations[0].id : null
  // "tratamiento" o "servicio", según cómo lo llame el negocio
  const word = demo.servicesTitle.eyebrow.toLowerCase().replace(/s$/, "")
  const Word = word.charAt(0).toUpperCase() + word.slice(1)
  const [locId, setLocId] = useState<string | null>(firstLoc)
  const [date, setDate] = useState<Date | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [done, setDone] = useState(false)
  // Las fechas dependen del día de hoy: se calculan en el navegador
  const [today, setToday] = useState<Date | null>(null)

  useEffect(() => setToday(new Date()), [])

  // Los botones "Agendar" de cada tratamiento preseleccionan el tratamiento
  useEffect(() => {
    const onBook = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      setService(id)
      setDone(false)
      setStep(single ? 2 : 1)
    }
    window.addEventListener("demo:book", onBook)
    return () => window.removeEventListener("demo:book", onBook)
  }, [single])

  const loc = demo.locations.find((l) => l.id === locId) ?? null
  const svc =
    demo.services.find((s) => s.id === service) ??
    (service === demo.fallback.id ? { id: demo.fallback.id, name: demo.fallback.cta.replace(/^Agenda una\s*/i, "").replace(/^\w/, (c) => c.toUpperCase()), description: "" } : null)
  const dates = useMemo(() => (loc && today ? availableDates(loc, today, 8) : []), [loc, today])
  const slots = useMemo(() => (loc && date ? slotsFor(loc, date, demo.slotMinutes) : []), [loc, date, demo.slotMinutes])

  const longDate = date ? `${LONG_DAYS[date.getDay()]} ${date.getDate()} de ${LONG_MONTHS[date.getMonth()]}` : ""
  const message =
    svc && loc && date && time
      ? `¡Hola! Soy ${name.trim() || "…"}. Quiero agendar una cita de ${svc.name} en ${loc.city} el ${longDate} a las ${time} h.`
      : ""

  const reset = () => {
    setStep(0)
    setService(null)
    setLocId(firstLoc)
    setDate(null)
    setTime(null)
    setName("")
    setPhone("")
    setDone(false)
  }

  const canNext =
    (step === 0 && !!service) ||
    (step === 1 && !!locId) ||
    (step === 2 && !!date && !!time) ||
    (step === 3 && name.trim().length > 1 && phone.replace(/\D/g, "").length >= 8)

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${
      active
        ? "border-[var(--d-accent)] bg-[var(--d-accent)] text-[var(--d-on-accent)]"
        : "border-[var(--d-line)] hover:border-[var(--d-accent)]"
    }`

  if (done && svc && loc && date && time) {
    return (
      <div className="rounded-[28px] bg-[var(--d-bg)] p-6 text-[var(--d-ink)] sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--d-accent)] text-[var(--d-on-accent)]">
          <Check className="size-7" />
        </div>
        <h3 className="d-serif mt-5 text-center text-3xl sm:text-4xl">¡Listo, {name.trim().split(" ")[0]}!</h3>
        <p className="mx-auto mt-2 max-w-md text-center text-[var(--d-muted)]">
          Tu solicitud de cita quedó registrada. Te confirmamos por WhatsApp.
        </p>
        <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl bg-[var(--d-surface)] p-5 text-sm">
          {[
            [Word, svc.name],
            ["Sede", loc.city],
            ["Fecha", longDate],
            ["Hora", `${time} h`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-[var(--d-muted)]">{k}</dt>
              <dd className="text-right font-medium first-letter:uppercase">{v}</dd>
            </div>
          ))}
        </dl>
        {demo.deposit && <p className="mx-auto mt-4 max-w-md text-center text-sm text-[var(--d-muted)]">{demo.deposit}</p>}

        <div className="mx-auto mt-8 max-w-md rounded-2xl border border-dashed border-[var(--d-line)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--d-accent)]">Demostración</p>
          <p className="mt-2 text-sm text-[var(--d-muted)]">
            En el sitio real, este paso abre WhatsApp de la clínica con el mensaje listo, o cobra el anticipo en línea.
            Así llegaría:
          </p>
          <div className="mt-4 flex gap-3">
            <MessageCircle className="mt-1 size-5 shrink-0 text-[#25d366]" />
            <p className="rounded-2xl rounded-tl-sm bg-[#dcf8c6] px-4 py-3 text-sm text-[#1f2c34]">{message}</p>
          </div>
        </div>

        <button type="button" onClick={reset} className="mx-auto mt-8 block text-sm underline underline-offset-4">
          Agendar otra cita
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-[28px] bg-[var(--d-bg)] p-5 text-[var(--d-ink)] sm:p-8">
      {/* Pasos */}
      <ol className="flex gap-2">
        {STEPS.map((s, i) => (single && i === 1 ? null : (
          <li key={i} className="flex-1">
            <div className={`h-1 rounded-full ${i <= step ? "bg-[var(--d-accent)]" : "bg-[var(--d-line)]"}`} />
            <p className={`mt-2 hidden text-xs sm:block ${i === step ? "font-medium" : "text-[var(--d-muted)]"}`}>
              {single && i > 1 ? i : i + 1}. {s || Word}
            </p>
          </li>
        )))}
      </ol>

      <div className="mt-8 min-h-[280px]">
        {step === 0 && (
          <fieldset>
            <legend className="d-serif text-2xl sm:text-3xl">¿Qué {word} te interesa?</legend>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {demo.services.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setService(s.id)}
                  aria-pressed={service === s.id}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    service === s.id
                      ? "border-[var(--d-accent)] bg-[var(--d-surface)]"
                      : "border-[var(--d-line)] hover:border-[var(--d-accent)]"
                  }`}
                >
                  <span className="font-medium">{s.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setService(demo.fallback.id)}
                aria-pressed={service === demo.fallback.id}
                className={`rounded-2xl border p-4 text-left transition-colors sm:col-span-2 ${
                  service === demo.fallback.id
                    ? "border-[var(--d-accent)] bg-[var(--d-surface)]"
                    : "border-dashed border-[var(--d-line)] hover:border-[var(--d-accent)]"
                }`}
              >
                <span className="font-medium">{demo.fallback.label}</span>
              </button>
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="d-serif text-2xl sm:text-3xl">¿En qué ciudad?</legend>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {demo.locations.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setLocId(l.id)
                    setDate(null)
                    setTime(null)
                  }}
                  aria-pressed={locId === l.id}
                  className={`flex flex-col items-start justify-start rounded-2xl border p-4 text-left transition-colors ${
                    locId === l.id
                      ? "border-[var(--d-accent)] bg-[var(--d-surface)]"
                      : "border-[var(--d-line)] hover:border-[var(--d-accent)]"
                  }`}
                >
                  <MapPin className="size-4 text-[var(--d-accent)]" />
                  <span className="mt-2 block font-medium">{l.city}</span>
                  <span className="mt-1 block text-xs text-[var(--d-muted)]">{l.scheduleLabel}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 2 && loc && (
          <fieldset>
            <legend className="d-serif text-2xl sm:text-3xl">Elige día y hora</legend>
            {loc.sampleDates && (
              <p className="mt-2 text-sm text-[var(--d-muted)]">
                Fechas de visita de ejemplo: en el sitio real se cargan desde la agenda del doctor.
              </p>
            )}
            <div className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2">
              {dates.map((d) => {
                const active = date?.toDateString() === d.toDateString()
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    onClick={() => {
                      setDate(d)
                      setTime(null)
                    }}
                    aria-pressed={active}
                    className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-3 transition-colors ${
                      active
                        ? "border-[var(--d-accent)] bg-[var(--d-accent)] text-[var(--d-on-accent)]"
                        : "border-[var(--d-line)] hover:border-[var(--d-accent)]"
                    }`}
                  >
                    <span className="text-xs opacity-75">{DAYS[d.getDay()]}</span>
                    <span className="d-serif text-2xl leading-tight">{d.getDate()}</span>
                    <span className="text-xs opacity-75">{MONTHS[d.getMonth()]}</span>
                  </button>
                )
              })}
            </div>
            {date ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={s.taken}
                    onClick={() => setTime(s.time)}
                    aria-pressed={time === s.time}
                    className={`${chip(time === s.time)} disabled:cursor-not-allowed disabled:border-transparent disabled:text-[var(--d-muted)] disabled:line-through disabled:opacity-50`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-[var(--d-muted)]">Elige un día para ver los horarios libres.</p>
            )}
          </fieldset>
        )}

        {step === 3 && (
          <fieldset>
            <legend className="d-serif text-2xl sm:text-3xl">¿A nombre de quién?</legend>
            <p className="mt-2 text-sm text-[var(--d-muted)]">
              Demostración: lo que escribas aquí no se guarda ni se envía.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="text-[var(--d-muted)]">Nombre</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                  className="mt-1 w-full rounded-xl border border-[var(--d-line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--d-accent)]"
                />
              </label>
              <label className="block text-sm">
                <span className="text-[var(--d-muted)]">WhatsApp</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  inputMode="tel"
                  autoComplete="off"
                  placeholder="81 1234 5678"
                  className="mt-1 w-full rounded-xl border border-[var(--d-line)] bg-transparent px-4 py-3 outline-none focus:border-[var(--d-accent)]"
                />
              </label>
            </div>
            {svc && loc && date && time && (
              <p className="mt-6 rounded-2xl bg-[var(--d-surface)] p-4 text-sm">
                <span className="font-medium">{svc.name}</span> en {loc.city}, el {longDate} a las {time} h.
              </p>
            )}
          </fieldset>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--d-line)] pt-5">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(single && step === 2 ? 0 : step - 1)} className="inline-flex items-center gap-2 text-sm">
            <ArrowLeft className="size-4" /> Atrás
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled={!canNext}
          onClick={() => (step < 3 ? setStep(single && step === 0 ? 2 : step + 1) : setDone(true))}
          className="d-btn disabled:cursor-not-allowed disabled:opacity-40"
        >
          {step < 3 ? "Continuar" : "Solicitar cita"}
        </button>
      </div>
    </div>
  )
}

/** Botón de cada tratamiento: lo preselecciona en la turnera y baja hasta ella */
export function BookButton({ serviceId, className, children }: { serviceId: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href="#agenda"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("demo:book", { detail: serviceId }))}
    >
      {children}
    </a>
  )
}
