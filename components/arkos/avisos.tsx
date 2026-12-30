"use client"

/* Morosidad y avisos: notificaciones, recordatorios, convocados con deuda y bloqueo de la familia. */

import { useState } from "react"
import { ME, PLAYERS, money, type Player } from "@/lib/arkos/data"
import { COACHES, NAV, bloqueado, deudaOf, diaHoy, notificaciones, oweOf, cuotaJug, type DemoState } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { Bell, Check, Lock, MessageCircle } from "./icons"
import { useArkos } from "./store"
import { Avatar, Card } from "./parts"
import { Title, cx } from "./ui"

const antiguedad = (S: DemoState, p: Player) => {
  const o = oweOf(S, p), d = diaHoy(S)
  if (o >= 2) return `Debe ${o} meses`
  return d > 16 ? `${d - 16} días de demora desde el 16` : "Cuota del mes sin pagar"
}

/* ---------- Notificaciones (la campanita) ---------- */
export function PanelAvisos() {
  const { S, set, go } = useArkos()
  const list = notificaciones(S, S.role!)
  const leida = (id: string) => S.leidas.includes(id)
  const marcar = (ids: string[]) => set((s) => ({ ...s, leidas: [...new Set([...s.leidas, ...ids])] }))
  const orden = [...list].sort((a, b) => Number(leida(a.id)) - Number(leida(b.id)))
  const nuevas = list.filter((n) => !leida(n.id)).length
  return (
    <>
      <Title t="Notificaciones" p={nuevas ? `${nuevas} sin leer` : "Estás al día"} right={nuevas ? <button className="btn ghost cut" onClick={() => marcar(list.map((n) => n.id))}><Check size={15} /> Marcar todas como leídas</button> : undefined} />
      <div className="grid gap-1.5">
        {orden.map((n) => (
          <div key={n.id} className={cx("lrow cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]!", leida(n.id) ? "aviso-leido" : "aviso-nuevo")}>
            <span className="avatar cut cut-s"><Bell size={15} /></span>
            <span><b>{n.titulo}</b><small className="whitespace-normal!">{n.detalle}</small></span>
            <span className="acciones flex flex-wrap justify-end gap-1.5">
              {!leida(n.id) && <button className="btn ghost sm cut" onClick={() => marcar([n.id])}>Marcar leída</button>}
              <button className="btn sm cut" onClick={() => { marcar([n.id]); go(n.href) }}>{n.accion}</button>
            </span>
          </div>
        ))}
        {!orden.length && <p className="mut m-0">No hay notificaciones.</p>}
      </div>
    </>
  )
}

/* ---------- Campanita con panel desplegable ---------- */
export function Campana() {
  const { S, set, go } = useArkos()
  const [open, setOpen] = useState(false)
  const list = notificaciones(S, S.role!)
  if (!NAV[S.role!].some(([k]) => k === "avisos")) return null
  const leida = (id: string) => S.leidas.includes(id)
  const nuevas = list.filter((n) => !leida(n.id)).length
  const marcar = (ids: string[]) => set((s) => ({ ...s, leidas: [...new Set([...s.leidas, ...ids])] }))
  const abrir = (id: string, href: string) => { marcar([id]); setOpen(false); go(href) }
  return (
    <div onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" className="campana" aria-label={`Notificaciones: ${nuevas} sin leer`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Bell size={20} />
        {nuevas > 0 && <span className="globo">{nuevas}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="pop" role="dialog" aria-label="Notificaciones">
            <div className="flex items-center justify-between gap-3 border-b border-(--line) px-4 py-3">
              <b className="d text-lg tracking-[.06em] uppercase">Notificaciones</b>
              {nuevas > 0 && <button className="text-xs text-(--red) underline" onClick={() => marcar(list.map((n) => n.id))}>Marcar todas como leídas</button>}
            </div>
            <div className="overflow-auto">
              {[...list].sort((a, b) => Number(leida(a.id)) - Number(leida(b.id))).map((n) => (
                <button key={n.id} className={cx("pop-item", !leida(n.id) && "nuevo")} onClick={() => abrir(n.id, n.href)}>
                  <span className="pop-ico"><Bell size={15} /></span>
                  <span><b>{n.titulo}</b><small>{n.detalle}</small><em>{n.accion}</em></span>
                  <i aria-hidden />
                </button>
              ))}
              {!list.length && <p className="mut m-0 p-4 text-sm">No hay notificaciones.</p>}
            </div>
            <button className="border-t border-(--line) py-3 text-center text-sm font-semibold hover:bg-(--s2)" onClick={() => { setOpen(false); go("#/panel/avisos") }}>Ver todas</button>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------- Convocados que deben ---------- */
export function convocadosConDeuda(S: DemoState) {
  return PLAYERS.flatMap((p) => {
    const ficha = S.fichas.find((f) => f.conv.includes(p.id))
    return ficha && oweOf(S, p) > 0 ? [{ p, ficha, coach: COACHES.find((c) => c.cats.includes(p.cat))?.name ?? "Sin asignar" }] : []
  })
}
export function ConvocadosDeuda() {
  const { S, setModal } = useArkos()
  const [ver, setVer] = useState(false)
  const list = convocadosConDeuda(S).sort((a, b) => oweOf(S, b.p) - oweOf(S, a.p))
  const deben = PLAYERS.filter((p) => oweOf(S, p) > 0).length
  const bloq = PLAYERS.filter((p) => oweOf(S, p) >= 2).length
  return (
    <Card title={`${list.length} jugadores convocados con deuda`} sub={`${deben} adeudan en total · ${bloq} bloqueados por 2 meses o más`}>
      <button className="btn cut justify-self-start" aria-expanded={ver} onClick={() => setVer(!ver)}>{ver ? "Ocultar lista" : "Ver lista"}</button>
      {ver && (
        <div className="grid max-h-[420px] gap-1 overflow-auto">
          {list.map(({ p, ficha, coach }) => (
            <button key={p.id} className="lrow click cut cut-s grid-cols-[auto_minmax(0,1fr)_auto]! text-left" onClick={() => setModal({ kind: "ficha", id: p.id })}>
              <Avatar p={p} />
              <span><b>{p.name}</b><small className="whitespace-normal!">Cat. {p.cat} · {coach} · vs {ficha.rival} ({ficha.day})</small></span>
              <span className={cx("chip cut cut-s", oweOf(S, p) >= 2 ? "bad" : "warn")}>{antiguedad(S, p)}</span>
            </button>
          ))}
        </div>
      )}
    </Card>
  )
}

/* ---------- Recordatorios de los días 8 y 10 ---------- */
export function Recordatorios() {
  const { S, set } = useArkos()
  const [dia, setDia] = useState<8 | 10>(diaHoy(S) >= 10 ? 10 : 8)
  const deudores = PLAYERS.filter((p) => oweOf(S, p) > 0)
  const texto = (socio: string) => dia === 8
    ? `Hola ${socio}, queríamos recordarte que tenés pendiente la cuota del mes de diciembre. Recordá mandarnos el comprobante a la casilla ${S.cfg.mail}.`
    : `Hola ${socio}, recordá que hasta el día 10 la cuota mantiene su valor; después tiene un pequeño recargo. Aprovechá a estar al día abonando hoy y mandanos el comprobante a ${S.cfg.mail}.`
  // En la demo los teléfonos son inventados: WhatsApp se abre sin número para no escribirle a un desconocido.
  const wa = (p: Player) => `https://wa.me/${CONFIG.DEMO ? "" : "549" + p.phone.replace(/\D/g, "")}?text=${encodeURIComponent(texto(p.tutor))}`
  return (
    <Card title="Recordatorios de cuota" sub={`${deudores.length} con cuota pendiente`}>
      <div className="dates flex flex-wrap items-center gap-1.5">
        {([8, 10] as const).map((d) => <button key={d} className={cx("cut cut-s", dia === d && "on")} onClick={() => setDia(d)}>Mensaje del día {d}</button>)}
        {CONFIG.DEMO && (
          <label className="mut ml-auto flex items-center gap-2 text-[13px]">
            Demo · ver como si fuera el día
            <input className="inp cut cut-s w-20" type="number" min={1} max={31} value={diaHoy(S)} onChange={(e) => set((s) => ({ ...s, dia: Math.min(31, Math.max(1, +e.target.value || 1)) }))} />
          </label>
        )}
      </div>
      <p className="m-0 bg-(--s2) p-3.5 text-sm">{texto("[socio]")}</p>
      <p className="mut m-0 text-xs">WhatsApp abre el mensaje ya escrito y lo envía la secretaría. El envío automático de mails se activa en producción.</p>
      <div className="grid max-h-[320px] gap-1 overflow-auto">
        {deudores.map((p) => (
          <div key={p.id} className="lrow cut cut-s grid-cols-[minmax(0,1fr)_auto]!">
            <span><b>{p.name}</b><small>Tutor/a {p.tutor} · {antiguedad(S, p)}</small></span>
            <span className="flex gap-1.5">
              <a className="btn sm cut" href={wa(p)} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} /> WhatsApp</a>
              <a className="btn ghost sm cut" href={`mailto:?subject=${encodeURIComponent("Cuota de diciembre · " + CONFIG.CLUB)}&body=${encodeURIComponent(texto(p.tutor))}`}>Mail</a>
            </span>
          </div>
        ))}
      </div>
    </Card>
  )
}

/* ---------- Familia bloqueada por mora ---------- */
export function BloqueoFamilia({ salir }: { salir: () => void }) {
  const { S, set } = useArkos()
  if (!bloqueado(S, ME)) return null
  const monto = S.simMora && oweOf(S, ME) < 2 ? 2 * cuotaJug(S, ME) : deudaOf(S, ME)
  return (
    <div className="ov center">
      <div className="dialog cut" role="alertdialog" aria-modal aria-label="Cuenta bloqueada">
        <span className="chip bad cut cut-s w-fit"><Lock size={12} /> Acceso pausado</span>
        <h3>Hola, {ME.name.split(" ")[0]}</h3>
        <p className="m-0">Por el momento no podés acceder a tu panel porque se registra una mora de 2 meses o más.</p>
        <p className="d m-0 text-3xl font-black">{money(monto)}</p>
        <p className="mut m-0 text-sm">Si ya abonaste, comunicate con la administración o mandanos el comprobante a <b className="text-(--fg)">{S.cfg.mail}</b>.</p>
        <div className="flex flex-wrap gap-2">
          <a className="btn red cut" href={`https://wa.me/549${CONFIG.WHATSAPP.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="btn ghost cut" href={`mailto:${S.cfg.mail}`}>Enviar mail</a>
          <button className="btn ghost cut" onClick={salir}>Salir</button>
        </div>
        {CONFIG.DEMO && S.simMora && <button className="mut justify-self-start text-xs underline" onClick={() => set((s) => ({ ...s, simMora: false }))}>Demo · quitar la simulación</button>}
      </div>
    </div>
  )
}
