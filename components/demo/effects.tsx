"use client"

import { useEffect, useState } from "react"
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
