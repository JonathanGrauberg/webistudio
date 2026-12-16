"use client"

import { useId } from "react"
import { Download, MessageCircle, Printer } from "lucide-react"
import { CARD, cardCode, digits, nextPrize, stampsOf, type Client } from "@/lib/punto/data"
import { qrcode } from "@/lib/punto/vendor/qrcode.mjs"
import { usePs } from "./store"
import { cx, saveBlob } from "./ui"

type CardData = { name: string; cuts: number; code?: string }
/** A dónde lleva el QR: a esa tarjeta, o a buscarla por DNI si es la de muestra. */
const cardUrl = (code?: string) => `${location.origin}${location.pathname}#/${code ? "t/" + code : "tarjeta"}`

export function Qr({ text, ...box }: { text: string; x?: number; y?: number; width?: number; height?: number; className?: string }) {
  const q = qrcode(0, "M")
  q.addData(text)
  q.make()
  const n = q.getModuleCount()
  let d = ""
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
  return (
    <svg {...box} viewBox={`-3 -3 ${n + 6} ${n + 6}`} shapeRendering="crispEdges" role="img" aria-label="Código QR de la tarjeta">
      <rect x={-3} y={-3} width={n + 6} height={n + 6} fill="#fff" />
      <path d={d} fill="#0b0b0c" />
    </svg>
  )
}

/** Sillón de barbero, en una grilla de 48. */
const CHAIR = "M12 4h5.4a2.6 2.6 0 0 1 2.6 2.2l.5 3.3h-7.2zM13.8 11.5h7l2 12.5h-6.6zM16.5 26H36a3 3 0 0 1 0 6H19a2.5 2.5 0 0 1-2.4-1.9zM21 17.5h14.5a2 2 0 0 1 0 4H21.6zM23 33.5h6V39h4a4 4 0 0 1 4 4v1H15v-1a4 4 0 0 1 4-4h4zM35 33.5h3.4l2.8 5.5H46v3h-6.7z"

/** El barber pole de la tarjeta: vidrio, metal y las franjas que envuelven el cilindro. */
function PoleArt({ id }: { id: string }) {
  const bands = Array.from({ length: 13 }, (_, i) => ({ y: 226 + i * 38, c: i % 4 === 1 ? "#c4182a" : i % 4 === 3 ? "#1d4fa8" : "" })).filter((b) => b.c)
  const metal = `url(#${id}m)`
  return (
    <g>
      <defs>
        <clipPath id={id + "c"}><rect x={226} y={292} width={88} height={296} /></clipPath>
        <linearGradient id={id + "g"}>
          <stop offset="0" stopColor="#000" stopOpacity=".78" /><stop offset=".2" stopColor="#000" stopOpacity=".2" /><stop offset=".32" stopColor="#fff" stopOpacity=".55" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset=".68" stopColor="#000" stopOpacity=".25" /><stop offset=".92" stopColor="#000" stopOpacity=".8" /><stop offset="1" stopColor="#000" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id={id + "m"}>
          <stop offset="0" stopColor="#34363a" /><stop offset=".16" stopColor="#9a9ea5" /><stop offset=".3" stopColor="#fff" /><stop offset=".44" stopColor="#85898f" /><stop offset=".62" stopColor="#2b2d30" /><stop offset=".82" stopColor="#c3c6cb" /><stop offset="1" stopColor="#303236" />
        </linearGradient>
        <radialGradient id={id + "r"} cx=".36" cy=".3" r=".75"><stop offset="0" stopColor="#ffb3ad" /><stop offset=".2" stopColor="#e0263a" /><stop offset="1" stopColor="#4f060f" /></radialGradient>
        <radialGradient id={id + "b"} cx=".36" cy=".42" r=".75"><stop offset="0" stopColor="#9dc0ff" /><stop offset=".22" stopColor="#1f55b5" /><stop offset="1" stopColor="#061a42" /></radialGradient>
      </defs>
      <circle cx={270} cy={252} r={37} fill={`url(#${id}r)`} />
      <circle cx={270} cy={628} r={37} fill={`url(#${id}b)`} />
      <g clipPath={`url(#${id}c)`}>
        <rect x={226} y={292} width={88} height={296} fill="#f1f1f3" />
        {bands.map((b) => <path key={b.y} d={`M226 ${b.y + 62}Q278 ${b.y + 58} 314 ${b.y}v38Q278 ${b.y + 96} 226 ${b.y + 100}z`} fill={b.c} />)}
        <rect x={226} y={292} width={88} height={296} fill={`url(#${id}g)`} />
      </g>
      {[[218, 270, 104, 11], [213, 280, 114, 9], [219, 288, 102, 9], [219, 583, 102, 9], [213, 591, 114, 9], [218, 599, 104, 11]].map(([x, y, w, h]) => (
        <rect key={y} x={x} y={y} width={w} height={h} rx={4.5} fill={metal} stroke="#17181a" strokeWidth={1} />
      ))}
    </g>
  )
}

const script = { fontFamily: "var(--ps-script)" }
const GOLD = "#e2ae3f"

/** Una cara de la tarjeta (54 x 85,6 mm). El mismo dibujo se ve en pantalla, se imprime y se descarga. */
function Face({ back, name, cuts, code }: CardData & { back?: boolean }) {
  const id = "p" + useId().replace(/\W/g, "")
  const n = stampsOf(cuts)
  return (
    <svg className="face" viewBox="0 0 540 856" role="img" aria-label={back ? `Tarjeta de ${name}: ${n} de ${CARD} cortes` : "Frente de la tarjeta de Punto Stylo"} style={{ fontFamily: "var(--ps-body)" }} fill="#fff" textAnchor="middle">
      <defs><linearGradient id={id + "k"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d1d20" /><stop offset=".5" stopColor="#121214" /><stop offset="1" stopColor="#0b0b0c" /></linearGradient></defs>
      <rect width={540} height={856} fill={`url(#${id}k)`} />
      {back ? (
        <>
          <text x={270} y={104} fontSize={64} style={script}>Punto Stylo</text>
          <text x={270} y={152} fontSize={27} fontWeight={600} fill="#c9c9ce">{name.length > 26 ? name.slice(0, 25) + "…" : name}</text>
          {Array.from({ length: 9 }, (_, i) => {
            const on = i < n
            const x = 126 + (i % 3) * 144
            const y = 246 + Math.floor(i / 3) * 122
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={49} fill={on ? GOLD : "none"} stroke={on || i === 4 ? GOLD : "#fff"} strokeWidth={3.5} />
                {on ? <path d={CHAIR} transform={`translate(${x - 33} ${y - 32}) scale(1.36)`} fill="#0b0b0c" /> : <text x={x} y={y + 10} fontSize={i === 4 ? 28 : 30} fontWeight={700} fill={i === 4 ? GOLD : "#fff"}>{i === 4 ? "50%" : i + 1}</text>}
              </g>
            )
          })}
          <rect x={77} y={562} width={386} height={76} rx={38} fill={n === CARD ? GOLD : "none"} stroke={GOLD} strokeWidth={3.5} />
          <text x={270} y={611} fontSize={30} fontWeight={700} fill={n === CARD ? "#0b0b0c" : GOLD}>El 10º es gratis</text>
          <rect x={77} y={670} width={138} height={138} rx={12} />
          <Qr text={cardUrl(code)} x={81} y={674} width={130} height={130} />
          <g textAnchor="start">
            <text x={240} y={732} fontSize={56} fontWeight={700}>{n}<tspan fontSize={30} fill="#a5a5ab"> de {CARD}</tspan></text>
            <text x={240} y={770} fontSize={22} fill="#c9c9ce">Mostrala en la caja</text>
          </g>
        </>
      ) : (
        <>
          <text x={270} y={124} fontSize={84} style={script}>Punto Stylo</text>
          <text x={270} y={170} fontSize={23} fontWeight={600} letterSpacing={2} fill="#c9c9ce">Barbería en Paraná</text>
          <PoleArt id={id} />
          <text transform="translate(146 440) rotate(-90)" fontSize={23} fontWeight={700} letterSpacing={3}>★ Estilo y elegancia ★</text>
          <text transform="translate(410 440) rotate(-90)" fontSize={23} fontWeight={700} letterSpacing={3}>★ La Paz · Ramírez · Larralde ★</text>
          <text x={270} y={738} fontSize={24} fill="#c9c9ce">El que vuelve, gana</text>
          <text x={270} y={786} fontSize={36} fontWeight={700}>@puntostylo</text>
        </>
      )}
    </svg>
  )
}

/** Las dos caras juntas. Con `iso` quedan flotando en perspectiva. */
export const Duo = ({ iso, ...c }: CardData & { iso?: boolean }) => (
  <div className={cx("duo", iso && "iso")}>
    <div><Face {...c} back /></div>
    <div><Face {...c} /></div>
  </div>
)

/** La tarjeta en el celular, como un pase de billetera virtual. */
export function Pass({ name, cuts, code, pop }: CardData & { pop?: boolean }) {
  const n = stampsOf(cuts)
  return (
    <div className="pass">
      <div className="pass-top"><i className="pole" aria-hidden /><span className="script">Punto Stylo</span><b>{name}</b></div>
      <div className="pass-panel" role="img" aria-label={`${n} de ${CARD} cortes`}>
        {Array.from({ length: CARD }, (_, i) => (
          <span key={i} className={cx(i < n && "on", pop && i === n - 1 && "pop")}>
            <svg viewBox="8 2 40 44"><path d={CHAIR} /></svg>
            <small>{i === 4 ? "50%" : i === 9 ? "Gratis" : i + 1}</small>
          </span>
        ))}
      </div>
      <dl><div><dt>Sellos</dt><dd>{n} de {CARD}</dd></div><div><dt>Para el gratis</dt><dd>{n === CARD ? "¡Completa!" : `${CARD - n === 1 ? "Falta" : "Faltan"} ${CARD - n}`}</dd></div></dl>
      <div className="pass-qr"><Qr text={cardUrl(code)} /><small>Mostralo en la caja</small></div>
    </div>
  )
}

/** En el celular, el pase; en la compu, la tarjeta física de los dos lados. */
export const MemberCard = (c: CardData) => (
  <>
    <div className="only-m"><Pass {...c} pop /></div>
    <div className="only-d"><Duo {...c} /></div>
  </>
)

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = no
    i.src = src
  })
const dataUrl = (b: Blob) =>
  new Promise<string>((ok) => {
    const f = new FileReader()
    f.onload = () => ok(f.result as string)
    f.readAsDataURL(b)
  })

/** Pasa las dos caras a un PNG a 300 dpi. Un SVG suelto no ve las fuentes de la página: van adentro. */
async function cardPng(faces: SVGSVGElement[]): Promise<Blob | null> {
  const cs = getComputedStyle(faces[0])
  const vars = { "--ps-script": "", "--ps-body": "" }
  for (const k of Object.keys(vars) as (keyof typeof vars)[]) vars[k] = cs.getPropertyValue(k).replace(/"/g, "'")
  const names = Object.values(vars).map((v) => v.split(",")[0].replace(/'/g, "").trim())
  let fonts = ""
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRule[] = []
    try { rules = Array.from(sheet.cssRules) } catch { continue }
    for (const r of rules) {
      if (!(r instanceof CSSFontFaceRule) || !names.includes(r.style.getPropertyValue("font-family").replace(/["']/g, ""))) continue
      const range = r.style.getPropertyValue("unicode-range")
      const url = r.cssText.match(/url\(["']?([^"')]+)/)?.[1]
      // Con el juego latino alcanza para español
      if (!url || (range && !/U\+0?0?0?0-0?0?FF/i.test(range))) continue
      const b = await (await fetch(new URL(url, sheet.href ?? location.href))).blob()
      fonts += r.cssText.replace(/url\(["']?[^"')]+["']?\)/, `url(${await dataUrl(b)})`)
    }
  }
  const W = 638
  const H = 1011
  const cv = document.createElement("canvas")
  cv.width = W * 2
  cv.height = H
  const g = cv.getContext("2d")
  if (!g) return null
  for (const [i, f] of faces.entries()) {
    const el = f.cloneNode(true) as SVGSVGElement
    el.setAttribute("width", String(W))
    el.setAttribute("height", String(H))
    const st = document.createElementNS("http://www.w3.org/2000/svg", "style")
    st.textContent = fonts
    el.prepend(st)
    const xml = new XMLSerializer().serializeToString(el).replace(/var\((--ps-\w+)\)/g, (_, k: keyof typeof vars) => vars[k])
    const img = await load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml))
    // Safari dibuja la primera vez sin las fuentes
    await new Promise((r) => setTimeout(r, 120))
    g.drawImage(img, i * W, 0, W, H)
  }
  return new Promise((ok) => cv.toBlob(ok, "image/png"))
}

/** Número argentino para wa.me. Vacío: WhatsApp pide elegir el contacto. */
const waNumber = (p: string) => {
  const d = digits(p).replace(/^0/, "")
  return d.length === 10 ? "549" + d : d.length >= 12 ? d : ""
}
export function CardActions({ c, staff }: { c: Client; staff?: boolean }) {
  const { toast } = usePs()
  const code = cardCode(c)
  const text = `Hola ${c.name.split(" ")[0]}! Tu tarjeta de Punto Stylo: ${stampsOf(c.cuts)} de ${CARD} cortes. ${nextPrize(c.cuts)}.\n${cardUrl(code)}`
  return (
    <div className="actions">
      <a className="btn wa" href={`https://wa.me/${staff ? waNumber(c.phone) : ""}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
        <MessageCircle aria-hidden /> {staff ? "Mandar por WhatsApp" : "Guardarla en WhatsApp"}
      </a>
      <button
        className="btn ghost"
        onClick={async (e) => {
          const faces = e.currentTarget.parentElement!.querySelectorAll<SVGSVGElement>(".printable .face")
          const b = await cardPng(Array.from(faces)).catch(() => null)
          if (b) saveBlob(b, "tarjeta-punto-stylo.png")
          else toast("No se pudo crear la imagen")
        }}
      >
        <Download aria-hidden /> Descargar
      </button>
      {staff && (
        <button className="btn ghost" onClick={() => window.print()}>
          <Printer aria-hidden /> Imprimir
        </button>
      )}
      {/* Frente y dorso pegados: se recorta, se dobla al medio y queda del tamaño de una de crédito */}
      <div className="printable" aria-hidden>
        <Face name={c.name} cuts={c.cuts} code={code} />
        <Face name={c.name} cuts={c.cuts} code={code} back />
      </div>
    </div>
  )
}
