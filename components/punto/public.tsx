"use client"

import { useEffect, useState, type ReactNode } from "react"
import { ArrowRight, ArrowUpRight, CalendarCheck, CalendarPlus, Check, CreditCard, Instagram, MapPin, Scissors, Store } from "lucide-react"
import { cardCode, BRANCHES, DEMO_DNI, IG, OWNER, OWNER_PASS, addDays, branchById, dayLabel, digits, freeBarbers, hhmm, isPast, longDay, money, nextPrize, readCode, servNames, slotsFor, today, toDate, uid, type Booking } from "@/lib/punto/data"
import { usePs } from "./store"
import { CardActions, Duo, MemberCard } from "./card"
import { Back, Brand, Leds, Pills, WebiTag, cx, delay, saveBlob } from "./ui"

/* ---------- Entrada: tres opciones y nada más ---------- */
export function Hub() {
  return (
    <main className="hub">
      <div className="hub-glow" aria-hidden />
      <div className="hub-photo" aria-hidden>
        <img src="/demo/punto-stylo/local.webp" alt="" fetchPriority="high" />
      </div>
      <Leds />
      <div className="hub-in">
        <h1 className="sr-only">Punto Stylo, barbería en Paraná</h1>
        <p className="hub-sub up" style={delay(0.9)}>Barbería · Estilo · Elegancia</p>
        <nav className="hub-nav" aria-label="Opciones">
          <a href="#/turno" className="hub-btn main up" style={delay(1)}>
            <CalendarCheck aria-hidden /><span><b>Reservar turno</b><small>Elegís día y hora</small></span><ArrowRight aria-hidden />
          </a>
          <a href="#/tarjeta" className="hub-btn gold up" style={delay(1.1)}>
            <CreditCard aria-hidden /><span><b>Ver mi tarjeta</b><small>Cuántos cortes llevás</small></span><ArrowRight aria-hidden />
          </a>
          <a href="#/sitio" className="hub-btn up" style={delay(1.2)}>
            <Store aria-hidden /><span><b>Visitar sitio</b><small>Servicios, precios y locales</small></span><ArrowRight aria-hidden />
          </a>
        </nav>
        <div className="hub-foot up" style={delay(1.35)}>
          <a href={IG} target="_blank" rel="noopener noreferrer"><Instagram aria-hidden /> @puntostylo</a>
          <a href="#/ingresar">Soy del equipo</a>
        </div>
        <WebiTag />
      </div>
    </main>
  )
}

function Top() {
  return (
    <header className="top">
      <div className="wrap">
        <Brand />
        <nav aria-label="Principal">
          <a href="#/tarjeta">Mi tarjeta</a>
          <a href="#/turno" className="btn sm">Reservar</a>
        </nav>
      </div>
    </header>
  )
}

/* ---------- Sitio ---------- */
const maps = (addr: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr + ", Paraná, Entre Ríos")}`

export function Site() {
  const { S } = usePs()
  // El botón flotante aparece recién cuando el de la portada quedó atrás
  const [fab, setFab] = useState(false)
  useEffect(() => {
    const f = () => setFab(window.scrollY > 560)
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  return (
    <>
      <Top />
      <main>
        <section className="hero">
          <Leds wall />
          <div className="wrap hero-in">
            <div>
              <h1>
                <span className="line" style={delay(0.1)}>Entrás</span>
                <span className="line" style={delay(0.2)}>como venís.</span>
                <span className="line gold-t" style={delay(0.3)}>Salís con estilo.</span>
              </h1>
              <p className="lead up" style={delay(0.55)}>Corte, barba, diseño y peluquería femenina en tres locales de Paraná.</p>
              <div className="row up" style={delay(0.65)}>
                <a href="#/turno" className="btn big">Reservar turno <ArrowRight aria-hidden /></a>
                <a href="#/tarjeta" className="btn big ghost">Ver mi tarjeta</a>
              </div>
            </div>
          </div>
        </section>

        <section className="tools" id="servicios">
          <picture aria-hidden>
            <source media="(min-width: 900px)" srcSet="/demo/punto-stylo/hero.webp" />
            <img src="/demo/punto-stylo/hero-m.webp" alt="" loading="lazy" />
          </picture>
          <div className="wrap sec">
          <h2 className="reveal">Servicios</h2>
          <ul className="menu">
            {S.services.filter((s) => s.web).map((s) => (
              <li key={s.id} className="reveal">
                <a href={`#/turno/${s.id}`}>
                  <span className="menu-n">{s.name}</span>
                  <span className="menu-p">{s.price ? money(s.price) : "Consultar"}</span>
                  <ArrowRight aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          </div>
        </section>

        <section className="loyal">
          <div className="wrap loyal-in">
            <div className="reveal">
              <h2>El que vuelve, <span className="gold-t">gana.</span></h2>
              <p className="lead">Cada corte suma un sello. El quinto te sale la mitad y el décimo va por cuenta de la casa.</p>
              <p className="soft">Pedí tu tarjeta en la caja: con tu nombre y tu DNI ya queda lista.</p>
              <a href="#/tarjeta" className="btn gold">Ver mi tarjeta <ArrowRight aria-hidden /></a>
            </div>
            <div className="reveal"><Duo iso name="Tu nombre" cuts={4} /></div>
          </div>
        </section>

        <section className="wrap sec">
          <h2 className="reveal">Tres locales en Paraná</h2>
          <div className="places">
            {BRANCHES.map((b) => (
              <article key={b.id} className="place reveal">
                <MapPin aria-hidden />
                <h3>{b.addr}</h3>
                <div className="row">
                  <a href={`#/turno/corte/${b.id}`} className="btn sm">Reservar acá</a>
                  <a href={maps(b.addr)} target="_blank" rel="noopener noreferrer" className="btn sm ghost">Cómo llegar</a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap sec shelf">
          <img className="reveal" src="/demo/punto-stylo/espera.webp" alt="Sala de espera del local, con sillón y el cartel luminoso de Punto Stylo" loading="lazy" width={800} height={996} />
          <div className="reveal">
            <h2>Mientras esperás, mirá el estante.</h2>
            <p className="lead">Lo que usamos en el sillón te lo podés llevar a casa. Y hay más.</p>
            <ul>
              {["Aceites para barba", "Geles y lociones", "Perfumes árabes", "Zapatillas", "Bebidas para la espera"].map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        </section>

        <section className="ig">
          <div className="stripes" aria-hidden />
          <div className="wrap reveal">
            <h2>Los últimos cortes están en Instagram</h2>
            <a href={IG} target="_blank" rel="noopener noreferrer" className="btn big"><Instagram aria-hidden /> @puntostylo <ArrowUpRight aria-hidden /></a>
          </div>
        </section>
      </main>
      <footer className="foot wrap">
        <Brand />
        <p>Punto Stylo · ROSSTYLE Imagen Personal · Paraná, Entre Ríos</p>
        <a href="#/ingresar">Ingreso del equipo</a>
        <WebiTag />
      </footer>
      {fab && <a href="#/turno" className="btn fab"><CalendarCheck aria-hidden /> Reservar turno</a>}
    </>
  )
}

/* ---------- Reservar ---------- */
function Frame({ back = "#/", children, wide }: { back?: string; children: ReactNode; wide?: boolean }) {
  return (
    <main className={cx("frame", wide && "wide")}>
      <div className="frame-top"><Back to={back} /><Brand /></div>
      {children}
    </main>
  )
}

function ics(b: Booking, addr: string, what: string) {
  const d = b.date.replace(/-/g, "")
  const t = (m: number) => `${d}T${hhmm(m).replace(":", "")}00`
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Punto Stylo//Turnos//ES", "BEGIN:VEVENT", `UID:${b.id}@puntostylo`, `DTSTART:${t(b.time)}`, `DTEND:${t(b.time + 40)}`, `SUMMARY:Punto Stylo: ${what}`, `LOCATION:${addr}\\, Paraná`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")
}

export function Book({ serv, at }: { serv?: string; at?: string }) {
  const { S, set, toast } = usePs()
  const [branch, setBranch] = useState(BRANCHES.some((b) => b.id === at) ? at! : "")
  const [services, setServices] = useState<string[]>([S.services.some((s) => s.web && s.id === serv) ? serv! : "corte"])
  const [barber, setBarber] = useState("any")
  const [date, setDate] = useState("")
  const [time, setTime] = useState<number | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [dni, setDni] = useState("")
  const [doneId, setDoneId] = useState("")

  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i))
  const free = (d: string) =>
    !branch ? [] : slotsFor(S.sched[branch], d).filter((t) => !isPast(d, t) && freeBarbers(S, branch, d, t).some((b) => barber === "any" || b.id === barber))
  const first = branch ? days.find((d) => free(d).length) ?? "" : ""
  const day = date && free(date).length ? date : first
  const times = day ? free(day) : []
  const sel = time !== null && times.includes(time) ? time : null
  const total = services.reduce((s, i) => s + (S.services.find((x) => x.id === i)?.price ?? 0), 0)
  const ask = services.some((i) => !S.services.find((x) => x.id === i)?.price)
  const done = S.bookings.find((b) => b.id === doneId)

  if (done) {
    const b = branchById(done.branch)
    return (
      <Frame>
        <div className="ok">
          <span className="ok-ico"><Check aria-hidden /></span>
          <h1>Listo, te esperamos</h1>
          <p className="ticket">
            <b>{longDay(done.date)}, {hhmm(done.time)}</b>
            <span>{b.addr}</span>
            <span>{servNames(S, done.services)} con {S.barbers.find((x) => x.id === done.barber)?.name}</span>
          </p>
          <button className="btn big" onClick={() => saveBlob(new Blob([ics(done, b.addr, servNames(S, done.services))], { type: "text/calendar" }), "turno-punto-stylo.ics")}>
            <CalendarPlus aria-hidden /> Agregar a mi calendario
          </button>
          <button
            className="link"
            onClick={() => {
              set((s) => ({ ...s, bookings: s.bookings.filter((x) => x.id !== done.id) }))
              setDoneId("")
              setTime(null)
              toast("Turno cancelado")
            }}
          >
            No puedo ir, cancelar el turno
          </button>
        </div>
      </Frame>
    )
  }

  const ready = branch && sel !== null && services.length > 0 && name.trim().length > 1 && digits(phone).length >= 8
  const missing = !branch ? "Elegí el local" : !services.length ? "Elegí qué te hacés" : sel === null ? "Elegí un horario" : name.trim().length < 2 ? "Escribí tu nombre" : digits(phone).length < 8 ? "Escribí tu celular" : ""

  const confirm = () => {
    if (!ready || sel === null) return
    const who = freeBarbers(S, branch, day, sel).find((b) => barber === "any" || b.id === barber)
    if (!who) return toast("Ese horario se acaba de ocupar")
    const c = digits(dni) ? S.clients.find((x) => x.dni === digits(dni)) : undefined
    const id = uid()
    set((s) => ({ ...s, bookings: [...s.bookings, { id, date: day, time: sel, branch, barber: who.id, services, name: name.trim(), phone: digits(phone), clientId: c?.id, web: true, isNew: true }] }))
    setDoneId(id)
    window.scrollTo({ top: 0 })
  }

  return (
    <Frame>
      <h1>Reservar turno</h1>
      <section className="step">
        <h2>¿En qué local?</h2>
        <Pills label="Local" value={branch} options={BRANCHES.map((b) => ({ v: b.id, t: b.addr }))} onChange={(v) => { setBranch(v); setBarber("any"); setTime(null) }} />
      </section>
      <section className="step">
        <h2>¿Qué te hacés?</h2>
        <div className="pills" role="group" aria-label="Servicios">
          {S.services.filter((s) => s.web).map((s) => {
            const on = services.includes(s.id)
            return (
              <button key={s.id} type="button" className={cx("pill", on && "on")} aria-pressed={on} onClick={() => setServices(on ? services.filter((x) => x !== s.id) : [...services, s.id])}>
                {s.name} <small>{s.price ? money(s.price) : "Consultar"}</small>
              </button>
            )
          })}
        </div>
      </section>
      {branch && (
        <section className="step in">
          <h2>¿Qué día y a qué hora?</h2>
          <Pills label="Peluquero" value={barber} options={[{ v: "any", t: "Con cualquiera" }, ...S.barbers.filter((b) => b.branch === branch).map((b) => ({ v: b.id, t: b.name }))]} onChange={(v) => { setBarber(v); setTime(null) }} />
          <DayStrip days={days} value={day} onChange={(d) => { setDate(d); setTime(null) }} off={(d) => !free(d).length} />
          {times.length ? (
            <div className="times" role="group" aria-label="Horarios libres">
              {times.map((t) => (
                <button key={t} type="button" className={cx("time", sel === t && "on")} aria-pressed={sel === t} onClick={() => setTime(t)}>{hhmm(t)}</button>
              ))}
            </div>
          ) : (
            <p className="soft">No quedan horarios en los próximos días. Probá con otro local u otro peluquero.</p>
          )}
        </section>
      )}
      {sel !== null && (
        <section className="step in">
          <h2>¿A nombre de quién?</h2>
          <div className="fields">
            <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label>Celular<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="343 555 0000" /></label>
            <label>DNI, si ya tenés tarjeta<input value={dni} onChange={(e) => setDni(e.target.value)} inputMode="numeric" /></label>
          </div>
        </section>
      )}
      <div className="bar">
        <div>
          <small>{sel !== null ? `${dayLabel(day)} ${toDate(day).getDate()}, ${hhmm(sel)}` : missing}</small>
          <b>{total ? money(total) : ""}{ask ? (total ? " + a consultar" : "A consultar") : ""}</b>
        </div>
        <button className="btn big" disabled={!ready} onClick={confirm}>{ready || sel === null ? "Confirmar" : missing}</button>
      </div>
    </Frame>
  )
}

export function DayStrip({ days, value, onChange, off }: { days: string[]; value: string; onChange: (d: string) => void; off?: (d: string) => boolean }) {
  return (
    <div className="days" role="group" aria-label="Día">
      {days.map((d) => (
        <button key={d} type="button" className={cx("day", value === d && "on")} aria-pressed={value === d} aria-label={longDay(d)} disabled={off?.(d)} onClick={() => onChange(d)}>
          <small>{dayLabel(d)}</small><b>{toDate(d).getDate()}</b>
        </button>
      ))}
    </div>
  )
}

/* ---------- Mi tarjeta ---------- */
export function MyCard() {
  const { S } = usePs()
  const [dni, setDni] = useState("")
  const [id, setId] = useState("")
  const [miss, setMiss] = useState(false)
  const c = S.clients.find((x) => x.id === id)
  const next = c && S.bookings.filter((b) => b.clientId === c.id && !isPast(b.date, b.time)).sort((a, b) => (a.date + hhmm(a.time)).localeCompare(b.date + hhmm(b.time)))[0]
  if (c)
    return (
      <Frame>
        <h1>Hola, {c.name.split(" ")[0]}</h1>
        <p className="lead">{nextPrize(c.cuts)}.</p>
        <MemberCard name={c.name} cuts={c.cuts} code={cardCode(c)} />
        {next && <p className="note"><CalendarCheck aria-hidden /> Tenés turno el {longDay(next.date)} a las {hhmm(next.time)}, en {branchById(next.branch).addr}.</p>}
        <CardActions c={c} />
        {!next && <a className="btn big" href="#/turno">Reservar mi próximo corte</a>}
        <button className="link" onClick={() => { setId(""); setDni("") }}>Ver otra tarjeta</button>
      </Frame>
    )
  return (
    <Frame>
      <h1>Mi tarjeta</h1>
      <form
        className="step"
        onSubmit={(e) => {
          e.preventDefault()
          const f = S.clients.find((x) => x.dni === digits(dni))
          setMiss(!f)
          if (f) setId(f.id)
        }}
      >
        <label className="one">Tu DNI<input value={dni} onChange={(e) => { setDni(e.target.value); setMiss(false) }} inputMode="numeric" autoFocus aria-invalid={miss} /></label>
        {miss && <p className="err" role="alert">No hay una tarjeta con ese DNI. Pedila en la caja en tu próximo corte, es gratis.</p>}
        <button className="btn big" disabled={digits(dni).length < 7}>Ver mi tarjeta</button>
      </form>
      <p className="hint">Para probar la demo usá el DNI <button type="button" className="link" onClick={() => setDni(DEMO_DNI)}>{DEMO_DNI}</button></p>
    </Frame>
  )
}

/** Tarjeta abierta desde el link que se manda por WhatsApp. */
export function SharedCard({ code }: { code: string }) {
  const d = readCode(code)
  return (
    <Frame>
      {d ? (
        <>
          <h1>Hola, {d.name}</h1>
          <p className="lead">{nextPrize(d.cuts)}.</p>
          <MemberCard name={d.name} cuts={d.cuts} code={code} />
          <a className="btn big" href="#/turno">Reservar mi próximo corte</a>
        </>
      ) : (
        <>
          <h1>Este link no funciona</h1>
          <p className="lead">Puede que haya llegado cortado. Entrá con tu DNI y la ves igual.</p>
          <a className="btn big" href="#/tarjeta">Ver mi tarjeta</a>
        </>
      )}
    </Frame>
  )
}

/* ---------- Ingreso del equipo ---------- */
export function Login() {
  const { S, set, go } = usePs()
  const [who, setWho] = useState("")
  const [pin, setPin] = useState("")
  const [bad, setBad] = useState(false)
  const b = S.barbers.find((x) => x.id === who)
  const enter = (id: string) => {
    set((s) => ({ ...s, user: id }))
    go("#/admin")
  }
  const key = (k: string) => {
    if (!b || pin.length >= 4) return
    const p = pin + k
    setPin(p)
    setBad(false)
    if (p.length === 4) {
      if (p === b.pin) enter(b.id)
      else setTimeout(() => { setBad(true); setPin("") }, 200)
    }
  }
  if (b)
    return (
      <Frame back="#/">
        <div className="pin">
          <h1>Hola, {b.name}</h1>
          <p className={cx("soft", bad && "err")} role={bad ? "alert" : undefined}>{bad ? "Ese PIN no es. Probá de nuevo." : "Poné tu PIN"}</p>
          <div className={cx("dots", bad && "shake")} aria-label={`${pin.length} de 4 números`}>{[0, 1, 2, 3].map((i) => <i key={i} className={i < pin.length ? "on" : ""} />)}</div>
          <div className="pad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => <button key={k} onClick={() => key(k)}>{k}</button>)}
            <button className="txt" onClick={() => { setWho(""); setPin(""); setBad(false) }}>Volver</button>
            <button onClick={() => key("0")}>0</button>
            <button className="txt" onClick={() => setPin(pin.slice(0, -1))}>Borrar</button>
          </div>
          <p className="hint">PIN de la demo: {b.pin}</p>
        </div>
      </Frame>
    )
  if (who === OWNER)
    return (
      <Frame>
        <h1>Hola, Ross</h1>
        <form className="step" onSubmit={(e) => { e.preventDefault(); if (pin === OWNER_PASS) enter(OWNER); else setBad(true) }}>
          <label className="one">Contraseña<input type="password" value={pin} autoFocus autoComplete="off" onChange={(e) => { setPin(e.target.value); setBad(false) }} aria-invalid={bad} /></label>
          {bad && <p className="err" role="alert">Esa contraseña no es.</p>}
          <button className="btn big" disabled={!pin}>Entrar</button>
          <button type="button" className="link" onClick={() => { setWho(""); setPin(""); setBad(false) }}>Volver</button>
        </form>
        <p className="hint">Contraseña de la demo: {OWNER_PASS}</p>
      </Frame>
    )
  return (
    <Frame wide>
      <h1>¿Quién sos?</h1>
      <div className="who">
        <button className="who-b owner" onClick={() => setWho(OWNER)}><span>R</span><b>Ross</b><small>Dueño</small></button>
        {S.barbers.map((x) => (
          <button key={x.id} className="who-b" onClick={() => setWho(x.id)}><span>{x.name[0]}</span><b>{x.name}</b><small>{branchById(x.branch).name}</small></button>
        ))}
      </div>
      <p className="hint"><Scissors aria-hidden /> Los nombres del equipo son de ejemplo.</p>
    </Frame>
  )
}
