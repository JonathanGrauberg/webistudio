"use client"

import { useState } from "react"
import { cx } from "./ui"

/** Fotos de un producto: una por vez, con puntitos para pasar. */
export function Fotos({ srcs, alt }: { srcs: string[]; alt: string }) {
  const [n, setN] = useState(0)
  return (
    <div className="fotos">
      {srcs.map((src, i) => (
        <img key={src} src={src} alt={i === n ? `${alt}, foto ${i + 1} de ${srcs.length}` : ""} className={cx(i === n && "on")} loading="lazy" onClick={() => setN((n + 1) % srcs.length)} />
      ))}
      <div className="puntos">
        {srcs.map((src, i) => <button key={src} type="button" aria-label={"Ver foto " + (i + 1)} aria-pressed={i === n} onClick={() => setN(i)} />)}
      </div>
    </div>
  )
}
