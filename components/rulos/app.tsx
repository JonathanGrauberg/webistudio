"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Panel } from "./panel"
import { Book, Club, Hub, Login, Shared, Site } from "./public"
import { RcProvider, useRc } from "./store"

function Router() {
  const { S, route, go } = useRc()
  const [a, b, c] = route
  useEffect(() => {
    if (a === "panel" && !S.logged) go("#/ingresar")
    if (a === "ingresar" && S.logged) go("#/panel")
  }, [a, S.logged, go])
  // Lo que tiene la clase rv aparece al entrar en pantalla
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("see"); io.unobserve(e.target) } }), { rootMargin: "0px 0px -8% 0px" })
    document.querySelectorAll(".rc .rv:not(.see)").forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [a])
  if (a === "panel") return S.logged ? <Panel page={b ?? "hoy"} /> : null
  if (a === "ingresar") return S.logged ? null : <Login />
  if (a === "sitio") return <Site />
  if (a === "turno") return <Book key={`${b}${c}`} serv={b} type={c} />
  if (a === "club") return <Club />
  if (a === "c") return <Shared code={b ?? ""} />
  return <Hub />
}

export function RulosApp() {
  const [on, setOn] = useState(false)
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null)
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => setOn(true), [])
  const say = useCallback((t: string) => {
    setToast({ t, k: Date.now() })
    clearTimeout(tt.current)
    tt.current = setTimeout(() => setToast(null), 3000)
  }, [])
  return (
    <div className="rc">
      <div className="demo">Demo con datos de ejemplo, por Webi Studio</div>
      {on && <RcProvider onToast={say}><Router /></RcProvider>}
      <div role="status" aria-live="polite">{toast && <div className="toast" key={toast.k}>{toast.t}</div>}</div>
    </div>
  )
}
