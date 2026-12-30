"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { CATS } from "@/lib/arkos/data"
import { NAV } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { ArkosProvider, useArkos } from "./store"
import { PLogin, PNovedades, PTorneoPronto } from "./public"
import { PInscripcion } from "./inscripcion"
import { PClub, PInstalaciones } from "./club-home"
import { PanelAgenda, PanelCajas, PanelCanchas, PanelHoras, PanelRecibos, ReciboModal } from "./gestion"
import { PanelPadron } from "./padron"
import { PanelAvisos } from "./avisos"
import { PanelCategorias, PanelCoach, PanelCoord } from "./deporte"
import { EditMovModal, NuevoReciboModal, PanelBonificaciones } from "./cobros"
import { Modals, PanelAsistencia, PanelCuotas, PanelDash, PanelJugadores, PanelPerfil, PanelTorneo, Shell } from "./panel"
import {
  CitacionModal, PanelAutorizaciones, PanelBase, PanelConvenios, PanelEncuesta, PanelEvalEntrenadores,
  PanelIndumentaria, PanelInscriptos, PanelNoticias, PanelPalabra, PanelPartidos, PanelPlanes, PanelPresi,
} from "./panel2"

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
  const { S, route, go } = useArkos()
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
      inicio: () => ({ presidencia: <PanelPresi />, admin: <PanelDash />, coord: <PanelCoord />, coach: <PanelCoach />, jugador: <PanelPerfil /> })[role],
      convenios: () => <PanelConvenios />,
      noticias: () => <PanelNoticias />,
      inscriptos: () => <PanelInscriptos />,
      referidos: () => <PanelBonificaciones />,
      cajas: () => <PanelCajas />,
      padron: () => <PanelPadron />,
      avisos: () => <PanelAvisos />,
      categorias: () => <PanelCategorias />,
      recibos: () => <PanelRecibos />,
      agenda: () => <PanelAgenda />,
      canchas: () => <PanelCanchas />,
      horas: () => <PanelHoras />,
      base: () => <PanelBase />,
      indumentaria: () => <PanelIndumentaria />,
      planificaciones: () => <PanelPlanes />,
      partidos: () => <PanelPartidos />,
      autorizaciones: () => <PanelAutorizaciones />,
      evaluacion: () => <PanelEvalEntrenadores />,
      encuesta: () => <PanelEncuesta />,
      palabra: () => <PanelPalabra />,
      jugadores: () => <PanelJugadores />,
      cuotas: () => <PanelCuotas />,
      asistencia: () => <PanelAsistencia />,
      torneo: () => <PanelTorneo />,
    }
    return <Shell page={pg}>{pages[pg]()}</Shell>
  }
  // El torneo todavía no empezó: todas sus secciones muestran el anuncio.
  if (["torneo", "cat", "categorias", "equipos", "info"].includes(a)) return <PTorneoPronto />
  if (a === "instalaciones") return <PInstalaciones />
  if (a === "novedades") return <PNovedades />
  if (a === "inscripcion") return <PInscripcion />
  if (a === "ingresar") return role ? null : <PLogin />
  return <PClub />
}

const COLORS = ["#d3aa75", "#ffffff", "#b08a58", "#e8cfaa"]

export function ArkosApp() {
  const root = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null)
  const [goal, setGoal] = useState(0)
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined)
  const gt = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => setMounted(true), [])
  useReveal(root)

  const onToast = useCallback((t: string) => {
    setToast({ t, k: Date.now() })
    clearTimeout(tt.current)
    tt.current = setTimeout(() => setToast(null), 2800)
  }, [])
  const onGoal = useCallback(() => {
    setGoal(Date.now())
    clearTimeout(gt.current)
    gt.current = setTimeout(() => setGoal(0), 1700)
  }, [])

  return (
    <div className={CONFIG.DEMO ? "ark" : "ark nodemo"} ref={root}>
      {/* Entrada: el escudo se parte al medio y cada mitad se va para su lado */}
      <div className={mounted ? "porton abre" : "porton"} aria-hidden>
        <div className="hoja izq"><span className="mitad" /></div>
        <div className="hoja der"><span className="mitad" /></div>
      </div>
      {CONFIG.DEMO && (
        <div className="demo-strip">
          Demo · datos de ejemplo <span>· Webi Studio</span>
        </div>
      )}
      <ArkosProvider onToast={onToast} onGoal={onGoal}>
        {mounted && <Router />}
        <Modals />
        <CitacionModal />
        <ReciboModal />
        <NuevoReciboModal />
        <EditMovModal />
      </ArkosProvider>
      {toast && (
        <div className="toast" role="status" aria-live="polite" key={"t" + toast.k}>
          {toast.t}
        </div>
      )}
      {goal > 0 && (
        <div className="goal" aria-hidden key={"g" + goal}>
          <span className="goal-word">¡Golazo!</span>
          {Array.from({ length: 36 }, (_, i) => {
            const ang = (i / 36) * Math.PI * 2
            const dist = 180 + ((i * 53) % 220)
            return (
              <i
                key={i}
                className="confetti"
                style={
                  {
                    background: COLORS[i % 4],
                    "--tx": `calc(-50% + ${Math.cos(ang) * dist}px)`,
                    "--ty": `calc(-50% + ${Math.sin(ang) * dist}px)`,
                    "--rot": `${(i * 97) % 720}deg`,
                    animationDelay: `${(i % 6) * 0.02}s`,
                  } as CSSProperties
                }
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
