"use client"

import { useState, type ReactNode } from "react"
import { PLAYERS, money } from "@/lib/arkos/data"
import { cuotaDe, type Inscripto } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { useArkos } from "./store"
import { PubLayout } from "./public"
import { shrink } from "./panel2"
import { Check } from "./icons"

const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) => (
  <label className="grid gap-1.5 text-[13px] text-(--mut)">
    <span>{label}</span>
    {children}
    {hint && <small className="text-xs">{hint}</small>}
  </label>
)
const CONOCIO = ["Redes - Instagram", "Redes - Facebook", "Redes - TikTok", "Me recomendó un conocido", "Me visitaron en el colegio", "Otro"]
const MIN_NAC = 2009

/** Formulario público de inscripción: mismo contenido que la ficha 2026 del club, más foto y referido. */
export function PInscripcion() {
  const { set, toast } = useArkos()
  const [f, setF] = useState({
    email: "", apellido: "", nombres: "", dni: "", nac: "", residencia: "", direccion: "", conocio: CONOCIO[0], otro: "",
    fem: false, tutor: "", phone: "", medio: "Transferencia", referido: "",
  })
  const [foto, setFoto] = useState<string | undefined>()
  const [sent, setSent] = useState<Inscripto | null>(null)
  const [aviso, setAviso] = useState(false)
  const up = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }))

  const year = f.nac ? new Date(f.nac + "T12:00:00").getFullYear() : 0
  const edad = f.nac ? Math.floor((Date.now() - new Date(f.nac + "T12:00:00").getTime()) / 31557600000) : null
  const validYear = year >= MIN_NAC && year <= 2021
  const monto = validYear ? cuotaDe(year, f.fem) : 0
  const ref = PLAYERS.find((p) => `${p.name} · Cat. ${p.cat}` === f.referido)

  const pick = async (file?: File) => {
    if (!file) return
    try { setFoto(await shrink(file, 420)) } catch { toast("No pude leer esa imagen") }
  }
  const submit = () => {
    if (!f.email.includes("@") || !f.apellido.trim() || !f.nombres.trim() || !f.dni.trim() || !f.nac || !f.tutor.trim() || !f.phone.trim()) {
      return toast("Completá los datos obligatorios (*)")
    }
    if (!validYear) return toast(`El club recibe jugadores nacidos entre ${MIN_NAC} y 2021`)
    const d = new Date()
    const i: Inscripto = {
      id: "w" + Date.now(), name: `${f.nombres.trim()} ${f.apellido.trim()}`, cat: year, tutor: f.tutor.trim(), phone: f.phone.trim(),
      fecha: `${d.getDate()}/${d.getMonth() + 1}`, medio: f.medio, comprobante: false, fem: f.fem, dni: f.dni.trim(), nac: f.nac,
      email: f.email.trim(), residencia: f.residencia.trim(), direccion: f.direccion.trim(),
      conocio: f.conocio === "Otro" ? f.otro.trim() || "Otro" : f.conocio, foto, referente: ref?.id,
    }
    set((s) => ({ ...s, insc: [i, ...s.insc] }))
    setSent(i)
    setAviso(true)
    window.scrollTo({ top: 0 })
  }

  return (
    <PubLayout on="insc">
      {aviso && (
        <div className="ov center" onClick={() => setAviso(false)}>
          <div className="dialog cut" role="dialog" aria-modal aria-label="Avisá tu inscripción" onClick={(e) => e.stopPropagation()}>
            <h3>¡Un paso más!</h3>
            <p className="m-0">Comunicate con la administración para informar tu inscripción.</p>
            <p className="mut m-0">WhatsApp {CONFIG.WHATSAPP}</p>
            <div className="flex flex-wrap gap-2">
              <a className="btn red cut" href={`https://wa.me/549${CONFIG.WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, quiero informar la inscripción de ${sent?.name}.`)}`} target="_blank" rel="noreferrer">Avisar por WhatsApp</a>
              <button className="btn ghost cut" onClick={() => setAviso(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
      <div className="mx-auto max-w-[760px] px-5">
        <section className="page grid gap-6 pt-14">
          {sent ? (
            <div className="grid gap-4">
              <span className="chip ok cut cut-s w-fit"><Check size={12} /> Inscripción recibida</span>
              <h1 className="h-sec">¡Gracias, {sent.name.split(" ")[0]}!</h1>
              <p className="mut m-0">
                Registramos la ficha de <b className="text-(--fg)">{sent.name}</b> (categoría {sent.cat}{sent.fem ? ", femenino" : ""}). Para completar la inscripción abonás la matrícula anual de{" "}
                <b className="text-(--fg)">{money(cuotaDe(sent.cat, sent.fem))}</b> ({sent.medio.toLowerCase()}). Cuando la secretaría confirma el pago, el jugador queda dado de alta y el seguro se tramita dentro de la semana.
              </p>
              <p className="mut m-0">Dudas: WhatsApp {CONFIG.WHATSAPP}.</p>
              <div className="flex gap-2"><a className="btn red cut" href="#/">Volver al inicio</a><button className="btn ghost cut" onClick={() => { setSent(null); setFoto(undefined); setF({ ...f, apellido: "", nombres: "", dni: "", nac: "", referido: "" }) }}>Inscribir a otro hijo/a</button></div>
            </div>
          ) : (
            <>
              <div className="grid gap-2">
                <h1 className="h-sec">Ficha de inscripción 2026</h1>
                <p className="mut m-0">Bienvenido/a a {CONFIG.CLUB_FULL}. Inscripciones abiertas todo el año. Si son varios hijos, se completa una ficha por cada uno.</p>
              </div>
              <div className="cut grid gap-1 bg-(--s2) p-4 text-sm">
                <b>Valores de cuotas 2026</b>
                <span className="mut">Categorías 2009 y 2010: {money(24000)} · 2011 a 2015: {money(48000)} · 2016 a 2021: {money(42000)} · Femeninas: {money(36000)}</span>
                <span className="mut">La matrícula anual se abona al inscribirse y equivale a una cuota de la categoría.</span>
              </div>

              <div className="grid gap-4">
                <Field label="Correo *"><input className="inp cut cut-s" type="email" value={f.email} onChange={(e) => up("email", e.target.value)} placeholder="Tu dirección de correo electrónico" /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Apellido/s del jugador/a *"><input className="inp cut cut-s" value={f.apellido} onChange={(e) => up("apellido", e.target.value)} /></Field>
                  <Field label="Nombre/s del jugador/a *"><input className="inp cut cut-s" value={f.nombres} onChange={(e) => up("nombres", e.target.value)} /></Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="DNI (sin puntos) *"><input className="inp cut cut-s" inputMode="numeric" value={f.dni} onChange={(e) => up("dni", e.target.value.replace(/\D/g, ""))} maxLength={9} /></Field>
                  <Field label="Fecha de nacimiento *"><input className="inp cut cut-s" type="date" value={f.nac} onChange={(e) => up("nac", e.target.value)} /></Field>
                  <Field label="Edad"><input className="inp cut cut-s" value={edad === null ? "" : edad + " años"} readOnly /></Field>
                </div>
                <label className="flex items-center gap-2 text-sm text-(--mut)"><input type="checkbox" checked={f.fem} onChange={(e) => up("fem", e.target.checked)} /> Categoría femenina</label>
                {f.nac && (
                  validYear
                    ? <div className="chip ok cut cut-s w-fit">Categoría {year}{f.fem ? " femenina" : ""} · cuota y matrícula {money(monto)}</div>
                    : <div className="chip warn cut cut-s w-fit">El club recibe jugadores nacidos entre {MIN_NAC} y 2021</div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Lugar de residencia *"><input className="inp cut cut-s" value={f.residencia} onChange={(e) => up("residencia", e.target.value)} /></Field>
                  <Field label="Dirección *"><input className="inp cut cut-s" value={f.direccion} onChange={(e) => up("direccion", e.target.value)} /></Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Madre / padre / tutor *"><input className="inp cut cut-s" value={f.tutor} onChange={(e) => up("tutor", e.target.value)} /></Field>
                  <Field label="Teléfono / WhatsApp *"><input className="inp cut cut-s" inputMode="tel" value={f.phone} onChange={(e) => up("phone", e.target.value)} /></Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="¿Cómo conociste el club? *">
                    <select className="inp cut cut-s" value={f.conocio} onChange={(e) => up("conocio", e.target.value)}>{CONOCIO.map((c) => <option key={c}>{c}</option>)}</select>
                  </Field>
                  {f.conocio === "Otro" && <Field label="¿Cuál?"><input className="inp cut cut-s" value={f.otro} onChange={(e) => up("otro", e.target.value)} /></Field>}
                </div>
                <Field label="¿Te recomendó un jugador del club? (opcional)">
                  <input className="inp cut cut-s" list="ark-refs" value={f.referido} onChange={(e) => up("referido", e.target.value)} placeholder="Escribí el nombre y elegí de la lista" />
                  <datalist id="ark-refs">{PLAYERS.map((p) => <option key={p.id} value={`${p.name} · Cat. ${p.cat}`} />)}</datalist>
                </Field>
                {f.referido && !ref && <small className="text-xs text-(--bad)">Elegí un nombre de la lista para que se registre el referido.</small>}
                <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
                  <Field label="Foto del jugador/a (opcional)" hint="Se usa en su ficha y en el perfil.">
                    <input type="file" accept="image/*" className="inp cut cut-s text-[13px]" onChange={(e) => pick(e.target.files?.[0])} />
                  </Field>
                  {foto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={foto} alt="Vista previa" className="h-20 w-20 object-cover" />
                  )}
                </div>
                <Field label="Cómo abonás la matrícula">
                  <select className="inp cut cut-s" value={f.medio} onChange={(e) => up("medio", e.target.value)}><option>Transferencia</option><option>Efectivo</option></select>
                </Field>
                <p className="mut m-0 text-xs">Al inscribirte autorizás a {CONFIG.CLUB} a tomar fotos en los entrenamientos para sus canales oficiales. Si no estás de acuerdo, avisá por mail.</p>
                <div><button className="btn red cut" onClick={submit}>Enviar inscripción</button></div>
              </div>
            </>
          )}
        </section>
      </div>
    </PubLayout>
  )
}
