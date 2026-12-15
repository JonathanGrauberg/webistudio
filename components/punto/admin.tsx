"use client"

import { useMemo, useState, type ReactNode } from "react"
import { BarChart3, CalendarDays, Check, FileSpreadsheet, Gift, Home, LogOut, Plus, RotateCcw, Search, Settings, Trash2, Undo2, Users } from "lucide-react"
import { cardCode, BRANCHES, CARD, OWNER, PAYS, addDays, barberName, branchById, busy, dayLabel, digits, hhmm, isPast, longDay, money, nextPrize, nowMin, offOf, servNames, slotsFor, stampsOf, toDate, today, uid, type Booking, type Client, type DemoState, type Job, type Pay } from "@/lib/punto/data"
import { usePs } from "./store"
import { DayStrip } from "./public"
import { CardActions, Pass } from "./card"
import { Pills, Sheet, cx, saveBlob } from "./ui"

const NAV_B = [["hoy", "Hoy", Home], ["turnos", "Turnos", CalendarDays], ["clientes", "Clientes", Users]] as const
const NAV_O = [["hoy", "Resumen", BarChart3], ["turnos", "Turnos", CalendarDays], ["clientes", "Clientes", Users], ["ajustes", "Ajustes", Settings]] as const

export function Admin({ page, arg }: { page: string; arg?: string }) {
  const { S, set, go, toast } = usePs()
  const owner = S.user === OWNER
  const nav = owner ? NAV_O : NAV_B
  const pg = page === "anotar" || nav.some((n) => n[0] === page) ? page : "hoy"
  const out = () => {
    set((s) => ({ ...s, user: null }))
    go("#/")
    toast("Sesión cerrada")
  }
  return (
    <div className="adm">
      <header className="adm-top">
        <a href="#/admin" className="script">Punto Stylo</a>
        <span>{barberName(S, S.user!)}{!owner && `, ${branchById(S.barbers.find((b) => b.id === S.user)?.branch ?? "").name}`}</span>
        <button className="icon" onClick={out} aria-label="Salir"><LogOut /></button>
      </header>
      <nav className="adm-nav" aria-label="Sistema">
        {nav.map(([k, l, I]) => (
          <a key={k} href={`#/admin/${k}`} className={pg === k ? "on" : ""} aria-current={pg === k ? "page" : undefined}><I aria-hidden /><span>{l}</span></a>
        ))}
        {pg !== "anotar" && <a href="#/admin/anotar" className="plus"><Plus aria-hidden /><span>Anotar<em> corte</em></span></a>}
      </nav>
      <main className="adm-main">
        {pg === "anotar" ? <Note key={arg ?? ""} bookingId={arg} /> : pg === "turnos" ? <Agenda /> : pg === "clientes" ? <Clients /> : pg === "ajustes" ? <Config /> : owner ? <Summary /> : <Today />}
      </main>
    </div>
  )
}

const sum = (js: Job[]) => js.reduce((s, j) => s + j.total, 0)

/* ---------- Peluquero: su día ---------- */
function Today() {
  const { S } = usePs()
  const [edit, setEdit] = useState<Booking | null>(null)
  const me = S.user!
  const mine = S.bookings.filter((b) => b.barber === me && b.date === today()).sort((a, b) => a.time - b.time)
  const jobs = S.jobs.filter((j) => j.barber === me && j.date === today())
  const [next, ...rest] = mine
  // Sin más turnos hoy, se muestra el próximo día con algo agendado
  const ahead = S.bookings.filter((b) => b.barber === me && b.date > today()).sort((a, b) => a.date.localeCompare(b.date) || a.time - b.time)
  const later = next ? rest : ahead.filter((b) => b.date === ahead[0].date)
  return (
    <>
      <h1>Hola, {barberName(S, me)}</h1>
      <p className="lead">
        {mine.length ? `Te ${mine.length === 1 ? "queda 1 turno" : `quedan ${mine.length} turnos`} hoy.` : "No te quedan turnos hoy."} Hiciste {jobs.length} {jobs.length === 1 ? "trabajo" : "trabajos"}, {money(sum(jobs))}.
      </p>
      {next ? (
        <article className="next">
          <span className="next-t">{hhmm(next.time)}</span>
          <div><h2>{next.name}</h2><p>{servNames(S, next.services)}</p><Prize b={next} /></div>
          <div className="row">
            <a className="btn big" href={`#/admin/anotar/${next.id}`}><Check aria-hidden /> Listo, cobrar</a>
            <button className="btn ghost big" onClick={() => setEdit(next)}>Cambiar</button>
          </div>
        </article>
      ) : (
        <a className="btn big" href="#/admin/anotar"><Plus aria-hidden /> Anotar un corte sin turno</a>
      )}
      {later.length > 0 && (
        <section>
          <h2 className="cap">{next ? "Después" : later[0].date === addDays(today(), 1) ? "Mañana" : longDay(later[0].date)}</h2>
          <ul className="list">
            {later.map((b) => (
              <li key={b.id}><button onClick={() => setEdit(b)}><b className="t">{hhmm(b.time)}</b><span><b>{b.name}</b><small>{servNames(S, b.services)}</small></span><Prize b={b} /></button></li>
            ))}
          </ul>
        </section>
      )}
      {edit && <BookingSheet b={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

/** Aviso de que a ese cliente le toca premio, para que nadie tenga que acordarse. */
function Prize({ b }: { b: Booking }) {
  const { S } = usePs()
  const c = S.clients.find((x) => x.id === b.clientId)
  const o = c && b.services.includes("corte") ? offOf(c.cuts + 1) : 0
  return o ? <span className="tag"><Gift aria-hidden /> {o === 1 ? "Le toca gratis" : "Le toca 50%"}</span> : null
}

/* ---------- Anotar un trabajo: cliente, qué se hizo, cómo pagó ---------- */
function Note({ bookingId }: { bookingId?: string }) {
  const { S, set, toast } = usePs()
  const [bk] = useState(() => S.bookings.find((b) => b.id === bookingId))
  const owner = S.user === OWNER
  const [who, setWho] = useState<string | null>(bk?.clientId ?? null) // id de cliente, "none" o null
  const [q, setQ] = useState(bk && !bk.clientId ? bk.name : "")
  const [adding, setAdding] = useState(false)
  const [services, setServices] = useState<string[]>(bk?.services ?? ["corte"])
  const [extra, setExtra] = useState<Record<string, string>>({})
  const [pay, setPay] = useState<Pay>("Efectivo")
  const [barber, setBarber] = useState(bk?.barber ?? S.user!)
  const [saved, setSaved] = useState<{ job: Job; prev: DemoState } | null>(null)

  const c = S.clients.find((x) => x.id === who)
  const price = (id: string) => S.services.find((s) => s.id === id)?.price ?? Number(digits(extra[id] ?? ""))
  const gross = services.reduce((s, i) => s + price(i), 0)
  const rate = c && services.includes("corte") ? offOf(c.cuts + 1) : 0
  const off = rate * price("corte")
  const total = gross - off
  const noPrice = services.find((i) => !price(i))
  const missing = !who ? "Elegí el cliente" : !services.length ? "Elegí qué le hiciste" : noPrice ? "Falta un precio" : ""

  const hits = useMemo(() => {
    const n = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    const t = n(q.trim())
    if (!t) return []
    const d = digits(q)
    return S.clients.filter((x) => n(x.name).includes(t) || (d.length > 2 && x.dni.startsWith(d))).slice(0, 5)
  }, [q, S.clients])

  if (saved) {
    const cl = S.clients.find((x) => x.id === saved.job.clientId)
    const stamped = saved.job.services.includes("corte")
    return (
      <div className="ok">
        <span className="ok-ico"><Check aria-hidden /></span>
        <h1>{saved.job.total ? `Cobrado ${money(saved.job.total)}` : "Este va de regalo"}</h1>
        {cl ? (
          <>
            <p className="lead">{stamped ? `${cl.name.split(" ")[0]} sumó un sello. ${nextPrize(cl.cuts)}.` : "Sin corte no suma sello."}</p>
            <Pass name={cl.name} cuts={cl.cuts} code={cardCode(cl)} pop={stamped} />
            <CardActions c={cl} staff />
          </>
        ) : (
          <p className="lead">Quedó anotado sin tarjeta.</p>
        )}
        <div className="row center">
          <a className="btn" href="#/admin">Volver al inicio</a>
          <button
            className="btn ghost"
            onClick={() => {
              set(() => saved.prev)
              setSaved(null)
              toast("Deshecho, no se cobró nada")
            }}
          >
            <Undo2 aria-hidden /> Deshacer
          </button>
        </div>
      </div>
    )
  }

  const save = () => {
    if (missing) return
    const branch = bk?.branch ?? S.barbers.find((b) => b.id === barber)?.branch ?? BRANCHES[0].id
    const job: Job = { id: uid(), date: today(), time: nowMin(), branch, barber, services, clientId: c?.id, name: c?.name ?? (bk?.name || "Sin tarjeta"), total, off, pay }
    const prev = S
    set((s) => ({
      ...s,
      jobs: [...s.jobs, job],
      bookings: bk ? s.bookings.filter((b) => b.id !== bk.id) : s.bookings,
      clients: c && services.includes("corte") ? s.clients.map((x) => (x.id === c.id ? { ...x, cuts: x.cuts + 1 } : x)) : s.clients,
    }))
    setSaved({ job, prev })
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <h1>Anotar corte</h1>
      <section className="step">
        <h2>¿A quién?</h2>
        {c ? (
          <div className="picked">
            <div><b>{c.name}</b><small>{stampsOf(c.cuts)} de {CARD} sellos. {rate ? (rate === 1 ? "Hoy le toca gratis." : "Hoy le toca 50%.") : ""}</small></div>
            <button className="btn sm ghost" onClick={() => { setWho(null); setQ("") }}>Cambiar</button>
          </div>
        ) : who === "none" ? (
          <div className="picked"><div><b>{bk?.name ?? "Sin tarjeta"}</b><small>No suma sello</small></div><button className="btn sm ghost" onClick={() => setWho(null)}>Cambiar</button></div>
        ) : adding ? (
          <NewClient q={q} phone={bk?.phone} onCancel={() => setAdding(false)} onDone={(id) => { setWho(id); setAdding(false) }} />
        ) : (
          <>
            <label className="search"><Search aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o DNI" aria-label="Buscar cliente por nombre o DNI" autoFocus={!bk} /></label>
            {hits.length > 0 && (
              <ul className="list">
                {hits.map((x) => <li key={x.id}><button onClick={() => setWho(x.id)}><span><b>{x.name}</b><small>DNI {x.dni}</small></span><em>{stampsOf(x.cuts)}/{CARD}</em></button></li>)}
              </ul>
            )}
            <div className="row">
              <button className="btn" onClick={() => setAdding(true)}><Plus aria-hidden /> Cliente nuevo</button>
              <button className="btn ghost" onClick={() => setWho("none")}>No tiene tarjeta</button>
            </div>
          </>
        )}
      </section>
      <section className="step">
        <h2>¿Qué le hiciste?</h2>
        <ServicePick value={services} onChange={setServices} />
        {services.filter((i) => !S.services.find((s) => s.id === i)?.price).map((i) => (
          <label key={i} className="one in">¿Cuánto por {servNames(S, [i]).toLowerCase()}?<input inputMode="numeric" placeholder="$" value={extra[i] ?? ""} onChange={(e) => setExtra({ ...extra, [i]: digits(e.target.value).slice(0, 8) })} /></label>
        ))}
      </section>
      <section className="step">
        <h2>¿Cómo pagó?</h2>
        <Pills label="Medio de pago" value={pay} options={PAYS.map((p) => ({ v: p, t: p }))} onChange={setPay} />
      </section>
      {owner && (
        <section className="step">
          <h2>¿Quién lo hizo?</h2>
          <Pills label="Peluquero" value={barber} options={[{ v: OWNER, t: "Ross" }, ...S.barbers.map((b) => ({ v: b.id, t: b.name }))]} onChange={setBarber} />
        </section>
      )}
      <div className="bar">
        <div><small>{off ? `${money(gross)} menos ${money(off)} de la tarjeta` : "Total"}</small><b>{money(total)}</b></div>
        <button className="btn big gold" disabled={!!missing} onClick={save}>{missing || "Listo"}</button>
      </div>
    </>
  )
}

function ServicePick({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { S } = usePs()
  return (
    <div className="pills" role="group" aria-label="Servicios">
      {S.services.map((s) => {
        const on = value.includes(s.id)
        return <button key={s.id} type="button" className={cx("pill", on && "on")} aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== s.id) : [...value, s.id])}>{s.name}</button>
      })}
    </div>
  )
}

function NewClient({ q = "", phone: ph = "", onDone, onCancel }: { q?: string; phone?: string; onDone: (id: string) => void; onCancel: () => void }) {
  const { S, set, toast } = usePs()
  const isDni = /^[\d.\s]+$/.test(q) && q.trim() !== ""
  const [name, setName] = useState(isDni ? "" : q)
  const [dni, setDni] = useState(isDni ? q : "")
  const [phone, setPhone] = useState(ph)
  const ok = name.trim().length > 1 && digits(dni).length >= 7 && digits(dni).length <= 8
  return (
    <form
      className="fields in"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ok) return
        const old = S.clients.find((x) => x.dni === digits(dni))
        if (old) {
          toast(`Ese DNI ya tiene tarjeta: ${old.name}`)
          return onDone(old.id)
        }
        const id = uid()
        set((s) => ({ ...s, clients: [...s.clients, { id, name: name.trim(), dni: digits(dni), phone: digits(phone), cuts: 0 }] }))
        onDone(id)
      }}
    >
      <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} autoFocus={!name} /></label>
      <label>DNI<input value={dni} onChange={(e) => setDni(e.target.value)} inputMode="numeric" autoFocus={!!name} /></label>
      <label>Celular, si quiere la tarjeta por WhatsApp<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /></label>
      <div className="row"><button className="btn" disabled={!ok}>Crear tarjeta</button><button type="button" className="btn ghost" onClick={onCancel}>Volver</button></div>
    </form>
  )
}

/* ---------- Turnos ---------- */
type Draft = Booking & { fresh?: boolean }

function Agenda() {
  const { S } = usePs()
  const own = S.barbers.find((b) => b.id === S.user)?.branch
  const [branch, setBranch] = useState(own ?? BRANCHES[0].id)
  const [date, setDate] = useState(today())
  const [edit, setEdit] = useState<Draft | null>(null)
  const sc = S.sched[branch]
  const team = S.barbers.filter((b) => b.branch === branch)
  const list = S.bookings.filter((b) => b.branch === branch && b.date === date)
  const jobs = S.jobs.filter((j) => j.branch === branch && j.date === date)
  const rows = [...new Set([...slotsFor(sc, date), ...list.map((b) => b.time)])].sort((a, b) => a - b).filter((t) => date !== today() || t + sc.step > nowMin() || list.some((b) => b.time === t))
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i))
  return (
    <>
      <h1>Turnos</h1>
      {!own && <Pills label="Local" value={branch} options={BRANCHES.map((b) => ({ v: b.id, t: b.name }))} onChange={setBranch} />}
      <DayStrip days={days} value={date} onChange={setDate} />
      <p className="soft cap">{longDay(date)}: {list.length} {list.length === 1 ? "turno" : "turnos"}{jobs.length ? ` por venir y ${jobs.length} ya hechos` : ""}. Tocá un lugar libre para agregar.</p>
      {!team.length ? (
        <p className="empty">Este local no tiene peluqueros cargados. Sumalos en Ajustes.</p>
      ) : !rows.length ? (
        <p className="empty">{slotsFor(sc, date).length ? "Ya terminó el horario de hoy." : "Ese día el local está cerrado."}</p>
      ) : (
        <div className="grid-x">
          <div className="agenda" style={{ gridTemplateColumns: `56px repeat(${team.length}, minmax(128px, 1fr))` }}>
            <span />
            {team.map((b) => <b key={b.id} className="ag-h">{b.name}</b>)}
            {rows.map((t) => (
              <Row key={t} t={t}>
                {team.map((m) => {
                  const b = list.find((x) => x.barber === m.id && x.time === t)
                  if (b) return <button key={m.id} className={cx("slot full", b.isNew && "new")} onClick={() => setEdit(b)}><b>{b.name}</b><small>{servNames(S, b.services)}{b.isNew ? ", de la web" : ""}</small><Prize b={b} /></button>
                  if (busy(S, m.id, date, t, sc.step) || isPast(date, t)) return <span key={m.id} className="slot off" />
                  return <button key={m.id} className="slot" aria-label={`Agregar turno a las ${hhmm(t)} con ${m.name}`} onClick={() => setEdit({ id: uid(), date, time: t, branch, barber: m.id, services: ["corte"], name: "", phone: "", fresh: true })}><Plus aria-hidden /></button>
                })}
              </Row>
            ))}
          </div>
        </div>
      )}
      {edit && <BookingSheet b={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
const Row = ({ t, children }: { t: number; children: ReactNode }) => <><span className="ag-t">{hhmm(t)}</span>{children}</>

function BookingSheet({ b, onClose }: { b: Draft; onClose: () => void }) {
  const { S, set, toast } = usePs()
  const [d, setD] = useState<Draft>(b)
  const sc = S.sched[d.branch]
  const team = S.barbers.filter((x) => x.branch === d.branch)
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i))
  const times = slotsFor(sc, d.date).filter((t) => !isPast(d.date, t) && !busy(S, d.barber, d.date, t, sc.step, d.id))
  const same = d.date === b.date && d.barber === b.barber && d.time === b.time
  const ok = d.name.trim().length > 1 && d.services.length > 0 && (same || times.includes(d.time))
  const save = () => {
    const { fresh, ...rest } = d
    const clean: Booking = { ...rest, name: d.name.trim(), phone: digits(d.phone), isNew: false }
    set((s) => ({ ...s, bookings: [...s.bookings.filter((x) => x.id !== d.id), clean] }))
    toast(fresh ? "Turno agregado" : "Turno guardado")
    onClose()
  }
  const hits = d.clientId || d.name.trim().length < 2 ? [] : S.clients.filter((c) => c.name.toLowerCase().includes(d.name.trim().toLowerCase())).slice(0, 3)
  return (
    <Sheet title={b.fresh ? "Nuevo turno" : b.name} onClose={onClose}>
      {!b.fresh && b.date === today() && <a className="btn big gold" href={`#/admin/anotar/${b.id}`}><Check aria-hidden /> Listo, cobrar</a>}
      <div className="fields two">
        <label>Nombre<input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value, clientId: undefined })} /></label>
        <label>Celular<input value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} inputMode="tel" /></label>
      </div>
      {hits.length > 0 && <div className="row"><small>¿Tiene tarjeta?</small>{hits.map((c) => <button key={c.id} className="pill" onClick={() => setD({ ...d, name: c.name, phone: c.phone || d.phone, clientId: c.id })}>{c.name}</button>)}</div>}
      <ServicePick value={d.services} onChange={(services) => setD({ ...d, services })} />
      <Pills label="Peluquero" value={d.barber} options={team.map((x) => ({ v: x.id, t: x.name }))} onChange={(barber) => setD({ ...d, barber })} />
      <div className="fields two">
        <label>Día<select value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })}>{[...new Set([b.date, ...days])].sort().map((x) => <option key={x} value={x}>{dayLabel(x)} {toDate(x).getDate()}</option>)}</select></label>
        <label>Hora<select value={same || times.includes(d.time) ? d.time : ""} onChange={(e) => setD({ ...d, time: Number(e.target.value) })}>
          {!same && !times.includes(d.time) && <option value="" disabled>Elegir</option>}
          {[...new Set([...(d.date === b.date && d.barber === b.barber ? [b.time] : []), ...times])].sort((x, y) => x - y).map((t) => <option key={t} value={t}>{hhmm(t)}</option>)}
        </select></label>
      </div>
      <button className="btn big" disabled={!ok} onClick={save}>{b.fresh ? "Agregar turno" : "Guardar cambios"}</button>
      {!b.fresh && (
        <button className="link danger" onClick={() => { set((s) => ({ ...s, bookings: s.bookings.filter((x) => x.id !== b.id) })); toast("Turno cancelado"); onClose() }}>Cancelar este turno</button>
      )}
    </Sheet>
  )
}

/* ---------- Clientes ---------- */
function Clients() {
  const { S, set, toast } = usePs()
  const [q, setQ] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const t = q.trim().toLowerCase()
  const d = digits(q)
  const list = S.clients.filter((c) => !t || c.name.toLowerCase().includes(t) || (d && c.dni.startsWith(d))).sort((a, b) => a.name.localeCompare(b.name, "es"))
  const c = S.clients.find((x) => x.id === open)
  const hist = c ? S.jobs.filter((j) => j.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time).slice(0, 6) : []
  const patch = (p: Partial<Client>) => set((s) => ({ ...s, clients: s.clients.map((x) => (x.id === open ? { ...x, ...p } : x)) }))
  return (
    <>
      <h1>Clientes con tarjeta</h1>
      <div className="row">
        <label className="search"><Search aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o DNI" aria-label="Buscar cliente" /></label>
        <button className="btn" onClick={() => setAdding(true)}><Plus aria-hidden /> Nuevo</button>
      </div>
      {list.length ? (
        <ul className="list">
          {list.map((x) => (
            <li key={x.id}><button onClick={() => setOpen(x.id)}><span><b>{x.name}</b><small>DNI {x.dni}</small></span>{offOf(x.cuts + 1) > 0 && <span className="tag"><Gift aria-hidden /> {offOf(x.cuts + 1) === 1 ? "Próximo gratis" : "Próximo 50%"}</span>}<em>{stampsOf(x.cuts)}/{CARD}</em></button></li>
          ))}
        </ul>
      ) : (
        <p className="empty">No hay nadie con ese nombre o DNI.</p>
      )}
      {adding && <Sheet title="Cliente nuevo" onClose={() => setAdding(false)}><NewClient q={q} onCancel={() => setAdding(false)} onDone={(id) => { setAdding(false); setOpen(id) }} /></Sheet>}
      {c && (
        <Sheet title={c.name} onClose={() => setOpen(null)}>
          <Pass name={c.name} cuts={c.cuts} code={cardCode(c)} />
          <p className="soft">{nextPrize(c.cuts)}.</p>
          <CardActions c={c} staff />
          <div className="fields two">
            <label>Celular<input value={c.phone} inputMode="tel" onChange={(e) => patch({ phone: digits(e.target.value) })} /></label>
            <div className="lab">Corregir sellos
              <div className="stepper">
                <button aria-label="Sacar un sello" disabled={!c.cuts} onClick={() => { patch({ cuts: c.cuts - 1 }); toast("Sello sacado") }}>−</button>
                <b>{stampsOf(c.cuts)}</b>
                <button aria-label="Sumar un sello" onClick={() => { patch({ cuts: c.cuts + 1 }); toast("Sello sumado") }}>+</button>
              </div>
            </div>
          </div>
          {hist.length > 0 && (
            <>
              <h3>Últimas visitas</h3>
              <ul className="list plain">{hist.map((j) => <li key={j.id}><span><b>{servNames(S, j.services)}</b><small>{longDay(j.date)}, con {barberName(S, j.barber)}</small></span><em>{j.total ? money(j.total) : "Gratis"}</em></li>)}</ul>
            </>
          )}
        </Sheet>
      )}
    </>
  )
}

/* ---------- Dueño: cuánto entró, sin vueltas ---------- */
type Span = "hoy" | "semana" | "mes"

function Summary() {
  const { S, set, toast } = usePs()
  const [span, setSpan] = useState<Span>("hoy")
  const [branch, setBranch] = useState("all")
  const t = today()
  const from = span === "hoy" ? t : addDays(t, span === "semana" ? -6 : -27)
  const at = (j: { branch: string }) => branch === "all" || j.branch === branch
  const jobs = S.jobs.filter((j) => j.date >= from && j.date <= t && at(j))
  const left = S.bookings.filter((b) => b.date === t && at(b)).length
  const team = [{ id: OWNER, name: "Ross", branch: "" }, ...S.barbers]
    .map((b) => {
      const js = jobs.filter((j) => j.barber === b.id)
      return { ...b, n: js.length, total: sum(js) }
    })
    .filter((b) => b.n || (b.id !== OWNER && (branch === "all" || b.branch === branch)))
    .sort((a, b) => b.total - a.total)
  const max = Math.max(1, ...team.map((b) => b.total))
  const gifts = jobs.filter((j) => j.off > 0)
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => ({ d, total: sum(S.jobs.filter((j) => j.date === d && at(j))) }))
  const wmax = Math.max(1, ...week.map((w) => w.total))
  const last = [...jobs].sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time)

  const csv = () => {
    // El apóstrofo evita que Excel tome como fórmula un nombre que empiece con = + - @
    const cell = (v: string | number) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
    const rows = [["Fecha", "Hora", "Local", "Peluquero", "Cliente", "Trabajo", "Pago", "Descuento", "Total"], ...last.map((j) => [j.date, hhmm(j.time), branchById(j.branch).name, barberName(S, j.barber), j.name, servNames(S, j.services), j.pay, j.off, j.total])]
    saveBlob(new Blob(["﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }), `punto-stylo-${from}-a-${t}.csv`)
    toast("Planilla descargada")
  }
  const remove = (j: Job) => {
    const stamped = j.clientId && j.services.includes("corte")
    if (!window.confirm(`¿Borrar ${servNames(S, j.services)} de ${money(j.total)}?${stamped ? " También se le saca el sello." : ""}`)) return
    set((s) => ({ ...s, jobs: s.jobs.filter((x) => x.id !== j.id), clients: stamped ? s.clients.map((x) => (x.id === j.clientId ? { ...x, cuts: Math.max(0, x.cuts - 1) } : x)) : s.clients }))
    toast("Borrado")
  }

  return (
    <>
      <div className="row filters">
        <Pills label="Período" value={span} options={[{ v: "hoy" as Span, t: "Hoy" }, { v: "semana" as Span, t: "7 días" }, { v: "mes" as Span, t: "4 semanas" }]} onChange={setSpan} />
        <Pills label="Local" value={branch} options={[{ v: "all", t: "Los tres" }, ...BRANCHES.map((b) => ({ v: b.id, t: b.name }))]} onChange={setBranch} />
      </div>
      <section className="big-n" aria-live="polite">
        <p>{span === "hoy" ? "Hoy entraron" : span === "semana" ? "En los últimos 7 días entraron" : "En las últimas 4 semanas entraron"}</p>
        <h1>{money(sum(jobs))}</h1>
        <p>
          {jobs.length} {jobs.length === 1 ? "trabajo" : "trabajos"}
          {span === "hoy" ? ` y ${left === 1 ? "queda 1 turno" : `quedan ${left} turnos`}` : ""}.{" "}
          {gifts.length ? `La tarjeta descontó ${money(gifts.reduce((s, j) => s + j.off, 0))} en ${gifts.length} ${gifts.length === 1 ? "corte" : "cortes"}.` : ""}
        </p>
      </section>
      <div className="cols">
        <section>
          <h2>Por peluquero</h2>
          <ul className="bars">{team.map((b) => <li key={b.id}><div><b>{b.name}</b><small>{b.n} {b.n === 1 ? "trabajo" : "trabajos"}</small><em>{money(b.total)}</em></div><i style={{ width: `${(b.total / max) * 100}%` }} /></li>)}</ul>
        </section>
        <section>
          <h2>Cómo pagaron</h2>
          <ul className="list plain">{PAYS.map((p) => <li key={p}><b>{p}</b><em>{money(sum(jobs.filter((j) => j.pay === p)))}</em></li>)}</ul>
          <h2>Últimos 7 días</h2>
          <div className="week">{week.map((w) => <div key={w.d} title={`${longDay(w.d)}: ${money(w.total)}`}><span><i style={{ height: `${(w.total / wmax) * 100}%` }} className={w.d === t ? "on" : ""} /></span><small>{dayLabel(w.d)}</small><em>{w.total ? `${Math.round(w.total / 1000)}k` : "-"}</em></div>)}</div>
        </section>
      </div>
      <section>
        <div className="row between"><h2>Últimos trabajos</h2><button className="btn sm ghost" onClick={csv}><FileSpreadsheet aria-hidden /> Bajar a Excel</button></div>
        {last.length ? (
          <ul className="list plain">
            {last.slice(0, 12).map((j) => (
              <li key={j.id}>
                <b className="t">{j.date === t ? hhmm(j.time) : `${toDate(j.date).getDate()}/${toDate(j.date).getMonth() + 1}`}</b>
                <span><b>{servNames(S, j.services)}</b><small>{barberName(S, j.barber)} a {j.name === "Sin tarjeta" ? "cliente sin tarjeta" : j.name}, {j.pay.toLowerCase()}</small></span>
                <em>{j.total ? money(j.total) : "Gratis"}</em>
                <button className="icon" aria-label={`Borrar ${servNames(S, j.services)} de ${money(j.total)}`} onClick={() => remove(j)}><Trash2 /></button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Todavía no hay trabajos anotados.</p>
        )}
      </section>
    </>
  )
}

/* ---------- Ajustes ---------- */
const HOURS = Array.from({ length: 33 }, (_, i) => 360 + i * 30)

function Hour({ label, v, min = 0, max = 1440, onChange }: { label: string; v: number; min?: number; max?: number; onChange: (v: number) => void }) {
  return (
    <label>{label}<select value={v} onChange={(e) => onChange(Number(e.target.value))}>{HOURS.filter((h) => h === v || (h > min && h < max)).map((h) => <option key={h} value={h}>{hhmm(h)}</option>)}</select></label>
  )
}

function Config() {
  const { S, set, toast, reset } = usePs()
  const [branch, setBranch] = useState(BRANCHES[0].id)
  const [name, setName] = useState("")
  const [pin, setPin] = useState("")
  const sc = S.sched[branch]
  const patch = (p: Partial<typeof sc>) => set((s) => ({ ...s, sched: { ...s.sched, [branch]: { ...s.sched[branch], ...p } } }))
  const openDay = Array.from({ length: 7 }, (_, i) => addDays(today(), i)).find((d) => sc.days[toDate(d).getDay()])
  const n = openDay ? slotsFor(sc, openDay).length : 0
  const team = S.barbers.filter((b) => b.branch === branch)
  return (
    <>
      <h1>Ajustes</h1>
      <p className="soft">Todo se guarda solo.</p>
      <section className="panel">
        <h2>Precios</h2>
        <div className="fields two">
          {S.services.map((s) => (
            <label key={s.id}>{s.name}<input inputMode="numeric" placeholder="Se pone al cobrar" value={s.price ? s.price.toLocaleString("es-AR") : ""} onChange={(e) => { const v = Number(digits(e.target.value).slice(0, 8)); set((x) => ({ ...x, services: x.services.map((y) => (y.id === s.id ? { ...y, price: v || null } : y)) })) }} /></label>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Horarios y equipo</h2>
        <Pills label="Local" value={branch} options={BRANCHES.map((b) => ({ v: b.id, t: b.name }))} onChange={setBranch} />
        <h3>Días que abre</h3>
        <div className="pills" role="group" aria-label="Días que abre">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <button key={d} className={cx("pill", sc.days[d] && "on")} aria-pressed={sc.days[d]} onClick={() => patch({ days: sc.days.map((x, i) => (i === d ? !x : x)) })}>{["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][d]}</button>)}
        </div>
        <div className="fields two">
          <Hour label="Abre" v={sc.from} max={sc.pause ? sc.pf : sc.to} onChange={(from) => patch({ from })} />
          <Hour label="Cierra" v={sc.to} min={sc.pause ? sc.pt : sc.from} onChange={(to) => patch({ to })} />
        </div>
        <label className="switch"><input type="checkbox" checked={sc.pause} onChange={(e) => patch({ pause: e.target.checked, ...(e.target.checked && (sc.pf <= sc.from || sc.pt >= sc.to) ? { from: 540, pf: 780, pt: 960, to: 1200 } : {}) })} /><i aria-hidden />Cierra al mediodía</label>
        {sc.pause && (
          <div className="fields two in">
            <Hour label="Desde" v={sc.pf} min={sc.from} max={sc.pt} onChange={(pf) => patch({ pf })} />
            <Hour label="Hasta" v={sc.pt} min={sc.pf} max={sc.to} onChange={(pt) => patch({ pt })} />
          </div>
        )}
        <h3>Un turno cada</h3>
        <Pills label="Duración" value={sc.step} options={[20, 30, 40, 45, 60].map((v) => ({ v, t: `${v} min` }))} onChange={(step) => patch({ step })} />
        <p className="soft">Son {n} turnos por día para cada peluquero.</p>
        <h3>Equipo en {branchById(branch).name}</h3>
        <ul className="list plain">
          {team.map((b) => (
            <li key={b.id}>
              <span><b>{b.name}</b><small>PIN {b.pin}</small></span>
              <button
                className="icon"
                aria-label={`Sacar a ${b.name}`}
                onClick={() => {
                  if (S.bookings.some((x) => x.barber === b.id && !isPast(x.date, x.time))) return toast(`${b.name} tiene turnos pendientes: pasalos o cancelalos primero`)
                  if (window.confirm(`¿Sacar a ${b.name} del equipo?`)) set((s) => ({ ...s, barbers: s.barbers.filter((x) => x.id !== b.id) }))
                }}
              >
                <Trash2 />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="fields two"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim().length < 2 || pin.length !== 4) return
            set((s) => ({ ...s, barbers: [...s.barbers, { id: uid(), name: name.trim(), branch, pin }] }))
            toast(`${name.trim()} ya puede entrar con su PIN`)
            setName("")
            setPin("")
          }}
        >
          <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>PIN de 4 números<input value={pin} inputMode="numeric" onChange={(e) => setPin(digits(e.target.value).slice(0, 4))} /></label>
          <button className="btn" disabled={name.trim().length < 2 || pin.length !== 4}><Plus aria-hidden /> Sumar al equipo</button>
        </form>
      </section>
      <button className="btn ghost" onClick={() => window.confirm("¿Volver la demo al inicio? Se borra lo que cargaste.") && reset()}><RotateCcw aria-hidden /> Reiniciar demo</button>
    </>
  )
}
