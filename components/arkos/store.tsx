"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { makeTournament, type Tournament } from "@/lib/arkos/data"
import { freshState, type DemoState } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { syncPlayers } from "@/lib/arkos/gestion"

const KEY = CONFIG.STORAGE_KEY

type Modal = { kind: "ficha"; id: string } | { kind: "nuevo-recibo"; pid?: string } | { kind: "editmov"; id: string } | { kind: "buenafe" } | { kind: "citacion"; id: string } | { kind: "recibo"; id: string } | null

type Ctx = {
  S: DemoState
  set: (f: (s: DemoState) => DemoState) => void
  T: Tournament
  route: string[]
  go: (hash: string) => void
  toast: (t: string) => void
  modal: Modal
  setModal: (m: Modal) => void
  celebrate: () => void
}
const ArkosCtx = createContext<Ctx | null>(null)
export const useArkos = () => {
  const c = useContext(ArkosCtx)
  if (!c) throw new Error("useArkos fuera de ArkosProvider")
  return c
}

const parse = () => (location.hash.slice(1) || "/").split("/").filter(Boolean)

export function ArkosProvider({ children, onToast, onGoal }: { children: ReactNode; onToast: (t: string) => void; onGoal: () => void }) {
  const [S, setS] = useState<DemoState>(freshState)
  const [route, setRoute] = useState<string[]>([])
  const [modal, setModal] = useState<Modal>(null)
  const loaded = useRef(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setS({ ...freshState(), ...JSON.parse(raw) })
    } catch {}
    loaded.current = true
    setRoute(parse())
    const onHash = () => {
      setModal(null)
      setRoute(parse())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  useEffect(() => {
    if (!loaded.current) return
    try {
      localStorage.setItem(KEY, JSON.stringify(S))
    } catch {}
  }, [S])

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setModal(null)
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [])

  const set = useCallback((f: (s: DemoState) => DemoState) => setS(f), [])
  const go = useCallback((h: string) => {
    location.hash = h
  }, [])
  const T = useMemo(() => makeTournament(S.ov), [S.ov])
  // Antes de dibujar: la lista de activos refleja las altas y bajas de Administración.
  syncPlayers(S.nuevos, S.fj)

  return (
    <ArkosCtx.Provider value={{ S, set, T, route, go, toast: onToast, modal, setModal, celebrate: onGoal }}>
      {children}
    </ArkosCtx.Provider>
  )
}
