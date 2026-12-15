"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { hash, moneyM, type Club, type DocState, DOC_LABEL } from "@/lib/deportivo/data"

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")
export const delay = (s: number) => ({ "--dl": `${s}s` }) as CSSProperties
const A = "/demo/oxymoron-deportivo"

export function Imagotipo({ white, h = 22 }: { white?: boolean; h?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${A}/imagotipo-${white ? "blanco" : "negro"}.png`} alt="Oxymoron" style={{ height: h, width: "auto" }} className="block flex-none" />
}
export function Isotipo({ white, size = 28, className, style }: { white?: boolean; size?: number; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${A}/isotipo-${white ? "blanco" : "negro"}.png`} alt="" aria-hidden width={size} height={size} className={className} style={{ width: size, height: size, ...style }} />
}

/** Escudo de club: iniciales sobre un color propio. */
export function Crest({ club, lg }: { club: Club; lg?: boolean }) {
  const w = club.short.split(" ")
  const ini = ((w[0] || "?")[0] + (w[1]?.[0] || club.short[1] || "")).toUpperCase()
  return (
    <span className={cx("crest", lg && "lg")} style={{ background: `hsl(${club.hue} 32% 30%)` }} title={club.name}>
      {ini}
    </span>
  )
}

export function OweChip({ o }: { o: number }) {
  if (o === 0) return <span className="chip ok">Al día</span>
  if (o === 1) return <span className="chip warn">Debe 1 mes</span>
  return <span className="chip bad">Debe {o} meses</span>
}
export function DocChip({ s }: { s: DocState }) {
  return <span className={cx("chip", s === "ok" ? "ok" : s === "parcial" ? "warn" : "bad")}>{DOC_LABEL[s]}</span>
}
export function ScoreChip({ n }: { n: number }) {
  return <span className={cx("chip", n >= 75 ? "ok" : n >= 50 ? "warn" : "bad")}>{n} / 100</span>
}

export function Bar({ pct, tone, className, h }: { pct: number; tone?: "ok" | "warn" | "bad" | ""; className?: string; h?: number }) {
  return (
    <span className={cx("bar block", className)} style={h ? { height: h } : undefined}>
      <i className={tone || undefined} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </span>
  )
}

/** Cuenta desde 0 cuando entra en pantalla; si el dato cambia, sube o baja suave. */
export function CountUp({ to, format, dur = 1200 }: { to: number; format?: (n: number) => string; dur?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(0)
  const cur = useRef(0)
  const started = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const run = () => {
      started.current = true
      const from = cur.current
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / dur)
        cur.current = from + (to - from) * (1 - Math.pow(1 - t, 4))
        setV(cur.current)
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = to
      setV(to)
      return
    }
    if (started.current) {
      run()
      return () => cancelAnimationFrame(raf)
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      run()
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, dur])
  return (
    <span ref={ref} className="num">
      {format ? format(v) : Math.round(v)}
    </span>
  )
}

export function Reveal({ children, className, d = 0 }: { children: ReactNode; className?: string; d?: number }) {
  return (
    <div className={cx("reveal", className)} style={delay(d)}>
      {children}
    </div>
  )
}

export function Title({ t, p, right }: { t: string; p?: string; right?: ReactNode }) {
  return (
    <div className="ptitle page flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1>{t}</h1>
        {p && <p className="mut mt-2 mb-0">{p}</p>}
      </div>
      {right}
    </div>
  )
}

export function BarChart({ data }: { data: { m: string; e: number; c: number }[] }) {
  const W = 600, H = 240, pl = 50, pb = 30, pt = 12
  const max = Math.max(...data.map((d) => d.e)) * 1.12
  const ih = H - pb - pt
  const gw = (W - pl) / data.length
  const y = (v: number) => pt + ih - (v / max) * ih
  const last = data.length - 1
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cobranza mensual, esperado contra cobrado" className="block h-auto w-full">
        {[0, 1, 2, 3].map((i) => {
          const v = (max / 3) * i
          return (
            <g key={i}>
              <line x1={pl} x2={W} y1={y(v)} y2={y(v)} stroke="var(--line)" />
              <text x={pl - 8} y={y(v) + 4} textAnchor="end">{moneyM(v)}</text>
            </g>
          )
        })}
        {data.map((d, i) => {
          const x = pl + gw * i + gw * 0.18
          const bw = gw * 0.3
          return (
            <g key={d.m}>
              <rect className="b" style={delay(i * 0.08)} x={x} y={y(d.e)} width={bw} height={ih - (y(d.e) - pt)} rx="3" fill="var(--s3)" />
              <rect className="b" style={delay(i * 0.08 + 0.1)} x={x + bw + 3} y={y(d.c)} width={bw} height={ih - (y(d.c) - pt)} rx="3" fill={i === last ? "var(--ink)" : "var(--graph)"} />
              <text x={x + bw + 1.5} y={H - 10} textAnchor="middle" style={i === last ? { fill: "var(--fg)", fontWeight: 700 } : undefined}>{d.m.toUpperCase()}</text>
              {i === last && (
                <text x={x + bw * 1.5 + 3} y={y(d.c) - 7} textAnchor="middle" style={{ fill: "var(--fg)", fontWeight: 700 }}>
                  {Math.round((d.c / d.e) * 100)}%
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function Donut({ parts, label }: { parts: { v: number; c: string }[]; label: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(t)
  }, [])
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1
  const R = 52
  const C = 2 * Math.PI * R
  let off = 0
  return (
    <svg viewBox="0 0 140 140" role="img" aria-label="Estado de cuotas" className="donut w-full">
      <circle cx="70" cy="70" r={R} fill="none" stroke="var(--s3)" strokeWidth="18" />
      {parts.map((p, i) => {
        const len = on ? (p.v / tot) * C : 0
        const el = <circle key={i} cx="70" cy="70" r={R} fill="none" stroke={p.c} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />
        off += on ? len : 0
        return el
      })}
      <text x="70" y="70" textAnchor="middle" style={{ fill: "var(--fg)", font: "600 28px var(--d)" }}>
        {Math.round((parts[0].v / tot) * 100)}%
      </text>
      <text x="70" y="90" textAnchor="middle" style={{ fill: "var(--mut)", font: "600 9px var(--b)", letterSpacing: ".2em" }}>
        {label}
      </text>
    </svg>
  )
}

/** Marcas de cancha como motivo decorativo. */
export function Pitch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 380" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden>
      <rect x="10" y="10" width="580" height="360" rx="6" />
      <line x1="300" y1="10" x2="300" y2="370" />
      <circle cx="300" cy="190" r="52" />
      <circle cx="300" cy="190" r="3" fill="currentColor" />
      <rect x="10" y="105" width="88" height="170" />
      <rect x="10" y="150" width="34" height="80" />
      <rect x="502" y="105" width="88" height="170" />
      <rect x="556" y="150" width="34" height="80" />
      <path d="M98 160a52 52 0 0 1 0 60M502 160a52 52 0 0 0 0 60" />
    </svg>
  )
}

export const seed = (s: string) => hash(s)
