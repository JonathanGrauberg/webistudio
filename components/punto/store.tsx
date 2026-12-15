"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { freshState, topUp, type DemoState } from "@/lib/punto/data"

const KEY = "punto-stylo-demo-v1"

type Ctx = {
  S: DemoState
  set: (f: (s: DemoState) => DemoState) => void
  route: string[]
  go: (hash: string) => void
  toast: (t: string) => void
  reset: () => void
}
const PsCtx = createContext<Ctx | null>(null)
export const usePs = () => {
  const c = useContext(PsCtx)
  if (!c) throw new Error("usePs fuera de PsProvider")
  return c
}
const parse = () => (location.hash.slice(1) || "/").split("/").filter(Boolean)

/** Se monta solo en el navegador: los datos de ejemplo dependen de la fecha y la hora de hoy. */
export function PsProvider({ children, onToast }: { children: ReactNode; onToast: (t: string) => void }) {
  const [S, setS] = useState<DemoState>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return topUp(JSON.parse(raw))
    } catch {}
    return freshState()
  })
  const [route, setRoute] = useState<string[]>(parse)
  const first = useRef(true)

  useEffect(() => {
    const onHash = () => {
      setRoute(parse())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(S))
    } catch {}
  }, [S])

  const set = useCallback((f: (s: DemoState) => DemoState) => setS(f), [])
  const go = useCallback((h: string) => {
    location.hash = h
  }, [])
  const reset = useCallback(() => {
    setS(freshState())
    onToast("La demo volvió al inicio")
  }, [onToast])

  return <PsCtx.Provider value={{ S, set, route, go, toast: onToast, reset }}>{children}</PsCtx.Provider>
}
