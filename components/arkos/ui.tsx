"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { ARKOS, hash, moneyM } from "@/lib/arkos/data"

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")
export const delay = (s: number) => ({ "--dl": `${s}s` }) as CSSProperties

export function Logo({ size = 30 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/demo/arkos/logo.webp" alt="Arkos FC" width={size} height={Math.round(size * 1.4)} style={{ width: size, height: "auto" }} className="block flex-none" />
}

function initials(n: string) {
  const w = n.replace(/-/g, " ").split(/\s+/).filter((x) => x && !/^(de|del|la|el|los|fc|club|%)$/i.test(x))
  return ((w[0] || "?")[0] + ((w[1] || "")[0] || "")).toUpperCase()
}
export function Badge({ name, lg }: { name?: string; lg?: boolean }) {
  if (!name) return <span className={cx("badge cut cut-s", lg && "lg")} style={{ background: "var(--s3)" }}>?</span>
  const bg = name.startsWith("Arkos") ? "var(--red)" : `hsl(${hash(name) % 360} 22% 26%)`
  return (
    <span className={cx("badge cut cut-s", lg && "lg")} style={{ background: bg, color: name.startsWith("Arkos") ? "var(--on)" : undefined }} title={name}>
      {initials(name)}
    </span>
  )
}
export const isArkos = (n?: string) => n === ARKOS

export function OweChip({ o }: { o: number }) {
  if (o === 0) return <span className="chip ok cut cut-s">Al día</span>
  if (o === 1) return <span className="chip warn cut cut-s">Debe 1 mes</span>
  return <span className="chip bad cut cut-s">Debe {o} meses</span>
}
export function AptoChip({ apto }: { apto: string }) {
  return apto === "Vencido" ? <span className="chip bad cut cut-s">Vencido</span> : <span className="chip cut cut-s">Vigente</span>
}
export function Bar({ pct, tone, className, h }: { pct: number; tone?: "mid" | "low" | ""; className?: string; h?: number }) {
  return (
    <span className={cx("bar block", className)} style={h ? { height: h } : undefined}>
      <i className={tone || undefined} style={{ width: `${pct}%` }} />
    </span>
  )
}
export function AttBar({ v }: { v: number }) {
  return (
    <span className="flex items-center gap-2">
      <Bar pct={v} tone={v >= 80 ? "" : v >= 65 ? "mid" : "low"} className="w-[70px]" h={6} />
      <b className="num">{v}%</b>
    </span>
  )
}

/** Cuenta desde 0 cuando entra en pantalla. */
export function CountUp({ to, format, dur = 1400 }: { to: number; format?: (n: number) => string; dur?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [v, setV] = useState(0)
  const cur = useRef(0)
  const started = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    // Anima desde el valor actual: si el dato cambia (un pago, un resultado), sube o baja suave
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

export function Reveal({ children, className, d = 0, as: Tag = "div" }: { children: ReactNode; className?: string; d?: number; as?: "div" | "section" }) {
  return (
    <Tag className={cx("reveal", className)} style={delay(d)}>
      {children}
    </Tag>
  )
}

export function Title({ t, p, right }: { t: string; p?: string; right?: ReactNode }) {
  return (
    <div className="ptitle page flex flex-wrap items-end justify-between gap-3.5">
      <div>
        <h1>{t}</h1>
        {p && <p className="mut mt-1.5 mb-0">{p}</p>}
      </div>
      {right}
    </div>
  )
}

export function Cup({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" fill="var(--red)" />
      <path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" stroke="#fff" strokeWidth="1.6" />
      <path d="M12 13v4M8 20h8l-1-3H9l-1 3Z" fill="#fff" />
    </svg>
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
              <rect className="b" style={delay(i * 0.08)} x={x} y={y(d.e)} width={bw} height={ih - (y(d.e) - pt)} fill="var(--s3)" />
              <rect className="b" style={delay(i * 0.08 + 0.1)} x={x + bw + 3} y={y(d.c)} width={bw} height={ih - (y(d.c) - pt)} fill={i === last ? "var(--red)" : "var(--red2)"} />
              <text x={x + bw + 1.5} y={H - 10} textAnchor="middle" style={i === last ? { fill: "var(--fg)" } : undefined}>{d.m.toUpperCase()}</text>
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

export function Donut({ parts }: { parts: { v: number; c: string }[] }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(t)
  }, [])
  const tot = parts.reduce((s, p) => s + p.v, 0)
  const R = 52
  const C = 2 * Math.PI * R
  let off = 0
  return (
    <svg viewBox="0 0 140 140" role="img" aria-label="Estado de cuotas" className="donut w-full">
      <circle cx="70" cy="70" r={R} fill="none" stroke="var(--s3)" strokeWidth="20" />
      {parts.map((p, i) => {
        const len = on ? (p.v / tot) * C : 0
        const el = <circle key={i} cx="70" cy="70" r={R} fill="none" stroke={p.c} strokeWidth="20" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />
        off += on ? len : 0
        return el
      })}
      <text x="70" y="68" textAnchor="middle" style={{ fill: "var(--fg)", font: "800 30px var(--d)" }}>
        {Math.round((parts[0].v / tot) * 100)}%
      </text>
      <text x="70" y="88" textAnchor="middle" style={{ fill: "var(--mut)", font: "700 11px var(--d)", letterSpacing: ".12em" }}>
        AL DÍA
      </text>
    </svg>
  )
}

/** Marca madre del manual: ARKOS — F.C — PARANÁ. */
export const Marca = ({ className }: { className?: string }) => (
  <span className={cx("marca", className)}>
    <b>Arkos</b>
    <i>F.C</i>
    <small>Paraná</small>
  </span>
)
