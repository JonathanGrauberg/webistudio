"use client"

import { useState } from "react"
import { CalendarDays, Check, Home, LogOut, MessageCircle, Plus, RotateCcw, Search, Settings, Trash2, Users, Wallet } from "lucide-react"
import { addDays, cardCode, dayLabel, digits, hhmm, longDay, money, nowMin, toDate, today, uid } from "@/lib/punto/data"
import { CURLS, PAYS, dur, hoursOf, servOf, slots, stamps, type Booking, type Client, type Pay, type State } from "@/lib/rulos/data"
import { Pills, Sheet, cx } from "@/components/punto/ui"
import { ClubCard, Days, wa } from "./public"
import { useRc } from "./store"

const NAV = [["hoy", "Hoy", Home], ["agenda", "Agenda", CalendarDays], ["clientas", "Clientas", Users], ["caja", "Caja", Wallet], ["ajustes", "Ajustes", Settings]] as const
const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
const HOUR = 84
const waNum = (p: string) => (p.length === 10 ? "549" + p : p.length > 11 ? p : "")
const clientOf = (S: State, b: Booking) => S.clients.find((c) => c.id === b.clientId)
const curlOf = (S: State, b: Booking) => b.curl || clientOf(S, b)?.curl
const byTime = (a: Booking, b: Booking) => a.date.localeCompare(b.date) || a.time - b.time
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const remind = (S: State, b: Booking) =>
  wa(
    waNum(b.phone || clientOf(S, b)?.phone || ""),
    `Hola ${b.name.split(" ")[0]}! Te recuerdo tu turno en Rulos con Estilo: ${longDay(b.date)} a las ${hhmm(b.time)}, ${servOf(S, b.service).name}. Te espero en Soler 1075, planta alta. ¿Me confirmás?`,
  )

export function Panel({ page }: { page: string }) {
  const { set, go, toast } = useRc()
  const pg = NAV.some((n) => n[0] === page) ? page : "hoy"
  return (
    <div className="pan">
      <header className="pan-top">
        <a href="#/panel" className="logo"><b>Rulos <i>con estilo</i></b></a>
        <button className="icon" aria-label="Salir" onClick={() => { go("#/"); set((s) => ({ ...s, logged: false })); toast("Sesión cerrada") }}><LogOut /></button>
      </header>
      <nav className="pan-nav" aria-label="Panel">
        {NAV.map(([k, l, I]) => <a key={k} href={`#/panel/${k}`} className={pg === k ? "on" : ""} aria-current={pg === k ? "page" : undefined}><I aria-hidden /><span>{l}</span></a>)}
      </nav>
      <main className="pan-in" key={pg}>{pg === "agenda" ? <Agenda /> : pg === "clientas" ? <Clients /> : pg === "caja" ? <Cash /> : pg === "ajustes" ? <Config /> : <Today />}</main>
    </div>
  )
}

function Row({ b, onClick }: { b: Booking; onClick: () => void }) {
  const { S } = useRc()
  const curl = curlOf(S, b)
  return (
    <button className="li" onClick={onClick}>
      <time>{hhmm(b.time)}</time>
      <span><b>{b.name}{b.isNew && <em>Nuevo</em>}</b><small>{servOf(S, b.service).name}</small></span>
      {curl && <i className="tag">{curl}</i>}
    </button>
  )
}

function Today() {
  const { S } = useRc()
  const [open, setOpen] = useState<string | null>(null)
  // Se guarda el turno entero: al cobrarlo sale de la agenda, pero la hoja sigue abierta
  const [pay, setPay] = useState<Booking | null>(null)
  const list = S.bookings.filter((b) => b.date >= today()).sort(byTime)
  const day = list[0]?.date
  const now = list.filter((b) => b.date === day)
  const next = now[0]
  const c = next && clientOf(S, next)
  const after = list.find((b) => b.date > today())?.date
  const coming = list.filter((b) => b.date === after)
  const made = S.jobs.filter((j) => j.date === today())
  const fresh = list.filter((b) => b.isNew)
  const cur = S.bookings.find((b) => b.id === open)
  const curl = next && curlOf(S, next)
  return (
    <>
      <h1>{cap(longDay(today()))}</h1>
      {made.length > 0 && <p className="big">Hoy van {made.length} {made.length === 1 ? "servicio" : "servicios"} y {money(made.reduce((a, j) => a + j.total, 0))}.</p>}
      {fresh.length > 0 && <a className="news" href="#/panel/agenda">{fresh.length === 1 ? `${fresh[0].name} reservó para el ${longDay(fresh[0].date)} a las ${hhmm(fresh[0].time)}.` : `Entraron ${fresh.length} turnos nuevos por la web.`}</a>}
      {next ? (
        <section className="nextc">
          <p>{day === today() ? (next.time <= nowMin() ? "Ahora" : "La próxima") : `La próxima, el ${longDay(day)}`}, a las {hhmm(next.time)}</p>
          <h2>{next.name}</h2>
          <p>{servOf(S, next.service).name}, {dur(next.min)}</p>
          <ul>
            {curl && <li>Rulo {curl}</li>}
            <li>{c?.visits ? `${c.visits} ${c.visits === 1 ? "visita" : "visitas"}` : "Primera vez"}</li>
            {c?.formula && <li>{c.formula}</li>}
            {(next.note || c?.note) && <li>{next.note || c?.note}</li>}
          </ul>
          <div className="row">
            {day === today() && <button className="b" onClick={() => setPay(next)}><Check aria-hidden /> Listo, cobrar</button>}
            <button className="b line" onClick={() => setOpen(next.id)}>Ver turno</button>
          </div>
        </section>
      ) : (
        <p className="empty">No hay turnos cargados. Podés sumar uno desde la agenda.</p>
      )}
      {now.length > 1 && <section><h2>Después</h2><div className="list">{now.slice(1).map((b) => <Row key={b.id} b={b} onClick={() => setOpen(b.id)} />)}</div></section>}
      {coming.length > 0 && (
        <section>
          <h2>Recordales el turno</h2>
          <p>{cap(longDay(after!))}. Tocás y se abre WhatsApp con el mensaje escrito.</p>
          <div className="list">
            {coming.map((b) => (
              <a key={b.id} className="li" href={remind(S, b)} target="_blank" rel="noopener noreferrer">
                <time>{hhmm(b.time)}</time><span><b>{b.name}</b><small>{servOf(S, b.service).name}</small></span><MessageCircle aria-hidden />
              </a>
            ))}
          </div>
        </section>
      )}
      {cur && <BookingSheet b={cur} onClose={() => setOpen(null)} onPay={cur.date === today() ? () => { setOpen(null); setPay(cur) } : undefined} />}
      {pay && <PaySheet b={pay} onClose={() => setPay(null)} />}
    </>
  )
}

function PaySheet({ b, onClose }: { b: Booking; onClose: () => void }) {
  const { S, set, toast } = useRc()
  const s = servOf(S, b.service)
  const [pay, setPay] = useState<Pay>("Transferencia")
  const [price, setPrice] = useState(String(s.price))
  const [saved, setSaved] = useState<Client | null>(null)
  const base = Number(digits(price))
  const total = pay === "Efectivo" && s.cash ? base * 0.9 : base
  if (saved) {
    const first = saved.name.split(" ")[0]
    const link = `${location.origin}${location.pathname}#/c/${cardCode({ name: saved.name, cuts: saved.visits })}`
    return (
      <Sheet title="Cobrado" onClose={onClose}>
        <p>{first} sumó una visita al club.</p>
        <ClubCard name={saved.name} visits={saved.visits} pop />
        <a className="b wa" target="_blank" rel="noopener noreferrer" href={wa(waNum(saved.phone), `Hola ${first}! Gracias por venir. Tu Club de Rulos: ${stamps(saved.visits, S.club.goal)} de ${S.club.goal} visitas.\n${link}`)}><MessageCircle aria-hidden /> Mandarle su tarjeta</a>
        <button className="b line" onClick={onClose}>Listo</button>
      </Sheet>
    )
  }
  const charge = () => {
    const old = clientOf(S, b)
    const c: Client = old
      ? { ...old, visits: old.visits + 1, curl: b.curl || old.curl }
      : { id: uid(), name: b.name, phone: b.phone, curl: b.curl ?? "", formula: "", note: b.note ?? "", visits: 1 }
    set((x) => ({
      ...x,
      clients: old ? x.clients.map((y) => (y.id === c.id ? c : y)) : [c, ...x.clients],
      bookings: x.bookings.filter((y) => y.id !== b.id),
      jobs: [...x.jobs, { id: uid(), date: today(), service: s.id, clientId: c.id, name: c.name, total, pay }],
    }))
    toast(`Cobraste ${money(total)}`)
    setSaved(c)
  }
  return (
    <Sheet title={`Cobrar a ${b.name.split(" ")[0]}`} onClose={onClose}>
      <label className="lab">{s.name}{s.from && ", el precio final lo ponés vos"}<input value={base.toLocaleString("es-AR")} inputMode="numeric" onChange={(e) => setPrice(digits(e.target.value))} /></label>
      <Pills label="Forma de pago" value={pay} onChange={setPay} options={PAYS.map((p) => ({ v: p, t: p }))} />
      {pay === "Efectivo" && s.cash && <p className="cash">Ya tiene el 10% de descuento por efectivo.</p>}
      <button className="b" disabled={!base} onClick={charge}>Cobrar {money(total)}</button>
    </Sheet>
  )
}

function BookingSheet({ b, onClose, onPay }: { b: Booking; onClose: () => void; onPay?: () => void }) {
  const { S, set, toast } = useRc()
  const [move, setMove] = useState(false)
  const [date, setDate] = useState(b.date)
  const times = slots(S, date, b.min, b.id)
  const curl = curlOf(S, b)
  const note = b.note || clientOf(S, b)?.note
  const moveTo = (t: number) => {
    set((x) => ({ ...x, bookings: x.bookings.map((y) => (y.id === b.id ? { ...y, date, time: t } : y)) }))
    toast("Turno cambiado")
    onClose()
  }
  const cancel = () => {
    set((x) => ({ ...x, bookings: x.bookings.filter((y) => y.id !== b.id) }))
    toast("Turno cancelado")
    onClose()
  }
  return (
    <Sheet title={b.name} onClose={onClose}>
      <p><b>{cap(longDay(b.date))}, {hhmm(b.time)} a {hhmm(b.time + b.min)}</b><br />{servOf(S, b.service).name}</p>
      {(curl || note) && <p className="info">{curl && `Rulo ${curl}. `}{note}</p>}
      {move ? (
        <>
          <Days value={date} onChange={setDate} off={(d) => !slots(S, d, b.min, b.id).length} />
          <Pills label="Hora nueva" value={null as number | null} options={times.map((t) => ({ v: t, t: hhmm(t) }))} onChange={moveTo} />
        </>
      ) : (
        <>
          {onPay && <button className="b" onClick={onPay}><Check aria-hidden /> Listo, cobrar</button>}
          <a className="b wa" href={remind(S, b)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> Recordar por WhatsApp</a>
          <div className="row">
            <button className="b line" onClick={() => setMove(true)}>Cambiar día u hora</button>
            <button className="b line" onClick={cancel}><Trash2 aria-hidden /> Cancelar turno</button>
          </div>
        </>
      )}
    </Sheet>
  )
}

function NewBooking({ date, onClose }: { date: string; onClose: () => void }) {
  const { S, set, toast } = useRc()
  const [serv, setServ] = useState("mant")
  const [name, setName] = useState("")
  const [time, setTime] = useState<number | null>(null)
  const s = servOf(S, serv)
  const times = slots(S, date, s.min)
  const c = S.clients.find((x) => x.name.toLowerCase() === name.trim().toLowerCase())
  const save = () => {
    set((x) => ({ ...x, bookings: [...x.bookings, { id: uid(), date, time: time!, min: s.min, service: serv, name: c?.name ?? name.trim(), phone: c?.phone ?? "", clientId: c?.id, curl: c?.curl }] }))
    toast("Turno guardado")
    onClose()
  }
  return (
    <Sheet title={`Turno, ${longDay(date)}`} onClose={onClose}>
      <label className="lab">Clienta<input list="rc-cl" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <datalist id="rc-cl">{S.clients.map((x) => <option key={x.id} value={x.name} />)}</datalist>
      <label className="lab">Servicio<select value={serv} onChange={(e) => { setServ(e.target.value); setTime(null) }}>{S.services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      {times.length ? <Pills label="Hora" value={time} onChange={setTime} options={times.map((t) => ({ v: t, t: hhmm(t) }))} /> : <p>Ese día ya no entra un servicio de {dur(s.min)}.</p>}
      <button className="b" disabled={name.trim().length < 2 || time === null} onClick={save}>Guardar turno</button>
    </Sheet>
  )
}

function Agenda() {
  const { S, set } = useRc()
  // Abre en el primer turno nuevo o, si no hay, en el próximo día con trabajo
  const [date, setDate] = useState(() => {
    const up = S.bookings.filter((b) => b.date >= today()).sort(byTime)
    return (up.find((b) => b.isNew) ?? up[0])?.date ?? today()
  })
  const [open, setOpen] = useState<string | null>(null)
  const [pay, setPay] = useState<Booking | null>(null)
  const [add, setAdd] = useState(false)
  const h = hoursOf(S, date)
  const list = S.bookings.filter((b) => b.date === date).sort(byTime)
  const cur = S.bookings.find((b) => b.id === open)
  const show = (b: Booking) => {
    setOpen(b.id)
    if (b.isNew) set((x) => ({ ...x, bookings: x.bookings.map((y) => (y.id === b.id ? { ...y, isNew: false } : y)) }))
  }
  const from = Math.min(h?.[0] ?? 1440, ...list.map((b) => b.time))
  const to = Math.max(h?.[1] ?? 0, ...list.map((b) => b.time + b.min))
  const y = (m: number) => ((m - from) / 60) * HOUR
  const label = dayLabel(date)
  return (
    <>
      <div className="head">
        <h1>{label === "Hoy" || label === "Mañana" ? label : cap(longDay(date))}</h1>
        {h && <button className="b sm" onClick={() => setAdd(true)}><Plus aria-hidden /> Turno</button>}
      </div>
      <Days value={date} onChange={setDate} off={(d) => !hoursOf(S, d) && !S.bookings.some((b) => b.date === d)} />
      {h || list.length ? (
        <div className="tl" style={{ height: y(to) }}>
          {Array.from({ length: 24 }, (_, i) => i * 60).filter((m) => m >= from && m < to).map((m) => <span key={m} style={{ top: y(m) }}>{hhmm(m)}</span>)}
          {list.map((b) => (
            <button key={b.id} className={cx("blk", b.isNew && "new", b.min < 60 && "short")} style={{ top: y(b.time) + 2, height: (b.min / 60) * HOUR - 4 }} onClick={() => show(b)}>
              <b>{b.name}{curlOf(S, b) && <i className="tag">{curlOf(S, b)}</i>}</b>
              <small>{hhmm(b.time)} a {hhmm(b.time + b.min)}, {servOf(S, b.service).name}</small>
            </button>
          ))}
        </div>
      ) : (
        <p className="empty">Ese día está cerrado.</p>
      )}
      {cur && <BookingSheet b={cur} onClose={() => setOpen(null)} onPay={cur.date === today() ? () => { setOpen(null); setPay(cur) } : undefined} />}
      {pay && <PaySheet b={pay} onClose={() => setPay(null)} />}
      {add && <NewBooking date={date} onClose={() => setAdd(false)} />}
    </>
  )
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
function Clients() {
  const { S, set, toast } = useRc()
  const [q, setQ] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const list = S.clients.filter((c) => norm(c.name).includes(norm(q)) || (digits(q).length > 2 && c.phone.includes(digits(q)))).sort((a, b) => a.name.localeCompare(b.name))
  const c = S.clients.find((x) => x.id === open)
  const patch = (p: Partial<Client>) => set((s) => ({ ...s, clients: s.clients.map((x) => (x.id === open ? { ...x, ...p } : x)) }))
  const past = c ? S.jobs.filter((j) => j.clientId === c.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5) : []
  const add = () => {
    const n: Client = { id: uid(), name: q.trim() || "Clienta nueva", phone: "", curl: "", formula: "", note: "", visits: 0 }
    set((s) => ({ ...s, clients: [n, ...s.clients] }))
    setOpen(n.id)
    setQ("")
  }
  return (
    <>
      <div className="head"><h1>Clientas</h1><button className="b sm" onClick={add}><Plus aria-hidden /> Ficha</button></div>
      <label className="find"><Search aria-hidden /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o teléfono" aria-label="Buscar clienta" /></label>
      {list.length ? (
        <div className="list">
          {list.map((x) => (
            <button key={x.id} className="li" onClick={() => setOpen(x.id)}>
              <span><b>{x.name}</b><small>{x.visits} {x.visits === 1 ? "visita" : "visitas"}</small></span>
              {x.curl && <i className="tag">{x.curl}</i>}
            </button>
          ))}
        </div>
      ) : (
        <p className="empty">No hay nadie con ese nombre.</p>
      )}
      {c && (
        <Sheet title={c.name || "Sin nombre"} onClose={() => setOpen(null)}>
          <div className="lab">Tipo de rulo<Pills label="Tipo de rulo" value={c.curl} onChange={(v) => patch({ curl: v })} options={CURLS.map((x) => ({ v: x.id as string, t: x.id }))} /></div>
          <label className="lab">Fórmula de color<input value={c.formula} placeholder="Tono, volumen y tiempo" onChange={(e) => patch({ formula: e.target.value })} /></label>
          <label className="lab">Notas<textarea rows={2} value={c.note} onChange={(e) => patch({ note: e.target.value })} /></label>
          <div className="two">
            <label className="lab">Nombre<input value={c.name} onChange={(e) => patch({ name: e.target.value })} /></label>
            <label className="lab">WhatsApp<input value={c.phone} inputMode="tel" onChange={(e) => patch({ phone: digits(e.target.value) })} /></label>
          </div>
          {past.length > 0 && <div className="lab">Últimas visitas<ul className="past">{past.map((j) => <li key={j.id}><span>{servOf(S, j.service).name}</span><small>{toDate(j.date).getDate()}/{toDate(j.date).getMonth() + 1}</small></li>)}</ul></div>}
          <ClubCard name={c.name} visits={c.visits} />
          <button className="b" onClick={() => { setOpen(null); toast("Ficha guardada") }}>Guardar</button>
        </Sheet>
      )}
    </>
  )
}

const Bars = ({ title, rows }: { title: string; rows: [string, number][] }) => (
  <section>
    <h2>{title}</h2>
    <ul className="bars">{rows.map(([k, v]) => <li key={k}><span>{k}</span><b>{money(v)}</b><i style={{ width: `${(v / rows[0][1]) * 100}%` }} /></li>)}</ul>
  </section>
)
function Cash() {
  const { S } = useRc()
  const [r, setR] = useState<"hoy" | "semana" | "mes">("mes")
  const t = today()
  const from = r === "hoy" ? t : r === "semana" ? addDays(t, -((toDate(t).getDay() + 6) % 7)) : t.slice(0, 8) + "01"
  const J = S.jobs.filter((j) => j.date >= from && j.date <= t)
  const sum = J.reduce((a, j) => a + j.total, 0)
  const group = (k: (j: (typeof J)[number]) => string) => {
    const m: Record<string, number> = {}
    for (const j of J) m[k(j)] = (m[k(j)] ?? 0) + j.total
    return Object.entries(m).sort((a, b) => b[1] - a[1])
  }
  return (
    <>
      <h1>Caja</h1>
      <Pills label="Período" value={r} onChange={setR} options={[{ v: "hoy", t: "Hoy" }, { v: "semana", t: "Semana" }, { v: "mes", t: "Mes" }]} />
      <section className="nextc">
        <p>{r === "hoy" ? "Hoy entraron" : r === "semana" ? "Esta semana entraron" : "Este mes entraron"}</p>
        <h2>{money(sum)}</h2>
        <p>{J.length} {J.length === 1 ? "servicio" : "servicios"}{J.length > 0 && `, ${money(sum / J.length)} en promedio`}</p>
      </section>
      {J.length > 0 && <div className="cols"><Bars title="Lo que más dejó" rows={group((j) => servOf(S, j.service).name).slice(0, 6)} /><Bars title="Cómo te pagaron" rows={group((j) => j.pay)} /></div>}
    </>
  )
}

const HALVES = Array.from({ length: 31 }, (_, i) => 420 + i * 30)
function Config() {
  const { S, set, reset } = useRc()
  const hour = (d: number, h: [number, number] | null) => set((s) => ({ ...s, hours: s.hours.map((x, i) => (i === d ? h : x)) }))
  const club = (p: Partial<State["club"]>) => set((s) => ({ ...s, club: { ...s.club, ...p } }))
  const serv = (id: string, p: { price?: number; min?: number }) => set((s) => ({ ...s, services: s.services.map((x) => (x.id === id ? { ...x, ...p } : x)) }))
  return (
    <>
      <h1>Ajustes</h1>
      <p>Lo que cambies acá se ve al instante en tu página.</p>
      <section>
        <h2>Días y horarios</h2>
        <ul className="hs">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => {
            const h = S.hours[d]
            return (
              <li key={d}>
                <label><input type="checkbox" checked={!!h} onChange={(e) => hour(d, e.target.checked ? [540, 1080] : null)} /> {DAYS[d]}</label>
                {h ? (
                  <span>
                    <select aria-label={`${DAYS[d]}, desde`} value={h[0]} onChange={(e) => hour(d, [Number(e.target.value), Math.max(h[1], Number(e.target.value) + 30)])}>{HALVES.slice(0, -1).map((o) => <option key={o} value={o}>{hhmm(o)}</option>)}</select>{" a "}
                    <select aria-label={`${DAYS[d]}, hasta`} value={h[1]} onChange={(e) => hour(d, [Math.min(h[0], Number(e.target.value) - 30), Number(e.target.value)])}>{HALVES.slice(1).map((o) => <option key={o} value={o}>{hhmm(o)}</option>)}</select>
                  </span>
                ) : <span>Cerrado</span>}
              </li>
            )
          })}
        </ul>
      </section>
      <section>
        <h2>Seña al reservar</h2>
        <Pills label="Seña" value={S.deposit} onChange={(v) => set((s) => ({ ...s, deposit: v }))} options={[0, 20, 30, 50].map((v) => ({ v, t: v ? `${v}%` : "Sin seña" }))} />
      </section>
      <section>
        <h2>Club de Rulos</h2>
        <div className="lab">Visitas para el premio<Pills label="Visitas" value={S.club.goal} onChange={(v) => club({ goal: v })} options={[5, 6, 8, 10].map((v) => ({ v, t: v }))} /></div>
        <label className="lab">Premio<input value={S.club.prize} onChange={(e) => club({ prize: e.target.value })} /></label>
      </section>
      <section>
        <h2>Precios y duración</h2>
        <ul className="pr">
          {S.services.map((x) => (
            <li key={x.id}>
              <b>{x.name}</b>
              <label>$ <input aria-label={`Precio de ${x.name}`} inputMode="numeric" value={x.price.toLocaleString("es-AR")} onChange={(e) => serv(x.id, { price: Number(digits(e.target.value)) })} /></label>
              <select aria-label={`Duración de ${x.name}`} value={x.min} onChange={(e) => serv(x.id, { min: Number(e.target.value) })}>{Array.from({ length: 24 }, (_, i) => 15 + i * 15).map((m) => <option key={m} value={m}>{dur(m)}</option>)}</select>
            </li>
          ))}
        </ul>
      </section>
      <button className="b line" onClick={reset}><RotateCcw aria-hidden /> Volver la demo al inicio</button>
    </>
  )
}
