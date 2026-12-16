"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { ArrowRight, CalendarCheck, CalendarPlus, Check, ChevronDown, ChevronLeft, Heart, Instagram, MapPin, MessageCircle, Star, Store } from "lucide-react"
import { DOW, addDays, cardCode, dayLabel, digits, hhmm, longDay, money, readCode, toDate, today, uid } from "@/lib/punto/data"
import { ADDR, CATS, CURLS, DEMO_TEL, IG, MAPS, PIN, WA, dur, slots, stamps, type Booking, type Cat, type Service } from "@/lib/rulos/data"
import { Qr } from "@/components/punto/card"
import { Pills, WebiTag, cx, delay, saveBlob } from "@/components/punto/ui"
import { Coil, Curls, fringe } from "./curl"
import { useRc } from "./store"

const FROM = "Rulos con Estilo"
const IMG = "/demo/rulos-con-estilo/"
type RGB = [number, number, number]
/** El mismo castaño con reflejos que tiene la modelo. */
const HAIR: { dark: RGB; light: RGB } = { dark: [34, 19, 15], light: [172, 108, 74] }
export const wa = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
export const priceOf = (s: Service) => (s.from ? "Desde " : "") + money(s.price)

export const Logo = ({ href = "#/" }: { href?: string }) => (
  <a href={href} className="logo" aria-label="Rulos con Estilo, inicio"><b>Rulos <i>con estilo</i></b></a>
)

const HUB = fringe((w) => Math.max(12, Math.round(w / 36)), 0.98, 0, 0.3)
export function Hub() {
  return (
    <main className="hub dk">
      <Curls make={HUB} className="hub-curls" {...HAIR} />
      <div className="hub-in">
        <h1 className="lock up" style={delay(0.35)}><span>Rulos</span><span>con estilo</span><em>by Anto Retamar</em></h1>
        <nav aria-label="Opciones">
          <a href="#/turno" className="opt main up" style={delay(0.5)}><CalendarCheck aria-hidden /><span><b>Reservar turno</b><small>Elegís servicio, día y hora</small></span><ArrowRight aria-hidden /></a>
          <a href="#/club" className="opt up" style={delay(0.58)}><Heart aria-hidden /><span><b>Mi Club de Rulos</b><small>Tus visitas y tu premio</small></span><ArrowRight aria-hidden /></a>
          <a href="#/sitio" className="opt up" style={delay(0.66)}><Store aria-hidden /><span><b>Servicios y precios</b><small>Y cuál es tu tipo de rulo</small></span><ArrowRight aria-hidden /></a>
        </nav>
        <div className="hub-foot up" style={delay(0.75)}>
          <a href={wa(WA, "Hola Anto! Quiero hacerte una consulta.")} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> WhatsApp</a>
          <a href={IG} target="_blank" rel="noopener noreferrer"><Instagram aria-hidden /> Instagram</a>
          <a href="#/ingresar">Soy Anto</a>
        </div>
        <WebiTag from={FROM} />
      </div>
    </main>
  )
}

/* ---------- Sitio ---------- */
/** Una foto por tipo: 3C y 4A comparten, 4B y 4C también. */
const PHOTOS = ["2a", "2b", "2c", "3a", "3b", "3c", "3c", "4c", "4c"]
const step = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

function CurlPicker() {
  const [v, setV] = useState(4) // posición continua entre 0 (2A) y 8 (4C)
  const raf = useRef(0)
  const drag = useRef<{ x: number; v: number } | null>(null)
  const i = Math.round(v)
  const c = CURLS[i]
  const lo = Math.min(7, Math.floor(v))
  const f = v - lo
  const mid = (k: "r" | "p") => CURLS[lo][k] * Math.pow(CURLS[lo + 1][k] / CURLS[lo][k], f)
  const clamp = (n: number) => Math.max(0, Math.min(8, n))
  const glide = (to: number) => {
    cancelAnimationFrame(raf.current)
    const from = v
    const t0 = performance.now()
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 260 + Math.abs(to - from) * 130
    const go = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(from + (to - from) * step(k))
      if (k < 1) raf.current = requestAnimationFrame(go)
    }
    raf.current = requestAnimationFrame(go)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  // La foto que entra tapa a la que sale antes de que esta se vaya: la cara nunca se transparenta
  const seen = (k: number) => {
    const d = v - k
    return d <= -1 || d >= 1 ? 0 : d < 0 ? step((d + 1) * 2) : 1 - step(d * 2 - 1)
  }
  const end = () => { if (drag.current) { drag.current = null; glide(i) } }
  return (
    <section className="pick" id="tipo">
      <div className="box pick-in">
        <div className="pick-head rv"><h2>¿Cuál es <em>tu rulo?</em></h2><p className="big">Deslizá y mirá cómo cambia. Cuando encuentres el tuyo, reservás y Anto ya lo sabe.</p></div>
        <div
          className="stage"
          onPointerDown={(e) => { cancelAnimationFrame(raf.current); drag.current = { x: e.clientX, v }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (drag.current) setV(clamp(drag.current.v + ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 7)) }}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <div className="who">{PHOTOS.map((k, n) => <img key={n} src={`${IMG}tipo-${k}.webp`} alt="" loading="lazy" draggable={false} style={{ opacity: seen(n), zIndex: n }} />)}</div>
          <Curls className="lockc" {...HAIR} label={`Mechón de ejemplo, tipo ${c.id}`} make={(w, h) => {
            const z = h < 460 ? 1.05 : 1.6
            const x = w < 520 ? w - 62 : w * 0.8
            return [{ x: x / w, len: h * 0.93, r: mid("r") * z, p: mid("p") * z, w: z, ph: 0.6 }]
          }} />
          <b className="ghost" aria-hidden>{c.id}</b>
        </div>
        <div className="pick-ui">
          <div className="pick-txt" aria-live="polite"><h3>{c.name} <span>{c.id}</span></h3><p>{c.desc}</p></div>
          <div>
            <input
              type="range" min={0} max={8} step={0.01} value={v} aria-label="Tipo de rulo" aria-valuetext={`${c.id}, ${c.name}`}
              style={{ "--v": `${(v / 8) * 100}%` } as CSSProperties}
              onChange={(e) => { cancelAnimationFrame(raf.current); setV(Number(e.target.value)) }}
              onPointerUp={() => glide(i)}
              onKeyDown={(e) => {
                const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
                if (d) { e.preventDefault(); glide(clamp(i + d)) }
              }}
            />
            <div className="ticks" aria-hidden>{CURLS.map((x, k) => <button key={x.id} tabIndex={-1} className={k === i ? "on" : ""} onClick={() => glide(k)}>{x.id}</button>)}</div>
          </div>
          <div className="row">
            <a href={`#/turno/corte/${c.id}`} className="b">Reservar con mi {c.id}</a>
            <a href={wa(WA, "Hola Anto! No sé cuál es mi tipo de rulo. Te mando una foto.")} target="_blank" rel="noopener noreferrer" className="b line">No sé, te mando una foto</a>
          </div>
        </div>
      </div>
    </section>
  )
}

const CARD: Record<Cat, string> = { Corte: "corte", Color: "color", Iluminación: "iluminacion", Cuidado: "cuidado", Peinado: "peinado" }

export function Site() {
  const { S } = useRc()
  const [cat, setCat] = useState<Cat>("Corte")
  const [down, setDown] = useState(false)
  const hero = useRef<HTMLElement>(null)
  useEffect(() => {
    let on = false
    const f = () => {
      const pk = document.getElementById("tipo")
      setDown(!!pk && scrollY > pk.offsetTop + pk.offsetHeight - innerHeight * 0.6)
      hero.current?.style.setProperty("--s", String(Math.min(1, scrollY / 800)))
      if (on !== scrollY > 24) document.querySelector(".rc .top")?.classList.toggle("solid", (on = !on))
    }
    f()
    addEventListener("scroll", f, { passive: true })
    return () => removeEventListener("scroll", f)
  }, [])
  const next = Array.from({ length: 21 }, (_, i) => addDays(today(), i)).map((d) => ({ d, t: slots(S, d, 120)[0] })).find((x) => x.t !== undefined)
  return (
    <div className="dk site">
      <header className="top"><div className="box"><Logo /><nav aria-label="Principal"><a href="#/club">Mi club</a><a href="#/turno" className="b sm">Reservar</a></nav></div></header>
      <main>
        <section
          className="hero" ref={hero}
          onPointerMove={(e) => { if (e.pointerType === "mouse") e.currentTarget.style.setProperty("--m", String(e.clientX / innerWidth - 0.5)) }}
        >
          <div className="glow" aria-hidden />
          <img className="model" src={`${IMG}modelo.webp`} alt="" width={714} height={756} fetchPriority="high" />
          <div className="box">
            <div className="hero-t">
              <h1 className="up">Acá los rulos <em>no se alisan.</em></h1>
              <p className="big up" style={delay(0.12)}>Corte, color y cuidado para rulos y ondas, con Anto Retamar, en Paraná.</p>
              <div className="row duo up" style={delay(0.2)}><a href="#/turno" className="b">Reservar turno <ArrowRight aria-hidden /></a><a href="#/sitio" className="b line" onClick={(e) => { e.preventDefault(); document.getElementById("tipo")?.scrollIntoView({ behavior: "smooth" }) }}>Descubrí tu rulo</a></div>
            </div>
            <div className="hero-b up" style={delay(0.3)}>
              <a href={MAPS} target="_blank" rel="noopener noreferrer"><b>4,9</b><span>en Google, con 68 opiniones</span></a>
              <a href={IG} target="_blank" rel="noopener noreferrer"><b>26 mil</b><span>la siguen en Instagram</span></a>
              {next && <a href="#/turno/primera" className="next"><CalendarCheck aria-hidden /><span><small>Próximo lugar libre</small><b>{longDay(next.d)}, {hhmm(next.t)}</b></span><ArrowRight aria-hidden /></a>}
            </div>
          </div>
        </section>

        <CurlPicker />

        <section className="box sec">
          <h2 className="rv">Todo lo que <em>tu pelo necesita</em></h2>
          <div className="cards rv" role="group" aria-label="Tipo de servicio">
            {CATS.map((c) => (
              <button key={c} className={cx("card", c === cat && "on")} aria-pressed={c === cat} onClick={(e) => { setCat(c); e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }) }}>
                <img src={`${IMG}${CARD[c]}.webp`} alt="" loading="lazy" />
                <span><b>{c}</b><small>Desde {money(Math.min(...S.services.filter((s) => s.cat === c).map((s) => s.price)))}</small></span>
              </button>
            ))}
          </div>
          <ul className="serv" key={cat}>
            {S.services.filter((s) => s.cat === cat).map((s) => (
              <li key={s.id}>
                <details>
                  <summary><b>{s.name}</b><span>{priceOf(s)}</span><ChevronDown aria-hidden /></summary>
                  <div><p>{s.desc}</p>{s.cash && <p className="cash">En efectivo: {money(s.price * 0.9)}</p>}<a href={`#/turno/${s.id}`} className="b sm">Reservar</a></div>
                </details>
              </li>
            ))}
          </ul>
        </section>

        <section className="first">
          <img className="first-c" src={`${IMG}noche.webp`} alt="" loading="lazy" />
          <div className="box first-in">
            <h2 className="rv">Tu primera vez es <em>una clase sobre tu pelo.</em></h2>
            <p className="big rv">Anto te corta según tu rostro y tu estilo, y te vas sabiendo cómo lavarlo, cómo definirlo y qué productos te sirven.</p>
            <ol className="path rv">{["Asesoría", "Lavado", "Corte", "Finalizado", "Secado con difusor"].map((x) => <li key={x}>{x}</li>)}</ol>
            <a href="#/turno/primera" className="b rv">Reservar mi primera vez</a>
          </div>
        </section>

        <section className="box sec quote rv">
          <div className="five" role="img" aria-label="5 estrellas">{[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden />)}</div>
          <blockquote>“Al fin encontré una peluquera que pueda asesorarme con mis rulos”</blockquote>
          <p>Keila, en Google. <a href={MAPS} target="_blank" rel="noopener noreferrer">Ver las 68 opiniones</a></p>
        </section>

        <section className="box sec where">
          <div className="rv">
            <h2>Te espero en <em>Soler 1075</em></h2>
            <p className="big">Planta alta, Paraná.</p>
            <a href={MAPS} target="_blank" rel="noopener noreferrer" className="b line"><MapPin aria-hidden /> Cómo llegar</a>
          </div>
          <dl className="rv">{[1, 2, 3, 4, 5, 6, 0].map((d) => { const h = S.hours[d]; return <div key={d} className={cx(!h && "off", new Date().getDay() === d && "now")}><dt>{["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][d]}</dt><dd>{h ? `${hhmm(h[0])} a ${hhmm(h[1])}` : "Cerrado"}</dd></div> })}</dl>
          <div className="caba rv">
            <p><b>¿Estás en Buenos Aires?</b> Anto también corta en Las Cañitas, Báez 332. Corte más asesoría, {money(95000)}.</p>
            <a href={wa(WA, "Hola Anto! Quiero saber la próxima fecha en Las Cañitas.")} target="_blank" rel="noopener noreferrer" className="b sm">Consultar fecha</a>
          </div>
        </section>
      </main>
      <footer className="foot"><div className="box"><Logo /><p>{ADDR}, Paraná. 343 462-1704</p><a href={IG} target="_blank" rel="noopener noreferrer">@rulos.conestilo</a><WebiTag from={FROM} /></div></footer>
      {down && <a href="#/turno" className="b fab"><CalendarCheck aria-hidden /> Reservar turno</a>}
    </div>
  )
}

/* ---------- Reservar ---------- */
export const Frame = ({ children, back = "#/", deco }: { children: ReactNode; back?: string; deco?: "sonrisa" | "jardin" }) => (
  <main className="dk">{deco && <img className={cx("deco", deco)} src={`${IMG}${deco}.webp`} alt="" />}<div className="frame"><div className="frame-top"><a href={back} className="back"><ChevronLeft aria-hidden /> Volver</a><Logo /></div>{children}</div></main>
)
export function Days({ value, onChange, n = 21, off }: { value: string; onChange: (d: string) => void; n?: number; off?: (d: string) => boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  // El día elegido siempre queda a la vista
  useEffect(() => {
    const box = ref.current
    const on = box?.querySelector<HTMLElement>(".on")
    if (box && on && (on.offsetLeft < box.scrollLeft || on.offsetLeft + 66 > box.scrollLeft + box.clientWidth)) box.scrollLeft = on.offsetLeft - 80
  }, [value])
  return (
    <div ref={ref} className="days" role="group" aria-label="Día">
      {Array.from({ length: n }, (_, i) => addDays(today(), i)).map((d) => (
        <button key={d} type="button" className={cx("day", value === d && "on")} aria-pressed={value === d} aria-label={longDay(d)} disabled={off?.(d)} onClick={() => onChange(d)}><small>{dayLabel(d)}</small><b>{toDate(d).getDate()}</b></button>
      ))}
    </div>
  )
}
function ics(b: Booking, what: string) {
  const t = (m: number) => `${b.date.replace(/-/g, "")}T${hhmm(m).replace(":", "")}00`
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rulos con Estilo//Turnos//ES", "BEGIN:VEVENT", `UID:${b.id}@rulosconestilo`, `DTSTART:${t(b.time)}`, `DTEND:${t(b.time + b.min)}`, `SUMMARY:Rulos con Estilo: ${what}`, "LOCATION:Soler 1075\\, Paraná", "END:VEVENT", "END:VCALENDAR"].join("\r\n")
}

export function Book({ serv, type }: { serv?: string; type?: string }) {
  const { S, set } = useRc()
  const start = S.services.find((s) => s.id === serv)
  // "corte" pregunta y elige sola entre primera vez y mantenimiento
  const isCut = (id: string) => id === "primera" || id === "mant"
  const [cat, setCat] = useState<Cat>(start?.cat ?? "Corte")
  const [pick, setPick] = useState(start ? (isCut(start.id) ? "corte" : start.id) : serv === "corte" ? "corte" : "")
  const [recent, setRecent] = useState<"si" | "no" | null>(serv === "primera" ? "no" : serv === "mant" ? "si" : null)
  const [curl, setCurl] = useState<string>(CURLS.some((c) => c.id === type) ? type! : "")
  const [ok, setOk] = useState(false)
  const [date, setDate] = useState("")
  const [time, setTime] = useState<number | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [note, setNote] = useState("")
  const [done, setDone] = useState<Booking | null>(null)
  const s = S.services.find((x) => x.id === (pick === "corte" ? (recent === "si" ? "mant" : recent === "no" ? "primera" : "") : pick))
  const ready = !!s && (!s.ask || ok)
  const free = (d: string) => (s ? slots(S, d, s.min) : [])
  const days = Array.from({ length: 21 }, (_, i) => addDays(today(), i))
  const day = ready ? (date && free(date).length ? date : days.find((d) => free(d).length) ?? "") : ""
  const times = day ? free(day) : []
  const sel = time !== null && times.includes(time) ? time : null
  const tel = digits(phone)
  const sena = s && S.deposit ? (s.price * S.deposit) / 100 : 0

  if (done && s)
    return (
      <Frame deco="sonrisa">
        <div className="done">
          <span className="tick"><Check aria-hidden /></span>
          <h1>¡Listo, {done.name.split(" ")[0]}!</h1>
          <p className="big">Te espero el {longDay(done.date)} a las {hhmm(done.time)}.</p>
          <dl className="sum"><div><dt>Servicio</dt><dd>{s.name}</dd></div><div><dt>Duración</dt><dd>{dur(s.min)}, aproximada</dd></div><div><dt>Precio</dt><dd>{priceOf(s)}</dd></div>{!!sena && <div><dt>Seña</dt><dd>{money(sena)}</dd></div>}<div><dt>Dónde</dt><dd>{ADDR}</dd></div></dl>
          <button className="b" onClick={() => saveBlob(new Blob([ics(done, s.name)], { type: "text/calendar" }), "turno-rulos-con-estilo.ics")}><CalendarPlus aria-hidden /> Agregar a mi calendario</button>
          <a href="#/" className="b line">Volver al inicio</a>
          <p className="hint">Es una demo: el turno queda guardado solo en este dispositivo. Para verlo del otro lado, entrá como Anto.</p>
        </div>
      </Frame>
    )
  return (
    <Frame>
      <h1>Reservar turno</h1>
      <section className="step">
        <h2>¿Qué te querés hacer?</h2>
        <Pills label="Tipo de servicio" value={cat} onChange={(c) => { setCat(c); setPick(""); setOk(false) }} options={CATS.map((c) => ({ v: c, t: c }))} />
        <div className="opts">
          {cat === "Corte" && <button className={cx("o", pick === "corte" && "on")} aria-pressed={pick === "corte"} onClick={() => setPick("corte")}><b>Corte de rulos u ondas</b><span>{s && pick === "corte" ? money(s.price) : "Desde " + money(S.services.find((x) => x.id === "mant")!.price)}</span></button>}
          {S.services.filter((x) => x.cat === cat && !isCut(x.id)).map((x) => <button key={x.id} className={cx("o", pick === x.id && "on")} aria-pressed={pick === x.id} onClick={() => { setPick(x.id); setOk(false) }}><b>{x.name}</b><span>{priceOf(x)}</span></button>)}
        </div>
        {pick === "corte" && (
          <div className="ask in"><h3>¿Te cortaste con Anto en los últimos 6 meses?</h3><Pills label="Último corte" value={recent} onChange={setRecent} options={[{ v: "si", t: "Sí" }, { v: "no", t: "No, o es mi primera vez" }]} /></div>
        )}
        {s && <p className="info in">{s.desc} {dur(s.min)} aproximadamente.{s.cash && ` En efectivo, ${money(s.price * 0.9)}.`}</p>}
        {s?.ask && <label className="check in"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> {s.ask}</label>}
      </section>
      {ready && (
        <section className="step in">
          <h2>¿Cuándo?</h2>
          <Days value={day} off={(d) => !free(d).length} onChange={(d) => { setDate(d); setTime(null) }} />
          {day ? <><p><b>{longDay(day)[0].toUpperCase() + longDay(day).slice(1)}</b></p><Pills label="Hora" value={sel} onChange={setTime} options={times.map((t) => ({ v: t, t: hhmm(t) }))} /></> : <p>No quedan lugares en las próximas tres semanas. <a className="u" href={wa(WA, `Hola Anto! Busco turno para ${s!.name}.`)} target="_blank" rel="noopener noreferrer">Escribile a Anto</a> y te busca una opción.</p>}
        </section>
      )}
      {sel !== null && (
        <form
          className="step in"
          onSubmit={(e) => {
            e.preventDefault()
            const c = S.clients.find((x) => x.phone && x.phone === tel)
            const b: Booking = { id: uid(), date: day, time: sel, min: s!.min, service: s!.id, name: c?.name ?? name.trim(), phone: tel, clientId: c?.id, curl: curl || c?.curl, note: note.trim(), web: true, isNew: true }
            set((x) => ({ ...x, bookings: [...x.bookings, b] }))
            setDone(b)
            scrollTo({ top: 0 })
          }}
        >
          <h2>Contame de vos</h2>
          <div className="lab">Tu tipo de rulo<Pills label="Tipo de rulo" value={curl} onChange={setCurl} options={[...CURLS.map((c) => ({ v: c.id as string, t: c.id as string })), { v: "", t: "No sé" }]} /></div>
          <div className="two"><label className="lab">Nombre<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label><label className="lab">WhatsApp<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="343 000 0000" required /></label></div>
          <label className="lab">¿Algo que Anto tenga que saber? (opcional)<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          {!!sena && <p className="info">Para confirmar se pide una seña de {money(sena)}.</p>}
          <button className="b" disabled={name.trim().length < 2 || tel.length < 8}>Confirmar, {DOW[toDate(day).getDay()].toLowerCase()} {toDate(day).getDate()} a las {hhmm(sel)}</button>
        </form>
      )}
    </Frame>
  )
}

/* ---------- Club ---------- */
export function ClubCard({ name, visits, pop }: { name: string; visits: number; pop?: boolean }) {
  const { S } = useRc()
  const { goal, prize } = S.club
  const n = stamps(visits, goal)
  const left = goal - n
  return (
    <div className="club">
      <div className="club-top"><b>Rulos <i>con estilo</i></b><span>{name}</span></div>
      <div className="coils" role="img" aria-label={`${n} de ${goal} visitas`} style={{ gridTemplateColumns: `repeat(${Math.min(goal, goal > 6 ? 5 : 3)}, 1fr)` }}>{Array.from({ length: goal }, (_, i) => <span key={i} className={cx(i < n && "on", pop && i === n - 1 && "pop")}><Coil /></span>)}</div>
      <p>{left ? <>{left === 1 ? "Te falta 1 visita" : `Te faltan ${left} visitas`} para tu premio:</> : "¡Completaste el club! Tu premio:"}<b>{prize}</b></p>
      <div className="club-qr"><Qr text={`${location.origin}${location.pathname}#/c/${cardCode({ name, cuts: visits })}`} /></div>
    </div>
  )
}
export function Club() {
  const { S } = useRc()
  const [tel, setTel] = useState("")
  const [id, setId] = useState("")
  const [miss, setMiss] = useState(false)
  const c = S.clients.find((x) => x.id === id)
  if (c)
    return (
      <Frame><h1>Hola, {c.name.split(" ")[0]}</h1><ClubCard name={c.name} visits={c.visits} pop /><a href="#/turno" className="b">Reservar mi próxima visita</a></Frame>
    )
  return (
    <Frame deco="jardin">
      <h1>Mi Club de Rulos</h1>
      <p className="big">Cada visita suma un rulito. Al llegar a {S.club.goal}, hay premio.</p>
      <form className="step" onSubmit={(e) => { e.preventDefault(); const f = S.clients.find((x) => x.phone && x.phone === digits(tel)); setMiss(!f); if (f) setId(f.id) }}>
        <label className="lab">Tu WhatsApp<input value={tel} inputMode="tel" autoFocus aria-invalid={miss} onChange={(e) => { setTel(e.target.value); setMiss(false) }} /></label>
        {miss && <p className="err" role="alert">Ese número todavía no está en el club. Te sumamos en tu próxima visita.</p>}
        <button className="b" disabled={digits(tel).length < 8}>Ver mi tarjeta</button>
      </form>
      <p className="hint">Para probar la demo usá el <button className="u" onClick={() => setTel(DEMO_TEL)}>{DEMO_TEL}</button></p>
    </Frame>
  )
}
export function Shared({ code }: { code: string }) {
  const d = readCode(code)
  return <Frame>{d ? <><h1>Hola, {d.name}</h1><ClubCard name={d.name} visits={d.cuts} pop /><a href="#/turno" className="b">Reservar mi próxima visita</a></> : <><h1>Este link no funciona</h1><p className="big">Puede que haya llegado cortado. Entrá con tu WhatsApp y la ves igual.</p><a href="#/club" className="b">Ver mi tarjeta</a></>}</Frame>
}

export function Login() {
  const { set, go } = useRc()
  const [pin, setPin] = useState("")
  const [bad, setBad] = useState(false)
  return (
    <Frame>
      <h1>Hola, Anto</h1>
      <form className="step" onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { set((s) => ({ ...s, logged: true })); go("#/panel") } else setBad(true) }}>
        <label className="lab">Tu clave<input type="password" inputMode="numeric" value={pin} autoFocus autoComplete="off" aria-invalid={bad} onChange={(e) => { setPin(e.target.value); setBad(false) }} /></label>
        {bad && <p className="err" role="alert">Esa clave no es.</p>}
        <button className="b" disabled={!pin}>Entrar</button>
      </form>
      <p className="hint">Clave de la demo: {PIN}</p>
    </Frame>
  )
}
