"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { NAV } from "@/lib/deportivo/data"
import { DepProvider, useDep } from "./store"
import { PClubs, PCursos, PHome, PLogin } from "./public"
import { Modals, PanelCapacitacion, PanelClubes, PanelClubHome, PanelCuotas, PanelDash, PanelProyectos, PanelRelevamiento, PanelSocios, Shell } from "./panel"
import { Isotipo } from "./ui"

/** Activa las animaciones `.reveal` cuando entran en pantalla, incluso las que aparecen después. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      const all = () => el.querySelectorAll(".reveal:not(.in)").forEach((n) => n.classList.add("in"))
      all()
      const mo = new MutationObserver(all)
      mo.observe(el, { childList: true, subtree: true })
      return () => mo.disconnect()
    }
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
  const { S, route, go } = useDep()
  const [a, b] = route
  const role = S.role

  useEffect(() => {
    if (a === "panel" && !role) go("#/ingresar")
    if (a === "ingresar" && role) go("#/panel")
  }, [a, role, go])

  if (a === "panel") {
    if (!role) return null
    const pg = NAV[role].some((n) => n[0] === b) ? b : "inicio"
    const pages: Record<string, () => React.ReactNode> = {
      inicio: () => (role === "admin" ? <PanelDash /> : <PanelClubHome />),
      clubes: () => <PanelClubes />,
      relevamiento: () => <PanelRelevamiento />,
      socios: () => <PanelSocios />,
      cuotas: () => <PanelCuotas />,
      capacitacion: () => <PanelCapacitacion />,
      proyectos: () => <PanelProyectos />,
    }
    return <Shell page={pg}>{pages[pg]()}</Shell>
  }
  if (a === "clubes") return <PClubs />
  if (a === "capacitacion") return <PCursos />
  if (a === "ingresar") return role ? null : <PLogin />
  return <PHome />
}

export function DeportivoApp() {
  const root = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null)
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => setMounted(true), [])
  useReveal(root)

  const onToast = useCallback((t: string) => {
    setToast({ t, k: Date.now() })
    clearTimeout(tt.current)
    tt.current = setTimeout(() => setToast(null), 2800)
  }, [])

  return (
    <div className="dep" ref={root}>
      <div className="splash" aria-hidden>
        <Isotipo white size={84} />
      </div>
      <div className="demo-strip">
        Demo · datos de ejemplo <span>· Webi Studio</span>
      </div>
      <DepProvider onToast={onToast}>
        {mounted && <Router />}
        <Modals />
      </DepProvider>
      {toast && (
        <div className="toast" role="status" aria-live="polite" key={"t" + toast.k}>
          {toast.t}
        </div>
      )}
    </div>
  )
}
