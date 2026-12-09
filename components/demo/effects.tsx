"use client"

import { useEffect, useRef, useState } from "react"
import type { DemoPhotoSlot } from "@/lib/demos/types"

/**
 * Un solo observador para la demo:
 * - `.d-reveal` aparece al entrar en pantalla (con `--d-delay` opcional)
 * - `[data-count]` cuenta desde 0 hasta su valor
 */
export function DemoMotion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const reveals = document.querySelectorAll<HTMLElement>(".d-reveal:not(.is-in)")
    const counters = document.querySelectorAll<HTMLElement>("[data-count]")

    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"))
      return
    }

    const countUp = (el: HTMLElement) => {
      const target = Number(el.dataset.count)
      const decimals = Number(el.dataset.decimals ?? 0)
      const start = performance.now()
      const dur = 1600
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur)
        const eased = 1 - Math.pow(1 - t, 4)
        el.textContent = (target * eased).toFixed(decimals)
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          if (el.dataset.count) countUp(el)
          else el.classList.add("is-in")
          io.unobserve(el)
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    )
    reveals.forEach((el) => io.observe(el))
    counters.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return null
}

function Slot({ slot, tone }: { slot: DemoPhotoSlot; tone: "before" | "after" }) {
  if (slot.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={slot.src} alt={slot.label} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
  }
  return (
    <div className={`d-photo absolute inset-0 flex items-end p-5 ${tone === "after" ? "d-photo-alt" : ""}`}>
      <span className="text-[0.65rem] uppercase tracking-[0.16em] opacity-70">{slot.label}</span>
    </div>
  )
}

/** Antes y después con un control deslizable */
export function CompareSlider({ before, after, title }: { before: DemoPhotoSlot; after: DemoPhotoSlot; title: string }) {
  const [pos, setPos] = useState(50)
  return (
    <div className="d-compare group relative aspect-[4/5] select-none overflow-hidden rounded-[28px]">
      <Slot slot={after} tone="after" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Slot slot={before} tone="before" />
      </div>
      {/* Línea y manija */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -translate-x-1/2 border-l border-white/90" />
        <div className="absolute top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[var(--d-ink)] shadow-lg transition-transform group-hover:scale-110">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
          </svg>
        </div>
      </div>
      <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur">Antes</span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white backdrop-blur">Después</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Comparar antes y después: ${title}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  )
}

/** Video vertical: arranca sin sonido cuando entra en pantalla; un botón activa el sonido */
export function DemoVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce || !("IntersectionObserver" in window)) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.35 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
    if (v.paused) v.play().catch(() => {})
  }

  return (
    <div className="relative h-full w-full">
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        // Sin póster, "metadata" muestra el primer cuadro en vez de un recuadro negro
        preload={poster ? "none" : "metadata"}
        aria-label={label}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-black/55 px-4 py-2 text-xs uppercase tracking-[0.18em] text-white backdrop-blur transition-colors hover:bg-black/75"
        aria-pressed={!muted}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          {muted ? <path d="m17 9 5 6m0-6-5 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
        </svg>
        {muted ? "Activar sonido" : "Silenciar"}
      </button>
    </div>
  )
}

/** Una opinión grande por vez, cambia sola cada pocos segundos */
export function ReviewRotator({ reviews }: { reviews: { author: string; text: string; when?: string }[] }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => setI((n) => (n + 1) % reviews.length), 6500)
    return () => clearInterval(id)
  }, [paused, reviews.length])

  const r = reviews[i]
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="text-center">
      <blockquote key={i} className="mx-fade mx-auto max-w-4xl" aria-live="polite">
        <p className="text-[clamp(1.5rem,3.4vw,2.6rem)] font-extralight leading-snug">“{r.text}”</p>
        <footer className="mt-8 text-xs uppercase tracking-[0.24em] text-[var(--d-muted)]">
          {r.author}
          {r.when && <> · {r.when}</>}
        </footer>
      </blockquote>
      <div className="mt-10 flex items-center justify-center gap-2">
        {reviews.map((_, n) => (
          <button
            key={n}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Ver opinión ${n + 1}`}
            aria-current={n === i}
            className={`h-px transition-all duration-500 ${n === i ? "w-10 bg-[var(--d-ink)]" : "w-5 bg-[var(--d-line)] hover:bg-[var(--d-muted)]"}`}
            style={{ height: 2 }}
          />
        ))}
      </div>
    </div>
  )
}
