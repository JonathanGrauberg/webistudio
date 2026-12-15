"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { freshState, type DemoState } from "@/lib/deportivo/data"

const KEY = "deportivo-oxymoron-demo-v1"

type Modal = { kind: "club"; id: string } | { kind: "pay"; id: string } | null

type Ctx = {
  S: DemoState
  set: (f: (s: DemoState) => DemoState) => void
  route: string[]
  go: (hash: string) => void
  toast: (t: string) => void
  modal: Modal
  setModal: (m: Modal) => void
  reset: () => void
}
const DepCtx = createContext<Ctx | null>(null)
export const useDep = () => {
  const c = useContext(DepCtx)
  if (!c) throw new Error("useDep fuera de DepProvider")
  return c
}

const parse = () => (location.hash.slice(1) || "/").split("/").filter(Boolean)

export function DepProvider({ children, onToast }: { children: ReactNode; onToast: (t: string) => void }) {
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
  const reset = useCallback(() => {
    setS(freshState())
    onToast("Demo reiniciada")
  }, [onToast])

  return <DepCtx.Provider value={{ S, set, route, go, toast: onToast, modal, setModal, reset }}>{children}</DepCtx.Provider>
}
