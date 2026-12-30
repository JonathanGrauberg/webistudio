"use client"

import type { ReactNode } from "react"
import { TRAIN_DATES } from "@/lib/arkos/data"
import { absStreaks, missingAtt, oweOf } from "@/lib/arkos/club"
import { PLAYERS } from "@/lib/arkos/data"
import { Bell } from "./icons"
import { useArkos } from "./store"
import { Bar, Reveal, cx, delay } from "./ui"

/** Pesos por jugador con la deuda ya actualizada por los pagos de la sesión. */
export function useOwe() {
  const { S } = useArkos()
  return (p: Parameters<typeof oweOf>[1]) => oweOf(S, p)
}

/** Foto de perfil del jugador; si no cargó ninguna, sus iniciales. */
export function Avatar({ p, className }: { p: { id: string; name: string }; className?: string }) {
  const { S } = useArkos()
  const src = S.fotos[p.id]
  const ini = p.name.split(" ").map((x) => x[0]).slice(0, 2).join("")
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" className={cx("avatar cut cut-s object-cover", className)} /> : <span className={cx("avatar cut cut-s", className)}>{ini}</span>
}

export const Kpi = ({ label, children, sub, hl, meter, d = 0, subUp }: { label: string; children: ReactNode; sub?: ReactNode; hl?: boolean; meter?: number; d?: number; subUp?: boolean }) => (
  <div className={cx("kpi cut fade-up", hl && "hl")} style={delay(d)}>
    <small>{label}</small>
    <b>{children}</b>
    {sub && <span className={subUp ? "up" : undefined}>{sub}</span>}
    {meter != null && <Bar pct={meter} h={6} className="mt-1" />}
  </div>
)

export const Card = ({ title, sub, children, d = 0, className }: { title: string; sub?: ReactNode; children: ReactNode; d?: number; className?: string }) => (
  <Reveal className={cx("card cut", className)} d={d}>
    <div className="card-h">
      <h3>{title}</h3>
      {typeof sub === "string" ? <small>{sub}</small> : sub}
    </div>
    {children}
  </Reveal>
)

export const Grid2 = ({ children, wide }: { children: ReactNode; wide?: boolean }) => (
  <div className={cx("grid gap-3", wide ? "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : "lg:grid-cols-2")}>{children}</div>
)

/** Alertas del entrenador/coordinación: asistencia sin cargar y 3 faltas seguidas. */
export function Alerts({ cats }: { cats: number[] }) {
  const { S, set, go, toast } = useArkos()
  const miss = missingAtt(S, cats)
  const streaks = absStreaks(S, cats)
  const open = (cat: number, date: string) => {
    set((s) => ({ ...s, attCat: cat, attDate: date }))
    go("#/panel/asistencia")
  }
  const altas = S.lesiones.flatMap((l) => {
    const p = PLAYERS.find((x) => x.id === l.pid)
    return l.alta && !l.visto && p && cats.includes(p.cat) ? [{ l, p }] : []
  })
  if (!miss.length && !streaks.length && !altas.length) return null
  return (
    <div className="grid gap-1.5">
      {altas.map(({ l, p }) => (
        <div key={l.id} className="alert ok cut cut-s">
          <Bell size={16} />
          <span>
            <b>Alta médica: {p.name}</b> puede volver a entrenar (alta del {l.alta}) · Cat. {p.cat}
          </span>
          <button className="btn sm cut" onClick={() => set((s) => ({ ...s, lesiones: s.lesiones.map((x) => (x.id === l.id ? { ...x, visto: true } : x)) }))}>
            Visto
          </button>
        </div>
      ))}
      {miss.map((m) => (
        <div key={m.cat + m.date} className="alert warn cut cut-s">
          <Bell size={16} />
          <span>
            <b>Falta cargar la asistencia</b> del {m.date} · Cat. {m.cat}
          </span>
          <button className="btn sm cut" onClick={() => (S.role === "coach" || S.role === "admin" ? open(m.cat, m.date) : toast("Recordatorio al entrenador de la Cat. " + m.cat + " listo (demo)"))}>
            {S.role === "coach" || S.role === "admin" ? "Completar" : "Recordar"}
          </button>
        </div>
      ))}
      {streaks.map(({ p, n }) => (
        <div key={p.id} className="alert bad cut cut-s">
          <Bell size={16} />
          <span>
            <b>{p.name}</b> faltó a los últimos {n} entrenamientos seguidos · Cat. {p.cat}
          </span>
          <button className="btn sm cut" onClick={() => toast("Aviso a " + p.tutor + " listo para enviar (demo)")}>
            Avisar a la familia
          </button>
        </div>
      ))}
    </div>
  )
}

export const TODAY = TRAIN_DATES[0]
