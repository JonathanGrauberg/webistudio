/* Arma la imagen de la citación (1080 x 1350, lista para mandar por WhatsApp).
   Solo usa canvas: en producción funciona igual, sin servidor. */
import { CONFIG } from "@/lib/arkos/config"

export type CitacionData = {
  cat: number
  comp: string
  rival: string
  day: string
  time: string
  local: boolean
  players: { num: number; name: string; debe?: boolean }[]
  showDebt: boolean
}

const loadImg = (src: string) =>
  new Promise<HTMLImageElement | null>((ok) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => ok(null)
    i.src = src
  })

export async function drawCitacion(d: CitacionData): Promise<string> {
  const W = 1080
  const H = 1350
  const c = document.createElement("canvas")
  c.width = W
  c.height = H
  const g = c.getContext("2d")!
  const F = "'Barlow Condensed', 'Arial Narrow', Impact, sans-serif"

  // degradé carbón y greca del manual de marca
  const bg = g.createLinearGradient(0, 0, W * 0.6, H)
  bg.addColorStop(0, "#2c3033")
  bg.addColorStop(0.45, "#15181b")
  bg.addColorStop(1, "#04050a")
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const greca = await loadImg(`${CONFIG.ASSETS}/greca.svg`)
  if (greca) {
    g.globalAlpha = 0.07
    g.drawImage(greca, W - 430, -250, 760, 760)
    g.globalAlpha = 1
  }

  const logo = await loadImg(`${CONFIG.ASSETS}/logo.webp`)
  if (logo) {
    const lh = 150
    g.drawImage(logo, 70, 60, lh / 1.4, lh)
  }
  g.fillStyle = "#fff"
  g.textBaseline = "alphabetic"
  g.font = `800 38px ${F}`
  g.fillText(CONFIG.CLUB_FULL.toUpperCase(), 70 + 150 / 1.4 + 26, 112)
  g.fillStyle = "#9b9ba3"
  g.font = `600 28px ${F}`
  g.fillText(`${CONFIG.CITY.toUpperCase()} · CATEGORÍA ${d.cat}`, 70 + 150 / 1.4 + 26, 156)

  g.fillStyle = "#fff"
  g.font = `900 150px ${F}`
  g.fillText("CITACIÓN", 70, 360)
  g.fillStyle = "#d3aa75"
  g.fillRect(74, 382, 190, 10)

  g.fillStyle = "#fff"
  g.font = `800 56px ${F}`
  g.fillText(`${CONFIG.CLUB.toUpperCase()}  VS  ${d.rival.toUpperCase()}`, 70, 470)
  g.fillStyle = "#c9c9cf"
  g.font = `600 34px ${F}`
  g.fillText(`${d.comp.toUpperCase()} · ${d.day.toUpperCase()} · ${d.time} HS · ${d.local ? "LOCAL" : "VISITANTE"}`, 70, 520)

  // convocados en dos columnas
  const n = d.players.length
  const rows = Math.ceil(n / 2)
  const top = 585
  const rowH = Math.min(58, Math.floor((H - top - 170) / Math.max(rows, 1)))
  g.fillStyle = "#d3aa75"
  g.font = `800 30px ${F}`
  g.fillText(`CONVOCADOS (${n})`, 70, top - 22)
  d.players.forEach((p, i) => {
    const col = i < rows ? 0 : 1
    const row = col === 0 ? i : i - rows
    const x = 70 + col * 470
    const y = top + row * rowH
    g.fillStyle = "#18181c"
    g.fillRect(x, y, 450, rowH - 8)
    g.fillStyle = "#d3aa75"
    g.fillRect(x, y, 5, rowH - 8)
    g.fillStyle = "#6b6b73"
    g.font = `800 30px ${F}`
    g.fillText(String(p.num).padStart(2, "0"), x + 18, y + rowH - 20)
    g.fillStyle = "#fff"
    g.font = `700 30px ${F}`
    g.fillText(p.name.toUpperCase(), x + 78, y + rowH - 20)
    if (d.showDebt && p.debe) {
      g.fillStyle = "#ff4f60"
      g.font = `800 22px ${F}`
      g.textAlign = "right"
      g.fillText("CUOTA PENDIENTE", x + 436, y + rowH - 22)
      g.textAlign = "left"
    }
  })

  g.fillStyle = "#9b9ba3"
  g.font = `600 28px ${F}`
  g.fillText("Presentarse 45 minutos antes, con equipo completo y botella de agua.", 70, H - 70)
  g.fillStyle = "#d3aa75"
  g.fillRect(0, H - 22, W, 22)
  return c.toDataURL("image/png")
}
