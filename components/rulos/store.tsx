"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { fresh, topUp, type State } from "@/lib/rulos/data"

const KEY = "rulos-con-estilo-demo-v1"
type Ctx = { S: State; set: (f: (s: State) => State) => void; route: string[]; go: (h: string) => void; toast: (t: string) => void; reset: () => void }
const C = createContext<Ctx | null>(null)
export const useRc = () => {
  const c = useContext(C)
  if (!c) throw new Error("useRc fuera de RcProvider")
  return c
}
const parse = () => (location.hash.slice(1) || "/").split("/").filter(Boolean)

/** Se monta solo en el navegador: los datos de ejemplo dependen de la fecha de hoy. */
export function RcProvider({ children, onToast }: { children: ReactNode; onToast: (t: string) => void }) {
  const [S, set] = useState<State>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return topUp(JSON.parse(raw))
    } catch {}
    return fresh()
  })
  const [route, setRoute] = useState(parse)
  const first = useRef(true)
  useEffect(() => {
    const f = () => {
      setRoute(parse())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener("hashchange", f)
    return () => window.removeEventListener("hashchange", f)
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
  const go = useCallback((h: string) => { location.hash = h }, [])
  const reset = useCallback(() => {
    set(fresh())
    onToast("La demo volvió al inicio")
  }, [onToast])
  return <C.Provider value={{ S, set, route, go, toast: onToast, reset }}>{children}</C.Provider>
}
