"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { OWNER } from "@/lib/punto/data"
import { Admin } from "./admin"
import { Book, Hub, Login, MyCard, SharedCard, Site } from "./public"
import { PsProvider, usePs } from "./store"

/** Muestra los `.reveal` cuando entran en pantalla. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in")
            io.unobserve(e.target)
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    )
    const scan = () => el.querySelectorAll(".reveal:not(.in)").forEach((n) => io.observe(n))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [root])
}

function Router() {
  const { S, route, go } = usePs()
  const [a, b, c] = route
  const inside = !!S.user && (S.user === OWNER || S.barbers.some((x) => x.id === S.user))
  useEffect(() => {
    if (a === "admin" && !inside) go("#/ingresar")
    if (a === "ingresar" && inside) go("#/admin")
  }, [a, inside, go])
  if (a === "admin") return inside ? <Admin page={b ?? "hoy"} arg={c} /> : null
  if (a === "ingresar") return inside ? null : <Login />
  if (a === "sitio") return <Site />
  if (a === "turno") return <Book key={`${b}${c}`} serv={b} at={c} />
  if (a === "tarjeta") return <MyCard />
  if (a === "t") return <SharedCard code={b ?? ""} />
  return <Hub />
}

export function PuntoApp() {
  const root = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null)
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => setMounted(true), [])
  useReveal(root)
  const onToast = useCallback((t: string) => {
    setToast({ t, k: Date.now() })
    clearTimeout(tt.current)
    tt.current = setTimeout(() => setToast(null), 3000)
  }, [])
  return (
    <div className="ps" ref={root}>
      <div className="demo">Demo con datos de ejemplo, por Webi Studio</div>
      {mounted && (
        <PsProvider onToast={onToast}>
          <Router />
        </PsProvider>
      )}
      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.k}>{toast.t}</div>}</div>
    </div>
  )
}
